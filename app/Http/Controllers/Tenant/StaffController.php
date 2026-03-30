<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Staff;
use App\Support\StaffSpreadsheetImporter;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class StaffController extends Controller
{
    public function __construct(
        protected StaffSpreadsheetImporter $importer,
    ) {
    }

    public function index(): Response
    {
        $staff = Staff::query()
            ->orderBy('name')
            ->paginate(12)
            ->through(fn (Staff $member) => [
                'id' => $member->id,
                'name' => $member->name,
                'employee_id' => $member->employee_id,
                'father_name' => $member->father_name,
                'gender' => $member->gender,
                'dob' => $member->dob?->format('d M Y'),
                'post' => $member->post,
                'subject' => $member->subject,
                'date_of_joining' => $member->date_of_joining?->format('d M Y'),
                'address' => $member->address,
                'aadhar_no' => $member->aadhar_no,
                'pan_no' => $member->pan_no,
                'mobile_no' => $member->mobile_no,
                'blood_group' => $member->blood_group,
                'email' => $member->email,
            ]);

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
                'store' => route('tenant.staff.store'),
                'import' => route('tenant.staff.import'),
            ],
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
            ],
            'create_defaults' => $this->blankStaff(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        Staff::create($this->normalizePayload($validated));

        return Redirect::route('tenant.staff.index')->with('success', 'Staff member created successfully.');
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
            $prepared = $this->normalizePayload($row);
            $existing = null;

            if (! empty($prepared['employee_id'])) {
                $existing = Staff::query()->firstWhere('employee_id', $prepared['employee_id']);
            }

            $validator = Validator::make($prepared, $this->rules($existing?->id));

            if ($validator->fails()) {
                $skipped[] = 'row '.($row['__row'] ?? '?').' ('.$validator->errors()->first().')';
                continue;
            }

            if ($existing) {
                $existing->update($prepared);
                $updated++;
                continue;
            }

            Staff::create($prepared);
            $created++;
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

    /**
     * @return array<string, mixed>
     */
    protected function blankStaff(): array
    {
        return [
            'name' => '',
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
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function normalizePayload(array $payload): array
    {
        return [
            'name' => $this->cleanString($payload['name'] ?? null),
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
    protected function rules(?int $ignoreId = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'employee_id' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('staff', 'employee_id')->ignore($ignoreId),
            ],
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
            'email' => ['nullable', 'email', 'max:255'],
        ];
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
}
