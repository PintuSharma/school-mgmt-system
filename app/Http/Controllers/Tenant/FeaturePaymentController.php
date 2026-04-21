<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\PaymentProduct;
use App\Models\Central\PaymentTransaction;
use App\Models\Central\Tenant;
use App\Services\Payments\PaymentService;
use App\Support\SchoolThemeCatalog;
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

    public function showThemeCheckout(string $themeKey): Response
    {
        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);
        abort_unless(SchoolThemeCatalog::requiresSeparatePurchase($themeKey), 404);

        $productCode = SchoolThemeCatalog::paymentProductCode($themeKey);
        abort_unless($productCode !== null, 404);

        $theme = SchoolThemeCatalog::resolve($themeKey);
        $product = $this->paymentService->findProduct($productCode);

        return Inertia::render('Tenant/Payments/ThemeCheckout', [
            'theme' => $theme,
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
            'is_unlocked' => SchoolThemeCatalog::themeAccessibleForTenant($themeKey, $tenant),
            'gateway' => [
                'configured' => $this->paymentService->gatewayConfigured(),
                'supported_methods' => ['Cards', 'UPI', 'Net banking', 'UPI apps', 'QR'],
            ],
            'routes' => [
                'order' => route('tenant.payments.themes.order', ['themeKey' => $themeKey]),
                'verify' => route('tenant.payments.themes.verify', ['themeKey' => $themeKey]),
                'back' => route('tenant.website-theme.edit'),
                'preview' => route('tenant.website.home', ['preview_theme' => $themeKey]),
                'website' => route('tenant.website.home'),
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

    public function createThemeOrder(Request $request, string $themeKey): JsonResponse
    {
        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);
        abort_unless(SchoolThemeCatalog::requiresSeparatePurchase($themeKey), 404);

        $productCode = SchoolThemeCatalog::paymentProductCode($themeKey);
        abort_unless($productCode !== null, 404);

        if (SchoolThemeCatalog::themeAccessibleForTenant($themeKey, $tenant)) {
            if (($tenant->theme_key ?? 'ocean') !== $themeKey) {
                $tenant->theme_key = $themeKey;
                $tenant->save();
            }

            return response()->json([
                'already_paid' => true,
                'redirect_url' => route('tenant.website-theme.edit'),
            ]);
        }

        $theme = SchoolThemeCatalog::resolve($themeKey);
        $product = $this->paymentService->findProduct($productCode);
        $transaction = $this->paymentService->createTenantProductTransaction(
            $tenant,
            $product,
            $theme['name'],
            route('tenant.website-theme.edit'),
            [
                'theme_key' => $themeKey,
                'theme_name' => $theme['name'],
            ],
        );

        return response()->json([
            'transaction_uuid' => $transaction->uuid,
            'checkout' => $this->paymentService->prepareCheckout($transaction),
        ]);
    }

    public function verifyStudentIdOrder(Request $request): JsonResponse
    {
        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);

        $validated = $request->validate([
            'transaction_uuid' => ['required', 'uuid'],
            'razorpay_payment_id' => ['required', 'string'],
            'razorpay_order_id' => ['required', 'string'],
            'razorpay_signature' => ['required', 'string'],
        ]);

        $transaction = PaymentTransaction::query()
            ->where('uuid', $validated['transaction_uuid'])
            ->where('tenant_id', $tenant->id)
            ->where('purpose_type', PaymentTransaction::PURPOSE_TENANT_PRODUCT)
            ->firstOrFail();

        $this->paymentService->verifyAndFulfill($transaction, $validated);

        return response()->json([
            'redirect_url' => route('tenant.students.id-cards.index'),
        ]);
    }

    public function verifyThemeOrder(Request $request, string $themeKey): JsonResponse
    {
        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);
        abort_unless(SchoolThemeCatalog::requiresSeparatePurchase($themeKey), 404);

        $productCode = SchoolThemeCatalog::paymentProductCode($themeKey);
        abort_unless($productCode !== null, 404);

        $validated = $request->validate([
            'transaction_uuid' => ['required', 'uuid'],
            'razorpay_payment_id' => ['required', 'string'],
            'razorpay_order_id' => ['required', 'string'],
            'razorpay_signature' => ['required', 'string'],
        ]);

        $transaction = PaymentTransaction::query()
            ->where('uuid', $validated['transaction_uuid'])
            ->where('tenant_id', $tenant->id)
            ->where('purpose_type', PaymentTransaction::PURPOSE_TENANT_PRODUCT)
            ->where('purpose_reference', $productCode)
            ->firstOrFail();

        $this->paymentService->verifyAndFulfill($transaction, $validated);

        return response()->json([
            'redirect_url' => route('tenant.website-theme.edit'),
        ]);
    }
}
