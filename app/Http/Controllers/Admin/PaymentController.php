<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\PaymentProduct;
use App\Models\Central\PaymentTransaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(): Response
    {
        $products = PaymentProduct::query()
            ->orderBy('name')
            ->get()
            ->map(fn (PaymentProduct $product) => [
                'id' => $product->id,
                'code' => $product->code,
                'name' => $product->name,
                'description' => $product->description,
                'price' => $product->price,
                'currency' => $product->currency,
                'is_active' => $product->is_active,
                'settings' => $product->settings ?? [],
            ]);

        $transactions = $this->transactionsPayload();

        return Inertia::render('Admin/Payments/Index', [
            'products' => $products,
            'transactions' => $transactions,
            'gateway' => [
                'name' => 'Razorpay',
                'configured' => filled(config('services.razorpay.key_id')) && filled(config('services.razorpay.key_secret')),
                'supports' => ['Debit cards', 'Credit cards', 'UPI', 'Net banking', 'UPI apps', 'QR experience'],
            ],
        ]);
    }

    public function transactions(): Response
    {
        return Inertia::render('Admin/Payments/Transactions', [
            'transactions' => $this->transactionsPayload(500),
        ]);
    }

    /**
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    protected function transactionsPayload(int $limit = 200)
    {
        return PaymentTransaction::query()
            ->with(['tenant.domains', 'plan', 'product', 'schoolWebsiteRequest'])
            ->latest()
            ->limit($limit)
            ->get()
            ->map(fn (PaymentTransaction $transaction) => [
                'id' => $transaction->id,
                'uuid' => $transaction->uuid,
                'purpose_type' => $transaction->purpose_type,
                'purpose_reference' => $transaction->purpose_reference,
                'subject_name' => $transaction->subject_name,
                'status' => $transaction->status,
                'fulfillment_status' => $transaction->fulfillment_status,
                'amount' => $transaction->amount,
                'currency' => $transaction->currency,
                'gateway' => $transaction->gateway,
                'tenant_name' => $transaction->tenant?->displayName() ?? $transaction->tenant_id,
                'tenant_domain' => $transaction->tenant?->domains->first()?->domain,
                'school_name' => $transaction->schoolWebsiteRequest?->school_name,
                'plan_name' => $transaction->plan?->name,
                'product_name' => $transaction->product?->name,
                'purchaser_name' => $transaction->purchaser_name,
                'purchaser_email' => $transaction->purchaser_email,
                'gateway_order_id' => $transaction->gateway_order_id,
                'gateway_payment_id' => $transaction->gateway_payment_id,
                'paid_at' => $transaction->paid_at?->toDateTimeString(),
                'fulfilled_at' => $transaction->fulfilled_at?->toDateTimeString(),
                'created_at' => $transaction->created_at?->toDateTimeString(),
                'fulfillment_error' => $transaction->fulfillment_error,
            ]);
    }

    public function updateProduct(Request $request, PaymentProduct $paymentProduct): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'currency' => ['required', 'string', 'size:3'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $paymentProduct->update([
            'name' => trim($validated['name']),
            'description' => $validated['description'] ?? null,
            'price' => $validated['price'],
            'currency' => strtoupper($validated['currency']),
            'is_active' => (bool) ($validated['is_active'] ?? false),
        ]);

        return Redirect::route('admin.payments.index')->with('success', 'Payment product updated.');
    }
}
