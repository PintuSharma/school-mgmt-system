<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Staff;
use App\Models\Tenant\User;
use App\Support\SchoolClassCatalog;
use App\Support\StaffSpreadsheetImporter;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Yajra\DataTables\Facades\DataTables;

class StaffController extends Controller
{
    private const POSTS = [
        'Principal and Equivalent',
        'Lecturer (I Gr.)',
        'Senior Teacher',
        'Teacher Level-2',
        'Teacher Level-1',
        'Physical Education Teacher',
        'Librarian (III Gr.)',
        'Senior Assistant',
        'Junior Assistant',
        'Class IV',
        'Vice Principal (School)',
        'Basic Computer Instructor',
    ];

    public function __construct(
        protected StaffSpreadsheetImporter $importer,
    ) {
    }

    public function index(Request $request): Response|JsonResponse
    {
        $query = Staff::query()
            ->with(['user:id,email', 'classTeacherClasses:id,name,name_en,section,section_en']);

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($query)
                ->filterColumn('has_login', function ($q, string $keyword): void {
                    $normalized = strtolower(trim($keyword));

                    if ($normalized === 'linked' || $normalized === 'yes') {
                        $q->whereNotNull('user_id');
                    } elseif ($normalized === 'no login' || $normalized === 'no') {
                        $q->whereNull('user_id');
                    } else {
                        $q->whereHas('user', fn ($u) => $u->where('email', 'like', "%{$keyword}%"));
                    }
                });

            return \App\Support\YajraDataTableResponder::make(
                $dataTable,
                fn (Staff $member): array => $this->staffPayload($member),
            );
        }

        $staff = (clone $query)
            ->orderBy('name')
            ->paginate(12)
            ->through(fn (Staff $member) => $this->staffPayload($member));

        return Inertia::render('Tenant/Staff/Index', [
            'staff' => $staff,
            'stats' => [
                'total_staff' => Staff::query()->count(),
                'recent_joiners' => Staff::query()
                    ->whereDate('date_of_joining', '>=', now()->subYear()->toDateString())
                    ->count(),
                'active_subjects' => Staff::query()
                    ->whereNotNull('subject')
                    ->where('subject', '!=', '')
                    ->distinct('subject')
                    ->count('subject'),
            ],
            'routes' => [
                'create' => route('tenant.staff.create'),
                'import' => route('tenant.staff.import'),
            ],
            'posts' => self::POSTS,
            'class_options' => SchoolClass::query()
                ->orderByRaw(SchoolClassCatalog::numericOrderCase())
                ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
                ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
                ->get()
                ->map(fn (SchoolClass $class) => [
                    'value' => (string) $class->id,
                    'label' => trim(($class->name_en ?? $class->name).' '.(($class->section_en ?? $class->section) ? '- '.($class->section_en ?? $class->section) : '')),
                ])
                ->values()
                ->all(),
            'expected_headers' => [
                'Name',
                'EmployeeID',
                'FatherName',
                'Gender',
                'DOB',
                'Post',
                'Subject',
                'Date Of Joining',
                'Address',
                'Aadhar No',
                'PAN No',
                'Mobile No',
                'Blood Group',
                'Email',
                'Password',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/Staff/Create', [
            'staff' => $this->blankStaff(),
            'submit_url' => route('tenant.staff.store'),
            'index_url' => route('tenant.staff.index'),
            'posts' => self::POSTS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        DB::transaction(function () use ($validated): void {
            $user = $this->syncUserAccount(null, $validated);

            Staff::create([
                ...$this->normalizeStaffPayload($validated, null),
                'user_id' => $user?->id,
            ]);
        });

        return Redirect::route('tenant.staff.index')->with('success', 'Staff member created successfully.');
    }

    public function edit(Staff $staff): Response
    {
        $staff->load('user');

        return Inertia::render('Tenant/Staff/Edit', [
            'staff' => $this->staffFormPayload($staff),
            'submit_url' => route('tenant.staff.update', $staff),
            'index_url' => route('tenant.staff.index'),
            'posts' => self::POSTS,
        ]);
    }

    public function update(Request $request, Staff $staff): RedirectResponse
    {
        $validated = $request->validate($this->rules($staff));

        DB::transaction(function () use ($staff, $validated): void {
            $staff->load('user');
            $user = $this->syncUserAccount($staff->user, $validated);

            $staff->update([
                ...$this->normalizeStaffPayload($validated, $staff),
                'user_id' => $user?->id,
            ]);
        });

        return Redirect::route('tenant.staff.index')->with('success', 'Staff member updated successfully.');
    }

    public function updatePhoto(Request $request, Staff $staff): RedirectResponse
    {
        $validated = $request->validate([
            'photo' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $staff->update([
            'photo_url' => $this->syncStaffPhoto(null, $validated['photo'], $staff->photo_url),
        ]);

        return Redirect::back()->with('success', 'Staff photo updated successfully.');
    }

    public function updatePost(Request $request, Staff $staff): RedirectResponse
    {
        $staff->update($request->validate([
            'post' => ['nullable', 'string', Rule::in(self::POSTS)],
        ]));

        return Redirect::back()->with('success', 'Staff post updated successfully.');
    }

    public function destroy(Staff $staff): RedirectResponse
    {
        DB::transaction(function () use ($staff): void {
            $staff->load('user');
            $user = $staff->user;

            if ($staff->photo_url) {
                $this->deleteStoredImage($staff->photo_url);
            }

            $staff->delete();

            if ($user) {
                $user->delete();
            }
        });

        return Redirect::route('tenant.staff.index')->with('success', 'Staff member deleted successfully.');
    }

    public function import(Request $request): RedirectResponse
    {
        $request->validate([
            'staff_file' => ['required', 'file', 'mimes:xlsx,csv,txt', 'max:5120'],
        ]);

        try {
            $rows = $this->importer->rows($request->file('staff_file'));
        } catch (RuntimeException $exception) {
            return Redirect::route('tenant.staff.index')->with('error', $exception->getMessage());
        }

        if ($rows === []) {
            return Redirect::route('tenant.staff.index')->with('error', 'The uploaded file did not contain any staff rows to import.');
        }

        $created = 0;
        $updated = 0;
        $skipped = [];

        foreach ($rows as $row) {
            $existing = null;
            $employeeId = $this->cleanString($row['employee_id'] ?? null);

            if ($employeeId !== null) {
                $existing = Staff::query()->firstWhere('employee_id', $employeeId);
            }

            $validator = Validator::make($row, $this->importRules($existing));

            if ($validator->fails()) {
                $skipped[] = 'row '.($row['__row'] ?? '?').' ('.$validator->errors()->first().')';
                continue;
            }

            $prepared = $this->normalizeStaffPayload($row, $existing);

            DB::transaction(function () use ($existing, $row, $prepared, &$created, &$updated): void {
                if ($existing) {
                    $existing->load('user');
                    $user = $this->syncImportedUserAccount($existing->user, $row);
                    $existing->update([
                        ...$prepared,
                        'user_id' => $user?->id,
                    ]);
                    $updated++;

                    return;
                }

                $user = $this->syncImportedUserAccount(null, $row);

                Staff::create([
                    ...$prepared,
                    'user_id' => $user?->id,
                ]);
                $created++;
            });
        }

        if ($created === 0 && $updated === 0) {
            return Redirect::route('tenant.staff.index')->with(
                'error',
                'No staff records were imported. Skipped '.count($skipped).' row(s): '.implode(', ', array_slice($skipped, 0, 5)),
            );
        }

        $summary = "Import complete: {$created} created, {$updated} updated.";

        if ($skipped !== []) {
            $summary .= ' Skipped '.count($skipped).' row(s): '.implode(', ', array_slice($skipped, 0, 5));

            if (count($skipped) > 5) {
                $summary .= ', and more.';
            }
        }

        return Redirect::route('tenant.staff.index')->with('success', $summary);
    }

    public function updateClassTeacherAssignments(Request $request, Staff $staff): RedirectResponse
    {
        $validated = $request->validate([
            'class_ids' => ['nullable', 'array'],
            'class_ids.*' => ['integer', 'exists:classes,id'],
        ]);

        $classIds = collect($validated['class_ids'] ?? [])
            ->map(fn ($id) => (int) $id)
            ->unique()
            ->values();

        DB::transaction(function () use ($staff, $classIds): void {
            if ($classIds->isNotEmpty()) {
                SchoolClass::query()
                    ->whereIn('id', $classIds)
                    ->update(['teacher_id' => $staff->id]);

                DB::table('class_teacher_assignments')
                    ->whereIn('class_id', $classIds)
                    ->where('staff_id', '!=', $staff->id)
                    ->delete();
            }

            DB::table('class_teacher_assignments')
                ->where('staff_id', $staff->id)
                ->whereNotIn('class_id', $classIds->all())
                ->delete();

            foreach ($classIds as $classId) {
                DB::table('class_teacher_assignments')->updateOrInsert(
                    ['class_id' => $classId],
                    [
                        'staff_id' => $staff->id,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                );
            }

            $removeIds = SchoolClass::query()
                ->where('teacher_id', $staff->id)
                ->whereNotIn('id', $classIds->all())
                ->pluck('id');

            if ($removeIds->isNotEmpty()) {
                SchoolClass::query()
                    ->whereIn('id', $removeIds)
                    ->update(['teacher_id' => null]);
            }
        });

        return Redirect::route('tenant.staff.index')->with('success', 'Class teacher assignments updated successfully.');
    }

    protected function syncUserAccount(?User $user, array $validated): ?User
    {
        $email = $this->cleanString($validated['email'] ?? null);

        if ($email === null) {
            if ($user) {
                $user->delete();
            }

            return null;
        }

        $payload = [
            'name' => (string) ($this->cleanString($validated['name'] ?? null) ?? 'Staff User'),
            'email' => $email,
        ];

        if (! empty($validated['password'])) {
            $payload['password'] = Hash::make((string) $validated['password']);
        }

        if ($user) {
            $user->update($payload);
            $user->syncRoles(['staff']);

            return $user->fresh();
        }

        if (! array_key_exists('password', $payload)) {
            return null;
        }

        $user = User::create($payload);
        $user->syncRoles(['staff']);

        return $user;
    }

    protected function syncImportedUserAccount(?User $user, array $payload): ?User
    {
        $normalized = $payload;

        if (empty($normalized['password'])) {
            $normalized['password'] = $this->importPasswordFallback($payload);
            $normalized['password_confirmation'] = $normalized['password'];
        }

        return $this->syncUserAccount($user, $normalized);
    }

    /**
     * @return array<string, mixed>
     */
    protected function blankStaff(): array
    {
        return [
            'name' => '',
            'existing_photo_url' => null,
            'photo' => null,
            'employee_id' => '',
            'father_name' => '',
            'gender' => '',
            'dob' => '',
            'post' => '',
            'subject' => '',
            'date_of_joining' => '',
            'address' => '',
            'aadhar_no' => '',
            'pan_no' => '',
            'mobile_no' => '',
            'blood_group' => '',
            'email' => '',
            'password' => '',
            'password_confirmation' => '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function staffPayload(Staff $staff): array
    {
        return [
            'id' => $staff->id,
            'name' => $staff->name,
            'photo_url' => $this->browserImageUrl($staff->photo_url),
            'employee_id' => $staff->employee_id,
            'father_name' => $staff->father_name,
            'gender' => $staff->gender,
            'dob' => $staff->dob?->format('d M Y'),
            'post' => $staff->post,
            'subject' => $staff->subject,
            'date_of_joining' => $staff->date_of_joining?->format('d M Y'),
            'address' => $staff->address,
            'aadhar_no' => $staff->aadhar_no,
            'pan_no' => $staff->pan_no,
            'mobile_no' => $staff->mobile_no,
            'blood_group' => $staff->blood_group,
            'email' => $staff->email,
            'login_email' => $staff->user?->email,
            'has_login' => $staff->user !== null,
            'class_teacher_class_ids' => $staff->classTeacherClasses->pluck('id')->map(fn ($id) => (string) $id)->values()->all(),
            'class_teacher_labels' => $staff->classTeacherClasses
                ->map(fn (SchoolClass $class) => trim(($class->name_en ?? $class->name).' '.(($class->section_en ?? $class->section) ? '- '.($class->section_en ?? $class->section) : '')))
                ->values()
                ->all(),
            'edit_url' => route('tenant.staff.edit', $staff),
            'delete_url' => route('tenant.staff.destroy', $staff),
            'assign_classes_url' => route('tenant.staff.class-teacher-assignments.update', $staff),
            'update_post_url' => route('tenant.staff.post.update', $staff),
            'photo_update_url' => route('tenant.staff.photo.update', $staff),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function staffFormPayload(Staff $staff): array
    {
        return [
            'name' => $staff->name ?? '',
            'existing_photo_url' => $this->browserImageUrl($staff->photo_url),
            'photo' => null,
            'employee_id' => $staff->employee_id ?? '',
            'father_name' => $staff->father_name ?? '',
            'gender' => $staff->gender ?? '',
            'dob' => $staff->dob?->format('Y-m-d') ?? '',
            'post' => $staff->post ?? '',
            'subject' => $staff->subject ?? '',
            'date_of_joining' => $staff->date_of_joining?->format('Y-m-d') ?? '',
            'address' => $staff->address ?? '',
            'aadhar_no' => $staff->aadhar_no ?? '',
            'pan_no' => $staff->pan_no ?? '',
            'mobile_no' => $staff->mobile_no ?? '',
            'blood_group' => $staff->blood_group ?? '',
            'email' => $staff->user?->email ?? $staff->email ?? '',
            'password' => '',
            'password_confirmation' => '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function normalizeStaffPayload(array $payload, ?Staff $staff = null): array
    {
        $photoUrl = $this->syncStaffPhoto(
            $payload['existing_photo_url'] ?? null,
            $payload['photo'] ?? null,
            $staff?->photo_url,
        );

        return [
            'name' => $this->cleanString($payload['name'] ?? null),
            'photo_url' => $photoUrl,
            'employee_id' => $this->cleanString($payload['employee_id'] ?? null),
            'father_name' => $this->cleanString($payload['father_name'] ?? null),
            'gender' => $this->normalizeGender($payload['gender'] ?? null),
            'dob' => $this->normalizeDate($payload['dob'] ?? null),
            'post' => $this->cleanString($payload['post'] ?? null),
            'subject' => $this->cleanString($payload['subject'] ?? null),
            'date_of_joining' => $this->normalizeDate($payload['date_of_joining'] ?? null),
            'address' => $this->cleanString($payload['address'] ?? null),
            'aadhar_no' => $this->cleanString($payload['aadhar_no'] ?? null),
            'pan_no' => strtoupper((string) ($this->cleanString($payload['pan_no'] ?? null) ?? '')) ?: null,
            'mobile_no' => $this->cleanString($payload['mobile_no'] ?? null),
            'blood_group' => strtoupper((string) ($this->cleanString($payload['blood_group'] ?? null) ?? '')) ?: null,
            'email' => $this->cleanString($payload['email'] ?? null),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function rules(?Staff $staff = null): array
    {
        $staffId = $staff?->id;
        $userId = $staff?->user_id;

        return [
            'name' => ['required', 'string', 'max:255'],
            'existing_photo_url' => ['nullable', 'string', 'max:2048'],
            'photo' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'employee_id' => ['nullable', 'string', 'max:255', Rule::unique('staff', 'employee_id')->ignore($staffId)],
            'father_name' => ['nullable', 'string', 'max:255'],
            'gender' => ['nullable', 'string', Rule::in(['Male', 'Female', 'Other'])],
            'dob' => ['nullable', 'date'],
            'post' => ['nullable', 'string', 'max:255'],
            'subject' => ['nullable', 'string', 'max:255'],
            'date_of_joining' => ['nullable', 'date'],
            'address' => ['nullable', 'string', 'max:1000'],
            'aadhar_no' => ['nullable', 'string', 'max:32'],
            'pan_no' => ['nullable', 'string', 'max:32'],
            'mobile_no' => ['nullable', 'string', 'max:32'],
            'blood_group' => ['nullable', 'string', 'max:10'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('users', 'email')->ignore($userId)],
            'password' => [$staff ? 'nullable' : 'required_with:email', 'confirmed', 'min:8'],
            'password_confirmation' => ['nullable', 'string', 'min:8'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function importRules(?Staff $staff = null): array
    {
        $userId = $staff?->user_id;

        return [
            'name' => ['required', 'string', 'max:255'],
            'employee_id' => ['nullable', 'string', 'max:255', Rule::unique('staff', 'employee_id')->ignore($staff?->id)],
            'father_name' => ['nullable', 'string', 'max:255'],
            'gender' => ['nullable', 'string'],
            'dob' => ['nullable'],
            'post' => ['nullable', 'string', 'max:255'],
            'subject' => ['nullable', 'string', 'max:255'],
            'date_of_joining' => ['nullable'],
            'address' => ['nullable', 'string', 'max:1000'],
            'aadhar_no' => ['nullable', 'string', 'max:32'],
            'pan_no' => ['nullable', 'string', 'max:32'],
            'mobile_no' => ['nullable', 'string', 'max:32'],
            'blood_group' => ['nullable', 'string', 'max:10'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('users', 'email')->ignore($userId)],
            'password' => ['nullable', 'string', 'min:8'],
        ];
    }

    protected function importPasswordFallback(array $payload): ?string
    {
        foreach (['employee_id', 'mobile_no'] as $field) {
            $candidate = $this->cleanString($payload[$field] ?? null);

            if ($candidate !== null && mb_strlen($candidate) >= 8) {
                return $candidate;
            }
        }

        $email = $this->cleanString($payload['email'] ?? null);

        if ($email !== null) {
            $localPart = Str::before($email, '@');
            $base = preg_replace('/[^A-Za-z0-9]/', '', $localPart) ?? '';

            if ($base !== '') {
                return Str::limit($base, 20, '').'@12345';
            }

            return $email;
        }

        return null;
    }

    protected function cleanString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $cleaned = trim((string) $value);

        return $cleaned === '' ? null : $cleaned;
    }

    protected function normalizeGender(mixed $value): ?string
    {
        $cleaned = $this->cleanString($value);
        $gender = strtolower((string) ($cleaned ?? ''));

        return match ($gender) {
            'm', 'male' => 'Male',
            'f', 'female' => 'Female',
            'o', 'other' => 'Other',
            default => $cleaned,
        };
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
            return $date;
        }
    }

    protected function syncStaffPhoto(mixed $keptValue, mixed $uploadedFile, ?string $currentUrl): ?string
    {
        $keepExisting = is_string($keptValue) ? $this->normalizeStoredImageUrl($keptValue) : null;

        if ($uploadedFile instanceof UploadedFile) {
            if ($currentUrl) {
                $this->deleteStoredImage($currentUrl);
            }

            return '/storage/'.$this->storeUploadedImage($uploadedFile, 'staff');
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
            "staff/{$tenantKey}/{$folder}",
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
}
