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

class FeeController extends Controller
{
    public function __construct(protected PaymentService $paymentService)
    {
    }

    public function index(Request $request): Response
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

        $search = trim((string) $request->string('search'));
        $status = trim((string) $request->string('status'));
        $classId = $request->integer('class_id');

        $feesQuery = Fee::query()
            ->with([
                'student.schoolClass:id,name,section',
                'feeStructure:id,title',
                'schoolClass:id,name,section',
                'academicSession:id,name',
                'collector:id,name',
            ])
            ->when($scopeStudent, fn ($query) => $query->where('student_id', $scopeStudent->id))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->when($classId > 0, fn ($query) => $query->where('class_id', $classId))
            ->when($search !== '', function ($query) use ($search): void {
                $query->whereHas('student', function ($studentQuery) use ($search): void {
                    $studentQuery
                        ->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('admission_number', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            });

        $fees = $feesQuery
            ->latest('due_date')
            ->latest('id')
            ->paginate($canManage ? 20 : 12)
            ->withQueryString()
            ->through(fn (Fee $fee) => $this->feePayload($fee, $scopeStudent !== null));

        $selectedClassStudents = [];

        if ($canViewAll && $status === '') {
            $selectedClassStudents = Student::query()
                ->with('schoolClass:id,name,section')
                ->where('is_active', true)
                ->when($classId > 0, fn ($query) => $query->where('class_id', $classId))
                ->when($search !== '', function ($query) use ($search): void {
                    $query->where(function ($studentQuery) use ($search): void {
                        $studentQuery
                            ->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('admission_number', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
                })
                ->leftJoin('classes', 'students.class_id', '=', 'classes.id')
                ->select('students.*')
                ->orderByRaw(SchoolClassCatalog::numericOrderCase('classes'))
                ->orderByRaw(SchoolClassCatalog::displayOrderColumn('classes'))
                ->orderByRaw(SchoolClassCatalog::sectionOrderColumn('classes'))
                ->orderBy('class_roll_no')
                ->orderBy('admission_number')
                ->orderBy('first_name')
                ->orderBy('last_name')
                ->get()
                ->map(fn (Student $student) => [
                    'id' => $student->id,
                    'name' => trim($student->first_name.' '.$student->last_name),
                    'admission_number' => $student->admission_number,
                    'email' => $student->email,
                    'class_name' => $this->classLabel($student->schoolClass),
                ])
                ->values()
                ->all();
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
            'fees' => $fees,
            'selected_class_students' => $selectedClassStudents,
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
            'filters' => [
                'search' => $search,
                'status' => $status,
                'class_id' => $classId > 0 ? (string) $classId : '',
            ],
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
