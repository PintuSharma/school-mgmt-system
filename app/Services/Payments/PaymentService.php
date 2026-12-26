<?php

namespace App\Services\Payments;

use App\Models\Central\PaymentProduct;
use App\Models\Central\PaymentTransaction;
use App\Models\Central\Plan;
use App\Models\Central\SchoolWebsiteRequest;
use App\Models\Central\Tenant;
use App\Services\TenantProvisioner;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class PaymentService
{
    public function __construct(
        protected RazorpayGateway $gateway,
        protected TenantProvisioner $tenantProvisioner,
    ) {
    }

    public function gatewayConfigured(): bool
    {
        return $this->gateway->configured();
    }

    public function findProduct(string $code): PaymentProduct
    {
        return PaymentProduct::query()
            ->where('code', $code)
            ->where('is_active', true)
            ->firstOrFail();
    }

    public function tenantHasPaidProduct(Tenant $tenant, string $productCode): bool
    {
        return PaymentTransaction::query()
            ->where('tenant_id', $tenant->id)
            ->where('purpose_type', PaymentTransaction::PURPOSE_TENANT_PRODUCT)
            ->where('purpose_reference', $productCode)
            ->where('status', 'paid')
            ->exists();
    }

    public function createTenantProductTransaction(
        Tenant $tenant,
        PaymentProduct $product,
        string $subjectName,
        ?string $redirectUrl = null,
        array $meta = [],
    ): PaymentTransaction {
        $tenantData = $tenant->data ?? [];

        return PaymentTransaction::create([
            'tenant_id' => $tenant->id,
            'payment_product_id' => $product->id,
            'purpose_type' => PaymentTransaction::PURPOSE_TENANT_PRODUCT,
            'purpose_reference' => $product->code,
            'subject_name' => $subjectName,
            'purchaser_name' => $tenantData['name'] ?? $tenant->id,
            'purchaser_email' => $tenantData['email'] ?? null,
            'purchaser_phone' => $tenantData['phone'] ?? null,
            'amount' => $product->price,
            'currency' => $product->currency,
            'gateway' => 'razorpay',
            'redirect_url' => $redirectUrl,
            'meta' => [
                'product_name' => $product->name,
                ...$meta,
            ],
        ]);
    }

    public function createSchoolPlanTransaction(
        SchoolWebsiteRequest $request,
        Plan $plan,
        ?string $redirectUrl = null,
    ): PaymentTransaction {
        return PaymentTransaction::create([
            'plan_id' => $plan->id,
            'school_website_request_id' => $request->id,
            'purpose_type' => PaymentTransaction::PURPOSE_SCHOOL_PLAN,
            'purpose_reference' => $plan->slug,
            'subject_name' => $plan->name,
            'purchaser_name' => $request->requester_name,
            'purchaser_email' => $request->requester_email,
            'purchaser_phone' => $request->requester_phone,
            'amount' => $plan->price,
            'currency' => 'INR',
            'gateway' => 'razorpay',
            'redirect_url' => $redirectUrl,
            'meta' => [
                'school_name' => $request->school_name,
                'desired_domain' => $request->desired_domain,
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function prepareCheckout(PaymentTransaction $transaction): array
    {
        if (! $this->gatewayConfigured()) {
            throw new RuntimeException('Razorpay is not configured yet.');
        }

        if (blank($transaction->gateway_order_id)) {
            $order = $this->gateway->createOrder($transaction);

            $transaction->update([
                'gateway_order_id' => (string) Arr::get($order, 'id'),
                'gateway_payload' => [
                    'order' => $order,
                ],
            ]);
        }

        return [
            'gateway' => 'razorpay',
            'key' => (string) config('services.razorpay.key_id'),
            'order_id' => $transaction->gateway_order_id,
            'amount' => (int) round(((float) $transaction->amount) * 100),
            'currency' => $transaction->currency,
            'name' => config('app.name'),
            'description' => $transaction->subject_name,
            'prefill' => [
                'name' => $transaction->purchaser_name,
                'email' => $transaction->purchaser_email,
                'contact' => $transaction->purchaser_phone,
            ],
        ];
    }

    /**
     * @param array<string, mixed> $payload
     */
    public function verifyAndFulfill(PaymentTransaction $transaction, array $payload): PaymentTransaction
    {
        if (! $this->gateway->verifySignature($payload)) {
            throw new RuntimeException('Payment signature verification failed.');
        }

        $paymentCollection = $this->gateway->fetchOrderPayments((string) $transaction->gateway_order_id);
        $matchingPayment = collect(Arr::get($paymentCollection, 'items', []))
            ->first(fn (mixed $payment) => Arr::get($payment, 'id') === Arr::get($payload, 'razorpay_payment_id'));

        if (! is_array($matchingPayment)) {
            throw new RuntimeException('Razorpay payment could not be confirmed.');
        }

        $status = (string) Arr::get($matchingPayment, 'status');

        if (! in_array($status, ['authorized', 'captured'], true)) {
            throw new RuntimeException('Razorpay payment is not successful yet.');
        }

        DB::transaction(function () use ($transaction, $payload, $matchingPayment): void {
            $transaction->refresh();

            if ($transaction->status === 'paid') {
                return;
            }

            $transaction->update([
                'status' => 'paid',
                'gateway_payment_id' => (string) Arr::get($payload, 'razorpay_payment_id'),
                'gateway_signature' => (string) Arr::get($payload, 'razorpay_signature'),
                'purchaser_name' => $transaction->purchaser_name ?: Arr::get($payload, 'customer.name'),
                'purchaser_email' => $transaction->purchaser_email ?: Arr::get($payload, 'customer.email'),
                'purchaser_phone' => $transaction->purchaser_phone ?: Arr::get($payload, 'customer.contact'),
                'paid_at' => now(),
                'gateway_payload' => array_filter([
                    ...($transaction->gateway_payload ?? []),
                    'payment' => $matchingPayment,
                ]),
            ]);
        });

        return $this->fulfill($transaction->fresh());
    }

    public function refundTransaction(PaymentTransaction $transaction, int $refundedBy, ?string $reason = null): PaymentTransaction
    {
        if ($transaction->status !== 'paid') {
            throw new RuntimeException('Only paid transactions can be refunded.');
        }

        if ($transaction->refund_status === 'refunded') {
            throw new RuntimeException('This transaction has already been refunded.');
        }

        if (blank($transaction->gateway_payment_id)) {
            throw new RuntimeException('Gateway payment id is missing, so refund cannot be sent.');
        }

        try {
            $refund = $this->gateway->refundPayment(
                (string) $transaction->gateway_payment_id,
                (string) $transaction->amount,
                $reason,
            );

            $transaction->update([
                'status' => 'refunded',
                'refund_status' => 'refunded',
                'refund_amount' => $transaction->amount,
                'refund_reference' => (string) Arr::get($refund, 'id'),
                'refund_payload' => $refund,
                'refund_reason' => $reason,
                'refund_error' => null,
                'refunded_by' => $refundedBy,
                'refunded_at' => now(),
            ]);
        } catch (Throwable $exception) {
            $transaction->update([
                'refund_status' => 'failed',
                'refund_reason' => $reason,
                'refund_error' => $exception->getMessage(),
                'refunded_by' => $refundedBy,
            ]);

            throw $exception;
        }

        return $transaction->fresh();
    }

    public function fulfill(PaymentTransaction $transaction): PaymentTransaction
    {
        if ($transaction->status !== 'paid') {
            return $transaction;
        }

        if ($transaction->fulfilled_at) {
            return $transaction;
        }

        try {
            if ($transaction->purpose_type === PaymentTransaction::PURPOSE_TENANT_PRODUCT) {
                return $this->fulfillTenantProduct($transaction);
            }

            if ($transaction->purpose_type === PaymentTransaction::PURPOSE_STUDENT_FEE) {
                $transaction->update([
                    'fulfillment_status' => 'succeeded',
                    'fulfilled_at' => now(),
                    'fulfillment_error' => null,
                ]);

                return $transaction->fresh();
            }

            if ($transaction->purpose_type === PaymentTransaction::PURPOSE_SCHOOL_PLAN) {
                return $this->fulfillSchoolPlanPurchase($transaction);
            }
        } catch (Throwable $exception) {
            $transaction->update([
                'fulfillment_status' => 'failed',
                'fulfillment_error' => $exception->getMessage(),
            ]);

            throw $exception;
        }

        return $transaction;
    }

    protected function fulfillTenantProduct(PaymentTransaction $transaction): PaymentTransaction
    {
        $themeKey = Arr::get($transaction->meta, 'theme_key');

        if (is_string($themeKey) && $themeKey !== '') {
            $tenant = $transaction->tenant;

            if (! $tenant) {
                throw new RuntimeException('Linked tenant is missing for theme purchase fulfillment.');
            }

            $tenant->theme_key = $themeKey;
            $tenant->save();
        }

        $transaction->update([
            'fulfillment_status' => 'succeeded',
            'fulfilled_at' => now(),
            'fulfillment_error' => null,
        ]);

        return $transaction->fresh();
    }

    protected function fulfillSchoolPlanPurchase(PaymentTransaction $transaction): PaymentTransaction
    {
        $request = $transaction->schoolWebsiteRequest;
        $plan = $transaction->plan;

        if (! $request || ! $plan) {
            throw new RuntimeException('Linked school website request or plan is missing.');
        }

        $request->update([
            'payment_status' => 'paid',
            'status' => $plan->auto_provision_on_payment ? 'processing' : 'paid-awaiting-approval',
        ]);

        if (! $plan->auto_provision_on_payment) {
            $transaction->update([
                'fulfillment_status' => 'pending',
            ]);

            return $transaction->fresh();
        }

        if ($request->approved_tenant_id) {
            $transaction->update([
                'fulfillment_status' => 'succeeded',
                'fulfilled_at' => now(),
            ]);

            return $transaction->fresh();
        }

        $slug = $this->buildUniqueSlug($request->school_name);
        $domain = $this->normalizeDomain($request->desired_domain, $slug);
        $tenant = $this->tenantProvisioner->provision([
            'name' => $request->school_name,
            'slug' => $slug,
            'domain' => $domain,
            'plan_id' => $plan->id,
            'theme_key' => $request->theme_key ?: $plan->default_theme_key ?: 'ocean',
            'board' => $request->board,
            'location' => $request->location,
            'phone' => $request->school_phone,
            'email' => $request->school_email ?: $request->requester_email,
            'tenant_admin_name' => $request->requester_name,
            'tenant_admin_email' => $request->school_email ?: $request->requester_email,
            'tenant_admin_password' => Str::password(12),
            'hero_title' => $request->school_name,
            'hero_description' => 'Official school website, admissions, academics, notices, and portal access.',
        ], $request, createVirtualHost: ! $this->isCentralSubdomain($domain));

        $transaction->update([
            'tenant_id' => $tenant->id,
            'fulfillment_status' => 'succeeded',
            'fulfilled_at' => now(),
        ]);

        return $transaction->fresh();
    }

    protected function buildUniqueSlug(string $schoolName): string
    {
        $base = Str::slug($schoolName);
        $base = $base !== '' ? $base : 'school';
        $candidate = $base;
        $counter = 1;

        while (Tenant::query()->where('id', $candidate)->exists()) {
            $counter++;
            $candidate = $base.'-'.$counter;
        }

        return $candidate;
    }

    protected function normalizeDomain(?string $desiredDomain, string $fallbackSlug): string
    {
        $value = trim((string) $desiredDomain);

        if (blank($value)) {
            return $fallbackSlug.'.test';
        }

        return $this->tenantProvisioner->normalizeDomainInput($value);
    }

    protected function isCentralSubdomain(string $domain): bool
    {
        $normalized = strtolower(trim($domain));

        foreach ((array) config('tenancy.central_domains', []) as $centralDomain) {
            $base = strtolower(trim((string) $centralDomain));
            if ($base === '' || $base === 'localhost' || filter_var($base, FILTER_VALIDATE_IP)) {
                continue;
            }

            if (str_ends_with($normalized, '.'.$base)) {
                return true;
            }
        }

        return false;
    }
}
