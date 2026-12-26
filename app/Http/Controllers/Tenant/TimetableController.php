<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Subject;
use App\Models\Tenant\Timetable;
use App\Models\Tenant\TimetableEntry;
use App\Support\MpdfHtmlWriter;
use App\Support\SchoolClassCatalog;
use App\Services\Tenant\AutomaticTimetableGenerator;
use App\Services\TimetableExportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Mpdf\Config\ConfigVariables;
use Mpdf\Config\FontVariables;
use Mpdf\Mpdf;
use Yajra\DataTables\Facades\DataTables;

class TimetableController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $canManage = $this->canManage($request);
        $baseQuery = Timetable::query()->withCount('entries');

        $transformTimetable = fn (Timetable $timetable): array => [
            'id' => $timetable->id,
            'title' => $this->displayText($timetable->title_en, $timetable->title_hi, $timetable->title),
            'academic_session' => $timetable->academic_session,
            'language_mode' => $timetable->language_mode,
            'days_count' => count($timetable->days ?? []),
            'periods_count' => count($timetable->periods ?? []),
            'intervals' => $timetable->intervals ?? [],
            'entries_count' => $timetable->entries_count,
            'updated_at' => $timetable->updated_at?->format('d M Y'),
            'show_url' => route('tenant.timetables.show', $timetable),
            'edit_url' => $canManage ? route('tenant.timetables.full-edit', $timetable) : null,
            'delete_url' => $canManage ? route('tenant.timetables.destroy', $timetable) : null,
            'pdf_url' => route('tenant.timetables.pdf', $timetable),
        ];

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($baseQuery)
                ->filterColumn('title', function ($q, string $keyword): void {
                    $q->where(function ($sub) use ($keyword): void {
                        $sub->where('title_en', 'like', "%{$keyword}%")
                            ->orWhere('title', 'like', "%{$keyword}%");
                    });
                });

            return \App\Support\YajraDataTableResponder::make($dataTable, $transformTimetable);
        }

        $timetables = (clone $baseQuery)
            ->latest('created_at')
            ->paginate(12)
            ->through($transformTimetable);

        return Inertia::render('Tenant/Timetables/Index', [
            'timetables' => $timetables,
            'can_manage' => $canManage,
            'routes' => [
                'create' => $canManage ? route('tenant.timetables.create') : null,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/Timetables/Create', [
            'form' => $this->blankForm(),
            'class_options' => $this->classOptions(),
            'subject_options' => $this->subjectOptions(),
            'teacher_options' => $this->teacherOptions(),
            'submit_url' => route('tenant.timetables.store'),
            'index_url' => route('tenant.timetables.index'),
            'show_entries' => false,
        ]);
    }

    public function automaticCreate(): Response
    {
        $draft = Timetable::query()->whereNotNull('automatic_draft_payload')->latest('updated_at')->first();
        $timetableOptions = Timetable::query()
            ->whereNull('automatic_draft_payload')
            ->latest('updated_at')
            ->get(['id', 'title', 'title_en', 'title_hi', 'academic_session'])
            ->map(fn (Timetable $timetable) => [
                'id' => $timetable->id,
                'title' => $this->displayText($timetable->title_en, $timetable->title_hi, $timetable->title),
                'academic_session' => $timetable->academic_session,
            ])->values()->all();
        return Inertia::render('Tenant/Timetables/AutomaticCreate', [
            'form' => array_merge($this->blankForm(), $draft?->automatic_draft_payload ?? []), 'draft_saved_at' => $draft?->updated_at?->format('d M Y h:i A'), 'class_options' => $this->classOptions(),
            'subject_options' => $this->subjectOptions(), 'teacher_options' => $this->teacherOptions(),
            'timetable_options' => $timetableOptions,
            'submit_url' => route('tenant.timetables.automatic.store'), 'draft_url' => route('tenant.timetables.automatic.draft'), 'index_url' => route('tenant.timetables.index'),
        ]);
    }

    public function automaticDraftStore(Request $request): RedirectResponse
    {
        $payload = $request->except(['_token', '_method']);

        // The select sends an empty string for “Create new timetable”. Keep
        // that value as null so the saved draft can be submitted unchanged.
        $payload['timetable_id'] = filled($payload['timetable_id'] ?? null)
            ? (int) $payload['timetable_id']
            : null;

        $request->merge(['timetable_id' => $payload['timetable_id']]);
        $request->validate([
            'timetable_id' => ['nullable', 'integer', 'exists:tenant.timetables,id'],
        ]);

        // Update the selected timetable; otherwise continue the existing draft
        // or create a new draft timetable.
        $draft = $request->timetable_id
            ? Timetable::query()->findOrFail($request->timetable_id)
            : Timetable::query()
                ->whereNotNull('automatic_draft_payload')
                ->latest('updated_at')
                ->first();

        if ($draft === null) {
            $draft = new Timetable([
                'days' => [],
                'periods' => [],
                'title' => 'Automatic timetable draft',
            ]);
        }

        $draft->automatic_draft_payload = $payload;
        $draft->save();

        return Redirect::back()->with('success', 'Auto-generation details saved.');
    }

    public function automaticStore(Request $request, AutomaticTimetableGenerator $generator): RedirectResponse
    {
        $data = $request->validate([
            'timetable_id' => ['nullable', 'integer', 'exists:tenant.timetables,id'],
            'title_en' => ['required','string','max:255'], 'title_hi' => ['nullable','string','max:255'],
            'school_name_en' => ['required','string','max:255'], 'school_name_hi' => ['nullable','string','max:255'],
            'language_mode' => ['required', Rule::in(['english','hindi','bilingual'])], 'academic_session' => ['nullable','string','max:100'],
            'force_class_teacher_period_one' => ['nullable','boolean'],
            'days' => ['required','array','min:1'], 'days.*.key' => ['required','string'], 'days.*.label_en' => ['required','string'], 'days.*.label_hi' => ['nullable','string'],
            'periods' => ['required','array','min:1'], 'periods.*.number' => ['required','integer'], 'periods.*.label_en' => ['required','string'], 'periods.*.label_hi' => ['nullable','string'], 'periods.*.start_time' => ['nullable','string'], 'periods.*.end_time' => ['nullable','string'],
            'intervals' => ['nullable','array'], 'classes' => ['required','array','min:1'], 'classes.*.class_ids' => ['required','array','min:1'], 'classes.*.class_ids.*' => ['integer','exists:tenant.classes,id'], 'classes.*.class_teacher_id' => ['required','integer','exists:tenant.staff,id'], 'classes.*.sitting_together' => ['nullable','boolean'],
            'subjects' => ['required','array','min:1'], 'subjects.*.subject_id' => ['nullable','integer','exists:tenant.subjects,id'], 'subjects.*.subject_label_en' => ['nullable','string'], 'subjects.*.class_ids' => ['required','array','min:1'], 'subjects.*.teacher_id' => ['required','integer','exists:tenant.staff,id'], 'subjects.*.periods_per_week' => ['required','integer','min:1'], 'subjects.*.together_group' => ['nullable','string','max:100'],
            'vacant_teacher_periods' => ['nullable','array'], 'vacant_teacher_periods.*.teacher_id' => ['required','integer','exists:tenant.staff,id'], 'vacant_teacher_periods.*.day_key' => ['nullable','string'], 'vacant_teacher_periods.*.period_number' => ['nullable','integer'], 'vacant_teacher_periods.*.day_keys' => ['nullable','array'], 'vacant_teacher_periods.*.day_keys.*' => ['string'], 'vacant_teacher_periods.*.period_numbers' => ['nullable','array'], 'vacant_teacher_periods.*.period_numbers.*' => ['integer'], 'vacant_teacher_periods.*.period_count' => ['nullable','integer','min:1','max:100'],
        ]);
        $data['classes'] = collect($data['classes'])->values()->flatMap(function (array $row, int $index) {
            return collect($row['class_ids'])->map(fn ($classId) => ['class_id' => (int) $classId, 'class_teacher_id' => (int) $row['class_teacher_id'], 'sitting_group' => !empty($row['sitting_together']) ? 'group-'.$index : null]);
        })->values()->all();
        try { $data['entries'] = $generator->generate($data); } catch (\RuntimeException $e) { return Redirect::back()->withErrors(['subjects' => $e->getMessage()])->withInput(); }
        $request->merge($data);
        $existing = null;
        if (filled($data['timetable_id'] ?? null)) {
            $existing = Timetable::query()->findOrFail((int) $data['timetable_id']);
        }
        return $this->saveTimetable($request, $existing);
    }

    public function classwiseIndex(Request $request): Response
    {
        $timetables = Timetable::query()->whereHas('entries', fn ($query) => $query->whereNotNull('class_id'))
            ->withCount(['entries' => fn ($query) => $query->whereNotNull('class_id')])->latest('updated_at')->paginate(12)
            ->through(fn (Timetable $timetable) => [
                'id' => $timetable->id, 'title' => $this->displayText($timetable->title_en, $timetable->title_hi, $timetable->title),
                'academic_session' => $timetable->academic_session, 'entries_count' => $timetable->entries_count,
                'updated_at' => $timetable->updated_at?->format('d M Y'), 'show_url' => route('tenant.timetables.show', $timetable),
                'pdf_url' => route('tenant.timetables.pdf', ['timetable' => $timetable, 'type' => 'class']),
            ]);
        return Inertia::render('Tenant/ClasswiseTimetableEntries/Index', ['timetables' => $timetables, 'can_manage' => $this->canManage($request), 'routes' => [
            'create' => $this->canManage($request) ? route('tenant.classwise-timetable-entries.create') : null,
            'timetables' => route('tenant.timetables.index'), 'teacher' => route('tenant.teacher-timetable-entries.index'),
        ]]);
    }

    public function classwiseCreate(): Response
    {
        $timetableOptions = Timetable::query()->with('entries')->latest('updated_at')->get()->map(fn (Timetable $timetable) => [
            'id' => $timetable->id, 'title' => $this->displayText($timetable->title_en, $timetable->title_hi, $timetable->title),
            'academic_session' => $timetable->academic_session, 'days' => $timetable->days ?? [], 'periods' => $timetable->periods ?? [], 'intervals' => $timetable->intervals ?: $this->defaultIntervals(),
            'entries' => $this->classwiseFormEntries($timetable),
        ])->values()->all();
        return Inertia::render('Tenant/ClasswiseTimetableEntries/Create', [
            'form' => [...$this->blankForm(), 'timetable_id' => '', 'entries' => []], 'timetable_options' => $timetableOptions,
            'class_options' => $this->classOptions(), 'subject_options' => $this->subjectOptions(), 'teacher_options' => $this->teacherOptions(),
            'submit_url' => route('tenant.classwise-timetable-entries.store'), 'index_url' => route('tenant.classwise-timetable-entries.index'),
        ]);
    }

    public function classwiseStore(Request $request): RedirectResponse
    {
        $timetableId = $request->validate(['timetable_id' => ['required', 'integer', 'exists:tenant.timetables,id']])['timetable_id'];
        $timetable = Timetable::query()->findOrFail($timetableId);
        $entries = collect($request->input('class_entries', []))->flatMap(fn (array $entry) => collect($entry['day_keys'] ?? [])->map(fn (string $dayKey) => [...$entry, 'day_key' => $dayKey]))->values()->all();
        $request->merge(['title_en' => $timetable->title_en ?: $timetable->title ?: 'School Time Table', 'title_hi' => $timetable->title_hi, 'school_name_en' => $timetable->school_name_en ?: $this->tenantName(), 'school_name_hi' => $timetable->school_name_hi, 'language_mode' => $timetable->language_mode ?: 'bilingual', 'academic_session' => $timetable->academic_session, 'effective_date' => $timetable->effective_date?->format('Y-m-d'), 'days' => $timetable->days, 'periods' => $timetable->periods, 'intervals' => $timetable->intervals ?? [], 'entries' => $entries]);
        return $this->saveTimetable($request, $timetable, false);
    }

    public function teacherIndex(Request $request): Response
    {
        $canManage = $this->canManage($request);
        $timetables = Timetable::query()
            ->whereHas('entries', fn ($query) => $query->whereNotNull('teacher_id'))
            ->withCount(['entries' => fn ($query) => $query->whereNotNull('teacher_id')])
            ->latest('updated_at')
            ->paginate(12)
            ->through(fn (Timetable $timetable) => [
                'id' => $timetable->id,
                'title' => $this->displayText($timetable->title_en, $timetable->title_hi, $timetable->title),
                'academic_session' => $timetable->academic_session,
                'entries_count' => $timetable->entries_count,
                'updated_at' => $timetable->updated_at?->format('d M Y'),
                'show_url' => route('tenant.timetables.show', $timetable),
                'pdf_url' => route('tenant.timetables.pdf', ['timetable' => $timetable, 'type' => 'teacher']),
            ]);

        return Inertia::render('Tenant/TeacherTimetableEntries/Index', [
            'timetables' => $timetables,
            'can_manage' => $canManage,
            'routes' => [
                'create' => $canManage ? route('tenant.teacher-timetable-entries.create') : null,
                'timetables' => route('tenant.timetables.index'),
            ],
        ]);
    }

    public function teacherCreate(): Response
    {
        $timetableOptions = Timetable::query()
            ->latest('updated_at')
            ->get()
            ->map(fn (Timetable $timetable) => [
                'id' => $timetable->id,
                'title' => $this->displayText($timetable->title_en, $timetable->title_hi, $timetable->title),
                'academic_session' => $timetable->academic_session,
                'days' => $timetable->days ?? [],
                'periods' => $timetable->periods ?? [],
            ])
            ->values()
            ->all();

        return Inertia::render('Tenant/TeacherTimetableEntries/Create', [
            'form' => [...$this->blankForm(), 'timetable_id' => ''],
            'timetable_options' => $timetableOptions,
            'class_options' => $this->classOptions(),
            'subject_options' => $this->subjectOptions(),
            'teacher_options' => $this->teacherOptions(),
            'submit_url' => route('tenant.teacher-timetable-entries.store'),
            'index_url' => route('tenant.teacher-timetable-entries.index'),
        ]);
    }

    public function teacherStore(Request $request): RedirectResponse
    {
        $validatedTimetable = $request->validate([
            'timetable_id' => ['required', 'integer', 'exists:tenant.timetables,id'],
        ]);
        $timetable = Timetable::query()->findOrFail($validatedTimetable['timetable_id']);
        $teacherEntries = $request->input('teacher_entries', []);
        $entries = collect(is_array($teacherEntries) ? $teacherEntries : [])
            ->flatMap(function (array $entry) {
                $classIds = collect($entry['class_ids'] ?? [])->filter()->values();
                $subjectIds = collect($entry['subject_ids'] ?? [])->filter()->values();
                $pairs = $subjectIds->count() === 1
                    ? $classIds->map(fn ($classId) => [$classId, $subjectIds->first()])
                    : ($classIds->count() === $subjectIds->count()
                        ? $classIds->map(fn ($classId, $index) => [$classId, $subjectIds->get($index)])
                        : $classIds->crossJoin($subjectIds));

                return collect($entry['day_keys'] ?? [])->flatMap(function (string $dayKey) use ($entry, $pairs) {
                    return $pairs->map(function (array $pair) use ($entry, $dayKey) {
                        return [
                            ...$entry,
                            'day_key' => $dayKey,
                            'class_id' => $pair[0] ?? null,
                            'subject_id' => $pair[1] ?? null,
                        ];
                    });
                });
            })
            ->values()
            ->all();

        $request->merge([
            'title_en' => $timetable->title_en ?: $timetable->title ?: 'School Time Table',
            'title_hi' => $timetable->title_hi,
            'school_name_en' => $timetable->school_name_en ?: $this->tenantName(),
            'school_name_hi' => $timetable->school_name_hi,
            'language_mode' => $timetable->language_mode ?: 'bilingual',
            'academic_session' => $timetable->academic_session,
            'days' => $timetable->days,
            'periods' => $timetable->periods,
            'intervals' => $timetable->intervals ?? [],
            'entries' => $entries,
        ]);

        return $this->saveTimetable($request, $timetable, false, true);
    }

    public function edit(Timetable $timetable): Response
    {
        $timetable->loadMissing('entries');

        return Inertia::render('Tenant/Timetables/Create', [
            'form' => $this->editForm($timetable),
            'class_options' => $this->classOptions(),
            'subject_options' => $this->subjectOptions(),
            'teacher_options' => $this->teacherOptions(),
            'submit_url' => route('tenant.timetables.update', $timetable),
            'submit_method' => 'patch',
            'index_url' => route('tenant.timetables.show', $timetable),
            'is_editing' => true,
            'show_entries' => false,
        ]);
    }

    public function fullEdit(Timetable $timetable): Response
    {
        $timetable->loadMissing('entries');

        return Inertia::render('Tenant/Timetables/FullEdit', [
            'form' => $this->editForm($timetable),
            'class_options' => $this->classOptions(),
            'subject_options' => $this->subjectOptions(),
            'teacher_options' => $this->teacherOptions(),
            'submit_url' => route('tenant.timetables.update', $timetable),
            'submit_method' => 'patch',
            'index_url' => route('tenant.timetables.show', $timetable),
            'is_editing' => true,
            'show_entries' => true,
            'full_edit' => true,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        return $this->saveTimetable($request);
    }

    public function update(Request $request, Timetable $timetable): RedirectResponse
    {
        return $this->saveTimetable($request, $timetable);
    }

    public function destroy(Timetable $timetable): RedirectResponse
    {
        $timetable->delete();

        return Redirect::route('tenant.timetables.index')
            ->with('success', 'Timetable deleted successfully.');
    }

    private function saveTimetable(Request $request, ?Timetable $existing = null, bool $replaceEntries = true, bool $replaceMatchingEntries = false): RedirectResponse
    {
        $validated = $request->validate([
            'title_en' => ['required', 'string', 'max:255'],
            'title_hi' => ['nullable', 'string', 'max:255'],
            'school_name_en' => ['required', 'string', 'max:255'],
            'school_name_hi' => ['nullable', 'string', 'max:255'],
            'language_mode' => ['required', Rule::in(['english', 'hindi', 'bilingual'])],
            'academic_session' => ['nullable', 'string', 'max:100'],
            'effective_date' => ['nullable', 'date_format:Y-m-d'],
            'days' => ['required', 'array', 'min:1'],
            'days.*.key' => ['required', 'string', 'max:50'],
            'days.*.label_en' => ['required', 'string', 'max:100'],
            'days.*.label_hi' => ['nullable', 'string', 'max:100'],
            'periods' => ['required', 'array', 'min:1'],
            'periods.*.number' => ['required', 'integer', 'min:1', 'max:20'],
            'periods.*.label_en' => ['required', 'string', 'max:100'],
            'periods.*.label_hi' => ['nullable', 'string', 'max:100'],
            'periods.*.start_time' => ['nullable', 'date_format:H:i'],
            'periods.*.end_time' => ['nullable', 'date_format:H:i'],
            'intervals' => ['nullable', 'array'],
            'intervals.*.after_period' => ['required', 'integer', 'min:1', 'max:20'],
            'intervals.*.label_en' => ['required', 'string', 'max:100'],
            'intervals.*.label_hi' => ['nullable', 'string', 'max:100'],
            'intervals.*.start_time' => ['nullable', 'date_format:H:i'],
            'intervals.*.end_time' => ['nullable', 'date_format:H:i'],
            'entries' => ['sometimes', 'array'],
            'entries.*.class_id' => ['required', 'integer', 'exists:tenant.classes,id'],
            'entries.*.day_key' => ['required', 'string', 'max:50'],
            'entries.*.period_number' => ['required', 'integer', 'min:1', 'max:20'],
            'entries.*.subject_id' => ['nullable', 'integer', 'exists:tenant.subjects,id'],
            'entries.*.teacher_id' => ['nullable', 'integer', 'exists:tenant.staff,id'],
            'entries.*.subject_label_en' => ['nullable', 'string', 'max:255'],
            'entries.*.subject_label_hi' => ['nullable', 'string', 'max:255'],
            'entries.*.teacher_label_en' => ['nullable', 'string', 'max:255'],
            'entries.*.teacher_label_hi' => ['nullable', 'string', 'max:255'],
            'entries.*.notes_en' => ['nullable', 'string'],
            'entries.*.notes_hi' => ['nullable', 'string'],
        ]);

        // The create form may intentionally submit no entries yet. When the
        // request is encoded as form data, an empty array can be omitted
        // entirely, so normalize the validated payload before processing it.
        $validated['entries'] ??= [];

        $days = collect($validated['days'])
            ->map(fn (array $day) => [
                'key' => trim($day['key']),
                'label_en' => trim($day['label_en']),
                'label_hi' => $this->nullableTrim($day['label_hi'] ?? null),
            ])
            ->values();
        $periods = collect($validated['periods'])
            ->map(fn (array $period) => [
                'number' => (int) $period['number'],
                'label_en' => trim($period['label_en']),
                'label_hi' => $this->nullableTrim($period['label_hi'] ?? null),
                'start_time' => $this->nullableTrim($period['start_time'] ?? null),
                'end_time' => $this->nullableTrim($period['end_time'] ?? null),
            ])
            ->sortBy('number')
            ->values();
        $intervals = collect($validated['intervals'] ?? [])
            ->map(fn (array $interval) => [
                'after_period' => (int) $interval['after_period'],
                'label_en' => trim($interval['label_en']),
                'label_hi' => $this->nullableTrim($interval['label_hi'] ?? null),
                'start_time' => $this->nullableTrim($interval['start_time'] ?? null),
                'end_time' => $this->nullableTrim($interval['end_time'] ?? null),
            ])
            ->sortBy('after_period')
            ->values();

        $dayMap = $days->keyBy('key');
        $periodMap = $periods->keyBy('number');
        $classes = SchoolClass::query()->get()->keyBy('id');
        $subjects = Subject::query()->get()->keyBy('id');
        $teachers = Staff::query()->get()->keyBy('id');

        if ($dayMap->count() !== $days->count()) {
            return Redirect::back()->withErrors([
                'days' => 'Each weekday key must be unique.',
            ])->withInput();
        }

        if ($periodMap->count() !== $periods->count()) {
            return Redirect::back()->withErrors([
                'periods' => 'Each period number must be unique.',
            ])->withInput();
        }

        $combinations = [];
        foreach ($validated['entries'] as $entryIndex => $entry) {
            if (! $dayMap->has($entry['day_key'])) {
                return Redirect::back()->withErrors([
                    "entries.$entryIndex.day_key" => 'Selected day is not available in this timetable.',
                ])->withInput();
            }

            if (! $periodMap->has((int) $entry['period_number'])) {
                return Redirect::back()->withErrors([
                    "entries.$entryIndex.period_number" => 'Selected period is not available in this timetable.',
                ])->withInput();
            }

            if (($entry['subject_id'] ?? null) === null && $this->nullableTrim($entry['subject_label_en'] ?? null) === null && $this->nullableTrim($entry['subject_label_hi'] ?? null) === null) {
                return Redirect::back()->withErrors([
                    "entries.$entryIndex.subject_label_en" => 'Select a subject or enter a subject label.',
                ])->withInput();
            }

            if (($entry['teacher_id'] ?? null) === null && $this->nullableTrim($entry['teacher_label_en'] ?? null) === null && $this->nullableTrim($entry['teacher_label_hi'] ?? null) === null) {
                return Redirect::back()->withErrors([
                    "entries.$entryIndex.teacher_label_en" => 'Select a teacher or enter a teacher label.',
                ])->withInput();
            }

            $combinationKey = implode('|', [
                $entry['class_id'] ?? 'manual-'.$entryIndex,
                $entry['day_key'],
                (int) $entry['period_number'],
            ]);

            if (in_array($combinationKey, $combinations, true)) {
                return Redirect::back()->withErrors([
                    "entries.$entryIndex.period_number" => 'Duplicate class, day, and period combination found.',
                ])->withInput();
            }

            $combinations[] = $combinationKey;
        }

        $timetable = DB::transaction(function () use ($validated, $request, $days, $periods, $intervals, $dayMap, $periodMap, $classes, $subjects, $teachers, $existing, $replaceEntries, $replaceMatchingEntries): Timetable {
            $userId = $request->user('tenant')?->id;
            $languageMode = $validated['language_mode'];

            $attributes = [
                'title' => $this->primaryCopy($validated['title_en'], $validated['title_hi'] ?? null, $languageMode),
                'title_en' => trim($validated['title_en']),
                'title_hi' => $this->nullableTrim($validated['title_hi'] ?? null),
                'school_name_en' => trim($validated['school_name_en']),
                'school_name_hi' => $this->nullableTrim($validated['school_name_hi'] ?? null),
                'language_mode' => $languageMode,
                'academic_session' => $this->nullableTrim($validated['academic_session'] ?? null),
                'effective_date' => $validated['effective_date'] ?? null,
                'days' => $days->all(),
                'periods' => $periods->all(),
                'intervals' => $intervals->all(),
                'updated_by' => $userId,
            ];

            $timetable = $existing ?? new Timetable;
            if (! $existing) {
                $attributes['created_by'] = $userId;
            }
            $timetable->fill($attributes);
            $timetable->save();
            if ($replaceEntries) {
                $timetable->entries()->delete();
            }

            if ($replaceMatchingEntries && $existing) {
                foreach ($validated['entries'] as $entry) {
                    $timetable->entries()
                        ->where('class_id', (int) $entry['class_id'])
                        ->where('day_key', $entry['day_key'])
                        ->where('period_number', (int) $entry['period_number'])
                        ->delete();
                }
            }

            $sortOrder = $replaceEntries ? 0 : ((int) $timetable->entries()->max('sort_order'));

            foreach ($validated['entries'] as $index => $entry) {
                $class = ($entry['class_id'] ?? null) ? $classes->get((int) $entry['class_id']) : null;
                $subject = ($entry['subject_id'] ?? null) ? $subjects->get((int) $entry['subject_id']) : null;
                $teacher = ($entry['teacher_id'] ?? null) ? $teachers->get((int) $entry['teacher_id']) : null;
                $day = $dayMap->get($entry['day_key']);
                $period = $periodMap->get((int) $entry['period_number']);
                // When an existing assignment is edited, its old labels are
                // still posted by the form. Prefer the newly selected record
                // so the preview reflects the changed subject/teacher.
                $subjectLabelEn = $subject
                    ? ($subject->name_en ?? $subject->name)
                    : $this->nullableTrim($entry['subject_label_en'] ?? null);
                $subjectLabelHi = $subject
                    ? $subject->name_hi
                    : $this->nullableTrim($entry['subject_label_hi'] ?? null);
                $teacherLabelEn = $teacher
                    ? $teacher->name
                    : $this->nullableTrim($entry['teacher_label_en'] ?? null);
                $teacherLabelHi = $teacher
                    ? null
                    : $this->nullableTrim($entry['teacher_label_hi'] ?? null);

                $timetable->entries()->create([
                    'class_id' => $class?->id,
                    'class_label' => $this->classLabel($class),
                    'class_label_en' => $this->classLabel($class, 'en'),
                    'class_label_hi' => $this->classLabel($class, 'hi'),
                    'day_key' => $day['key'],
                    'day_label_en' => $day['label_en'],
                    'day_label_hi' => $day['label_hi'],
                    'period_number' => $period['number'],
                    'period_label_en' => $period['label_en'],
                    'period_label_hi' => $period['label_hi'],
                    'start_time' => $period['start_time'],
                    'end_time' => $period['end_time'],
                    'subject_id' => $subject?->id,
                    'subject_label' => $this->primaryCopy($subjectLabelEn, $subjectLabelHi, $languageMode),
                    'subject_label_en' => $subjectLabelEn,
                    'subject_label_hi' => $subjectLabelHi,
                    'teacher_id' => $teacher?->id,
                    'teacher_label' => $this->primaryCopy($teacherLabelEn, $teacherLabelHi, $languageMode),
                    'teacher_label_en' => $teacherLabelEn,
                    'teacher_label_hi' => $teacherLabelHi,
                    'notes_en' => $this->nullableTrim($entry['notes_en'] ?? null),
                    'notes_hi' => $this->nullableTrim($entry['notes_hi'] ?? null),
                    'sort_order' => $sortOrder + $index + 1,
                ]);
            }

            return $timetable;
        });

        return Redirect::route('tenant.timetables.show', $timetable)
            ->with('success', $existing ? 'Timetable updated successfully.' : 'Timetable generated successfully.');
    }

    public function show(Request $request, Timetable $timetable): Response
    {
        return Inertia::render('Tenant/Timetables/Show', [
            'timetable' => $this->timetablePayload($timetable),
            'index_url' => route('tenant.timetables.index'),
            'edit_url' => $this->canManage($request) ? route('tenant.timetables.full-edit', $timetable) : null,
            'pdf_url' => route('tenant.timetables.pdf', $timetable),
            'excel_url' => route('tenant.timetables.excel', $timetable),
            'word_url' => route('tenant.timetables.word', $timetable),
        ]);
    }

    public function excel(Request $request, Timetable $timetable, TimetableExportService $exportService): HttpResponse
    {
        $payload = $this->prepareExportPayload($request, $timetable);
        $fileName = str($payload['title'] ?: 'school-timetable')->slug('-')->append('.xlsx')->toString();
        $binary = $exportService->generateXlsx($payload);

        return response($binary, 200, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition' => 'attachment; filename="'.$fileName.'"',
        ]);
    }

    public function word(Request $request, Timetable $timetable, TimetableExportService $exportService): HttpResponse
    {
        $payload = $this->prepareExportPayload($request, $timetable);
        $fileName = str($payload['title'] ?: 'school-timetable')->slug('-')->append('.docx')->toString();
        $binary = $exportService->generateDocx($payload);

        return response($binary, 200, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition' => 'attachment; filename="'.$fileName.'"',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    protected function prepareExportPayload(Request $request, Timetable $timetable): array
    {
        $payload = $this->timetablePayload($timetable);
        $printLanguage = in_array($request->query('language'), ['english', 'hindi', 'bilingual'], true)
            ? $request->query('language')
            : $timetable->language_mode;
        $requestedType = (string) $request->query('type', 'class');
        $printType = match ($requestedType) {
            'class_legal' => 'class',
            'teacher_legal' => 'teacher',
            'class_per_page', 'teacher' => $requestedType,
            default => 'class',
        };
        $printOrientation = in_array($request->query('orientation'), ['portrait', 'landscape'], true)
            ? $request->query('orientation')
            : 'landscape';
        $printPaper = in_array($request->query('paper'), ['A4', 'Legal'], true)
            ? $request->query('paper')
            : 'A4';
        $payload['print_language'] = $printLanguage;
        $payload['print_type'] = $printType;
        $payload['print_orientation'] = $printOrientation;
        $payload['print_paper'] = in_array($requestedType, ['class_legal', 'teacher_legal'], true)
            ? 'Legal'
            : $printPaper;
        $payload['print_rows'] = $printType === 'teacher'
            ? $payload['teacher_rows']
            : $payload['class_rows'];

        return $payload;
    }

    public function pdf(Request $request, Timetable $timetable): HttpResponse
    {
        $payload = $this->prepareExportPayload($request, $timetable);
        $printType = $payload['print_type'];
        $printOrientation = $payload['print_orientation'];
        $printPaper = in_array($request->query('paper'), ['A4', 'Legal'], true)
            ? $request->query('paper')
            : 'A4';
        $fileName = str($payload['title'] ?: 'school-timetable')->slug('-')->append('.pdf')->toString();
        $html = view('tenant.timetables.pdf', [
            'timetable' => $payload,
        ])->render();

        $defaultConfig = (new ConfigVariables())->getDefaults();
        $fontDirs = $defaultConfig['fontDir'];
        $customFontDirs = array_values(array_filter([
            realpath(storage_path('fonts')),
            realpath(resource_path('fonts')),
            '/usr/share/fonts/truetype/lohit-devanagari',
            '/usr/share/fonts/truetype/samyak',
        ]));

        $defaultFontConfig = (new FontVariables())->getDefaults();
        $fontData = $defaultFontConfig['fontdata'];

        $mpdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => $printPaper.'-'.($printOrientation === 'landscape' ? 'L' : 'P'),
            'margin_left' => in_array($printType, ['class', 'teacher'], true) && $printPaper === 'Legal' ? 4 : 10,
            'margin_right' => in_array($printType, ['class', 'teacher'], true) && $printPaper === 'Legal' ? 4 : 10,
            'margin_top' => in_array($printType, ['class', 'teacher'], true) && $printPaper === 'Legal' ? 4 : 10,
            'margin_bottom' => in_array($printType, ['class', 'teacher'], true) && $printPaper === 'Legal' ? 4 : 10,
            'tempDir' => storage_path('app/mpdf'),
            'fontDir' => array_merge($fontDirs, $customFontDirs),
            'fontdata' => $fontData + [
                'lohitdevanagari' => [
                    'R' => 'Lohit-Devanagari.ttf',
                    'useOTL' => 0xFF,
                    'useKashida' => 75,
                ],
            ],
            'default_font' => 'lohitdevanagari',
            'autoScriptToLang' => true,
            'autoLangToFont' => true,
        ]);

        MpdfHtmlWriter::writeInChunks($mpdf, $html);

        return response($mpdf->Output($fileName, 'S'), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
    }

    protected function editForm(Timetable $timetable): array
    {
        $days = collect($timetable->days ?? []);
        $entries = $timetable->entries
            ->groupBy(fn (TimetableEntry $entry) => implode('|', [
                $entry->class_id,
                $entry->period_number,
                $entry->subject_id,
                $entry->subject_label_en,
                $entry->subject_label_hi,
                $entry->teacher_id,
                $entry->teacher_label_en,
                $entry->teacher_label_hi,
                $entry->notes_en,
                $entry->notes_hi,
            ]))
            ->map(function (Collection $group) use ($days): array {
                /** @var TimetableEntry $entry */
                $entry = $group->first();

                return [
                    'class_id' => (string) $entry->class_id,
                    'class_name' => (string) ($entry->class_label_en ?? $entry->class_label ?? ''),
                    'section' => '',
                    'day_keys' => $group
                        ->sortBy(fn (TimetableEntry $item) => $days->search(fn (array $day) => $day['key'] === $item->day_key))
                        ->pluck('day_key')
                        ->values()
                        ->all(),
                    'period_number' => (string) $entry->period_number,
                    'subject_id' => (string) ($entry->subject_id ?? ''),
                    'teacher_id' => (string) ($entry->teacher_id ?? ''),
                    'subject_label_en' => (string) ($entry->subject_label_en ?? ''),
                    'subject_label_hi' => (string) ($entry->subject_label_hi ?? ''),
                    'teacher_label_en' => (string) ($entry->teacher_label_en ?? ''),
                    'teacher_label_hi' => (string) ($entry->teacher_label_hi ?? ''),
                    'notes_en' => (string) ($entry->notes_en ?? ''),
                    'notes_hi' => (string) ($entry->notes_hi ?? ''),
                ];
            })
            ->values()
            ->all();

        return [
            'title_en' => (string) ($timetable->title_en ?? ''),
            'title_hi' => (string) ($timetable->title_hi ?? ''),
            'school_name_en' => (string) ($timetable->school_name_en ?? $this->tenantName()),
            'school_name_hi' => (string) ($timetable->school_name_hi ?? ''),
            'language_mode' => $timetable->language_mode,
            'academic_session' => (string) ($timetable->academic_session ?? ''),
            'effective_date' => $timetable->effective_date?->format('Y-m-d') ?? '2026-04-01',
            'days' => $days->map(fn (array $day) => [
                'key' => (string) ($day['key'] ?? ''),
                'label_en' => (string) ($day['label_en'] ?? ''),
                'label_hi' => (string) ($day['label_hi'] ?? ''),
            ])->values()->all(),
            'periods' => collect($timetable->periods ?? [])->map(fn (array $period) => [
                'number' => (string) ($period['number'] ?? ''),
                'label_en' => (string) ($period['label_en'] ?? ''),
                'label_hi' => (string) ($period['label_hi'] ?? ''),
                'start_time' => (string) ($period['start_time'] ?? ''),
                'end_time' => (string) ($period['end_time'] ?? ''),
            ])->values()->all(),
            'intervals' => collect($timetable->intervals ?: $this->defaultIntervals())->map(fn (array $interval) => [
                'after_period' => (string) ($interval['after_period'] ?? ''),
                'label_en' => (string) ($interval['label_en'] ?? ''),
                'label_hi' => (string) ($interval['label_hi'] ?? ''),
                'start_time' => (string) ($interval['start_time'] ?? ''),
                'end_time' => (string) ($interval['end_time'] ?? ''),
            ])->values()->all(),
            'entries' => $entries,
        ];
    }

    protected function blankForm(): array
    {
        return [
            'title_en' => 'School Time Table',
            'title_hi' => 'विद्यालय समय सारणी',
            'school_name_en' => $this->tenantName(),
            'school_name_hi' => '',
            'language_mode' => 'bilingual',
            'academic_session' => now()->format('Y').'-'.now()->addYear()->format('y'),
            'effective_date' => '2026-04-01',
            'timetable_id' => '',
            'days' => [
                ['key' => 'monday', 'label_en' => 'Monday', 'label_hi' => 'सोमवार'],
                ['key' => 'tuesday', 'label_en' => 'Tuesday', 'label_hi' => 'मंगलवार'],
                ['key' => 'wednesday', 'label_en' => 'Wednesday', 'label_hi' => 'बुधवार'],
                ['key' => 'thursday', 'label_en' => 'Thursday', 'label_hi' => 'गुरुवार'],
                ['key' => 'friday', 'label_en' => 'Friday', 'label_hi' => 'शुक्रवार'],
                ['key' => 'saturday', 'label_en' => 'Saturday', 'label_hi' => 'शनिवार'],
            ],
            'periods' => collect(range(1, 8))->map(fn (int $number) => [
                'number' => (string) $number,
                'label_en' => 'Period '.$number,
                'label_hi' => 'पीरियड '.$number,
                'start_time' => '',
                'end_time' => '',
            ])->all(),
            'intervals' => [[
                'after_period' => '4',
                'label_en' => 'Lunch Break',
                'label_hi' => 'दोपहर का भोजन',
                'start_time' => '',
                'end_time' => '',
            ]],
            'entries' => [],
        ];
    }

    protected function classwiseFormEntries(Timetable $timetable): array
    {
        $days = collect($timetable->days ?? []);

        return $timetable->entries
            ->filter(fn (TimetableEntry $entry): bool => $entry->class_id !== null)
            ->groupBy(fn (TimetableEntry $entry): string => implode('|', [
                $entry->class_id,
                $entry->period_number,
                $entry->subject_id ?? '',
                $entry->teacher_id ?? '',
            ]))
            ->map(function (Collection $group) use ($days): array {
                /** @var TimetableEntry $first */
                $first = $group->first();

                return [
                    'class_id' => (string) $first->class_id,
                    'class_name' => (string) ($first->class_label_en ?? $first->class_label ?? ''),
                    'section' => '',
                    'period_number' => (string) $first->period_number,
                    'day_keys' => $group
                        ->sortBy(fn (TimetableEntry $entry) => $days->search(fn (array $day): bool => $day['key'] === $entry->day_key))
                        ->pluck('day_key')
                        ->filter()
                        ->unique()
                        ->values()
                        ->all(),
                    'subject_id' => (string) ($first->subject_id ?? ''),
                    'teacher_id' => (string) ($first->teacher_id ?? ''),
                ];
            })
            ->values()
            ->all();
    }

    protected function classOptions(): array
    {
        return SchoolClass::query()
            ->orderByRaw(SchoolClassCatalog::numericOrderCase())
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
            ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
            ->get()
            ->map(fn (SchoolClass $class) => [
                'id' => $class->id,
                'name' => (string) ($class->name_en ?? $class->name),
                'section' => (string) ($class->section_en ?? $class->section ?? ''),
                'label_en' => $this->classLabel($class, 'en'),
                'label_hi' => $this->classLabel($class, 'hi'),
            ])
            ->values()
            ->all();
    }

    protected function subjectOptions(): array
    {
        return Subject::query()
            ->orderBy('name_en')
            ->get()
            ->map(fn (Subject $subject) => [
                'id' => $subject->id,
                'class_id' => $subject->class_id,
                'label_en' => $subject->name_en ?? $subject->name,
                'label_hi' => $subject->name_hi,
            ])
            ->unique(fn (array $subject): string => implode('|', [
                mb_strtolower(trim((string) $subject['label_en'])),
                mb_strtolower(trim((string) ($subject['label_hi'] ?? ''))),
            ]))
            ->values()
            ->all();
    }

    protected function teacherOptions(): array
    {
        return Staff::query()
            ->orderBy('name')
            ->get()
            ->map(fn (Staff $teacher) => [
                'id' => $teacher->id,
                'label_en' => $teacher->name,
                'label_hi' => null,
            ])
            ->values()
            ->all();
    }

    protected function timetablePayload(Timetable $timetable): array
    {
        $timetable->loadMissing('entries');
        $entries = $timetable->entries
            ->sortBy(fn (TimetableEntry $entry) => sprintf(
                '%06d|%s|%s|%06d',
                $entry->sort_order,
                $entry->class_label_en ?? $entry->class_label ?? '',
                $entry->day_key,
                $entry->period_number
            ))
            ->values();
        $subjectLabels = Subject::query()
            ->whereIn('id', $entries->pluck('subject_id')->filter()->unique())
            ->get()
            ->keyBy('id');
        $teacherLabels = Staff::query()
            ->whereIn('id', $entries->pluck('teacher_id')->filter()->unique())
            ->get()
            ->keyBy('id');
        $entries->each(function (TimetableEntry $entry) use ($subjectLabels, $teacherLabels): void {
            $subject = $entry->subject_id ? $subjectLabels->get($entry->subject_id) : null;
            $teacher = $entry->teacher_id ? $teacherLabels->get($entry->teacher_id) : null;

            if ($subject) {
                $entry->subject_label_en = $entry->subject_label_en ?: ($subject->name_en ?? $subject->name);
                $entry->subject_label_hi = $entry->subject_label_hi ?: $subject->name_hi;
            }

            if ($teacher) {
                $entry->teacher_label_en = $entry->teacher_label_en ?: $teacher->name;
                $entry->teacher_post = $teacher->post;
            }
        });
        $days = collect($timetable->days ?? []);
        $periods = collect($timetable->periods ?? [])->sortBy('number')->values();
        $classLabels = $entries->map(fn (TimetableEntry $entry): string => trim((string) ($entry->class_label_en ?: $entry->class_label)))->filter()->unique();
        $sectionCounts = $classLabels->groupBy(fn (string $label): string => $this->classBaseLabel($label))->map->count()->all();
        $classTeachers = SchoolClass::query()->with('classTeacher.staff')
            ->whereIn('id', $entries->pluck('class_id')->filter()->unique())
            ->get()->keyBy('id');
        $classGroups = SchoolClass::query()
            ->whereIn('id', $entries->pluck('class_id')->filter()->unique())
            ->get(['id', 'merge_group_id'])
            ->mapWithKeys(fn (SchoolClass $class): array => [
                $class->id => $class->merge_group_id ?: 'class-'.$class->id,
            ]);
        $dayTables = $days->map(function (array $day) use ($entries, $periods, $sectionCounts, $classTeachers, $classGroups) {
            $dayEntries = $entries->where('day_key', $day['key'])->values();
            $classes = $dayEntries
                ->groupBy(fn (TimetableEntry $entry) => $classGroups->get($entry->class_id) ?: $entry->class_label_en ?: $entry->class_label ?: 'class-'.$entry->id)
                ->map(function (Collection $classEntries) use ($periods, $sectionCounts, $classTeachers) {
                    /** @var TimetableEntry $first */
                    $first = $classEntries->first();
                    $cells = $periods->map(function (array $period) use ($classEntries) {
                        /** @var TimetableEntry|null $entry */
                        $entry = $classEntries->firstWhere('period_number', (int) $period['number']);

                        return [
                            'period_number' => (int) $period['number'],
                            'subject_en' => $entry?->subject_label_en,
                            'subject_hi' => $entry?->subject_label_hi,
                            'teacher_en' => $entry?->teacher_label_en,
                            'teacher_hi' => $entry?->teacher_label_hi,
                            'notes_en' => $entry?->notes_en,
                            'notes_hi' => $entry?->notes_hi,
                            'has_entry' => $entry !== null,
                        ];
                    })->values()->all();

                    $classLabelEn = $classEntries->pluck('class_label_en')->filter()->map(fn (string $label): string => $this->compactClassLabel($label))->unique()->implode(',');
                    $classLabelHi = $classEntries->pluck('class_label_hi')->filter()->map(fn (string $label): string => $this->compactClassLabel($label))->unique()->implode(',');
                    $classTeacher = $classTeachers->get($first->class_id)?->classTeacher?->staff;
                    return [
                        'class_en' => $classLabelEn,
                        'class_hi' => $classLabelHi ?: null,
                        'class_teacher_en' => $classTeacher?->name,
                        'class_teacher_hi' => $classTeacher?->name,
                        'cells' => $cells,
                    ];
                })
                ->sortBy(fn (array $row): string => $this->classRowSortKey($row['class_en'] ?? null))
                ->values()
                ->all();

            return [
                'key' => $day['key'],
                'label_en' => $day['label_en'],
                'label_hi' => $day['label_hi'] ?? null,
                'rows' => $classes,
            ];
        })->values()->all();

        $classRows = $entries
            ->groupBy(fn (TimetableEntry $entry) => $classGroups->get($entry->class_id) ?: $entry->class_label_en ?: $entry->class_label ?: 'class-'.$entry->id)
            ->map(function (Collection $classEntries) use ($periods, $days, $sectionCounts, $classTeachers) {
                /** @var TimetableEntry $first */
                $first = $classEntries->first();
                $cells = $periods->map(function (array $period) use ($classEntries, $days) {
                    $periodEntries = $this->groupedPeriodEntries(
                        $classEntries->where('period_number', (int) $period['number']),
                        $days,
                    );

                    return [
                        'period_number' => (int) $period['number'],
                        'entries' => $periodEntries,
                    ];
                })->values()->all();

                $classLabelEn = $classEntries->pluck('class_label_en')->filter()->map(fn (string $label): string => $this->compactClassLabel($label))->unique()->implode(',');
                $classLabelHi = $classEntries->pluck('class_label_hi')->filter()->map(fn (string $label): string => $this->compactClassLabel($label))->unique()->implode(',');
                $classTeacher = $classTeachers->get($first->class_id)?->classTeacher?->staff;
                return [
                    'class_en' => $classLabelEn,
                    'class_hi' => $classLabelHi ?: null,
                    'class_teacher_en' => $classTeacher?->name,
                    'class_teacher_hi' => $classTeacher?->name,
                    'cells' => $cells,
                ];
            })
            ->sortBy(fn (array $row): string => $this->classRowSortKey($row['class_en'] ?? null))
            ->values()
            ->all();

        $teacherRows = $entries
            ->groupBy(fn (TimetableEntry $entry) => $entry->teacher_id ?: $entry->teacher_label_en ?: $entry->teacher_label ?: 'teacher-'.$entry->id)
            ->map(function (Collection $teacherEntries) use ($periods, $days, $teacherLabels, $classGroups) {
                /** @var TimetableEntry $first */
                $first = $teacherEntries->first();
                $teacher = $first->teacher_id ? $teacherLabels->get($first->teacher_id) : null;
                $cells = $periods->map(function (array $period) use ($teacherEntries, $days, $classGroups) {
                    $periodEntries = $this->groupedTeacherPeriodEntries(
                        $teacherEntries->where('period_number', (int) $period['number']),
                        $days,
                        $classGroups,
                    );

                    return [
                        'period_number' => (int) $period['number'],
                        'entries' => $periodEntries,
                    ];
                })->values()->all();

                return [
                    'class_en' => $first->teacher_label_en ?: $first->teacher_label,
                    'class_hi' => $first->teacher_label_hi,
                    'post_order' => $this->teacherPostOrder($teacher?->post),
                    'cells' => $cells,
                ];
            })
            ->sortBy(fn (array $row): string => str_pad((string) $row['post_order'], 3, '0', STR_PAD_LEFT).'|'.mb_strtolower(trim((string) ($row['class_en'] ?? ''))))
            ->values()
            ->all();

        $teacherLegend = $entries
            ->filter(fn (TimetableEntry $entry): bool => filled($entry->teacher_label_en))
            ->map(fn (TimetableEntry $entry): array => [
                'short' => $this->teacherShortName($entry->teacher_label_en),
                'name' => $entry->teacher_label_en,
                'post_order' => $this->teacherPostOrder($entry->teacher_post ?? null),
            ])
            ->unique('short')
            ->sortBy(['post_order', 'name'])
            ->values()
            ->all();

        $tenant = tenant();
        $tenantData = is_object($tenant) && property_exists($tenant, 'data') && is_array($tenant->data)
            ? $tenant->data
            : [];

        return [
            'id' => $timetable->id,
            'title' => $this->displayText($timetable->title_en, $timetable->title_hi, $timetable->title),
            'title_en' => $timetable->title_en,
            'title_hi' => $timetable->title_hi,
            'school_name_en' => $timetable->school_name_en ?: $this->tenantName(),
            'school_name_hi' => $timetable->school_name_hi,
            'language_mode' => $timetable->language_mode,
            'academic_session' => $timetable->academic_session,
            'school_name' => $timetable->school_name_en ?: ($tenantData['name'] ?? (is_object($tenant) ? ($tenant->id ?? null) : null) ?? config('app.name')),
            'school_name_en' => $timetable->school_name_en ?: ($tenantData['name'] ?? config('app.name')),
            'school_name_hi' => $timetable->school_name_hi,
            'periods' => $periods->map(fn (array $period) => [
                'number' => (int) $period['number'],
                'label_en' => $period['label_en'],
                'label_hi' => $period['label_hi'] ?? null,
                'time_range' => trim(implode(' - ', array_filter([$period['start_time'] ?? null, $period['end_time'] ?? null]))) ?: null,
            ])->all(),
            'intervals' => collect($timetable->intervals ?: $this->defaultIntervals())->map(fn (array $interval) => [
                'after_period' => (int) ($interval['after_period'] ?? 0),
                'label_en' => $interval['label_en'] ?? null,
                'label_hi' => $interval['label_hi'] ?? null,
                'start_time' => $interval['start_time'] ?? null,
                'end_time' => $interval['end_time'] ?? null,
            ])->values()->all(),
            'day_tables' => $dayTables,
            'class_rows' => $classRows,
            'teacher_rows' => $teacherRows,
            'teacher_legend' => $teacherLegend,
            'entries' => $entries->map(fn (TimetableEntry $entry) => [
                'class_en' => $entry->class_label_en,
                'class_hi' => $entry->class_label_hi,
                'subject_en' => $entry->subject_label_en,
                'subject_hi' => $entry->subject_label_hi,
                'teacher_en' => $entry->teacher_label_en,
                'teacher_hi' => $entry->teacher_label_hi,
            ])->values()->all(),
            'created_at' => $timetable->created_at?->format('d M Y h:i A'),
            'effective_date' => $timetable->effective_date?->format('d-m-Y'),
        ];
    }

    protected function groupedPeriodEntries(Collection $entries, Collection $days): array
    {
        $orderedEntries = $entries
            ->unique(fn (TimetableEntry $entry): string => implode('|', [
                $entry->day_key,
                $entry->subject_label_en,
                $entry->subject_label_hi,
                $entry->teacher_label_en,
                $entry->teacher_label_hi,
            ]))
            ->sortBy(fn (TimetableEntry $entry) => $days->search(fn (array $day) => $day['key'] === $entry->day_key))
            ->map(fn (TimetableEntry $entry) => [
                '_day_index' => $days->search(fn (array $day) => $day['key'] === $entry->day_key),
                'day_number' => $days->search(fn (array $day) => $day['key'] === $entry->day_key) + 1,
                'day_number' => $days->search(fn (array $day) => $day['key'] === $entry->day_key) + 1,
                'day_en' => $entry->day_label_en,
                'day_hi' => $entry->day_label_hi,
                'subject_en' => $entry->subject_label_en,
                'subject_hi' => $entry->subject_label_hi,
                'teacher_en' => $entry->teacher_label_en,
                'teacher_hi' => $entry->teacher_label_hi,
                'teacher_short' => $this->teacherShortName($entry->teacher_label_en ?: $entry->teacher_label),
                'teacher_post_order' => $this->teacherPostOrder($entry->teacher_post ?? null),
            ])
            ->values();

        $groups = [];

        foreach ($orderedEntries as $entry) {
            $lastIndex = count($groups) - 1;
            $last = $groups[$lastIndex] ?? null;
            $sameAssignment = $last
                && $last['subject_en'] === $entry['subject_en']
                && $last['subject_hi'] === $entry['subject_hi']
                && $last['teacher_en'] === $entry['teacher_en']
                && $last['teacher_hi'] === $entry['teacher_hi']
                && $entry['_day_index'] === $last['_day_end_index'] + 1;

            if ($sameAssignment) {
                $last['day_en'] = $last['_day_start_en'].' - '.$entry['day_en'];
                $last['day_number'] = $last['_day_start_number'].'-'.$entry['day_number'];
                $last['day_hi'] = $last['_day_start_hi'] && $entry['day_hi']
                    ? $last['_day_start_hi'].' - '.$entry['day_hi']
                    : null;
                $last['_day_end_index'] = $entry['_day_index'];
                $groups[$lastIndex] = $last;
                continue;
            }

            $groups[] = [
                ...$entry,
                '_day_start_en' => $entry['day_en'],
                '_day_start_hi' => $entry['day_hi'],
                '_day_start_number' => $entry['day_number'],
                '_day_end_index' => $entry['_day_index'],
            ];
        }

        return collect($groups)
            ->map(fn (array $entry) => collect($entry)->except([
                '_day_index',
                '_day_start_en',
                '_day_start_hi',
                '_day_start_number',
                '_day_end_index',
            ])->all())
            ->values()
            ->all();
    }

    protected function groupedTeacherPeriodEntries(Collection $entries, Collection $days, Collection $classGroups): array
    {
        return $entries
            ->map(fn (TimetableEntry $entry) => [
                '_day_index' => $days->search(fn (array $day) => $day['key'] === $entry->day_key),
                'day_en' => $entry->day_label_en,
                'day_hi' => $entry->day_label_hi,
                'class_en' => $entry->class_label_en ?: $entry->class_label,
                'class_hi' => $entry->class_label_hi,
                'subject_en' => $entry->subject_label_en,
                'subject_hi' => $entry->subject_label_hi,
                'teacher_en' => $entry->teacher_label_en,
                'teacher_hi' => $entry->teacher_label_hi,
                'teacher_short' => $this->teacherShortName($entry->teacher_label_en ?: $entry->teacher_label),
                'teacher_post_order' => $this->teacherPostOrder($entry->teacher_post ?? null),
            ])
            ->groupBy(fn (array $entry): string => implode('|', [
                $classGroups->get($entries->firstWhere('class_label_en', $entry['class_en'])?->class_id) ?: $entry['class_en'],
                $entry['subject_en'],
                $entry['subject_hi'],
                $entry['teacher_en'],
                $entry['teacher_hi'],
            ]))
            ->map(function (Collection $group): array {
                $orderedGroup = $group->sortBy('_day_index')->values();
                $first = $orderedGroup->first();
                $dayGroups = [];

                foreach ($orderedGroup->unique('_day_index') as $day) {
                    $dayNumber = ((int) $day['_day_index']) + 1;
                    $lastGroupIndex = count($dayGroups) - 1;
                    if ($lastGroupIndex >= 0 && $day['_day_index'] === $dayGroups[$lastGroupIndex]['end_index'] + 1) {
                        $dayGroups[$lastGroupIndex]['end_en'] = $day['day_en'];
                        $dayGroups[$lastGroupIndex]['end_hi'] = $day['day_hi'];
                        $dayGroups[$lastGroupIndex]['end_number'] = $dayNumber;
                        $dayGroups[$lastGroupIndex]['end_index'] = $day['_day_index'];
                    } else {
                        $dayGroups[] = [
                            'start_en' => $day['day_en'],
                            'start_hi' => $day['day_hi'],
                            'end_en' => $day['day_en'],
                            'end_hi' => $day['day_hi'],
                            'start_number' => $dayNumber,
                            'end_number' => $dayNumber,
                            'end_index' => $day['_day_index'],
                        ];
                    }
                }

                $first['day_en'] = collect($dayGroups)
                    ->map(fn (array $range): string => $this->shortDay($range['start_en']) === $this->shortDay($range['end_en'])
                        ? $this->shortDay($range['start_en'])
                        : $this->shortDay($range['start_en']).' - '.$this->shortDay($range['end_en']))
                    ->implode(', ');
                $first['day_hi'] = collect($dayGroups)
                    ->map(fn (array $range): string => $range['start_hi'] === $range['end_hi']
                        ? (string) $range['start_hi']
                        : $range['start_hi'].' - '.$range['end_hi'])
                    ->implode(', ');
                $first['day_number'] = collect($dayGroups)
                    ->map(fn (array $range): string => $range['start_number'] === $range['end_number']
                        ? (string) $range['start_number']
                        : $range['start_number'].'-'.$range['end_number'])
                    ->implode(', ');
                $first['class_en'] = $orderedGroup->pluck('class_en')->filter()->map(fn (string $label): string => $this->compactClassLabel($label))->unique()->implode(',');
                $first['class_hi'] = $orderedGroup->pluck('class_hi')->filter()->map(fn (string $label): string => $this->compactClassLabel($label))->unique()->implode(',');
                // Keep the first weekday index for chronological sorting. Sorting
                // the rendered labels would put Thu before Wed alphabetically.
                $first['_first_day_index'] = $orderedGroup->min('_day_index');

                return collect($first)->except('_day_index')->all();
            })
            ->sortBy([
                ['_first_day_index', 'asc'],
                ['class_en', 'asc'],
                ['subject_en', 'asc'],
            ])
            ->map(fn (array $entry) => collect($entry)->except('_first_day_index')->all())
            ->values()
            ->all();
    }

    protected function shortDay(?string $day): string
    {
        return match (mb_strtolower((string) $day)) {
            'monday' => 'Mon',
            'tuesday' => 'Tue',
            'wednesday' => 'Wed',
            'thursday' => 'Thu',
            'friday' => 'Fri',
            'saturday' => 'Sat',
            'sunday' => 'Sun',
            default => mb_substr((string) $day, 0, 3),
        };
    }

    protected function classLabel(?SchoolClass $class, string $language = 'primary'): ?string
    {
        if (! $class) {
            return null;
        }

        $name = $language === 'hi'
            ? ($class->name_hi ?: $class->name_en ?: $class->name)
            : ($class->name_en ?: $class->name_hi ?: $class->name);
        $section = $language === 'hi'
            ? ($class->section_hi ?: $class->section_en ?: $class->section)
            : ($class->section_en ?: $class->section_hi ?: $class->section);

        return collect([$name, $section])->filter()->join(' - ');
    }

    protected function classBaseLabel(?string $label): string
    {
        return trim((string) preg_replace('/\s*[-–—]\s*[^-–—]+$/u', '', trim((string) $label)));
    }

    protected function compactClassLabel(?string $label): string
    {
        return (string) preg_replace('/\s*[-–—]\s*/u', '-', trim((string) $label));
    }

    protected function teacherShortName(?string $name): string
    {
        $normalizedName = mb_strtolower(trim((string) $name));

        if ($normalizedName === 'radha kumari') {
            return 'RDK';
        }

        if ($normalizedName === 'rajesh kumar') {
            return 'RK';
        }

        $words = preg_split('/\s+/u', trim((string) $name), -1, PREG_SPLIT_NO_EMPTY);

        if (! $words) {
            return '';
        }

        return mb_strtoupper(collect($words)->map(fn (string $word): string => mb_substr($word, 0, 1))->implode(''));
    }

    protected function classDisplayLabel(?string $label, array $sectionCounts): string
    {
        $label = trim((string) $label);
        $baseLabel = $this->classBaseLabel($label);
        return ($sectionCounts[$baseLabel] ?? 1) === 1 ? $baseLabel : $label;
    }

    protected function classRowSortKey(?string $label): string
    {
        $label = trim((string) $label);
        preg_match('/\d+/', $label, $matches);

        $grade = $matches[0] ?? null;
        $gradeSort = $grade === null ? 99999 : 99999 - (int) $grade;
        return str_pad((string) $gradeSort, 5, '0', STR_PAD_LEFT)
            .'|'.mb_strtolower($label);
    }

    protected function teacherPostOrder(?string $post): int
    {
        $post = mb_strtolower(trim((string) $post));

        return match (true) {
            str_contains($post, 'principal') && ! str_contains($post, 'vice') => 10,
            str_contains($post, 'vice principal') => 20,
            str_contains($post, 'lecturer') => 30,
            str_contains($post, 'senior teacher') => 40,
            str_contains($post, 'teacher level-2'), str_contains($post, 'teacher level 2') => 50,
            str_contains($post, 'teacher level-1'), str_contains($post, 'teacher level 1') => 60,
            str_contains($post, 'physical education') => 70,
            str_contains($post, 'librarian') => 80,
            str_contains($post, 'senior assistant') => 90,
            str_contains($post, 'junior assistant') => 100,
            str_contains($post, 'class iv') => 110,
            str_contains($post, 'basic computer') => 120,
            default => 999,
        };
    }

    protected function primaryCopy(?string $english, ?string $hindi, string $languageMode): ?string
    {
        return match ($languageMode) {
            'hindi' => $this->nullableTrim($hindi) ?? $this->nullableTrim($english),
            'english' => $this->nullableTrim($english) ?? $this->nullableTrim($hindi),
            default => $this->nullableTrim($hindi) ?? $this->nullableTrim($english),
        };
    }

    protected function displayText(?string $english, ?string $hindi, ?string $fallback = null): ?string
    {
        return $english ?: $hindi ?: $fallback;
    }

    protected function nullableTrim(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }

    protected function canManage(Request $request): bool
    {
        $user = $request->user('tenant');

        if (! $user) {
            return false;
        }

        return $user->can('tenant.timetables.manage')
            || (method_exists($user, 'hasRole') && $user->hasRole('admin'));
    }

    protected function tenantName(): string
    {
        return (string) (tenant()?->displayName() ?? config('app.name'));
    }

    protected function defaultIntervals(): array
    {
        return [[
            'after_period' => '4',
            'label_en' => 'Lunch Break',
            'label_hi' => 'दोपहर का भोजन',
            'start_time' => '',
            'end_time' => '',
        ]];
    }
}
