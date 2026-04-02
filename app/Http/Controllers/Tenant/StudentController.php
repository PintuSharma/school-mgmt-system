<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use App\Support\StudentSpreadsheetImporter;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class StudentController extends Controller
{
    protected ?string $importedUserPasswordHash = null;

    public function __construct(
        protected StudentSpreadsheetImporter $importer,
    ) {
    }

    public function index(Request $request): Response
    {
        $canManage = $this->canManageStudents($request);
        $search = $this->cleanString($request->string('search')->toString());

        $students = Student::query()
            ->with('schoolClass:id,name,section')
            ->when($search !== null, function ($query) use ($search): void {
                $query->where(function ($studentQuery) use ($search): void {
                    $studentQuery
                        ->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('admission_number', 'like', "%{$search}%")
                        ->orWhere('father_name', 'like', "%{$search}%")
                        ->orWhere('mother_name', 'like', "%{$search}%");
                });
            })
            ->orderBy('first_name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Student $student) => $this->studentPayload($student));

        return Inertia::render('Tenant/Students/Index', [
            'students' => $students,
            'routes' => [
                'import' => $canManage ? route('tenant.students.import') : null,
                'create' => $canManage ? route('tenant.students.create') : null,
            ],
            'can_manage' => $canManage,
            'filters' => [
                'search' => $search ?? '',
            ],
            'expected_headers' => [
                'Class',
                'Section',
                'SRNO',
                'DOA',
                'Name',
                'Late Status',
                'FatherName',
                'MotherName',
                'Gender',
                'Dob',
                'ClassRollNo',
                'kamRollNumb',
                'Total Working',
                'Total Atten',
                'Category',
                'Religion',
                'Name Of School',
                'UDise Code',
                'Aadhar No',
                'Permanent Add',
                'Annual Parental Income',
                'CWSN Status',
                'BPL Status',
                'Minority Status',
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

    public function edit(Student $student): Response
    {
        $student->load('schoolClass');

        return Inertia::render('Tenant/Students/Edit', [
            'student' => $this->studentFormPayload($student),
            'class_options' => $this->classOptions(),
            'submit_url' => route('tenant.students.update', $student),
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

    public function update(Request $request, Student $student): RedirectResponse
    {
        $validated = $request->validate($this->rules($student));

        $student->update($this->normalizeStudentFormPayload($validated));

        return Redirect::route('tenant.students.index')->with('success', 'Student updated successfully.');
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
                $userPayload = $this->normalizeImportedUserPayload($row, $payload);
                $existing = Student::query()->firstWhere('admission_number', $payload['admission_number']);
                $existingUser = null;

                if ($existing) {
                    $existingUser = $this->resolveImportedUser($existing, $payload);
                    $existing->update($payload);
                    $this->syncImportedUserAccount($existingUser, $userPayload);
                    $updated++;

                    return;
                }

                Student::create([
                    ...$payload,
                    'uuid' => (string) Str::uuid(),
                ]);
                $this->syncImportedUserAccount(null, $userPayload);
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
            'admission_number' => $student->admission_number,
            'email' => $student->email,
            'gender' => $student->gender,
            'date_of_birth' => $student->date_of_birth?->format('d M Y'),
            'is_active' => $student->is_active,
            'class_name' => $student->schoolClass?->name,
            'section' => $student->schoolClass?->section,
            'edit_url' => route('tenant.students.edit', $student),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function studentFormPayload(Student $student): array
    {
        return [
            'first_name' => $student->first_name,
            'last_name' => $student->last_name,
            'email' => $student->email,
            'admission_number' => $student->admission_number ?? '',
            'date_of_admission' => $student->date_of_admission?->toDateString() ?? '',
            'date_of_birth' => $student->date_of_birth?->toDateString() ?? '',
            'gender' => $student->gender ?? '',
            'father_name' => $student->father_name ?? '',
            'mother_name' => $student->mother_name ?? '',
            'late_status' => $student->late_status ?? '',
            'class_roll_no' => $student->class_roll_no ?? '',
            'exam_roll_number' => $student->exam_roll_number ?? '',
            'total_working_days' => $student->total_working_days !== null ? (string) $student->total_working_days : '',
            'total_attendance' => $student->total_attendance !== null ? (string) $student->total_attendance : '',
            'category' => $student->category ?? '',
            'religion' => $student->religion ?? '',
            'previous_school_name' => $student->previous_school_name ?? '',
            'school_udise_code' => $student->school_udise_code ?? '',
            'student_aadhaar_no' => $student->student_aadhaar_no ?? '',
            'permanent_address' => $student->permanent_address ?? '',
            'annual_parent_income' => $student->annual_parent_income ?? '',
            'cwsn_status' => $student->cwsn_status ?? '',
            'bpl_status' => $student->bpl_status ?? '',
            'minority_status' => $student->minority_status ?? '',
            'class_id' => $student->class_id ? (string) $student->class_id : '',
            'is_active' => $student->is_active,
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
            'admission_number' => '',
            'date_of_admission' => '',
            'date_of_birth' => '',
            'gender' => '',
            'father_name' => '',
            'mother_name' => '',
            'late_status' => '',
            'class_roll_no' => '',
            'exam_roll_number' => '',
            'total_working_days' => '',
            'total_attendance' => '',
            'category' => '',
            'religion' => '',
            'previous_school_name' => '',
            'school_udise_code' => '',
            'student_aadhaar_no' => '',
            'permanent_address' => '',
            'annual_parent_income' => '',
            'cwsn_status' => '',
            'bpl_status' => '',
            'minority_status' => '',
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
            'admission_number' => ['nullable', 'string', 'max:255'],
            'date_of_admission' => ['nullable', 'date'],
            'date_of_birth' => ['nullable', 'date'],
            'gender' => ['nullable', 'string', 'max:50'],
            'father_name' => ['nullable', 'string', 'max:255'],
            'mother_name' => ['nullable', 'string', 'max:255'],
            'late_status' => ['nullable', 'string', 'max:255'],
            'class_roll_no' => ['nullable', 'string', 'max:255'],
            'exam_roll_number' => ['nullable', 'string', 'max:255'],
            'total_working_days' => ['nullable', 'integer', 'min:0'],
            'total_attendance' => ['nullable', 'integer', 'min:0'],
            'category' => ['nullable', 'string', 'max:255'],
            'religion' => ['nullable', 'string', 'max:255'],
            'previous_school_name' => ['nullable', 'string', 'max:255'],
            'school_udise_code' => ['nullable', 'string', 'max:255'],
            'student_aadhaar_no' => ['nullable', 'string', 'max:255'],
            'permanent_address' => ['nullable', 'string'],
            'annual_parent_income' => ['nullable', 'string', 'max:255'],
            'cwsn_status' => ['nullable', 'string', 'max:255'],
            'bpl_status' => ['nullable', 'string', 'max:255'],
            'minority_status' => ['nullable', 'string', 'max:255'],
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
            'admission_number' => $this->cleanString($payload['admission_number'] ?? null),
            'date_of_admission' => $this->normalizeDate($payload['date_of_admission'] ?? null),
            'date_of_birth' => $this->normalizeDate($payload['date_of_birth'] ?? null),
            'gender' => $this->cleanString($payload['gender'] ?? null),
            'father_name' => $this->cleanString($payload['father_name'] ?? null),
            'mother_name' => $this->cleanString($payload['mother_name'] ?? null),
            'late_status' => $this->cleanString($payload['late_status'] ?? null),
            'class_roll_no' => $this->cleanString($payload['class_roll_no'] ?? null),
            'exam_roll_number' => $this->cleanString($payload['exam_roll_number'] ?? null),
            'total_working_days' => $this->normalizeInteger($payload['total_working_days'] ?? null),
            'total_attendance' => $this->normalizeInteger($payload['total_attendance'] ?? null),
            'category' => $this->cleanString($payload['category'] ?? null),
            'religion' => $this->cleanString($payload['religion'] ?? null),
            'previous_school_name' => $this->cleanString($payload['previous_school_name'] ?? null),
            'school_udise_code' => $this->cleanString($payload['school_udise_code'] ?? null),
            'student_aadhaar_no' => $this->cleanString($payload['student_aadhaar_no'] ?? null),
            'permanent_address' => $this->cleanString($payload['permanent_address'] ?? null),
            'annual_parent_income' => $this->cleanString($payload['annual_parent_income'] ?? null),
            'cwsn_status' => $this->cleanString($payload['cwsn_status'] ?? null),
            'bpl_status' => $this->cleanString($payload['bpl_status'] ?? null),
            'minority_status' => $this->cleanString($payload['minority_status'] ?? null),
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
            'srno' => ['required', 'string', 'max:255'],
            'doa' => ['nullable'],
            'name' => ['required', 'string', 'max:255'],
            'late_status' => ['nullable', 'string', 'max:255'],
            'father_name' => ['nullable', 'string', 'max:255'],
            'mother_name' => ['nullable', 'string', 'max:255'],
            'gender' => ['nullable', 'string', 'max:50'],
            'dob' => ['nullable'],
            'class_roll_no' => ['nullable', 'string', 'max:255'],
            'exam_roll_number' => ['nullable', 'string', 'max:255'],
            'total_working_days' => ['nullable'],
            'total_attendance' => ['nullable'],
            'category' => ['nullable', 'string', 'max:255'],
            'religion' => ['nullable', 'string', 'max:255'],
            'previous_school_name' => ['nullable', 'string', 'max:255'],
            'school_udise_code' => ['nullable', 'string', 'max:255'],
            'student_aadhaar_no' => ['nullable', 'string', 'max:255'],
            'permanent_address' => ['nullable', 'string'],
            'annual_parent_income' => ['nullable', 'string', 'max:255'],
            'cwsn_status' => ['nullable', 'string', 'max:255'],
            'bpl_status' => ['nullable', 'string', 'max:255'],
            'minority_status' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:32'],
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
            'admission_number' => $this->cleanString($row['srno'] ?? null),
            'date_of_admission' => $this->normalizeDate($row['doa'] ?? null),
            'date_of_birth' => $this->normalizeDate($row['dob'] ?? null),
            'gender' => $this->cleanString($row['gender'] ?? null),
            'late_status' => $this->cleanString($row['late_status'] ?? null),
            'father_name' => $this->cleanString($row['father_name'] ?? null),
            'mother_name' => $this->cleanString($row['mother_name'] ?? null),
            'class_roll_no' => $this->cleanString($row['class_roll_no'] ?? null),
            'exam_roll_number' => $this->cleanString($row['exam_roll_number'] ?? null),
            'total_working_days' => $this->normalizeInteger($row['total_working_days'] ?? null),
            'total_attendance' => $this->normalizeInteger($row['total_attendance'] ?? null),
            'category' => $this->cleanString($row['category'] ?? null),
            'religion' => $this->cleanString($row['religion'] ?? null),
            'previous_school_name' => $this->cleanString($row['previous_school_name'] ?? null),
            'school_udise_code' => $this->cleanString($row['school_udise_code'] ?? null),
            'student_aadhaar_no' => $this->cleanString($row['student_aadhaar_no'] ?? null),
            'permanent_address' => $this->cleanString($row['permanent_address'] ?? null),
            'annual_parent_income' => $this->cleanString($row['annual_parent_income'] ?? null),
            'cwsn_status' => $this->cleanString($row['cwsn_status'] ?? null),
            'bpl_status' => $this->cleanString($row['bpl_status'] ?? null),
            'minority_status' => $this->cleanString($row['minority_status'] ?? null),
            'import_meta' => $this->extractImportMeta($row),
            'is_active' => true,
            'class_id' => $this->resolveClassId($row['class'] ?? null, $row['section'] ?? null),
        ];
    }

    protected function normalizeImportedUserPayload(array $row, array $studentPayload): array
    {
        return [
            'first_name' => $studentPayload['first_name'] ?? null,
            'last_name' => $studentPayload['last_name'] ?? null,
            'email' => $studentPayload['email'] ?? null,
            'phone' => $this->cleanPhone($row['phone'] ?? null),
            'admission_number' => $studentPayload['admission_number'] ?? null,
            'srno' => $this->cleanString($row['srno'] ?? null),
        ];
    }

    protected function resolveImportedUser(?Student $student, array $payload): ?User
    {
        $studentEmail = $this->cleanString($student?->email);
        $payloadEmail = $this->cleanString($payload['email'] ?? null);

        if ($studentEmail !== null) {
            $user = User::query()->firstWhere('email', $studentEmail);

            if ($user) {
                return $user;
            }
        }

        if ($payloadEmail !== null) {
            return User::query()->firstWhere('email', $payloadEmail);
        }

        return null;
    }

    protected function syncImportedUserAccount(?User $user, array $payload): User
    {
        $email = $this->cleanString($payload['email'] ?? null) ?? $this->resolveStudentEmail($payload);
        $name = trim(implode(' ', array_filter([
            $this->cleanString($payload['first_name'] ?? null),
            $this->cleanString($payload['last_name'] ?? null),
        ])));

        $userPayload = [
            'name' => $name !== '' ? $name : 'Student User',
            'email' => strtolower($email),
            'phone' => $this->cleanPhone($payload['phone'] ?? null),
        ];

        if (! $user) {
            $user = User::query()->firstWhere('email', $userPayload['email']);
        }

        if ($user) {
            $user->update($userPayload);
        } else {
            $user = User::query()->create(
                $userPayload + ['password' => $this->importedUserPasswordHash()],
            );
        }

        $user->syncRoles(['student']);

        return $user;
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
                'name_en' => $name ?? 'Unassigned',
                'section_en' => $sectionName,
            ],
            [
                'name' => $name ?? 'Unassigned',
                'name_hi' => null,
                'section' => $sectionName,
                'section_hi' => null,
                'grade' => $name,
                'grade_en' => $name,
                'grade_hi' => null,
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

    protected function importedUserPasswordHash(): string
    {
        if ($this->importedUserPasswordHash === null) {
            $this->importedUserPasswordHash = Hash::make('Student@123');
        }

        return $this->importedUserPasswordHash;
    }

    protected function cleanPhone(mixed $value): ?string
    {
        return $this->cleanString(is_scalar($value) ? (string) $value : null);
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

    protected function normalizeInteger(mixed $value): ?int
    {
        $cleaned = $this->cleanString($value);

        if ($cleaned === null || ! is_numeric($cleaned)) {
            return null;
        }

        return max(0, (int) round((float) $cleaned));
    }

    /**
     * @return array<string, string|null|int>
     */
    protected function extractImportMeta(array $row): array
    {
        unset($row['__row']);

        return $row;
    }
}
