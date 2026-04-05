<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\PaymentProduct;
use App\Models\Central\PaymentTransaction;
use App\Models\Central\Tenant;
use App\Services\Payments\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FeaturePaymentController extends Controller
{
    public function __construct(protected PaymentService $paymentService)
    {
    }

    public function showStudentIdCheckout(Request $request): Response
    {
        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);

        $product = $this->paymentService->findProduct(PaymentProduct::STUDENT_ID_CARD_DOWNLOAD);
        $isUnlocked = $this->paymentService->tenantHasPaidProduct($tenant, $product->code);

        return Inertia::render('Tenant/Payments/StudentIdCheckout', [
            'product' => [
                'code' => $product->code,
                'name' => $product->name,
                'description' => $product->description,
                'price' => $product->price,
                'currency' => $product->currency,
                'settings' => $product->settings ?? [],
            ],
            'tenant' => [
                'name' => $tenant->data['name'] ?? $tenant->id,
                'email' => $tenant->data['email'] ?? null,
                'phone' => $tenant->data['phone'] ?? null,
            ],
            'is_unlocked' => $isUnlocked,
            'gateway' => [
                'configured' => $this->paymentService->gatewayConfigured(),
                'supported_methods' => ['Cards', 'UPI', 'Net banking', 'UPI apps', 'QR'],
            ],
            'routes' => [
                'order' => route('tenant.payments.student-id-cards.order'),
                'verify' => route('tenant.payments.student-id-cards.verify'),
                'back' => route('tenant.students.id-cards.index'),
            ],
        ]);
    }

    public function createStudentIdOrder(Request $request): JsonResponse
    {
        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);

        $product = $this->paymentService->findProduct(PaymentProduct::STUDENT_ID_CARD_DOWNLOAD);

        if ($this->paymentService->tenantHasPaidProduct($tenant, $product->code)) {
            return response()->json([
                'already_paid' => true,
                'redirect_url' => route('tenant.students.id-cards.index'),
            ]);
        }

        $transaction = $this->paymentService->createTenantProductTransaction(
            $tenant,
            $product,
            $product->name,
            route('tenant.students.id-cards.index'),
        );

        return response()->json([
            'transaction_uuid' => $transaction->uuid,
            'checkout' => $this->paymentService->prepareCheckout($transaction),
        ]);
    }

    public function verifyStudentIdOrder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'transaction_uuid' => ['required', 'uuid'],
            'razorpay_payment_id' => ['required', 'string'],
            'razorpay_order_id' => ['required', 'string'],
            'razorpay_signature' => ['required', 'string'],
        ]);

        $transaction = PaymentTransaction::query()
            ->where('uuid', $validated['transaction_uuid'])
            ->where('purpose_type', PaymentTransaction::PURPOSE_TENANT_PRODUCT)
            ->firstOrFail();

        $this->paymentService->verifyAndFulfill($transaction, $validated);

        return response()->json([
            'redirect_url' => route('tenant.students.id-cards.index'),
        ]);
    }
}
