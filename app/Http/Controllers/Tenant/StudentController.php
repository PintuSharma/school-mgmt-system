<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use App\Support\SchoolClassCatalog;
use App\Support\StudentSpreadsheetImporter;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Yajra\DataTables\Facades\DataTables;

class StudentController extends Controller
{
    protected ?string $importedUserPasswordHash = null;

    public function __construct(
        protected StudentSpreadsheetImporter $importer,
    ) {
    }

    public function index(Request $request): Response|JsonResponse
    {
        $canManage = $this->canManageStudents($request);
        $rawSearch = $request->input('filter_search', $request->input('search'));
        $search = is_string($rawSearch) ? $this->cleanString($rawSearch) : null;
        $className = is_string($request->input('class_name'))
            ? $this->cleanString($request->input('class_name'))
            : null;
        $section = is_string($request->input('section'))
            ? $this->cleanString($request->input('section'))
            : null;
        $sort = $this->normalizeStudentSort(
            is_string($request->input('sort')) ? $request->input('sort') : '',
        );
        $direction = $this->normalizeSortDirection(
            is_string($request->input('direction')) ? $request->input('direction') : '',
        );
        $hasActiveFilters = $search !== null || $className !== null || $section !== null;

        $baseQuery = Student::query()
            ->with('schoolClass:id,name,section')
            ->leftJoin('classes', 'students.class_id', '=', 'classes.id')
            ->select('students.*')
            ->when($className !== null, fn (Builder $query) => $query->where('classes.name', $className))
            ->when($section !== null, fn (Builder $query) => $query->where('classes.section', $section))
            ->when($search !== null, function ($query) use ($search): void {
                $query->where(function ($studentQuery) use ($search): void {
                    $studentQuery
                        ->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('admission_number', 'like', "%{$search}%")
                        ->orWhere('father_name', 'like', "%{$search}%")
                        ->orWhere('mother_name', 'like', "%{$search}%")
                        ->orWhere('contact_number', 'like', "%{$search}%")
                        ->orWhere('student_nic_code', 'like', "%{$search}%")
                        ->orWhere('apaar_id', 'like', "%{$search}%");
                });
            });

        if ($request->has('draw')) {
            $rowIndex = (int) $request->integer('start', 0);

            $dataTable = DataTables::eloquent($baseQuery)
                ->filterColumn('name', function (Builder $query, string $keyword): void {
                    $query->whereRaw(
                        "CONCAT(COALESCE(students.first_name, ''), ' ', COALESCE(students.last_name, '')) LIKE ?",
                        ["%{$keyword}%"],
                    );
                })
                ->orderColumn('name', function (Builder $query, string $order): void {
                    $query->orderBy('students.first_name', $order)->orderBy('students.last_name', $order);
                })
                ->filterColumn('class_name', function (Builder $query, string $keyword): void {
                    $query->where(function (Builder $sub) use ($keyword): void {
                        $sub->where('classes.name', 'like', "%{$keyword}%")
                            ->orWhere('classes.section', 'like', "%{$keyword}%");
                    });
                })
                ->orderColumn('class_name', function (Builder $query, string $order): void {
                    $query->orderBy('classes.name', $order)->orderBy('classes.section', $order);
                })
                ->filterColumn('is_active', function (Builder $query, string $keyword): void {
                    $normalized = strtolower(trim($keyword));

                    if ($normalized === 'active') {
                        $query->where('students.is_active', true);
                    } elseif ($normalized === 'inactive') {
                        $query->where('students.is_active', false);
                    }
                });

            return \App\Support\YajraDataTableResponder::make(
                $dataTable,
                function (Student $student) use (&$rowIndex): array {
                    $rowIndex += 1;

                    return [
                        ...$this->studentPayload($student),
                        'serial_number' => $rowIndex,
                    ];
                },
            );
        }

        $students = (clone $baseQuery)
            ->tap(fn (Builder $query) => $this->applyStudentOrdering($query, $sort, $direction))
            ->paginate(100)
            ->withQueryString()
            ->through(fn (Student $student) => $this->studentPayload($student));

        return Inertia::render('Tenant/Students/Index', [
            'students' => $students,
            'routes' => [
                'import' => $canManage ? route('tenant.students.import') : null,
                'create' => $canManage ? route('tenant.students.create') : null,
                'id_cards' => route('tenant.students.id-cards.index'),
            ],
            'can_manage' => $canManage,
            'filters' => [
                'search' => $search ?? '',
                'class_name' => $className ?? '',
                'section' => $section ?? '',
                'sort' => $sort,
                'direction' => $direction,
                'has_active_filters' => $hasActiveFilters,
            ],
            'class_options' => $this->classFilterOptions(),
            'section_options' => $this->sectionFilterOptions($className),
            'section_map' => $this->sectionFilterMap(),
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
        $student->load(['schoolClass', 'portalUser']);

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

        DB::transaction(function () use ($validated): void {
            $student = Student::create([
                ...$this->normalizeStudentFormPayload($validated),
                'uuid' => (string) Str::uuid(),
            ]);

            $this->syncPortalUserAccount($student, $validated);
        });

        return Redirect::route('tenant.students.index')->with('success', 'Student created successfully.');
    }

    public function update(Request $request, Student $student): RedirectResponse
    {
        $validated = $request->validate($this->rules($student));

        DB::transaction(function () use ($student, $validated): void {
            $student->update($this->normalizeStudentFormPayload($validated, $student));
            $this->syncPortalUserAccount($student->fresh(['portalUser']), $validated);
        });

        return Redirect::route('tenant.students.index')->with('success', 'Student updated successfully.');
    }

    public function destroy(Student $student): RedirectResponse
    {
        DB::transaction(function () use ($student): void {
            $student->loadMissing('portalUser');

            if ($student->photo_url) {
                $this->deleteStoredImage($student->photo_url);
            }

            if ($student->portalUser && $student->portalUser->hasRole('student')) {
                $student->portalUser->delete();
            }

            $archiveTag = 'deleted-'.$student->id.'-'.now()->timestamp;

            $student->forceFill([
                'email' => $archiveTag.'-'.$student->email,
                'admission_number' => $student->admission_number ? $archiveTag.'-'.$student->admission_number : null,
                'student_nic_code' => $student->student_nic_code ? $archiveTag.'-'.$student->student_nic_code : null,
                'is_active' => false,
                'photo_url' => null,
            ])->save();

            $student->delete();
        });

        return Redirect::route('tenant.students.index')->with('success', 'Student deleted successfully.');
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
        $softDeleted = 0;
        $skipped = [];
        $importSrnos = [];

        foreach ($rows as $row) {
            $validator = Validator::make($row, $this->importRules());

            if ($validator->fails()) {
                $skipped[] = 'row '.($row['__row'] ?? '?').' ('.$validator->errors()->first().')';
                continue;
            }

            DB::transaction(function () use ($row, &$created, &$updated): void {
                $payload = $this->normalizeStudentPayload($row);
                $userPayload = $this->normalizeImportedUserPayload($row, $payload);
                $existing = Student::withTrashed()->firstWhere('admission_number', $payload['admission_number']);
                $existingUser = null;

                if ($existing) {
                    if ($existing->trashed()) {
                        $existing->restore();
                    }

                    $existingUser = $this->resolveImportedUser($existing, $payload);
                    $existing->update($payload);
                    $userPayload['student_id'] = $existing->id;
                    $this->syncImportedUserAccount($existingUser, $userPayload);
                    $updated++;

                    return;
                }

                $student = Student::create([
                    ...$payload,
                    'uuid' => (string) Str::uuid(),
                ]);
                $userPayload['student_id'] = $student->id;
                $this->syncImportedUserAccount(null, $userPayload);
                $created++;
            });

            $srno = $this->cleanString($row['srno'] ?? null);

            if ($srno !== null) {
                $importSrnos[] = $srno;
            }
        }

        $importSrnos = array_values(array_unique($importSrnos));

        if ($importSrnos !== []) {
            $softDeleted = DB::transaction(function () use ($importSrnos): int {
                $studentsToDelete = Student::query()
                    ->whereNotNull('admission_number')
                    ->whereNotIn('admission_number', $importSrnos)
                    ->get();

                foreach ($studentsToDelete as $student) {
                    $student->forceFill([
                        'is_active' => false,
                    ])->save();

                    $student->delete();
                }

                return $studentsToDelete->count();
            });
        }

        if ($created === 0 && $updated === 0 && $softDeleted === 0) {
            return Redirect::route('tenant.students.index')->with(
                'error',
                'No student records were imported. Skipped '.count($skipped).' row(s): '.implode(', ', array_slice($skipped, 0, 5)),
            );
        }

        $summary = "Import complete: {$created} created, {$updated} updated, {$softDeleted} soft deleted.";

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
            'contact_number' => $student->contact_number,
            'student_nic_code' => $student->student_nic_code,
            'class_name' => $student->schoolClass?->name,
            'section' => $student->schoolClass?->section,
            'photo_url' => $this->browserImageUrl($student->photo_url),
            'edit_url' => route('tenant.students.edit', $student),
            'delete_url' => route('tenant.students.destroy', $student),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function studentFormPayload(Student $student): array
    {
        $portalUser = $student->portalUser;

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
            'contact_number' => $student->contact_number ?? '',
            'student_nic_code' => $student->student_nic_code ?? '',
            'apaar_id' => $student->apaar_id ?? '',
            'existing_photo_url' => $this->browserImageUrl($student->photo_url),
            'photo' => null,
            'late_status' => $student->late_status ?? '',
            'class_roll_no' => $student->class_roll_no ?? '',
            'exam_roll_number' => $student->exam_roll_number ?? '',
            'academic_stream' => $student->academic_stream ?? 'all',
            'subject_pattern' => $student->subject_pattern ?? '',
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
            'portal_access_enabled' => $portalUser !== null,
            'portal_password' => '',
            'portal_password_confirmation' => '',
            'portal_email' => $portalUser?->email ?? $student->email,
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
            'contact_number' => '',
            'student_nic_code' => '',
            'apaar_id' => '',
            'existing_photo_url' => null,
            'photo' => null,
            'late_status' => '',
            'class_roll_no' => '',
            'exam_roll_number' => '',
            'academic_stream' => 'all',
            'subject_pattern' => '',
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
            'portal_access_enabled' => true,
            'portal_password' => '',
            'portal_password_confirmation' => '',
            'portal_email' => '',
        ];
    }

    /**
     * @return array<int, array<string, string|int>>
     */
    protected function classOptions(): array
    {
        return SchoolClass::query()
            ->orderByRaw(
                "CASE
                    WHEN COALESCE(NULLIF(grade_en, ''), NULLIF(name_en, ''), NULLIF(grade, ''), name) REGEXP '^[0-9]+'
                        THEN CAST(COALESCE(NULLIF(grade_en, ''), NULLIF(name_en, ''), NULLIF(grade, ''), name) AS UNSIGNED)
                    ELSE 999
                END"
            )
            ->orderByRaw("COALESCE(NULLIF(grade_en, ''), NULLIF(name_en, ''), NULLIF(grade, ''), name)")
            ->orderBy('section')
            ->get()
            ->map(fn (SchoolClass $class) => [
                'value' => $class->id,
                'name' => (string) ($class->name_en ?? $class->name),
                'section' => (string) ($class->section_en ?? $class->section ?? ''),
                'label' => trim($class->name.' '.($class->section ? '- '.$class->section : '')),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function classFilterOptions(): array
    {
        $orderExpression = "COALESCE(NULLIF(MIN(grade_en), ''), NULLIF(MIN(name_en), ''), NULLIF(MIN(grade), ''), MIN(name))";

        return SchoolClass::query()
            ->select('name')
            ->whereNotNull('name')
            ->where('name', '!=', '')
            ->groupBy('name')
            ->orderByRaw(
                "CASE
                    WHEN {$orderExpression} REGEXP '^[0-9]+'
                        THEN CAST({$orderExpression} AS UNSIGNED)
                    ELSE 999
                END"
            )
            ->orderByRaw($orderExpression)
            ->get()
            ->map(fn (SchoolClass $class) => [
                'value' => $class->name,
                'label' => $class->name,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function sectionFilterOptions(?string $className = null): array
    {
        return SchoolClass::query()
            ->select('section')
            ->when($className !== null, fn (Builder $query) => $query->where('name', $className))
            ->whereNotNull('section')
            ->where('section', '!=', '')
            ->orderBy('section')
            ->distinct()
            ->get()
            ->map(fn (SchoolClass $class) => [
                'value' => $class->section,
                'label' => $class->section,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, array<int, array<string, string>>>
     */
    protected function sectionFilterMap(): array
    {
        return SchoolClass::query()
            ->select('name', 'section')
            ->whereNotNull('name')
            ->where('name', '!=', '')
            ->whereNotNull('section')
            ->where('section', '!=', '')
            ->orderByRaw(SchoolClassCatalog::numericOrderCase())
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
            ->orderBy('section')
            ->get()
            ->groupBy('name')
            ->map(fn ($classes) => $classes
                ->map(fn (SchoolClass $class) => [
                    'value' => $class->section,
                    'label' => $class->section,
                ])
                ->unique('value')
                ->values()
                ->all())
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    protected function rules(?Student $student = null): array
    {
        $portalUserId = $student?->portalUser?->id;
        $portalPasswordRules = ['nullable', 'string', 'min:8', 'confirmed'];

        if ($student === null) {
            array_unshift($portalPasswordRules, Rule::requiredIf(static fn () => request()->boolean('portal_access_enabled')));
        } else {
            array_unshift($portalPasswordRules, Rule::requiredIf(
                static fn () => request()->boolean('portal_access_enabled') && $portalUserId === null
            ));
        }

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
            'contact_number' => ['nullable', 'string', 'max:32'],
            'student_nic_code' => ['nullable', 'string', 'max:255', Rule::unique('students', 'student_nic_code')->ignore($student?->id)],
            'apaar_id' => ['nullable', 'string', 'max:255'],
            'existing_photo_url' => ['nullable', 'string', 'max:2048'],
            'photo' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'late_status' => ['nullable', 'string', 'max:255'],
            'class_roll_no' => ['nullable', 'string', 'max:255'],
            'exam_roll_number' => ['nullable', 'string', 'max:255'],
            'academic_stream' => ['nullable', 'in:arts,commerce,science,all'],
            'subject_pattern' => ['nullable', 'string', 'max:255'],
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
            'portal_access_enabled' => ['required', 'boolean'],
            'portal_password' => $portalPasswordRules,
            'portal_email' => ['nullable', 'email', 'max:255', Rule::unique('users', 'email')->ignore($portalUserId)],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function normalizeStudentFormPayload(array $payload, ?Student $student = null): array
    {
        $photoUrl = $this->syncStudentPhoto(
            $payload['existing_photo_url'] ?? null,
            $payload['photo'] ?? null,
            $student?->photo_url,
        );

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
            'contact_number' => $this->cleanPhone($payload['contact_number'] ?? null),
            'student_nic_code' => $this->cleanString($payload['student_nic_code'] ?? null),
            'apaar_id' => $this->cleanString($payload['apaar_id'] ?? null),
            'photo_url' => $photoUrl,
            'late_status' => $this->cleanString($payload['late_status'] ?? null),
            'class_roll_no' => $this->cleanString($payload['class_roll_no'] ?? null),
            'exam_roll_number' => $this->cleanString($payload['exam_roll_number'] ?? null),
            'academic_stream' => $this->normalizeAcademicStream($payload['academic_stream'] ?? null),
            'subject_pattern' => $this->cleanString($payload['subject_pattern'] ?? null),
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
            'contact_number' => ['nullable', 'string', 'max:32'],
            'student_nic_code' => ['nullable', 'string', 'max:255'],
            'apaar_id' => ['nullable', 'string', 'max:255'],
            'dob' => ['nullable'],
            'class_roll_no' => ['nullable', 'string', 'max:255'],
            'exam_roll_number' => ['nullable', 'string', 'max:255'],
            'academic_stream' => ['nullable', 'string', 'max:50'],
            'subject_pattern' => ['nullable', 'string', 'max:255'],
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
            'contact_number' => $this->cleanPhone($row['contact_number'] ?? ($row['phone'] ?? null)),
            'student_nic_code' => $this->cleanString($row['student_nic_code'] ?? null),
            'apaar_id' => $this->cleanString($row['apaar_id'] ?? null),
            'class_roll_no' => $this->cleanString($row['class_roll_no'] ?? null),
            'exam_roll_number' => $this->cleanString($row['exam_roll_number'] ?? null),
            'academic_stream' => $this->normalizeAcademicStream($row['academic_stream'] ?? ($row['stream'] ?? null)),
            'subject_pattern' => $this->cleanString($row['subject_pattern'] ?? ($row['pattern'] ?? null)),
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

    protected function syncStudentPhoto(mixed $keptValue, mixed $uploadedFile, ?string $currentUrl): ?string
    {
        $keepExisting = is_string($keptValue) ? $this->normalizeStoredImageUrl($keptValue) : null;

        if ($uploadedFile instanceof UploadedFile) {
            if ($currentUrl) {
                $this->deleteStoredImage($currentUrl);
            }

            return '/storage/'.$this->storeUploadedImage($uploadedFile, 'students');
        }

        if ($keepExisting !== null) {
            return $keepExisting;
        }

        if ($currentUrl) {
            $this->deleteStoredImage($currentUrl);
        }

        return null;
    }

    protected function storeUploadedImage(UploadedFile $uploadedImage, string $folder): string
    {
        $tenantKey = (string) (tenant()?->id ?? 'default');
        $extension = $uploadedImage->getClientOriginalExtension() ?: $uploadedImage->extension() ?: 'jpg';
        $filename = Str::uuid()->toString().'.'.$extension;

        return $uploadedImage->storeAs(
            "students/{$tenantKey}/{$folder}",
            $filename,
            'public',
        );
    }

    protected function deleteStoredImage(string $imageUrl): void
    {
        if (! str_starts_with($imageUrl, '/storage/')) {
            return;
        }

        Storage::disk('public')->delete(Str::after($imageUrl, '/storage/'));
    }

    protected function normalizeStoredImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = trim((string) $imageUrl);

        return $imageUrl !== '' ? $imageUrl : null;
    }

    protected function browserImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = $this->normalizeStoredImageUrl($imageUrl);

        if ($imageUrl === null) {
            return null;
        }

        if (Str::startsWith($imageUrl, ['http://', 'https://', '//', 'data:'])) {
            return $imageUrl;
        }

        if (Str::startsWith($imageUrl, '/storage/')) {
            return tenant_asset(Str::after($imageUrl, '/storage/'));
        }

        return asset(ltrim($imageUrl, '/'));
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
            'student_id' => null,
            'is_active' => (bool) ($studentPayload['is_active'] ?? true),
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
            'student_id' => $payload['student_id'] ?? null,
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

    protected function syncPortalUserAccount(Student $student, array $payload): void
    {
        $shouldEnablePortal = (bool) ($payload['portal_access_enabled'] ?? false);
        $portalUser = $student->portalUser;

        if (! $shouldEnablePortal) {
            if ($portalUser && $portalUser->hasRole('student')) {
                $portalUser->delete();
            }

            return;
        }

        $email = strtolower((string) ($this->cleanString($payload['portal_email'] ?? null) ?? $student->email));
        $password = $this->cleanString($payload['portal_password'] ?? null);
        $name = trim($student->first_name.' '.$student->last_name);

        if (! $portalUser) {
            $portalUser = User::query()->firstWhere('student_id', $student->id);
        }

        if (! $portalUser) {
            $portalUser = User::query()->firstWhere('email', $email);

            if ($portalUser && ! $portalUser->hasRole('student')) {
                $portalUser = null;
            }
        }

        $attributes = [
            'name' => $name !== '' ? $name : 'Student User',
            'email' => $email,
            'phone' => $student->contact_number,
            'student_id' => $student->id,
        ];

        if ($password !== null) {
            $attributes['password'] = Hash::make($password);
        } elseif (! $portalUser) {
            $attributes['password'] = Hash::make('Student@123');
        }

        if ($portalUser) {
            $portalUser->update($attributes);
        } else {
            $portalUser = User::query()->create($attributes);
        }

        $portalUser->syncRoles(['student']);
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
        $name = SchoolClassCatalog::normalizeClassName($this->cleanString($className));
        $sectionName = SchoolClassCatalog::normalizeSection($this->cleanString($section)) ?? 'A';

        if ($name === null) {
            return null;
        }

        $class = SchoolClass::query()
            ->where('name_en', $name)
            ->where('section_en', $sectionName)
            ->first();

        return $class ? (int) $class->id : null;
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

    protected function normalizeAcademicStream(mixed $value): ?string
    {
        $stream = strtolower((string) ($this->cleanString($value) ?? ''));

        return in_array($stream, ['arts', 'commerce', 'science', 'all'], true)
            ? $stream
            : null;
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

    protected function applyClassWiseOrdering(Builder $query, string $direction = 'asc'): void
    {
        $direction = $direction === 'desc' ? 'desc' : 'asc';
        $classLabel = "COALESCE(NULLIF(classes.grade_en, ''), NULLIF(classes.name_en, ''), NULLIF(classes.grade, ''), classes.name)";
        $sectionLabel = "COALESCE(NULLIF(classes.section_en, ''), classes.section)";

        $query
            ->orderByRaw(
                "CASE
                    WHEN {$classLabel} REGEXP '^[0-9]+'
                        THEN 0
                    WHEN {$classLabel} IS NULL
                        OR {$classLabel} = ''
                        THEN 2
                    ELSE 1
                END asc"
            )
            ->orderByRaw(
                "CASE
                    WHEN {$classLabel} REGEXP '^[0-9]+'
                        THEN CAST({$classLabel} AS UNSIGNED)
                    ELSE NULL
                END {$direction}"
            )
            ->orderByRaw("{$classLabel} {$direction}")
            ->orderByRaw(
                "CASE
                    WHEN {$sectionLabel} REGEXP '^[0-9]+'
                        THEN 0
                    WHEN {$sectionLabel} IS NULL
                        OR {$sectionLabel} = ''
                        THEN 2
                    ELSE 1
                END asc"
            )
            ->orderByRaw(
                "CASE
                    WHEN {$sectionLabel} REGEXP '^[0-9]+'
                        THEN CAST({$sectionLabel} AS UNSIGNED)
                    ELSE NULL
                END {$direction}"
            )
            ->orderByRaw("{$sectionLabel} {$direction}")
            ->orderBy('students.first_name', $direction)
            ->orderBy('students.last_name', $direction);
    }

    protected function applyStudentOrdering(Builder $query, string $sort, string $direction): void
    {
        $direction = $direction === 'desc' ? 'desc' : 'asc';

        switch ($sort) {
            case 'name':
                $query
                    ->orderBy('students.first_name', $direction)
                    ->orderBy('students.last_name', $direction);
                break;
            case 'email':
                $query->orderBy('students.email', $direction);
                break;
            case 'admission_number':
                $this->applyAdmissionNumberOrdering($query, $direction);
                break;
            case 'gender':
                $query->orderBy('students.gender', $direction);
                break;
            case 'date_of_birth':
                $query->orderBy('students.date_of_birth', $direction);
                break;
            case 'is_active':
                $query
                    ->orderBy('students.is_active', $direction)
                    ->orderBy('students.first_name')
                    ->orderBy('students.last_name');
                break;
            case 'class_name':
            default:
                $this->applyClassWiseOrdering($query, $direction);
                break;
        }
    }

    protected function normalizeStudentSort(?string $sort): string
    {
        return in_array($sort, [
            'name',
            'email',
            'class_name',
            'admission_number',
            'gender',
            'date_of_birth',
            'is_active',
        ], true) ? $sort : 'class_name';
    }

    protected function normalizeSortDirection(?string $direction): string
    {
        return $direction === 'desc' ? 'desc' : 'asc';
    }

    protected function applyAdmissionNumberOrdering(Builder $query, string $direction = 'asc'): void
    {
        $direction = $direction === 'desc' ? 'desc' : 'asc';

        $query
            ->orderByRaw(
                "CASE
                    WHEN students.admission_number REGEXP '^[0-9]+$' THEN 0
                    WHEN students.admission_number IS NULL OR students.admission_number = '' THEN 2
                    ELSE 1
                END asc"
            )
            ->orderByRaw(
                "CASE
                    WHEN students.admission_number REGEXP '^[0-9]+$'
                        THEN CAST(students.admission_number AS UNSIGNED)
                    ELSE NULL
                END {$direction}"
            )
            ->orderBy('students.admission_number', $direction)
            ->orderBy('students.first_name', 'asc')
            ->orderBy('students.last_name', 'asc');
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
