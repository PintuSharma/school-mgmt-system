<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Subject;
use App\Models\Tenant\TeacherSubstitution;
use App\Models\Tenant\Timetable;
use App\Models\Tenant\TimetableEntry;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class TeacherSubstitutionController extends Controller
{
    public function index(Request $request): Response
    {
        $canManage = $request->user()?->can('tenant.timetables.manage') ?? false;
        $date = $this->normalizeDate($request->query('date'));
        $timetables = Timetable::query()
            ->latest('effective_date')
            ->latest('id')
            ->get(['id', 'title', 'title_en', 'title_hi', 'academic_session', 'days', 'periods']);

        $selectedTimetableId = (int) $request->query('timetable_id', 0);
        $timetable = $timetables->firstWhere('id', $selectedTimetableId) ?? $timetables->first();

        $tableReady = Schema::connection('tenant')->hasTable('teacher_substitutions');

        $staffList = Staff::query()
            ->orderBy('name')
            ->get(['id', 'name', 'post', 'subject', 'mobile_no', 'employee_id']);

        $existingSubstitutions = $tableReady
            ? TeacherSubstitution::query()
                ->whereDate('substitution_date', $date)
                ->when($timetable, fn ($q) => $q->where('timetable_id', $timetable->id))
                ->orderBy('period_number')
                ->orderBy('class_label')
                ->get()
            : collect();

        $requestedAbsentIds = collect(
            is_array($request->query('absent_teacher_ids'))
                ? $request->query('absent_teacher_ids')
                : explode(',', (string) $request->query('absent_teacher_ids', '')),
        )
            ->map(fn ($id) => (int) trim((string) $id))
            ->filter(fn ($id) => $id > 0);

        $savedAbsentIds = $existingSubstitutions
            ->pluck('absent_teacher_id')
            ->map(fn ($id) => (int) $id)
            ->filter(fn ($id) => $id > 0);

        $absentTeacherIds = $requestedAbsentIds
            ->merge($savedAbsentIds)
            ->unique()
            ->values()
            ->all();

        $days = collect($timetable?->days ?? [])->values();
        $defaultDayKey = strtolower(Carbon::parse($date)->englishDayOfWeek);
        $requestedDayKey = strtolower(trim((string) $request->query('day_key', '')));

        $dayKey = $requestedDayKey !== '' && $days->contains('key', $requestedDayKey)
            ? $requestedDayKey
            : ($days->contains('key', $defaultDayKey)
                ? $defaultDayKey
                : (string) ($days->first()['key'] ?? $defaultDayKey));

        $periods = collect($timetable?->periods ?? [])
            ->sortBy('number')
            ->values();

        $dayEntries = $timetable
            ? TimetableEntry::query()
                ->where('timetable_id', $timetable->id)
                ->where('day_key', $dayKey)
                ->orderBy('period_number')
                ->orderBy('sort_order')
                ->get()
            : collect();

        $subjectsById = Subject::query()
            ->whereIn('id', $dayEntries->pluck('subject_id')->filter()->unique())
            ->get()
            ->keyBy('id');

        $staffById = $staffList->keyBy('id');

        // Build busy map: [period_number => [teacher_id => true]]
        $busyRegularByPeriod = [];
        $regularCountByTeacher = [];

        foreach ($dayEntries as $entry) {
            if (! $entry->teacher_id) {
                continue;
            }
            $tid = (int) $entry->teacher_id;
            $pNum = (int) $entry->period_number;
            $busyRegularByPeriod[$pNum][$tid] = true;
            $regularCountByTeacher[$tid] = ($regularCountByTeacher[$tid] ?? 0) + 1;
        }

        // Build substitution busy map: [period_number => [substitute_teacher_id => entry_id]]
        $busySubByPeriod = [];
        $subCountByTeacher = [];
        $subByEntryId = [];

        foreach ($existingSubstitutions as $sub) {
            $subTid = (int) $sub->substitute_teacher_id;
            $pNum = (int) $sub->period_number;
            $busySubByPeriod[$pNum][$subTid] = (int) $sub->timetable_entry_id;
            $subCountByTeacher[$subTid] = ($subCountByTeacher[$subTid] ?? 0) + 1;
            if ($sub->timetable_entry_id) {
                $subByEntryId[(int) $sub->timetable_entry_id] = $sub;
            }
        }

        $absentLookup = array_flip($absentTeacherIds);

        $freeTeachersForPeriod = function (int $periodNumber, ?int $currentEntryId = null, ?string $preferredSubject = null) use (
            $staffList,
            $absentLookup,
            $busyRegularByPeriod,
            $busySubByPeriod,
            $regularCountByTeacher,
            $subCountByTeacher,
        ): array {
            $preferredLower = mb_strtolower(trim((string) $preferredSubject));

            return $staffList
                ->filter(function (Staff $teacher) use (
                    $periodNumber,
                    $currentEntryId,
                    $absentLookup,
                    $busyRegularByPeriod,
                    $busySubByPeriod,
                ): bool {
                    $tid = (int) $teacher->id;
                    if (isset($absentLookup[$tid])) {
                        return false;
                    }
                    if (isset($busyRegularByPeriod[$periodNumber][$tid])) {
                        return false;
                    }
                    if (isset($busySubByPeriod[$periodNumber][$tid])) {
                        if ($currentEntryId === null || $busySubByPeriod[$periodNumber][$tid] !== $currentEntryId) {
                            return false;
                        }
                    }

                    return true;
                })
                ->map(function (Staff $teacher) use ($regularCountByTeacher, $subCountByTeacher, $preferredLower): array {
                    $tid = (int) $teacher->id;
                    $reg = $regularCountByTeacher[$tid] ?? 0;
                    $sub = $subCountByTeacher[$tid] ?? 0;
                    $teacherSubj = mb_strtolower(trim((string) ($teacher->subject ?? '')));
                    $subjectMatch = $preferredLower !== '' && $teacherSubj !== '' && (
                        str_contains($teacherSubj, $preferredLower) || str_contains($preferredLower, $teacherSubj)
                    );

                    return [
                        'id' => $tid,
                        'name' => $teacher->name,
                        'post' => $teacher->post,
                        'subject' => $teacher->subject,
                        'mobile_no' => $teacher->mobile_no,
                        'regular_periods' => $reg,
                        'substitution_periods' => $sub,
                        'total_load' => $reg + $sub,
                        'subject_match' => $subjectMatch,
                    ];
                })
                ->sortBy([
                    ['subject_match', 'desc'],
                    ['total_load', 'asc'],
                    ['name', 'asc'],
                ])
                ->values()
                ->all();
        };

        // Affected periods for teachers on leave
        $affectedPeriods = $dayEntries
            ->filter(fn (TimetableEntry $entry): bool => $entry->teacher_id && isset($absentLookup[(int) $entry->teacher_id]))
            ->map(function (TimetableEntry $entry) use ($subjectsById, $staffById, $subByEntryId, $freeTeachersForPeriod): array {
                $subject = $entry->subject_id ? $subjectsById->get($entry->subject_id) : null;
                $subjectLabel = $entry->subject_label_en
                    ?: $entry->subject_label
                    ?: ($subject?->name_en ?? $subject?->name ?? 'General');
                $absentTeacher = $entry->teacher_id ? $staffById->get($entry->teacher_id) : null;
                $absentLabel = $absentTeacher?->name ?: ($entry->teacher_label_en ?: $entry->teacher_label ?: 'Teacher');
                $classLabel = $entry->class_label_en ?: $entry->class_label ?: 'Class';
                $periodLabel = $entry->period_label_en ?: "Period {$entry->period_number}";
                $assigned = $subByEntryId[$entry->id] ?? null;

                return [
                    'entry_id' => $entry->id,
                    'class_id' => $entry->class_id,
                    'class_label' => $classLabel,
                    'period_number' => (int) $entry->period_number,
                    'period_label' => $periodLabel,
                    'start_time' => $entry->start_time,
                    'end_time' => $entry->end_time,
                    'subject_id' => $entry->subject_id,
                    'subject_label' => $subjectLabel,
                    'absent_teacher_id' => (int) $entry->teacher_id,
                    'absent_teacher_label' => $absentLabel,
                    'assigned_substitution' => $assigned ? [
                        'id' => $assigned->id,
                        'substitute_teacher_id' => (int) $assigned->substitute_teacher_id,
                        'substitute_teacher_label' => $assigned->substitute_teacher_label,
                        'reason' => $assigned->reason,
                        'delete_url' => route('tenant.free-period-assignments.destroy', $assigned),
                    ] : null,
                    'free_teachers' => $freeTeachersForPeriod(
                        (int) $entry->period_number,
                        $entry->id,
                        $subjectLabel,
                    ),
                ];
            })
            ->values()
            ->all();

        // Period-wise free teachers overview across the whole day
        $periodFreeOverview = $periods->map(function (array $period) use ($freeTeachersForPeriod): array {
            $num = (int) ($period['number'] ?? 0);

            return [
                'number' => $num,
                'label' => $period['label_en'] ?? $period['label'] ?? "Period {$num}",
                'start_time' => $period['start_time'] ?? null,
                'end_time' => $period['end_time'] ?? null,
                'free_teachers' => $freeTeachersForPeriod($num),
            ];
        })->values()->all();

        $savedSubstitutions = $existingSubstitutions->map(fn (TeacherSubstitution $sub): array => [
            'id' => $sub->id,
            'substitution_date' => $sub->substitution_date?->format('d M Y'),
            'period_number' => $sub->period_number,
            'period_label' => $sub->period_label ?: "Period {$sub->period_number}",
            'start_time' => $sub->start_time,
            'end_time' => $sub->end_time,
            'class_label' => $sub->class_label,
            'subject_label' => $sub->subject_label,
            'absent_teacher_label' => $sub->absent_teacher_label,
            'substitute_teacher_label' => $sub->substitute_teacher_label,
            'reason' => $sub->reason,
            'delete_url' => route('tenant.free-period-assignments.destroy', $sub),
        ])->values()->all();

        return Inertia::render('Tenant/Timetables/FreePeriodAssignments', [
            'date' => $date,
            'day_key' => $dayKey,
            'timetable_id' => $timetable?->id,
            'timetables' => $timetables->map(fn (Timetable $t): array => [
                'id' => $t->id,
                'title' => $t->title_en ?: $t->title ?: 'Timetable',
                'academic_session' => $t->academic_session,
            ])->values()->all(),
            'days' => $days->map(fn ($d): array => [
                'key' => (string) ($d['key'] ?? ''),
                'label' => (string) ($d['label_en'] ?? $d['label'] ?? ucfirst((string) ($d['key'] ?? ''))),
            ])->values()->all(),
            'teachers' => $staffList->map(fn (Staff $s): array => [
                'id' => $s->id,
                'name' => $s->name,
                'post' => $s->post,
                'subject' => $s->subject,
                'regular_periods' => $regularCountByTeacher[$s->id] ?? 0,
            ])->values()->all(),
            'absent_teacher_ids' => $absentTeacherIds,
            'affected_periods' => $affectedPeriods,
            'period_free_overview' => $periodFreeOverview,
            'saved_substitutions' => $savedSubstitutions,
            'can_manage' => $canManage,
            'table_ready' => $tableReady,
            'routes' => [
                'index' => route('tenant.free-period-assignments.index'),
                'store' => route('tenant.free-period-assignments.store'),
                'auto_assign' => route('tenant.free-period-assignments.auto-assign'),
                'timetables' => route('tenant.timetables.index'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'substitution_date' => ['required', 'date'],
            'timetable_id' => ['required', 'integer', 'exists:tenant.timetables,id'],
            'timetable_entry_id' => ['required', 'integer', 'exists:tenant.timetable_entries,id'],
            'substitute_teacher_id' => ['required', 'integer', 'exists:tenant.staff,id'],
            'reason' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $entry = TimetableEntry::query()
            ->where('timetable_id', $validated['timetable_id'])
            ->findOrFail($validated['timetable_entry_id']);

        $subTeacher = Staff::query()->findOrFail($validated['substitute_teacher_id']);

        if ((int) $entry->teacher_id === (int) $subTeacher->id) {
            return Redirect::back()->withErrors([
                'substitute_teacher_id' => 'The substitute teacher cannot be the same as the teacher on leave.',
            ]);
        }

        // Check if substitute teacher has a regular class in this period on this day
        $hasRegularClass = TimetableEntry::query()
            ->where('timetable_id', $validated['timetable_id'])
            ->where('day_key', $entry->day_key)
            ->where('period_number', $entry->period_number)
            ->where('teacher_id', $subTeacher->id)
            ->exists();

        if ($hasRegularClass) {
            return Redirect::back()->withErrors([
                'substitute_teacher_id' => "{$subTeacher->name} already has a scheduled class in Period {$entry->period_number}.",
            ]);
        }

        // Check if substitute teacher already has another substitution in this period on this date
        $hasOtherSub = TeacherSubstitution::query()
            ->whereDate('substitution_date', $validated['substitution_date'])
            ->where('period_number', $entry->period_number)
            ->where('substitute_teacher_id', $subTeacher->id)
            ->where('timetable_entry_id', '!=', $entry->id)
            ->exists();

        if ($hasOtherSub) {
            return Redirect::back()->withErrors([
                'substitute_teacher_id' => "{$subTeacher->name} is already assigned as a substitute in Period {$entry->period_number} on this date.",
            ]);
        }

        $absentTeacher = $entry->teacher_id ? Staff::query()->find($entry->teacher_id) : null;
        $subject = $entry->subject_id ? Subject::query()->find($entry->subject_id) : null;

        TeacherSubstitution::query()->updateOrCreate(
            [
                'substitution_date' => $validated['substitution_date'],
                'timetable_id' => $validated['timetable_id'],
                'timetable_entry_id' => $entry->id,
            ],
            [
                'class_id' => $entry->class_id,
                'class_label' => $entry->class_label_en ?: $entry->class_label,
                'day_key' => $entry->day_key,
                'period_number' => $entry->period_number,
                'period_label' => $entry->period_label_en ?: "Period {$entry->period_number}",
                'start_time' => $entry->start_time,
                'end_time' => $entry->end_time,
                'subject_id' => $entry->subject_id,
                'subject_label' => $entry->subject_label_en ?: $entry->subject_label ?: ($subject?->name_en ?? $subject?->name),
                'absent_teacher_id' => $entry->teacher_id ?: 0,
                'absent_teacher_label' => $absentTeacher?->name ?: ($entry->teacher_label_en ?: $entry->teacher_label),
                'substitute_teacher_id' => $subTeacher->id,
                'substitute_teacher_label' => $subTeacher->name,
                'reason' => $validated['reason'] ?? 'On Leave',
                'notes' => $validated['notes'] ?? null,
                'created_by' => $request->user()?->id,
            ],
        );

        return Redirect::back()->with('success', "Assigned {$subTeacher->name} to Period {$entry->period_number} ({$entry->class_label_en}).");
    }

    public function autoAssign(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'substitution_date' => ['required', 'date'],
            'timetable_id' => ['required', 'integer', 'exists:tenant.timetables,id'],
            'day_key' => ['required', 'string', 'max:50'],
            'absent_teacher_ids' => ['required', 'array', 'min:1'],
            'absent_teacher_ids.*' => ['integer', 'exists:tenant.staff,id'],
            'reason' => ['nullable', 'string', 'max:120'],
        ]);

        $date = $validated['substitution_date'];
        $timetableId = (int) $validated['timetable_id'];
        $dayKey = $validated['day_key'];
        $absentIds = collect($validated['absent_teacher_ids'])->map(fn ($id) => (int) $id)->unique()->values()->all();
        $absentLookup = array_flip($absentIds);

        $dayEntries = TimetableEntry::query()
            ->where('timetable_id', $timetableId)
            ->where('day_key', $dayKey)
            ->orderBy('period_number')
            ->get();

        $staffList = Staff::query()->orderBy('name')->get(['id', 'name', 'subject']);
        $staffById = $staffList->keyBy('id');
        $subjectsById = Subject::query()
            ->whereIn('id', $dayEntries->pluck('subject_id')->filter()->unique())
            ->get()
            ->keyBy('id');

        $existingSubs = TeacherSubstitution::query()
            ->whereDate('substitution_date', $date)
            ->get();

        $assignedEntryIds = $existingSubs->pluck('timetable_entry_id')->filter()->flip()->all();
        $busyRegularByPeriod = [];
        $loadByTeacher = [];

        foreach ($dayEntries as $entry) {
            if (! $entry->teacher_id) {
                continue;
            }
            $tid = (int) $entry->teacher_id;
            $busyRegularByPeriod[(int) $entry->period_number][$tid] = true;
            $loadByTeacher[$tid] = ($loadByTeacher[$tid] ?? 0) + 1;
        }

        $busySubByPeriod = [];
        foreach ($existingSubs as $sub) {
            $subTid = (int) $sub->substitute_teacher_id;
            $busySubByPeriod[(int) $sub->period_number][$subTid] = true;
            $loadByTeacher[$subTid] = ($loadByTeacher[$subTid] ?? 0) + 1;
        }

        $assignedCount = 0;

        foreach ($dayEntries as $entry) {
            if (! $entry->teacher_id || ! isset($absentLookup[(int) $entry->teacher_id])) {
                continue;
            }
            if (isset($assignedEntryIds[$entry->id])) {
                continue;
            }

            $pNum = (int) $entry->period_number;
            $subject = $entry->subject_id ? $subjectsById->get($entry->subject_id) : null;
            $subjectLabel = $entry->subject_label_en
                ?: $entry->subject_label
                ?: ($subject?->name_en ?? $subject?->name ?? '');
            $preferredLower = mb_strtolower(trim((string) $subjectLabel));

            $candidate = $staffList
                ->filter(function (Staff $teacher) use ($pNum, $absentLookup, $busyRegularByPeriod, $busySubByPeriod): bool {
                    $tid = (int) $teacher->id;

                    return ! isset($absentLookup[$tid])
                        && ! isset($busyRegularByPeriod[$pNum][$tid])
                        && ! isset($busySubByPeriod[$pNum][$tid]);
                })
                ->sortBy(function (Staff $teacher) use ($loadByTeacher, $preferredLower): array {
                    $tid = (int) $teacher->id;
                    $teacherSubj = mb_strtolower(trim((string) ($teacher->subject ?? '')));
                    $match = $preferredLower !== '' && $teacherSubj !== '' && (
                        str_contains($teacherSubj, $preferredLower) || str_contains($preferredLower, $teacherSubj)
                    );

                    return [$match ? 0 : 1, $loadByTeacher[$tid] ?? 0, $teacher->name];
                })
                ->first();

            if (! $candidate) {
                continue;
            }

            $absentTeacher = $staffById->get((int) $entry->teacher_id);

            TeacherSubstitution::query()->create([
                'substitution_date' => $date,
                'timetable_id' => $timetableId,
                'timetable_entry_id' => $entry->id,
                'class_id' => $entry->class_id,
                'class_label' => $entry->class_label_en ?: $entry->class_label,
                'day_key' => $entry->day_key,
                'period_number' => $pNum,
                'period_label' => $entry->period_label_en ?: "Period {$pNum}",
                'start_time' => $entry->start_time,
                'end_time' => $entry->end_time,
                'subject_id' => $entry->subject_id,
                'subject_label' => $subjectLabel ?: null,
                'absent_teacher_id' => (int) $entry->teacher_id,
                'absent_teacher_label' => $absentTeacher?->name ?: ($entry->teacher_label_en ?: $entry->teacher_label),
                'substitute_teacher_id' => $candidate->id,
                'substitute_teacher_label' => $candidate->name,
                'reason' => $validated['reason'] ?? 'On Leave',
                'created_by' => $request->user()?->id,
            ]);

            $busySubByPeriod[$pNum][$candidate->id] = true;
            $loadByTeacher[$candidate->id] = ($loadByTeacher[$candidate->id] ?? 0) + 1;
            $assignedCount++;
        }

        return Redirect::back()->with(
            'success',
            $assignedCount > 0
                ? "Auto-assigned {$assignedCount} free period(s) successfully."
                : 'No uncovered periods could be auto-assigned.',
        );
    }

    public function destroy(TeacherSubstitution $teacherSubstitution): RedirectResponse
    {
        $teacherSubstitution->delete();

        return Redirect::back()->with('success', 'Substitution assignment removed.');
    }

    protected function normalizeDate(mixed $value): string
    {
        if (is_string($value) && trim($value) !== '') {
            try {
                return Carbon::parse($value)->toDateString();
            } catch (\Throwable) {
                // fallback to today
            }
        }

        return now()->toDateString();
    }
}
