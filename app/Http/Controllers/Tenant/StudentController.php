<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Student;
use App\Support\StudentSpreadsheetImporter;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class StudentController extends Controller
{
    public function __construct(
        protected StudentSpreadsheetImporter $importer,
    ) {
    }

    public function index(Request $request): Response
    {
        $canManage = $this->canManageStudents($request);

        $students = Student::query()
            ->with('schoolClass:id,name,section')
            ->orderBy('first_name')
            ->paginate(12)
            ->through(fn (Student $student) => $this->studentPayload($student));

        return Inertia::render('Tenant/Students/Index', [
            'students' => $students,
            'routes' => [
                'import' => $canManage ? route('tenant.students.import') : null,
                'create' => $canManage ? route('tenant.students.create') : null,
            ],
            'can_manage' => $canManage,
            'expected_headers' => [
                'Class',
                'Section',
                'SRNO',
                'DOA',
                'Name',
                'Gender',
                'Dob',
                'ClassRollNo',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/Students/Create', [
            'student' => $this->blankStudent(),
            'class_options' => $this->classOptions(),
            'submit_url' => route('tenant.students.store'),
            'index_url' => route('tenant.students.index'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        Student::create([
            ...$this->normalizeStudentFormPayload($validated),
            'uuid' => (string) Str::uuid(),
        ]);

        return Redirect::route('tenant.students.index')->with('success', 'Student created successfully.');
    }

    public function import(Request $request): RedirectResponse
    {
        $request->validate([
            'student_file' => ['required', 'file', 'mimes:xlsx,csv,txt', 'max:5120'],
        ]);

        try {
            $rows = $this->importer->rows($request->file('student_file'));
        } catch (RuntimeException $exception) {
            return Redirect::route('tenant.students.index')->with('error', $exception->getMessage());
        }

        if ($rows === []) {
            return Redirect::route('tenant.students.index')->with('error', 'The uploaded file did not contain any student rows to import.');
        }

        $created = 0;
        $updated = 0;
        $skipped = [];

        foreach ($rows as $row) {
            $validator = Validator::make($row, $this->importRules());

            if ($validator->fails()) {
                $skipped[] = 'row '.($row['__row'] ?? '?').' ('.$validator->errors()->first().')';
                continue;
            }

            DB::transaction(function () use ($row, &$created, &$updated): void {
                $payload = $this->normalizeStudentPayload($row);
                $existing = Student::query()->firstWhere('email', $payload['email']);

                if ($existing) {
                    $existing->update($payload);
                    $updated++;

                    return;
                }

                Student::create([
                    ...$payload,
                    'uuid' => (string) Str::uuid(),
                ]);
                $created++;
            });
        }

        if ($created === 0 && $updated === 0) {
            return Redirect::route('tenant.students.index')->with(
                'error',
                'No student records were imported. Skipped '.count($skipped).' row(s): '.implode(', ', array_slice($skipped, 0, 5)),
            );
        }

        $summary = "Import complete: {$created} created, {$updated} updated.";

        if ($skipped !== []) {
            $summary .= ' Skipped '.count($skipped).' row(s): '.implode(', ', array_slice($skipped, 0, 5));

            if (count($skipped) > 5) {
                $summary .= ', and more.';
            }
        }

        return Redirect::route('tenant.students.index')->with('success', $summary);
    }

    /**
     * @return array<string, mixed>
     */
    protected function studentPayload(Student $student): array
    {
        return [
            'id' => $student->id,
            'name' => trim($student->first_name.' '.$student->last_name),
            'email' => $student->email,
            'date_of_birth' => $student->date_of_birth?->format('d M Y'),
            'is_active' => $student->is_active,
            'class_name' => $student->schoolClass?->name,
            'section' => $student->schoolClass?->section,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function blankStudent(): array
    {
        return [
            'first_name' => '',
            'last_name' => '',
            'email' => '',
            'date_of_birth' => '',
            'class_id' => '',
            'is_active' => true,
        ];
    }

    /**
     * @return array<int, array<string, string|int>>
     */
    protected function classOptions(): array
    {
        return SchoolClass::query()
            ->orderBy('name')
            ->orderBy('section')
            ->get()
            ->map(fn (SchoolClass $class) => [
                'value' => $class->id,
                'label' => trim($class->name.' '.($class->section ? '- '.$class->section : '')),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    protected function rules(?Student $student = null): array
    {
        return [
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['nullable', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('students', 'email')->ignore($student?->id)],
            'date_of_birth' => ['nullable', 'date'],
            'class_id' => ['nullable', 'integer', 'exists:classes,id'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function normalizeStudentFormPayload(array $payload): array
    {
        return [
            'first_name' => $this->cleanString($payload['first_name'] ?? null) ?? 'Student',
            'last_name' => $this->cleanString($payload['last_name'] ?? null) ?? '',
            'email' => strtolower((string) ($this->cleanString($payload['email'] ?? null) ?? '')),
            'date_of_birth' => $this->normalizeDate($payload['date_of_birth'] ?? null),
            'class_id' => $payload['class_id'] ?: null,
            'is_active' => (bool) ($payload['is_active'] ?? true),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function importRules(): array
    {
        return [
            'class' => ['nullable', 'string', 'max:255'],
            'section' => ['nullable', 'string', 'max:255'],
            'srno' => ['nullable', 'string', 'max:255'],
            'name' => ['required', 'string', 'max:255'],
            'dob' => ['nullable'],
            'email' => ['nullable', 'email', 'max:255'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function normalizeStudentPayload(array $row): array
    {
        [$firstName, $lastName] = $this->splitName($row['name'] ?? null);

        return [
            'first_name' => $firstName,
            'last_name' => $lastName,
            'email' => $this->resolveStudentEmail($row),
            'date_of_birth' => $this->normalizeDate($row['dob'] ?? null),
            'is_active' => true,
            'class_id' => $this->resolveClassId($row['class'] ?? null, $row['section'] ?? null),
        ];
    }

    protected function canManageStudents(Request $request): bool
    {
        $user = $request->user('tenant');

        if (! $user) {
            return false;
        }

        return $user->can('tenant.students.manage')
            || (method_exists($user, 'hasRole') && $user->hasRole('admin'));
    }

    protected function resolveClassId(mixed $className, mixed $section): ?int
    {
        $name = $this->cleanString($className);
        $sectionName = $this->cleanString($section);

        if ($name === null && $sectionName === null) {
            return null;
        }

        $class = SchoolClass::query()->firstOrCreate(
            [
                'name' => $name ?? 'Unassigned',
                'section' => $sectionName,
            ],
            [
                'grade' => $name,
            ],
        );

        return (int) $class->id;
    }

    protected function resolveStudentEmail(array $row): string
    {
        $email = $this->cleanString($row['email'] ?? null);

        if ($email !== null) {
            return strtolower($email);
        }

        $srno = $this->cleanString($row['srno'] ?? null);

        if ($srno !== null) {
            $normalized = preg_replace('/[^A-Za-z0-9]+/', '', $srno) ?? '';

            if ($normalized !== '') {
                return strtolower('student-'.$normalized.'@school.local');
            }
        }

        $name = Str::slug((string) ($this->cleanString($row['name'] ?? null) ?? 'student'));
        $dob = $this->normalizeDate($row['dob'] ?? null);
        $suffix = $dob ? str_replace('-', '', $dob) : Str::lower(Str::random(6));

        return strtolower($name.'-'.$suffix.'@school.local');
    }

    /**
     * @return array{0: string, 1: string}
     */
    protected function splitName(mixed $value): array
    {
        $name = $this->cleanString($value) ?? 'Student';
        $parts = preg_split('/\s+/', $name) ?: [];
        $firstName = array_shift($parts) ?: 'Student';
        $lastName = implode(' ', $parts);

        return [$firstName, $lastName];
    }

    protected function cleanString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $cleaned = trim((string) $value);

        return $cleaned === '' ? null : $cleaned;
    }

    protected function normalizeDate(mixed $value): ?string
    {
        $date = $this->cleanString($value);

        if ($date === null) {
            return null;
        }

        if (is_numeric($date)) {
            return Carbon::create(1899, 12, 30)->addDays((int) floor((float) $date))->toDateString();
        }

        foreach (['d/m/Y', 'd-m-Y', 'd.m.Y', 'm/d/Y', 'Y-m-d', 'd M Y', 'd M y'] as $format) {
            try {
                return Carbon::createFromFormat($format, $date)->toDateString();
            } catch (\Throwable) {
            }
        }

        try {
            return Carbon::parse($date)->toDateString();
        } catch (\Throwable) {
            return null;
        }
    }
}
