<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\PaymentProduct;
use App\Models\Central\PaymentTransaction;
use App\Support\YajraDataTableResponder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;
use Yajra\DataTables\Facades\DataTables;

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

    public function transactions(Request $request): Response|JsonResponse
    {
        $baseQuery = PaymentTransaction::query()
            ->with(['tenant.domains', 'plan', 'product', 'schoolWebsiteRequest']);

        $statusFilter = (string) $request->query('status_filter', 'All');
        if ($statusFilter === 'Paid') {
            $baseQuery->where('status', 'paid');
        } elseif ($statusFilter === 'Pending') {
            $baseQuery->whereIn('status', ['pending', 'created']);
        } elseif ($statusFilter === 'Failed') {
            $baseQuery->where('status', 'failed');
        } elseif ($statusFilter === 'Needs Attention') {
            $baseQuery->where(function ($query): void {
                $query->where('status', 'failed')
                    ->orWhere('fulfillment_status', 'failed')
                    ->orWhere(function ($sub): void {
                        $sub->where('status', 'paid')
                            ->where('fulfillment_status', '!=', 'fulfilled');
                    });
            });
        }

        $transformTransaction = fn (PaymentTransaction $transaction): array => $this->transformTransaction($transaction);

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($baseQuery)
                ->filterColumn('subject_name', function ($q, string $keyword): void {
                    $q->where(function ($sub) use ($keyword): void {
                        $sub->where('subject_name', 'like', "%{$keyword}%")
                            ->orWhere('gateway_order_id', 'like', "%{$keyword}%")
                            ->orWhere('gateway_payment_id', 'like', "%{$keyword}%")
                            ->orWhere('uuid', 'like', "%{$keyword}%");
                    });
                })
                ->filterColumn('purchaser_name', function ($q, string $keyword): void {
                    $q->where(function ($sub) use ($keyword): void {
                        $sub->where('purchaser_name', 'like', "%{$keyword}%")
                            ->orWhere('purchaser_email', 'like', "%{$keyword}%");
                    });
                })
                ->filterColumn('purpose_type', function ($q, string $keyword): void {
                    $q->where(function ($sub) use ($keyword): void {
                        $sub->where('purpose_type', 'like', "%{$keyword}%")
                            ->orWhere('purpose_reference', 'like', "%{$keyword}%")
                            ->orWhereHas('plan', fn ($p) => $p->where('name', 'like', "%{$keyword}%"))
                            ->orWhereHas('product', fn ($p) => $p->where('name', 'like', "%{$keyword}%"))
                            ->orWhereHas('schoolWebsiteRequest', fn ($s) => $s->where('school_name', 'like', "%{$keyword}%"));
                    });
                });

            return YajraDataTableResponder::make($dataTable, $transformTransaction);
        }

        $allStatsQuery = PaymentTransaction::query();
        $paidCount = (clone $allStatsQuery)->where('status', 'paid')->count();
        $pendingCount = (clone $allStatsQuery)->whereIn('status', ['pending', 'created'])->count();
        $failedCount = (clone $allStatsQuery)->where('status', 'failed')->count();
        $fulfilledCount = (clone $allStatsQuery)->where('status', 'paid')->where('fulfillment_status', 'fulfilled')->count();
        $attentionCount = (clone $allStatsQuery)->where(function ($query): void {
            $query->where('status', 'failed')
                ->orWhere('fulfillment_status', 'failed')
                ->orWhere(function ($sub): void {
                    $sub->where('status', 'paid')
                        ->where('fulfillment_status', '!=', 'fulfilled');
                });
        })->count();
        $totalCollected = (float) (clone $allStatsQuery)->where('status', 'paid')->sum('amount');
        $primaryCurrency = (string) ((clone $allStatsQuery)->where('status', 'paid')->value('currency') ?: 'INR');

        return Inertia::render('Admin/Payments/Transactions', [
            'stats' => [
                'total_collected' => $totalCollected,
                'primary_currency' => $primaryCurrency,
                'paid_count' => $paidCount,
                'pending_count' => $pendingCount,
                'failed_count' => $failedCount,
                'fulfilled_count' => $fulfilledCount,
                'attention_count' => $attentionCount,
            ],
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
            ->map(fn (PaymentTransaction $transaction) => $this->transformTransaction($transaction));
    }

    /**
     * @return array<string, mixed>
     */
    protected function transformTransaction(PaymentTransaction $transaction): array
    {
        return [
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
        ];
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
