<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\PaymentTransaction;
use App\Models\Central\Tenant;
use App\Models\Tenant\AcademicSession;
use App\Models\Tenant\Fee;
use App\Models\Tenant\FeeStructure;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use App\Services\Payments\PaymentService;
use App\Support\MpdfHtmlWriter;
use App\Support\SchoolClassCatalog;
use App\Support\YajraDataTableResponder;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;
use Mpdf\Config\ConfigVariables;
use Mpdf\Config\FontVariables;
use Mpdf\Mpdf;
use Symfony\Component\HttpFoundation\Response as HttpResponse;
use Yajra\DataTables\Facades\DataTables;

class FeeController extends Controller
{
    public function __construct(protected PaymentService $paymentService)
    {
    }

    public function index(Request $request): Response|JsonResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User, HttpResponse::HTTP_FORBIDDEN);

        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);

        $currentSession = AcademicSession::current();
        $settings = $this->feeSettings($tenant);
        $student = $this->resolveStudentForUser($user);
        $canManage = $this->canManage($user);
        $canViewAll = $canManage || $user->can('tenant.fees.view');
        $scopeStudent = $canViewAll ? null : $student;

        abort_if(! $canViewAll && ! $scopeStudent, HttpResponse::HTTP_FORBIDDEN, 'Student account is not linked to a student record.');

        $feesBaseQuery = Fee::query()
            ->leftJoin('students', 'fees.student_id', '=', 'students.id')
            ->leftJoin('classes', 'fees.class_id', '=', 'classes.id')
            ->leftJoin('fee_structures', 'fees.fee_structure_id', '=', 'fee_structures.id')
            ->select('fees.*')
            ->with([
                'student.schoolClass:id,name,section',
                'feeStructure:id,title',
                'schoolClass:id,name,section',
                'academicSession:id,name',
                'collector:id,name',
            ])
            ->when($scopeStudent, fn (Builder $query) => $query->where('fees.student_id', $scopeStudent->id));

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($feesBaseQuery)
                ->filterColumn('title', function (Builder $query, string $keyword): void {
                    $query->where(function (Builder $sub) use ($keyword): void {
                        $sub->where('fee_structures.title', 'like', "%{$keyword}%")
                            ->orWhere('fees.receipt_number', 'like', "%{$keyword}%");
                    });
                })
                ->orderColumn('title', function (Builder $query, string $order): void {
                    $query->orderBy('fee_structures.title', $order);
                })
                ->filterColumn('student_name', function (Builder $query, string $keyword): void {
                    $query->where(function (Builder $sub) use ($keyword): void {
                        $sub->whereRaw(
                            "CONCAT(COALESCE(students.first_name, ''), ' ', COALESCE(students.last_name, '')) LIKE ?",
                            ["%{$keyword}%"],
                        )
                            ->orWhere('students.admission_number', 'like', "%{$keyword}%")
                            ->orWhere('students.email', 'like', "%{$keyword}%");
                    });
                })
                ->orderColumn('student_name', function (Builder $query, string $order): void {
                    $query->orderBy('students.first_name', $order)->orderBy('students.last_name', $order);
                })
                ->filterColumn('class_name', function (Builder $query, string $keyword): void {
                    $query->where(function (Builder $sub) use ($keyword): void {
                        $sub->whereRaw(
                            "TRIM(CONCAT(COALESCE(classes.name, ''), ' ', COALESCE(classes.section, ''))) LIKE ?",
                            ["%{$keyword}%"],
                        )
                            ->orWhere('classes.name', 'like', "%{$keyword}%")
                            ->orWhere('classes.section', 'like', "%{$keyword}%");
                    });
                })
                ->orderColumn('class_name', function (Builder $query, string $order): void {
                    $query->orderBy('classes.name', $order)->orderBy('classes.section', $order);
                })
                ->filterColumn('status', function (Builder $query, string $keyword): void {
                    $query->where('fees.status', 'like', "%{$keyword}%");
                })
                ->filter(function (Builder $query) use ($request): void {
                    $search = trim((string) $request->input('search.value', ''));

                    if ($search === '') {
                        return;
                    }

                    $query->where(function (Builder $sub) use ($search): void {
                        $sub->where('fee_structures.title', 'like', "%{$search}%")
                            ->orWhere('fees.receipt_number', 'like', "%{$search}%")
                            ->orWhere('fees.status', 'like', "%{$search}%")
                            ->orWhereRaw(
                                "CONCAT(COALESCE(students.first_name, ''), ' ', COALESCE(students.last_name, '')) LIKE ?",
                                ["%{$search}%"],
                            )
                            ->orWhere('students.admission_number', 'like', "%{$search}%")
                            ->orWhere('students.email', 'like', "%{$search}%")
                            ->orWhere('classes.name', 'like', "%{$search}%")
                            ->orWhere('classes.section', 'like', "%{$search}%");
                    });
                }, true);

            return YajraDataTableResponder::make(
                $dataTable,
                fn (Fee $fee): array => $this->feePayload($fee, $scopeStudent !== null),
            );
        }

        $summaryQuery = Fee::query()
            ->when($scopeStudent, fn ($query) => $query->where('student_id', $scopeStudent->id));

        $stats = [
            'total' => (clone $summaryQuery)->count(),
            'paid' => (clone $summaryQuery)->where('status', 'paid')->count(),
            'pending' => (clone $summaryQuery)->where('status', 'pending')->count(),
            'exempted' => (clone $summaryQuery)->where('status', 'exempted')->count(),
            'pending_amount' => number_format((float) ((clone $summaryQuery)->where('status', 'pending')->sum('amount')), 2, '.', ''),
            'collected_amount' => number_format((float) ((clone $summaryQuery)->where('status', 'paid')->sum('paid_amount')), 2, '.', ''),
        ];

        $structures = [];

        if ($canViewAll) {
            $structures = FeeStructure::query()
                ->with(['schoolClass:id,name,section', 'academicSession:id,name'])
                ->withCount([
                    'fees as paid_count' => fn ($query) => $query->where('status', 'paid'),
                    'fees as pending_count' => fn ($query) => $query->where('status', 'pending'),
                    'fees as exempted_count' => fn ($query) => $query->where('status', 'exempted'),
                ])
                ->where('session_id', $currentSession->id)
                ->latest('id')
                ->get()
                ->map(fn (FeeStructure $structure) => [
                    'id' => $structure->id,
                    'title' => $structure->title,
                    'amount' => $structure->amount,
                    'due_date' => $structure->due_date?->toDateString(),
                    'description' => $structure->description,
                    'class_name' => $this->classLabel($structure->schoolClass),
                    'session_name' => $structure->academicSession?->name,
                    'paid_count' => $structure->paid_count,
                    'pending_count' => $structure->pending_count,
                    'exempted_count' => $structure->exempted_count,
                ])
                ->all();
        }

        return Inertia::render('Tenant/Fees/Index', [
            'mode' => $canViewAll ? 'manage' : 'student',
            'module_enabled' => $settings['enabled'],
            'settings' => $settings,
            'gateway' => [
                'configured' => $this->paymentService->gatewayConfigured(),
            ],
            'stats' => $stats,
            'current_session' => [
                'id' => $currentSession->id,
                'name' => $currentSession->name,
            ],
            'student' => $scopeStudent ? $this->studentSummary($scopeStudent) : null,
            'structures' => $structures,
            'classes' => SchoolClass::query()
                ->orderByRaw(SchoolClassCatalog::numericOrderCase())
                ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
                ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
                ->get(['id', 'name', 'section'])
                ->map(fn (SchoolClass $class) => [
                    'id' => $class->id,
                    'name' => (string) $class->name,
                    'section' => (string) ($class->section ?? ''),
                    'label' => $this->classLabel($class),
                ])
                ->all(),
            'permissions' => [
                'can_manage' => $canManage,
                'can_view_all' => $canViewAll,
                'can_pay' => $scopeStudent !== null || $canManage,
            ],
            'routes' => [
                'index' => route('tenant.fees.index'),
                'settings' => route('tenant.fees.settings'),
                'structures' => route('tenant.fees.structures.store'),
                'manual_collect' => route('tenant.fees.collect'),
                'exempt' => route('tenant.fees.exempt'),
                'online_order' => route('tenant.fees.online.order'),
                'online_verify' => route('tenant.fees.online.verify'),
            ],
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $this->canManage($user), HttpResponse::HTTP_FORBIDDEN);

        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
            'account_name' => ['nullable', 'string', 'max:255'],
            'bank_name' => ['nullable', 'string', 'max:255'],
            'account_number' => ['nullable', 'string', 'max:255'],
            'ifsc_code' => ['nullable', 'string', 'max:50'],
            'upi_id' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);

        $tenantData = $tenant->data ?? [];
        $tenantData['fees_module'] = [
            'enabled' => (bool) $validated['enabled'],
            'account_name' => trim((string) ($validated['account_name'] ?? '')),
            'bank_name' => trim((string) ($validated['bank_name'] ?? '')),
            'account_number' => trim((string) ($validated['account_number'] ?? '')),
            'ifsc_code' => trim((string) ($validated['ifsc_code'] ?? '')),
            'upi_id' => trim((string) ($validated['upi_id'] ?? '')),
            'notes' => trim((string) ($validated['notes'] ?? '')),
        ];

        $tenant->update(['data' => $tenantData]);

        return Redirect::route('tenant.fees.index')
            ->with('success', 'Fee module settings updated.');
    }

    public function storeStructure(Request $request): RedirectResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $this->canManage($user), HttpResponse::HTTP_FORBIDDEN);

        $validated = $request->validate([
            'class_id' => ['required', 'integer', 'exists:classes,id'],
            'title' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:0'],
            'due_date' => ['nullable', 'date'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $session = AcademicSession::current();
        $schoolClass = SchoolClass::query()->findOrFail($validated['class_id']);
        $students = Student::query()
            ->where('class_id', $schoolClass->id)
            ->where('is_active', true)
            ->get();

        DB::transaction(function () use ($validated, $session, $schoolClass, $students): void {
            $structure = FeeStructure::query()->create([
                'session_id' => $session->id,
                'class_id' => $schoolClass->id,
                'title' => trim($validated['title']),
                'amount' => $validated['amount'],
                'due_date' => $validated['due_date'] ?? null,
                'description' => trim((string) ($validated['description'] ?? '')) ?: null,
                'is_active' => true,
            ]);

            foreach ($students as $student) {
                Fee::query()->firstOrCreate(
                    [
                        'fee_structure_id' => $structure->id,
                        'student_id' => $student->id,
                    ],
                    [
                        'session_id' => $session->id,
                        'class_id' => $schoolClass->id,
                        'title' => $structure->title,
                        'amount' => $structure->amount,
                        'base_amount' => $structure->amount,
                        'exempted_amount' => 0,
                        'paid_amount' => 0,
                        'due_date' => $structure->due_date,
                        'status' => 'pending',
                        'assigned_at' => now(),
                        'notes' => $structure->description,
                        'meta' => [
                            'class_name' => $this->classLabel($schoolClass),
                            'session_name' => $session->name,
                        ],
                    ],
                );
            }
        });

        return Redirect::route('tenant.fees.index')
            ->with('success', 'Fee plan created and assigned to the selected class.');
    }

    public function collect(Request $request): RedirectResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $this->canManage($user), HttpResponse::HTTP_FORBIDDEN);

        $validated = $request->validate([
            'fee_id' => ['required', 'integer', 'exists:fees,id'],
            'paid_at' => ['nullable', 'date'],
            'payment_reference' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $fee = Fee::query()->with('student.schoolClass')->findOrFail($validated['fee_id']);
        abort_if($fee->status === 'paid', HttpResponse::HTTP_UNPROCESSABLE_ENTITY, 'This fee is already paid.');

        $fee->update([
            'status' => 'paid',
            'paid_amount' => $fee->amount,
            'paid_at' => $validated['paid_at'] ?? now(),
            'payment_method' => 'manual',
            'payment_reference' => trim((string) ($validated['payment_reference'] ?? '')) ?: null,
            'receipt_number' => $fee->receipt_number ?: $this->nextReceiptNumber(),
            'collected_by_user_id' => $user->id,
            'notes' => trim((string) ($validated['notes'] ?? '')) ?: $fee->notes,
        ]);

        return Redirect::route('tenant.fees.index')
            ->with('success', 'Fee marked as collected successfully.');
    }

    public function exempt(Request $request): RedirectResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $this->canManage($user), HttpResponse::HTTP_FORBIDDEN);

        $validated = $request->validate([
            'fee_id' => ['required', 'integer', 'exists:fees,id'],
            'exempted_amount' => ['required', 'numeric', 'min:0'],
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $fee = Fee::query()->findOrFail($validated['fee_id']);
        abort_if($fee->status === 'paid', HttpResponse::HTTP_UNPROCESSABLE_ENTITY, 'Paid fees cannot be exempted.');

        $baseAmount = (float) ($fee->base_amount ?: $fee->amount);
        $exemptedAmount = min((float) $validated['exempted_amount'], $baseAmount);
        $payableAmount = max($baseAmount - $exemptedAmount, 0);

        $fee->update([
            'base_amount' => $baseAmount,
            'exempted_amount' => $exemptedAmount,
            'amount' => $payableAmount,
            'paid_amount' => 0,
            'status' => $payableAmount === 0.0 ? 'exempted' : 'pending',
            'paid_at' => null,
            'payment_method' => null,
            'payment_reference' => null,
            'receipt_number' => null,
            'collected_by_user_id' => $user->id,
            'exemption_reason' => trim($validated['reason']),
        ]);

        return Redirect::route('tenant.fees.index')
            ->with('success', 'Fee exemption updated successfully.');
    }

    public function createOnlineOrder(Request $request): JsonResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User, HttpResponse::HTTP_FORBIDDEN);

        $validated = $request->validate([
            'fee_id' => ['required', 'integer', 'exists:fees,id'],
        ]);

        $fee = Fee::query()->with('student')->findOrFail($validated['fee_id']);
        $this->authorizeFeeAccess($user, $fee);

        abort_if($fee->status === 'paid', HttpResponse::HTTP_UNPROCESSABLE_ENTITY, 'This fee has already been paid.');
        abort_if($fee->status === 'exempted', HttpResponse::HTTP_UNPROCESSABLE_ENTITY, 'This fee is fully exempted.');
        abort_if(! $this->feeSettings(tenant())['enabled'], HttpResponse::HTTP_FORBIDDEN, 'Fee module is currently disabled.');

        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);

        $transaction = PaymentTransaction::query()->create([
            'tenant_id' => $tenant->id,
            'purpose_type' => PaymentTransaction::PURPOSE_STUDENT_FEE,
            'purpose_reference' => (string) $fee->id,
            'subject_name' => $fee->title ?: 'School fee payment',
            'purchaser_name' => trim(($fee->student?->first_name ?? '').' '.($fee->student?->last_name ?? '')),
            'purchaser_email' => $fee->student?->email,
            'purchaser_phone' => $fee->student?->contact_number,
            'amount' => $fee->amount,
            'currency' => 'INR',
            'gateway' => 'razorpay',
            'redirect_url' => route('tenant.fees.index'),
            'meta' => [
                'fee_id' => $fee->id,
                'student_id' => $fee->student_id,
                'initiated_by_user_id' => $user->id,
            ],
        ]);

        return response()->json([
            'transaction_uuid' => $transaction->uuid,
            'checkout' => $this->paymentService->prepareCheckout($transaction),
        ]);
    }

    public function verifyOnlineOrder(Request $request): JsonResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User, HttpResponse::HTTP_FORBIDDEN);

        $validated = $request->validate([
            'fee_id' => ['required', 'integer', 'exists:fees,id'],
            'transaction_uuid' => ['required', 'uuid'],
            'razorpay_payment_id' => ['required', 'string'],
            'razorpay_order_id' => ['required', 'string'],
            'razorpay_signature' => ['required', 'string'],
        ]);

        $fee = Fee::query()->with('student')->findOrFail($validated['fee_id']);
        $this->authorizeFeeAccess($user, $fee);

        $transaction = PaymentTransaction::query()
            ->where('uuid', $validated['transaction_uuid'])
            ->where('tenant_id', tenant()?->id)
            ->where('purpose_type', PaymentTransaction::PURPOSE_STUDENT_FEE)
            ->where('purpose_reference', (string) $fee->id)
            ->firstOrFail();

        $this->paymentService->verifyAndFulfill($transaction, $validated);

        $fee->update([
            'status' => 'paid',
            'paid_amount' => $fee->amount,
            'paid_at' => now(),
            'payment_method' => 'online',
            'payment_reference' => $transaction->gateway_payment_id ?: $validated['razorpay_payment_id'],
            'receipt_number' => $fee->receipt_number ?: $this->nextReceiptNumber(),
            'collected_by_user_id' => null,
        ]);

        return response()->json([
            'receipt_url' => route('tenant.fees.receipt', $fee),
            'redirect_url' => route('tenant.fees.index'),
        ]);
    }

    public function receipt(Request $request, Fee $fee): HttpResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User, HttpResponse::HTTP_FORBIDDEN);

        $this->authorizeFeeAccess($user, $fee);

        abort_if(! in_array($fee->status, ['paid', 'exempted'], true), HttpResponse::HTTP_UNPROCESSABLE_ENTITY, 'Receipt is only available after settlement.');

        $fee->loadMissing(['student.schoolClass', 'academicSession', 'collector']);

        $receipt = $this->receiptPayload($fee);
        $html = view('tenant.fees.receipt', ['receipt' => $receipt])->render();

        $defaultConfig = (new ConfigVariables())->getDefaults();
        $fontDirs = $defaultConfig['fontDir'];
        $customFontDirs = array_values(array_filter([
            realpath(storage_path('fonts')),
            realpath(resource_path('fonts')),
            '/usr/share/fonts/truetype/lohit-devanagari',
        ]));

        $defaultFontConfig = (new FontVariables())->getDefaults();
        $fontData = $defaultFontConfig['fontdata'];

        $mpdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => 'A4',
            'margin_left' => 12,
            'margin_right' => 12,
            'margin_top' => 12,
            'margin_bottom' => 12,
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

        $fileName = 'fee-receipt-'.$fee->receipt_number.'.pdf';

        return response($mpdf->Output($fileName, 'S'), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
    }

    protected function canManage(User $user): bool
    {
        return $user->can('tenant.fees.manage')
            || $user->hasRole('admin')
            || $user->hasRole('staff');
    }

    protected function resolveStudentForUser(User $user): ?Student
    {
        if ($user->student_id) {
            return Student::query()
                ->with('schoolClass:id,name,section')
                ->find($user->student_id);
        }

        return Student::query()
            ->with('schoolClass:id,name,section')
            ->firstWhere('email', $user->email);
    }

    protected function authorizeFeeAccess(User $user, Fee $fee): void
    {
        if ($this->canManage($user) || $user->can('tenant.fees.view')) {
            return;
        }

        $student = $this->resolveStudentForUser($user);

        abort_unless($student && $student->id === $fee->student_id, HttpResponse::HTTP_FORBIDDEN);
    }

    protected function feeSettings(?Tenant $tenant): array
    {
        $settings = $tenant?->data['fees_module'] ?? [];

        return [
            'enabled' => (bool) ($settings['enabled'] ?? true),
            'account_name' => (string) ($settings['account_name'] ?? ''),
            'bank_name' => (string) ($settings['bank_name'] ?? ''),
            'account_number' => (string) ($settings['account_number'] ?? ''),
            'ifsc_code' => (string) ($settings['ifsc_code'] ?? ''),
            'upi_id' => (string) ($settings['upi_id'] ?? ''),
            'notes' => (string) ($settings['notes'] ?? ''),
        ];
    }

    protected function feePayload(Fee $fee, bool $studentOnly = false): array
    {
        return [
            'id' => $fee->id,
            'title' => $fee->title ?: $fee->feeStructure?->title ?: 'School fee',
            'student_name' => trim(($fee->student?->first_name ?? '').' '.($fee->student?->last_name ?? '')),
            'admission_number' => $fee->student?->admission_number,
            'class_name' => $this->classLabel($fee->student?->schoolClass ?: $fee->schoolClass),
            'amount' => $fee->amount,
            'base_amount' => $fee->base_amount ?: $fee->amount,
            'exempted_amount' => $fee->exempted_amount,
            'paid_amount' => $fee->paid_amount,
            'status' => $fee->status,
            'due_date' => $fee->due_date?->toDateString(),
            'paid_at' => $fee->paid_at?->toDateTimeString(),
            'payment_method' => $fee->payment_method,
            'payment_reference' => $fee->payment_reference,
            'receipt_number' => $fee->receipt_number,
            'exemption_reason' => $fee->exemption_reason,
            'collector_name' => $fee->collector?->name,
            'notes' => $fee->notes,
            'receipt_url' => in_array($fee->status, ['paid', 'exempted'], true)
                ? route('tenant.fees.receipt', $fee)
                : null,
            'student_only' => $studentOnly,
        ];
    }

    protected function studentSummary(Student $student): array
    {
        return [
            'id' => $student->id,
            'name' => trim($student->first_name.' '.$student->last_name),
            'email' => $student->email,
            'admission_number' => $student->admission_number,
            'class_name' => $this->classLabel($student->schoolClass),
        ];
    }

    protected function receiptPayload(Fee $fee): array
    {
        $settings = $this->feeSettings(tenant());
        $tenant = tenant();

        return [
            'school_name' => $tenant?->displayName() ?? config('app.name'),
            'receipt_number' => $fee->receipt_number ?: 'PENDING',
            'student_name' => trim(($fee->student?->first_name ?? '').' '.($fee->student?->last_name ?? '')),
            'admission_number' => $fee->student?->admission_number,
            'class_name' => $this->classLabel($fee->student?->schoolClass ?: $fee->schoolClass),
            'session_name' => $fee->academicSession?->name,
            'title' => $fee->title ?: 'School fee',
            'base_amount' => $fee->base_amount ?: $fee->amount,
            'exempted_amount' => $fee->exempted_amount,
            'paid_amount' => $fee->paid_amount,
            'amount' => $fee->amount,
            'status' => $fee->status,
            'paid_at' => $fee->paid_at?->format('d M Y h:i A') ?? now()->format('d M Y h:i A'),
            'payment_method' => strtoupper((string) ($fee->payment_method ?: $fee->status)),
            'payment_reference' => $fee->payment_reference,
            'collector_name' => $fee->collector?->name,
            'exemption_reason' => $fee->exemption_reason,
            'account' => $settings,
        ];
    }

    protected function classLabel(?SchoolClass $class): ?string
    {
        if (! $class) {
            return null;
        }

        return trim($class->name.' '.($class->section ? '- '.$class->section : ''));
    }

    protected function nextReceiptNumber(): string
    {
        return 'FEE-'.now()->format('YmdHis').'-'.str_pad((string) random_int(100, 999), 3, '0', STR_PAD_LEFT);
    }
}
