<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\PaymentTransaction;
use App\Models\Central\Plan;
use App\Models\Central\SchoolChat;
use App\Models\Central\SchoolChatMessage;
use App\Models\Central\SchoolWebsiteRequest;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Services\Payments\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function __construct(protected PaymentService $paymentService)
    {
    }

    public function index(): Response
    {
        $totalRevenue = (float) PaymentTransaction::query()
            ->where('status', 'paid')
            ->sum('amount');

        $recentTransactions = PaymentTransaction::query()
            ->selectRaw('DATE(created_at) as report_date, COUNT(*) as transaction_count, COALESCE(SUM(CASE WHEN status = \'paid\' THEN amount ELSE 0 END), 0) as revenue_total')
            ->groupBy('report_date')
            ->orderByDesc('report_date')
            ->limit(14)
            ->get()
            ->sortBy('report_date')
            ->values()
            ->map(fn ($row) => [
                'date' => (string) $row->report_date,
                'transactions' => (int) $row->transaction_count,
                'revenue' => (float) $row->revenue_total,
            ]);

        $requestStatuses = SchoolWebsiteRequest::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->map(fn ($total) => (int) $total)
            ->toArray();

        $subscriptionStatuses = Subscription::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->map(fn ($total) => (int) $total)
            ->toArray();

        $topPlans = Plan::query()
            ->orderBy('price')
            ->get(['id', 'name', 'slug', 'price'])
            ->map(fn (Plan $plan) => [
                'name' => $plan->name,
                'slug' => $plan->slug,
                'price' => (float) $plan->price,
                'subscriptions' => Subscription::query()->where('plan_id', $plan->id)->count(),
            ])
            ->filter(fn (array $plan) => $plan['subscriptions'] > 0)
            ->values();

        $sixMonthsAgo = now()->subMonths(5)->startOfMonth();
        $monthBuckets = collect(range(0, 5))->mapWithKeys(function (int $offset) use ($sixMonthsAgo) {
            $month = $sixMonthsAgo->copy()->addMonths($offset);
            $key = $month->format('Y-m');

            return [
                $key => [
                    'month' => $month->format('M Y'),
                    'schools' => 0,
                    'requests' => 0,
                    'paid_orders' => 0,
                    'revenue' => 0.0,
                ],
            ];
        })->all();

        foreach (Tenant::query()->where('created_at', '>=', $sixMonthsAgo)->get(['created_at']) as $tenant) {
            $key = $tenant->created_at?->format('Y-m');
            if ($key && isset($monthBuckets[$key])) {
                $monthBuckets[$key]['schools']++;
            }
        }

        foreach (SchoolWebsiteRequest::query()->where('created_at', '>=', $sixMonthsAgo)->get(['created_at']) as $req) {
            $key = $req->created_at?->format('Y-m');
            if ($key && isset($monthBuckets[$key])) {
                $monthBuckets[$key]['requests']++;
            }
        }

        foreach (PaymentTransaction::query()->where('created_at', '>=', $sixMonthsAgo)->where('status', 'paid')->get(['created_at', 'amount']) as $tx) {
            $key = $tx->created_at?->format('Y-m');
            if ($key && isset($monthBuckets[$key])) {
                $monthBuckets[$key]['paid_orders']++;
                $monthBuckets[$key]['revenue'] += (float) $tx->amount;
            }
        }

        $paymentPurposeBreakdown = PaymentTransaction::query()
            ->where('status', 'paid')
            ->selectRaw('purpose_type, COUNT(*) as total_orders, COALESCE(SUM(amount), 0) as total_amount')
            ->groupBy('purpose_type')
            ->get()
            ->map(fn ($row) => [
                'purpose' => (string) ($row->purpose_type ?: 'other'),
                'orders' => (int) $row->total_orders,
                'revenue' => (float) $row->total_amount,
            ])
            ->values();

        $latestSchools = Tenant::query()
            ->with('domains')
            ->latest('created_at')
            ->limit(6)
            ->get()
            ->map(fn (Tenant $tenant) => [
                'id' => $tenant->id,
                'name' => $tenant->displayName(),
                'domain' => $tenant->domains->first()?->domain,
                'created_at' => $tenant->created_at?->toDateString(),
                'plan' => $tenant->plan ?? null,
            ]);

        return Inertia::render('Admin/Reports/Index', [
            'summary' => [
                'total_tenants' => Tenant::query()->count(),
                'active_subscriptions' => Subscription::query()->where('status', 'active')->count(),
                'website_requests' => SchoolWebsiteRequest::query()->count(),
                'approved_requests' => SchoolWebsiteRequest::query()->where('status', 'approved')->count(),
                'paid_transactions' => PaymentTransaction::query()->where('status', 'paid')->count(),
                'total_revenue' => number_format($totalRevenue, 2, '.', ''),
            ],
            'requestStatuses' => $requestStatuses,
            'subscriptionStatuses' => $subscriptionStatuses,
            'recentTransactions' => $recentTransactions,
            'monthlyGrowth' => array_values($monthBuckets),
            'paymentPurposeBreakdown' => $paymentPurposeBreakdown,
            'topPlans' => $topPlans,
            'latestSchools' => $latestSchools,
            'chatSummary' => [
                'open_school_threads' => SchoolChat::query()->count(),
                'unread_school_messages' => SchoolChatMessage::query()
                    ->where('sender_type', 'tenant')
                    ->whereNull('read_at')
                    ->count(),
            ],
        ]);
    }

    public function transactions(Request $request): Response
    {
        $transactions = PaymentTransaction::query()
            ->with(['tenant.domains', 'schoolWebsiteRequest'])
            ->latest()
            ->get();

        $schoolSummaries = $transactions
            ->groupBy(fn (PaymentTransaction $transaction) => $this->schoolKey($transaction))
            ->map(function ($group, string $schoolKey) {
                /** @var PaymentTransaction $first */
                $first = $group->first();

                return [
                    'school_key' => $schoolKey,
                    'school_name' => $this->schoolName($first),
                    'school_domain' => $first->tenant?->domains->first()?->domain,
                    'transaction_count' => $group->count(),
                    'paid_total' => number_format((float) $group->where('status', 'paid')->sum('amount'), 2, '.', ''),
                    'refunded_total' => number_format((float) $group->where('refund_status', 'refunded')->sum('refund_amount'), 2, '.', ''),
                ];
            })
            ->sortBy('school_name', SORT_NATURAL | SORT_FLAG_CASE)
            ->values();

        $selectedSchool = $request->string('school')->toString() ?: null;

        $filteredTransactions = $selectedSchool
            ? $transactions->filter(fn (PaymentTransaction $transaction) => $this->schoolKey($transaction) === $selectedSchool)->values()
            : $transactions;

        return Inertia::render('Admin/Reports/Transactions', [
            'selectedSchool' => $selectedSchool,
            'schoolSummaries' => $schoolSummaries,
            'transactions' => $filteredTransactions->map(fn (PaymentTransaction $transaction) => [
                'id' => $transaction->id,
                'uuid' => $transaction->uuid,
                'school_name' => $this->schoolName($transaction),
                'school_domain' => $transaction->tenant?->domains->first()?->domain,
                'tenant_id' => $transaction->tenant_id,
                'subject_name' => $transaction->subject_name,
                'amount' => (string) $transaction->amount,
                'currency' => $transaction->currency,
                'status' => $transaction->status,
                'refund_status' => $transaction->refund_status,
                'purchaser_name' => $transaction->purchaser_name,
                'purchaser_email' => $transaction->purchaser_email,
                'gateway_payment_id' => $transaction->gateway_payment_id,
                'paid_at' => $transaction->paid_at?->toDateTimeString(),
                'refunded_at' => $transaction->refunded_at?->toDateTimeString(),
                'refund_reason' => $transaction->refund_reason,
                'created_at' => $transaction->created_at?->toDateTimeString(),
            ])->values(),
        ]);
    }

    public function refund(Request $request, PaymentTransaction $paymentTransaction): RedirectResponse
    {
        $validated = $request->validate([
            'refund_reason' => ['nullable', 'string', 'max:2000'],
        ]);

        $this->paymentService->refundTransaction(
            $paymentTransaction,
            (int) $request->user()->getAuthIdentifier(),
            $validated['refund_reason'] ?? null,
        );

        return Redirect::back()->with('success', 'Refund processed successfully.');
    }

    protected function schoolKey(PaymentTransaction $transaction): string
    {
        if ($transaction->tenant_id) {
            return 'tenant:'.$transaction->tenant_id;
        }

        if ($transaction->school_website_request_id) {
            return 'request:'.$transaction->school_website_request_id;
        }

        return 'transaction:'.$transaction->id;
    }

    protected function schoolName(PaymentTransaction $transaction): string
    {
        return $transaction->tenant?->displayName()
            ?? $transaction->schoolWebsiteRequest?->school_name
            ?? $transaction->purchaser_name
            ?? 'Unknown school';
    }
}
