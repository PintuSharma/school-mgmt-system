<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Subject;
use App\Models\Tenant\TeacherSubstitution;
use App\Models\Tenant\Timetable;
use App\Models\Tenant\TimetableEntry;
use App\Services\Tenant\AnnouncementSender;
use App\Support\SchoolCommunicationSettings;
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
        $month = $this->normalizeMonth($request->query('month'), $date);
        $timetables = Timetable::query()
            ->latest('effective_date')
            ->latest('id')
            ->get(['id', 'title', 'title_en', 'title_hi', 'academic_session', 'days', 'periods']);

        $selectedTimetableId = (int) $request->query('timetable_id', 0);
        $timetable = $timetables->firstWhere('id', $selectedTimetableId) ?? $timetables->first();

        $tableReady = Schema::connection('tenant')->hasTable('teacher_substitutions');
        $whatsappConfigured = $this->isWhatsappConfigured();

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
                        'subject' => $teacher->subject,
                        'mobile_no' => $teacher->mobile_no,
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
                $assignedTeacher = $assigned ? $staffById->get((int) $assigned->substitute_teacher_id) : null;

                return [
                    'entry_id' => $entry->id,
                    'class_id' => $entry->class_id,
                    'class_label' => $classLabel,
                    'period_number' => (int) $entry->period_number,
                    'period_label' => $periodLabel,
                    'time_range' => trim(($entry->start_time ?? '').(($entry->start_time && $entry->end_time) ? ' - ' : '').($entry->end_time ?? '')),
                    'subject_label' => $subjectLabel,
                    'absent_teacher_id' => (int) $entry->teacher_id,
                    'absent_teacher_label' => $absentLabel,
                    'assigned_substitution' => $assigned ? [
                        'id' => $assigned->id,
                        'substitute_teacher_id' => (int) $assigned->substitute_teacher_id,
                        'substitute_teacher_label' => $assigned->substitute_teacher_label,
                        'substitute_mobile' => $assignedTeacher?->mobile_no,
                        'whatsapp_url' => $this->buildWhatsappUrl($assignedTeacher?->mobile_no, $assigned),
                        'notify_url' => route('tenant.free-period-assignments.notify-whatsapp', $assigned),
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

        // Monthly report data (all assignments in selected YYYY-MM)
        [$yearNum, $monthNum] = explode('-', $month);
        $monthlyRows = $tableReady
            ? TeacherSubstitution::query()
                ->whereYear('substitution_date', (int) $yearNum)
                ->whereMonth('substitution_date', (int) $monthNum)
                ->orderByDesc('substitution_date')
                ->orderBy('period_number')
                ->get()
            : collect();

        $monthlySubstitutions = $monthlyRows->map(function (TeacherSubstitution $sub) use ($staffById): array {
            $subTeacher = $staffById->get((int) $sub->substitute_teacher_id);

            return [
                'id' => $sub->id,
                'substitution_date' => $sub->substitution_date?->format('d M Y') ?? '',
                'raw_date' => $sub->substitution_date?->format('Y-m-d') ?? '',
                'period_number' => $sub->period_number,
                'period_label' => $sub->period_label ?: "Period {$sub->period_number}",
                'class_label' => $sub->class_label ?? '-',
                'subject_label' => $sub->subject_label ?? '-',
                'absent_teacher_label' => $sub->absent_teacher_label ?? '-',
                'substitute_teacher_label' => $sub->substitute_teacher_label ?? '-',
                'reason' => $sub->reason ?: 'On Leave',
                'whatsapp_url' => $this->buildWhatsappUrl($subTeacher?->mobile_no, $sub),
                'notify_url' => route('tenant.free-period-assignments.notify-whatsapp', $sub),
                'delete_url' => route('tenant.free-period-assignments.destroy', $sub),
            ];
        })->values()->all();

        $monthlyTeacherSummary = $monthlyRows
            ->groupBy('substitute_teacher_id')
            ->map(function ($items): array {
                $first = $items->first();

                return [
                    'teacher_name' => $first->substitute_teacher_label ?: 'Teacher',
                    'count' => $items->count(),
                ];
            })
            ->sortByDesc('count')
            ->values()
            ->all();

        return Inertia::render('Tenant/Timetables/FreePeriodAssignments', [
            'school_name' => tenant()?->name ?? 'School',
            'date' => $date,
            'month' => $month,
            'month_label' => Carbon::createFromFormat('Y-m', $month)->format('F Y'),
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
                'subject' => $s->subject,
                'mobile_no' => $s->mobile_no,
                'regular_periods' => $regularCountByTeacher[$s->id] ?? 0,
            ])->values()->all(),
            'absent_teacher_ids' => $absentTeacherIds,
            'affected_periods' => $affectedPeriods,
            'monthly_substitutions' => $monthlySubstitutions,
            'monthly_teacher_summary' => $monthlyTeacherSummary,
            'whatsapp_configured' => $whatsappConfigured,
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

    public function store(Request $request, AnnouncementSender $sender): RedirectResponse
    {
        $validated = $request->validate([
            'substitution_date' => ['required', 'date'],
            'timetable_id' => ['required', 'integer', 'exists:tenant.timetables,id'],
            'timetable_entry_id' => ['required', 'integer', 'exists:tenant.timetable_entries,id'],
            'substitute_teacher_id' => ['required', 'integer', 'exists:tenant.staff,id'],
            'reason' => ['nullable', 'string', 'max:120'],
            'send_whatsapp' => ['nullable', 'boolean'],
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

        $substitution = TeacherSubstitution::query()->updateOrCreate(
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
                'created_by' => $request->user()?->id,
            ],
        );

        $whatsappNote = '';
        if (($validated['send_whatsapp'] ?? true) && $this->isWhatsappConfigured() && filled($subTeacher->mobile_no)) {
            $sent = $this->sendWhatsappToTeacher($sender, $subTeacher, $substitution);
            $whatsappNote = $sent
                ? ' WhatsApp notification sent.'
                : ' (WhatsApp API delivery failed — use the WhatsApp button to send manually.)';
        }

        return Redirect::back()->with(
            'success',
            "Assigned {$subTeacher->name} to Period {$entry->period_number} ({$entry->class_label_en}).{$whatsappNote}",
        );
    }

    public function autoAssign(Request $request, AnnouncementSender $sender): RedirectResponse
    {
        $validated = $request->validate([
            'substitution_date' => ['required', 'date'],
            'timetable_id' => ['required', 'integer', 'exists:tenant.timetables,id'],
            'day_key' => ['required', 'string', 'max:50'],
            'absent_teacher_ids' => ['required', 'array', 'min:1'],
            'absent_teacher_ids.*' => ['integer', 'exists:tenant.staff,id'],
            'reason' => ['nullable', 'string', 'max:120'],
            'send_whatsapp' => ['nullable', 'boolean'],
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

        $staffList = Staff::query()->orderBy('name')->get(['id', 'name', 'subject', 'mobile_no']);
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
        $whatsappSentCount = 0;
        $shouldNotify = ($validated['send_whatsapp'] ?? true) && $this->isWhatsappConfigured();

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

            $substitution = TeacherSubstitution::query()->create([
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

            if ($shouldNotify && filled($candidate->mobile_no)) {
                if ($this->sendWhatsappToTeacher($sender, $candidate, $substitution)) {
                    $whatsappSentCount++;
                }
            }

            $busySubByPeriod[$pNum][$candidate->id] = true;
            $loadByTeacher[$candidate->id] = ($loadByTeacher[$candidate->id] ?? 0) + 1;
            $assignedCount++;
        }

        if ($assignedCount === 0) {
            return Redirect::back()->with('success', 'No uncovered periods could be auto-assigned.');
        }

        $msg = "Auto-assigned {$assignedCount} free period(s).";
        if ($whatsappSentCount > 0) {
            $msg .= " Sent {$whatsappSentCount} WhatsApp notification(s).";
        }

        return Redirect::back()->with('success', $msg);
    }

    public function notifyWhatsapp(TeacherSubstitution $teacherSubstitution, AnnouncementSender $sender): RedirectResponse
    {
        $teacher = Staff::query()->find($teacherSubstitution->substitute_teacher_id);

        if (! $teacher || blank($teacher->mobile_no)) {
            return Redirect::back()->withErrors([
                'whatsapp' => 'No mobile number found for the assigned teacher.',
            ]);
        }

        if (! $this->isWhatsappConfigured()) {
            return Redirect::back()->withErrors([
                'whatsapp' => 'WhatsApp API is not enabled in school settings. Use the WhatsApp link to send directly.',
            ]);
        }

        $sent = $this->sendWhatsappToTeacher($sender, $teacher, $teacherSubstitution);

        if (! $sent) {
            return Redirect::back()->withErrors([
                'whatsapp' => 'WhatsApp API delivery failed. Please check communication settings.',
            ]);
        }

        return Redirect::back()->with('success', "WhatsApp notification sent to {$teacher->name}.");
    }

    public function destroy(TeacherSubstitution $teacherSubstitution): RedirectResponse
    {
        $teacherSubstitution->delete();

        return Redirect::back()->with('success', 'Assignment removed.');
    }

    protected function sendWhatsappToTeacher(
        AnnouncementSender $sender,
        Staff $teacher,
        TeacherSubstitution $sub,
    ): bool {
        try {
            $communication = SchoolCommunicationSettings::forTenant(tenant());
            $message = $this->buildWhatsappMessage($sub);
            $result = $sender->send(
                $communication,
                [
                    'title' => 'Free Period Assignment',
                    'message' => $message,
                    'channel' => 'whatsapp',
                    'sender_name' => $communication['sender_name'] ?: (tenant()?->name ?? 'School Office'),
                ],
                collect([[
                    'recipient_key' => 'staff-'.$teacher->id,
                    'name' => $teacher->name,
                    'phone' => $teacher->mobile_no,
                    'whatsapp_phone' => $teacher->mobile_no,
                ]]),
            );

            return ($result['results'][0]['status'] ?? null) === 'sent';
        } catch (\Throwable) {
            return false;
        }
    }

    protected function isWhatsappConfigured(): bool
    {
        $communication = SchoolCommunicationSettings::forTenant(tenant());

        return (bool) (
            ($communication['whatsapp']['enabled'] ?? false)
            || (($communication['twilio']['enabled'] ?? false) && filled($communication['twilio']['whatsapp_from_number'] ?? null))
        );
    }

    protected function buildWhatsappMessage(TeacherSubstitution $sub): string
    {
        $dateText = $sub->substitution_date?->format('d M Y') ?? '';
        $timeText = ($sub->start_time && $sub->end_time) ? " ({$sub->start_time} - {$sub->end_time})" : '';
        $period = $sub->period_label ?: "Period {$sub->period_number}";
        $class = $sub->class_label ?: 'Class';
        $subject = $sub->subject_label ?: 'Subject';
        $absent = $sub->absent_teacher_label ?: 'Teacher';

        return "Hello {$sub->substitute_teacher_label}, you have been assigned a free-period class on {$dateText}: {$period}{$timeText}, Class: {$class}, Subject: {$subject} (covering for {$absent}).";
    }

    protected function buildWhatsappUrl(?string $mobile, TeacherSubstitution $sub): ?string
    {
        $digits = preg_replace('/\D+/', '', (string) $mobile);
        if (! $digits) {
            return null;
        }
        if (strlen($digits) === 10) {
            $digits = '91'.$digits;
        }

        return 'https://wa.me/'.$digits.'?text='.rawurlencode($this->buildWhatsappMessage($sub));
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

    protected function normalizeMonth(mixed $value, string $fallbackDate): string
    {
        if (is_string($value) && preg_match('/^\d{4}-\d{2}$/', trim($value))) {
            return trim($value);
        }

        return Carbon::parse($fallbackDate)->format('Y-m');
    }
}
