<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $plans = Plan::query()->orderBy('price')->get(['name', 'slug', 'price']);

        return Inertia::render('Admin/Dashboard', [
            'totalTenants' => Tenant::count(),
            'activeSubscriptions' => Subscription::where('status', 'active')->count(),
            'plans' => $plans,
            'planTotals' => $plans->mapWithKeys(fn (Plan $plan) => [
                $plan->slug => Subscription::where('plan_id', $plan->id)->count(),
            ])->toArray(),
        ]);
    }
}
