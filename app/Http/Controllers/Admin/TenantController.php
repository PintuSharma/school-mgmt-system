<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Models\Tenant\User as TenantUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Stancl\Tenancy\Facades\Tenancy;

class TenantController extends Controller
{
    public function index()
    {
        $tenants = Tenant::with('domains')->orderBy('created_at', 'desc')->get();
        $plans = Plan::pluck('name', 'id');
        $plansBySlug = Plan::pluck('name', 'slug');

        return Inertia::render('Admin/Tenants/Index', [
            'tenants' => $tenants->map(fn (Tenant $tenant) => [
                'id' => $tenant->id,
                'name' => $tenant->data['name'] ?? $tenant->id,
                'created_at' => $tenant->created_at?->toDateTimeString(),
                'domains' => $tenant->domains->pluck('domain'),
                'plan' => ($plansBySlug[$tenant->data['plan'] ?? ''] ?? null)
                    ?? ($tenant->data['plan'] ?? null),
            ]),
            'plans' => $plans,
        ]);
    }

    public function edit(Tenant $tenant)
    {
        $tenant->load('domains');

        $subscription = Subscription::where('tenant_id', $tenant->id)
            ->where('status', 'active')
            ->latest('starts_at')
            ->first();

        return Inertia::render('Admin/Tenants/Edit', [
            'tenant' => [
                'id' => $tenant->id,
                'name' => $tenant->data['name'] ?? $tenant->id,
                'domain' => $tenant->domains->first()?->domain,
                'plan_id' => $subscription?->plan_id,
            ],
            'plans' => Plan::pluck('name', 'id'),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:tenants,id',
            'domain' => 'required|url',
            'plan_id' => 'required|exists:plans,id',
        ]);

        $plan = Plan::findOrFail($data['plan_id']);

        $tenant = Tenant::create([
            'id' => $data['slug'],
            'data' => [
                'name' => $data['name'],
                'plan' => $plan->slug,
            ],
        ]);

        $tenant->domains()->create([
            'domain' => $data['domain'],
            'is_primary' => true,
        ]);

        Tenancy::initialize($tenant);
        try {
            TenantUser::create([
                'name' => 'Admin',
                'email' => 'admin@'.parse_url($data['domain'], PHP_URL_HOST),
                'password' => Hash::make('password'),
                'role' => 'admin',
            ]);
        } finally {
            Tenancy::end();
        }

        Subscription::create([
            'tenant_id' => $tenant->id,
            'plan_id' => $plan->id,
            'status' => 'active',
            'starts_at' => now(),
            'is_active' => true,
        ]);

        return Redirect::route('admin.tenants.index')
            ->with('success', 'Tenant created and tenant database bootstrapped.');
    }

    public function update(Request $request, Tenant $tenant)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'domain' => 'required|url',
            'plan_id' => 'required|exists:plans,id',
        ]);

        $plan = Plan::findOrFail($data['plan_id']);

        $tenantData = $tenant->data ?? [];
        $tenantData['name'] = $data['name'];
        $tenantData['plan'] = $plan->slug;

        $tenant->update([
            'data' => $tenantData,
        ]);

        $domain = $tenant->domains()->where('is_primary', true)->first()
            ?? $tenant->domains()->first();

        if ($domain) {
            $domain->update([
                'domain' => $data['domain'],
                'is_primary' => true,
            ]);
        } else {
            $tenant->domains()->create([
                'domain' => $data['domain'],
                'is_primary' => true,
            ]);
        }

        $subscription = Subscription::where('tenant_id', $tenant->id)
            ->where('status', 'active')
            ->latest('starts_at')
            ->first();

        if ($subscription) {
            $subscription->update([
                'plan_id' => $plan->id,
            ]);
        }

        return Redirect::route('admin.tenants.index')->with('success', 'Tenant updated.');
    }

    public function destroy(Tenant $tenant)
    {
        Subscription::where('tenant_id', $tenant->id)->delete();
        $tenant->domains()->delete();
        $tenant->delete();

        return Redirect::route('admin.tenants.index')->with('success', 'Tenant deleted.');
    }
}
