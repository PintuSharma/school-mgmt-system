<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\PaymentTransaction;
use App\Models\Central\Plan;
use App\Models\Central\SchoolChatMessage;
use App\Models\Central\SchoolWebsiteRequest;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $plans = Plan::query()->orderBy('price')->get(['id', 'name', 'slug', 'price']);
        $totalTenants = Tenant::query()->count();
        $activeSubscriptions = Subscription::query()->where('status', 'active')->count();
        $totalRequests = SchoolWebsiteRequest::query()->count();
        $approvedRequests = SchoolWebsiteRequest::query()->where('status', 'approved')->count();
        $pendingRequests = SchoolWebsiteRequest::query()->where('status', 'pending')->count();
        $paidTransactions = PaymentTransaction::query()->where('status', 'paid')->count();
        $totalRevenue = (float) PaymentTransaction::query()->where('status', 'paid')->sum('amount');
        $unreadChats = SchoolChatMessage::query()
            ->where('sender_type', 'tenant')
            ->whereNull('read_at')
            ->count();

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

        $dailyRevenue = PaymentTransaction::query()
            ->selectRaw('DATE(created_at) as report_date, COUNT(*) as order_count, COALESCE(SUM(CASE WHEN status = \'paid\' THEN amount ELSE 0 END), 0) as revenue_total')
            ->groupBy('report_date')
            ->orderByDesc('report_date')
            ->limit(14)
            ->get()
            ->sortBy('report_date')
            ->values()
            ->map(fn ($row) => [
                'date' => (string) $row->report_date,
                'orders' => (int) $row->order_count,
                'revenue' => (float) $row->revenue_total,
            ]);

        $requestStatuses = SchoolWebsiteRequest::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->map(fn ($total) => (int) $total)
            ->toArray();

        $recentSchools = Tenant::query()
            ->with('domains')
            ->latest('created_at')
            ->limit(5)
            ->get()
            ->map(fn (Tenant $tenant) => [
                'id' => $tenant->id,
                'name' => $tenant->displayName(),
                'domain' => $tenant->domains->first()?->domain,
                'plan' => $tenant->plan ?? null,
                'created_at' => $tenant->created_at?->toDateString(),
            ]);

        return Inertia::render('Admin/Dashboard', [
            'totalTenants' => $totalTenants,
            'activeSubscriptions' => $activeSubscriptions,
            'totalRequests' => $totalRequests,
            'approvedRequests' => $approvedRequests,
            'pendingRequests' => $pendingRequests,
            'paidTransactions' => $paidTransactions,
            'totalRevenue' => $totalRevenue,
            'unreadChats' => $unreadChats,
            'plans' => $plans->map(fn (Plan $plan) => [
                'name' => $plan->name,
                'slug' => $plan->slug,
                'price' => (string) $plan->price,
            ])->values(),
            'planTotals' => $plans->mapWithKeys(fn (Plan $plan) => [
                $plan->slug => Subscription::query()->where('plan_id', $plan->id)->count(),
            ])->toArray(),
            'monthlySeries' => array_values($monthBuckets),
            'dailyRevenue' => $dailyRevenue,
            'requestStatuses' => $requestStatuses,
            'recentSchools' => $recentSchools,
        ]);
    }
}
