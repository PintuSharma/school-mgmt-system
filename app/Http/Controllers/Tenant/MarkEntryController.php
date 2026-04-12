<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\MarkAssessment;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Student;
use App\Models\Tenant\StudentMark;
use App\Models\Tenant\Subject;
use App\Support\MarkSpreadsheetImporter;
use App\Support\SchoolClassCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class MarkEntryController extends Controller
{
    public function index(Request $request): Response
    {
        $selectedClass = $this->resolveSelectedClass($request);
        $filters = [
            'session_label' => $this->cleanString($request->query('session_label')) ?? $this->defaultSessionLabel(),
            'assessment_id' => $this->cleanString($request->query('assessment_id')),
            'class_id' => $selectedClass?->id ? (string) $selectedClass->id : $this->cleanString($request->query('class_id')),
            'class_name' => $this->selectedClassName($request, $selectedClass),
            'section' => $this->selectedSectionName($request, $selectedClass),
            'stream' => $this->normalizeStream($request->query('stream')),
            'pattern' => $this->cleanString($request->query('pattern')),
        ];

        $assessmentOptions = $this->assessmentOptions($filters['session_label']);
        $classes = SchoolClass::query()
            ->orderByRaw(SchoolClassCatalog::numericOrderCase())
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
            ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
            ->get();

        $availableSubjectOptions = $this->patternOptions($filters);
        $subjects = collect();
        $students = collect();

        if ($this->shouldLoadMarkEntryData($filters)) {
            $subjects = $this->subjectsQuery($filters)->get();
            $students = $this->studentsQuery($filters)->get();
        }

        $marksByStudent = collect();

        if ($filters['assessment_id'] !== null && $students->isNotEmpty() && $subjects->isNotEmpty()) {
            $marksByStudent = StudentMark::query()
                ->where('mark_assessment_id', (int) $filters['assessment_id'])
                ->whereIn('student_id', $students->pluck('id'))
                ->whereIn('subject_id', $subjects->pluck('id'))
                ->get()
                ->groupBy('student_id');
        }

        return Inertia::render('Tenant/Marks/Index', [
            'can_manage' => $this->canManage($request),
            'filters' => $filters,
            'session_options' => $this->sessionOptions($filters['session_label']),
            'assessment_options' => $assessmentOptions,
            'class_options' => $this->classOptions($classes),
            'section_options' => $this->sectionOptions($classes, $filters['class_name']),
            'class_section_map' => $this->classSectionMap($classes),
            'stream_options' => $this->streamOptions($filters['class_name']),
            'pattern_options' => $availableSubjectOptions,
            'subject_columns' => $subjects
                ->map(fn (Subject $subject) => [
                    'id' => $subject->id,
                    'name_en' => $subject->name_en ?? $subject->name,
                    'name_hi' => $subject->name_hi,
                    'code_en' => $subject->code_en ?? $subject->code,
                    'code_hi' => $subject->code_hi,
                    'stream' => $subject->stream,
                    'pattern_name_en' => $subject->pattern_name_en ?? $subject->pattern_name,
                    'pattern_name_hi' => $subject->pattern_name_hi,
                    'subject_type' => $subject->subject_type,
                    'max_marks' => $subject->max_marks !== null ? (string) $subject->max_marks : null,
                    'pass_marks' => $subject->pass_marks !== null ? (string) $subject->pass_marks : null,
                ])
                ->values()
                ->all(),
            'student_rows' => $students
                ->map(function (Student $student, int $index) use ($marksByStudent) {
                    $studentMarks = collect($marksByStudent->get($student->id, []))->keyBy('subject_id');

                    return [
                        'id' => $student->id,
                        'serial' => $index + 1,
                        'student_name' => trim($student->first_name.' '.$student->last_name),
                        'admission_number' => $student->admission_number,
                        'class_roll_no' => $student->class_roll_no,
                        'exam_roll_number' => $student->exam_roll_number,
                        'academic_stream' => $student->academic_stream,
                        'subject_pattern' => $student->subject_pattern,
                        'marks' => $studentMarks
                            ->mapWithKeys(fn (StudentMark $mark) => [
                                (string) $mark->subject_id => $mark->marks_obtained !== null ? (string) $mark->marks_obtained : '',
                            ])
                            ->all(),
                    ];
                })
                ->values()
                ->all(),
            'expected_headers' => $this->expectedHeaders($subjects),
            'routes' => [
                'index' => route('tenant.marks.index'),
                'save' => route('tenant.marks.save'),
                'import' => route('tenant.marks.import'),
                'create_assessment' => route('tenant.marks.assessments.store'),
            ],
        ]);
    }

    public function storeAssessment(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'session_label' => ['required', 'string', 'max:50'],
            'name_en' => ['required', 'string', 'max:255'],
        ]);

        $definition = collect($this->assessmentDefinitions())
            ->firstWhere('name_en', trim((string) $validated['name_en']));

        MarkAssessment::updateOrCreate(
            [
                'session_label' => trim((string) $validated['session_label']),
                'name_en' => trim((string) $validated['name_en']),
            ],
            [
                'name' => trim((string) $validated['name_en']),
                'name_hi' => $definition['name_hi'] ?? null,
                'is_active' => true,
            ],
        );

        return Redirect::route('tenant.marks.index')->with('success', 'Assessment saved successfully.');
    }

    public function save(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'assessment_id' => ['required', 'integer', 'exists:tenant.mark_assessments,id'],
            'class_id' => ['required', 'integer', 'exists:tenant.classes,id'],
            'stream' => ['nullable', 'in:arts,commerce,science,agriculture,all'],
            'pattern' => ['nullable', 'string'],
            'subject_ids' => ['required', 'array', 'min:1'],
            'subject_ids.*' => ['required', 'integer', 'exists:tenant.subjects,id'],
            'entries' => ['required', 'array'],
            'entries.*.student_id' => ['required', 'integer', 'exists:tenant.students,id'],
            'entries.*.marks' => ['nullable', 'array'],
        ]);

        $subjects = Subject::query()->whereIn('id', $validated['subject_ids'])->get()->keyBy('id');
        $studentIds = collect($validated['entries'])->pluck('student_id');
        $students = Student::query()->whereIn('id', $studentIds)->get()->keyBy('id');

        DB::transaction(function () use ($validated, $subjects, $students): void {
            foreach ($validated['entries'] as $entry) {
                $student = $students->get((int) $entry['student_id']);

                if (! $student instanceof Student || (int) $student->class_id !== (int) $validated['class_id']) {
                    continue;
                }

                foreach ($subjects as $subjectId => $subject) {
                    $rawValue = data_get($entry, 'marks.'.$subjectId);

                    if ($this->cleanString($rawValue) === null) {
                        StudentMark::query()
                            ->where('mark_assessment_id', (int) $validated['assessment_id'])
                            ->where('student_id', $student->id)
                            ->where('subject_id', $subjectId)
                            ->delete();

                        continue;
                    }

                    StudentMark::updateOrCreate(
                        [
                            'mark_assessment_id' => (int) $validated['assessment_id'],
                            'student_id' => $student->id,
                            'subject_id' => $subjectId,
                        ],
                        [
                            'marks_obtained' => (float) $rawValue,
                            'max_marks' => $subject->max_marks,
                            'pass_marks' => $subject->pass_marks,
                        ],
                    );
                }
            }
        });

        return Redirect::route('tenant.marks.index', $this->indexRedirectParams($validated))
            ->with('success', 'Marks saved successfully.');
    }

    public function import(Request $request, MarkSpreadsheetImporter $importer): RedirectResponse
    {
        $validated = $request->validate([
            'assessment_id' => ['required', 'integer', 'exists:tenant.mark_assessments,id'],
            'class_id' => ['required', 'integer', 'exists:tenant.classes,id'],
            'stream' => ['nullable', 'in:arts,commerce,science,agriculture,all'],
            'pattern' => ['nullable', 'string'],
            'mark_file' => ['required', 'file', 'mimes:xlsx,csv,txt', 'max:10240'],
        ]);

        try {
            $rows = $importer->rows($request->file('mark_file'));
        } catch (\Throwable $exception) {
            return Redirect::route('tenant.marks.index', $this->indexRedirectParams($validated))
                ->with('error', $exception->getMessage());
        }

        if ($rows === []) {
            return Redirect::route('tenant.marks.index', $this->indexRedirectParams($validated))
                ->with('error', 'The uploaded file did not contain any mark rows.');
        }

        $filters = [
            'class_id' => (string) $validated['class_id'],
            'stream' => $this->normalizeStream($validated['stream'] ?? null),
            'pattern' => $this->cleanString($validated['pattern'] ?? null),
        ];

        $subjects = $this->subjectsQuery($filters)->get();
        $students = $this->studentsQuery($filters)->get();
        $subjectMap = $this->subjectHeaderMap($subjects);
        $studentsByIdentifier = $this->studentIdentifierMap($students);

        $created = 0;
        $updated = 0;
        $skipped = 0;

        DB::transaction(function () use ($rows, $validated, $subjectMap, $studentsByIdentifier, $subjects, &$created, &$updated, &$skipped): void {
            foreach ($rows as $row) {
                $student = $this->resolveStudentFromRow($row, $studentsByIdentifier);

                if (! $student instanceof Student) {
                    $skipped++;

                    continue;
                }

                foreach ($row as $header => $value) {
                    if (! isset($subjectMap[$header])) {
                        continue;
                    }

                    if ($this->cleanString($value) === null || ! is_numeric((string) $value)) {
                        continue;
                    }

                    $subject = $subjects->firstWhere('id', $subjectMap[$header]);

                    if (! $subject instanceof Subject) {
                        continue;
                    }

                    $mark = StudentMark::query()->updateOrCreate(
                        [
                            'mark_assessment_id' => (int) $validated['assessment_id'],
                            'student_id' => $student->id,
                            'subject_id' => $subject->id,
                        ],
                        [
                            'marks_obtained' => (float) $value,
                            'max_marks' => $subject->max_marks,
                            'pass_marks' => $subject->pass_marks,
                        ],
                    );

                    if ($mark->wasRecentlyCreated) {
                        $created++;
                    } else {
                        $updated++;
                    }
                }
            }
        });

        $message = "Mark import complete: {$created} created, {$updated} updated";

        if ($skipped > 0) {
            $message .= ", {$skipped} skipped";
        }

        return Redirect::route('tenant.marks.index', $this->indexRedirectParams([
            ...$validated,
            'session_label' => MarkAssessment::query()->find($validated['assessment_id'])?->session_label,
        ]))->with('success', $message.'.');
    }

    protected function subjectsQuery(array $filters)
    {
        return Subject::query()
            ->where('is_active', true)
            ->when($filters['class_id'] ?? null, fn ($query, $classId) => $query->where('class_id', (int) $classId))
            ->when(($filters['stream'] ?? null) && ($filters['stream'] ?? null) !== 'all', function ($query) use ($filters) {
                $query->where(function ($streamQuery) use ($filters): void {
                    $streamQuery
                        ->where('stream', $filters['stream'])
                        ->orWhereNull('stream')
                        ->orWhere('stream', 'all');
                });
            })
            ->when(($filters['pattern'] ?? null) && ($filters['pattern'] ?? null) !== '0', fn ($query, $subjectId) => $query->where('id', (int) $subjectId))
            ->orderBy('sort_order')
            ->orderBy('name_en');
    }

    protected function studentsQuery(array $filters)
    {
        return Student::query()
            ->where('is_active', true)
            ->when($filters['class_id'] ?? null, fn ($query, $classId) => $query->where('class_id', (int) $classId))
            ->when(($filters['stream'] ?? null) && ($filters['stream'] ?? null) !== 'all', fn ($query) => $query->where('academic_stream', $filters['stream']))
            ->orderBy('class_roll_no')
            ->orderBy('first_name')
            ->orderBy('last_name');
    }

    protected function expectedHeaders(Collection $subjects): array
    {
        $headers = ['admission_number', 'exam_roll_number', 'class_roll_no'];

        foreach ($subjects as $subject) {
            $headers[] = $this->normalizeHeader($subject->code_en ?: $subject->name_en ?: $subject->name);
        }

        return array_values(array_unique(array_filter($headers)));
    }

    protected function streamOptions(?string $className = null): array
    {
        $options = [
            ['value' => 'all', 'label_en' => 'All', 'label_hi' => 'सभी'],
            ['value' => 'arts', 'label_en' => 'Arts', 'label_hi' => 'कला'],
            ['value' => 'commerce', 'label_en' => 'Commerce', 'label_hi' => 'वाणिज्य'],
            ['value' => 'science', 'label_en' => 'Science', 'label_hi' => 'विज्ञान'],
        ];

        if (in_array((string) $className, ['11', '12'], true)) {
            $options[] = ['value' => 'agriculture', 'label_en' => 'Agriculture', 'label_hi' => 'कृषि'];
        }

        return $options;
    }

    protected function patternOptions(array $filters): array
    {
        if (($filters['class_id'] ?? null) === null) {
            return [[
                'value' => '',
                'label_en' => '-Select Subject-',
                'label_hi' => '-विषय चुनें-',
            ]];
        }

        return Subject::query()
            ->where('is_active', true)
            ->where('class_id', (int) $filters['class_id'])
            ->when(($filters['stream'] ?? null) && ($filters['stream'] ?? null) !== 'all', function ($query) use ($filters) {
                $query->where(function ($streamQuery) use ($filters): void {
                    $streamQuery
                        ->where('stream', $filters['stream'])
                        ->orWhereNull('stream')
                        ->orWhere('stream', 'all');
                });
            })
            ->orderBy('sort_order')
            ->orderBy('name_en')
            ->get()
            ->map(fn (Subject $subject) => [
                'value' => (string) $subject->id,
                'label_en' => $subject->name_en ?? $subject->name,
                'label_hi' => $subject->name_hi ?: $subject->name_en ?: $subject->name,
            ])
            ->prepend([
                'value' => '0',
                'label_en' => 'All',
                'label_hi' => 'सभी',
            ])
            ->prepend([
                'value' => '',
                'label_en' => '-Select Subject-',
                'label_hi' => '-विषय चुनें-',
            ])
            ->values()
            ->all();
    }

    protected function classOptions(Collection $classes): array
    {
        return $classes
            ->map(fn (SchoolClass $class) => [
                'value' => (string) ($class->name_en ?? $class->name),
                'label_en' => (string) ($class->name_en ?? $class->name),
                'label_hi' => (string) ($class->name_hi ?: $class->name_en ?: $class->name),
            ])
            ->unique('value')
            ->filter(fn (array $option) => in_array($option['value'], ['6', '7', '8', '9', '10', '11', '12'], true))
            ->sortBy(fn (array $option) => (int) $option['value'])
            ->values()
            ->all();
    }

    protected function sectionOptions(Collection $classes, ?string $selectedClassName): array
    {
        return $classes
            ->filter(function (SchoolClass $class) use ($selectedClassName): bool {
                if ($selectedClassName === null) {
                    return false;
                }

                return (string) ($class->name_en ?? $class->name) === $selectedClassName;
            })
            ->map(fn (SchoolClass $class) => [
                'value' => (string) ($class->section_en ?? $class->section),
                'label_en' => (string) ($class->section_en ?? $class->section),
                'label_hi' => (string) ($class->section_hi ?: $class->section_en ?: $class->section),
            ])
            ->unique('value')
            ->values()
            ->all();
    }

    protected function sessionOptions(string $selectedSession): array
    {
        return [[
            'value' => $selectedSession,
            'label_en' => $selectedSession,
            'label_hi' => $selectedSession,
        ]];
    }

    protected function assessmentOptions(string $sessionLabel): array
    {
        foreach ($this->assessmentDefinitions() as $definition) {
            MarkAssessment::query()->updateOrCreate(
                [
                    'session_label' => $sessionLabel,
                    'name_en' => $definition['name_en'],
                ],
                [
                    'name' => $definition['name_en'],
                    'name_hi' => $definition['name_hi'],
                    'is_active' => true,
                ],
            );
        }

        return MarkAssessment::query()
            ->where('is_active', true)
            ->where('session_label', $sessionLabel)
            ->orderByRaw("FIELD(name_en, 'First Term Exam', 'Second Term Exam', 'Half Yearly Exam', 'Annual Exam', 'Third Term Exam')")
            ->get()
            ->map(fn (MarkAssessment $assessment) => [
                'id' => $assessment->id,
                'session_label' => $assessment->session_label,
                'label_en' => $assessment->name_en ?? $assessment->name,
                'label_hi' => $assessment->name_hi ?: $assessment->name_en ?: $assessment->name,
            ])
            ->values()
            ->all();
    }

    protected function classSectionMap(Collection $classes): array
    {
        return $classes
            ->mapWithKeys(fn (SchoolClass $class) => [
                ($class->name_en ?? $class->name).'::'.($class->section_en ?? $class->section) => (string) $class->id,
            ])
            ->all();
    }

    protected function assessmentDefinitions(): array
    {
        return [
            ['name_en' => 'First Term Exam', 'name_hi' => 'प्रथम परीक्षण'],
            ['name_en' => 'Second Term Exam', 'name_hi' => 'द्वितीय परीक्षण'],
            ['name_en' => 'Half Yearly Exam', 'name_hi' => 'अर्द्धवार्षिक परीक्षा'],
            ['name_en' => 'Annual Exam', 'name_hi' => 'वार्षिक परीक्षा'],
            ['name_en' => 'Third Term Exam', 'name_hi' => 'तृतीय परीक्षण'],
        ];
    }

    protected function resolveSelectedClass(Request $request): ?SchoolClass
    {
        $classId = $this->cleanString($request->query('class_id'));

        if ($classId !== null) {
            return SchoolClass::query()->find((int) $classId);
        }

        $className = $this->cleanString($request->query('class_name'));
        $section = $this->cleanString($request->query('section'));

        if ($className === null || $section === null) {
            return null;
        }

        return SchoolClass::query()
            ->where(function ($query) use ($className): void {
                $query->where('name_en', $className)
                    ->orWhere('name', $className);
            })
            ->where(function ($query) use ($section): void {
                $query->where('section_en', $section)
                    ->orWhere('section', $section);
            })
            ->first();
    }

    protected function selectedClassName(Request $request, ?SchoolClass $selectedClass): ?string
    {
        return $this->cleanString($request->query('class_name'))
            ?? ($selectedClass ? (string) ($selectedClass->name_en ?? $selectedClass->name) : null);
    }

    protected function selectedSectionName(Request $request, ?SchoolClass $selectedClass): ?string
    {
        return $this->cleanString($request->query('section'))
            ?? ($selectedClass ? (string) ($selectedClass->section_en ?? $selectedClass->section) : null);
    }

    protected function shouldLoadMarkEntryData(array $filters): bool
    {
        return ($filters['class_id'] ?? null) !== null;
    }

    protected function subjectHeaderMap(Collection $subjects): array
    {
        $map = [];

        foreach ($subjects as $subject) {
            foreach ([
                $subject->code_en,
                $subject->code_hi,
                $subject->name_en,
                $subject->name_hi,
                $subject->name,
            ] as $value) {
                $normalized = $this->normalizeHeader($value);

                if ($normalized !== '') {
                    $map[$normalized] = $subject->id;
                }
            }
        }

        return $map;
    }

    protected function studentIdentifierMap(Collection $students): array
    {
        $map = [];

        foreach ($students as $student) {
            foreach ([
                $student->admission_number,
                $student->exam_roll_number,
                $student->class_roll_no,
            ] as $value) {
                $normalized = $this->normalizeIdentifier($value);

                if ($normalized !== '') {
                    $map[$normalized] = $student;
                }
            }
        }

        return $map;
    }

    protected function resolveStudentFromRow(array $row, array $studentsByIdentifier): ?Student
    {
        foreach (['admission_number', 'exam_roll_number', 'class_roll_no'] as $header) {
            $identifier = $this->normalizeIdentifier($row[$header] ?? null);

            if ($identifier !== '' && isset($studentsByIdentifier[$identifier])) {
                return $studentsByIdentifier[$identifier];
            }
        }

        return null;
    }

    protected function canManage(Request $request): bool
    {
        $user = $request->user('tenant');

        if (! $user) {
            return false;
        }

        return $user->can('tenant.marks.manage')
            || (method_exists($user, 'hasRole') && $user->hasRole('admin'));
    }

    protected function cleanString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $cleaned = trim((string) $value);

        return $cleaned === '' ? null : $cleaned;
    }

    protected function normalizeHeader(mixed $value): string
    {
        $header = $this->cleanString($value) ?? '';
        $header = mb_strtolower($header, 'UTF-8');

        return preg_replace('/[^\pL\pN]+/u', '_', $header) ?? '';
    }

    protected function normalizeIdentifier(mixed $value): string
    {
        $identifier = $this->cleanString($value) ?? '';

        return mb_strtolower(preg_replace('/\s+/u', '', $identifier) ?? '', 'UTF-8');
    }

    protected function normalizeStream(mixed $value): string
    {
        $stream = strtolower((string) ($this->cleanString($value) ?? 'all'));

        return in_array($stream, ['arts', 'commerce', 'science', 'agriculture', 'all'], true) ? $stream : 'all';
    }

    protected function defaultSessionLabel(): string
    {
        $year = (int) now()->format('Y');
        $nextYear = substr((string) ($year + 1), -2);

        return $year.'-'.$nextYear;
    }

    protected function formatClassLabel(SchoolClass $class, string $language): string
    {
        $name = $language === 'hi'
            ? ($class->name_hi ?: $class->name_en ?: $class->name)
            : ($class->name_en ?: $class->name_hi ?: $class->name);
        $section = $language === 'hi'
            ? ($class->section_hi ?: $class->section_en ?: $class->section)
            : ($class->section_en ?: $class->section_hi ?: $class->section);

        return trim($name.($section ? ' - '.$section : ''));
    }

    protected function indexRedirectParams(array $payload): array
    {
        $assessment = isset($payload['assessment_id']) ? MarkAssessment::query()->find($payload['assessment_id']) : null;

        return array_filter([
            'session_label' => $payload['session_label'] ?? $assessment?->session_label,
            'assessment_id' => $payload['assessment_id'] ?? null,
            'class_id' => $payload['class_id'] ?? null,
            'class_name' => $payload['class_name'] ?? null,
            'section' => $payload['section'] ?? null,
            'stream' => $payload['stream'] ?? 'all',
            'pattern' => $payload['pattern'] ?? null,
        ], fn ($value) => $value !== null && $value !== '');
    }
}
