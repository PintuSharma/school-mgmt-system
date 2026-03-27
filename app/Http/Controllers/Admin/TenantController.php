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
use Illuminate\Support\Str;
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
                'board' => $tenant->data['board'] ?? '',
                'location' => $tenant->data['location'] ?? '',
                'principal' => $tenant->data['principal'] ?? '',
                'phone' => $tenant->data['phone'] ?? '',
                'email' => $tenant->data['email'] ?? '',
                'slogan' => $tenant->data['slogan'] ?? '',
                'established' => $tenant->data['established'] ?? '',
                'overview' => $tenant->data['overview'] ?? '',
                'admission_note' => $tenant->data['admission_note'] ?? '',
            ],
            'plans' => Plan::pluck('name', 'id'),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:tenants,id',
            'domain' => 'required|string|max:255',
            'plan_id' => 'required|exists:plans,id',
            'board' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'principal' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'slogan' => 'nullable|string|max:255',
            'established' => 'nullable|string|max:255',
            'overview' => 'nullable|string|max:1000',
            'admission_note' => 'nullable|string|max:1000',
        ]);

        $plan = Plan::findOrFail($data['plan_id']);
        $domain = $this->normalizeDomainInput($data['domain']);

        $tenant = Tenant::create([
            'id' => $data['slug'],
            'data' => [
                'name' => $data['name'],
                'plan' => $plan->slug,
                'board' => $data['board'] ?? null,
                'location' => $data['location'] ?? null,
                'principal' => $data['principal'] ?? null,
                'phone' => $data['phone'] ?? null,
                'email' => $data['email'] ?? null,
                'slogan' => $data['slogan'] ?? null,
                'established' => $data['established'] ?? null,
                'overview' => $data['overview'] ?? null,
                'admission_note' => $data['admission_note'] ?? null,
            ],
        ]);

        $tenant->domains()->create([
            'domain' => $domain,
            'is_primary' => true,
        ]);

        Tenancy::initialize($tenant);
        try {
            TenantUser::create([
                'name' => 'Admin',
                'email' => 'admin@'.$domain,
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
            'domain' => 'required|string|max:255',
            'plan_id' => 'required|exists:plans,id',
            'board' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'principal' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'slogan' => 'nullable|string|max:255',
            'established' => 'nullable|string|max:255',
            'overview' => 'nullable|string|max:1000',
            'admission_note' => 'nullable|string|max:1000',
        ]);

        $plan = Plan::findOrFail($data['plan_id']);
        $domainInput = $this->normalizeDomainInput($data['domain']);

        $tenantData = $tenant->data ?? [];
        $tenantData['name'] = $data['name'];
        $tenantData['plan'] = $plan->slug;
        $tenantData['board'] = $data['board'] ?? null;
        $tenantData['location'] = $data['location'] ?? null;
        $tenantData['principal'] = $data['principal'] ?? null;
        $tenantData['phone'] = $data['phone'] ?? null;
        $tenantData['email'] = $data['email'] ?? null;
        $tenantData['slogan'] = $data['slogan'] ?? null;
        $tenantData['established'] = $data['established'] ?? null;
        $tenantData['overview'] = $data['overview'] ?? null;
        $tenantData['admission_note'] = $data['admission_note'] ?? null;

        $tenant->update([
            'data' => $tenantData,
        ]);

        $domain = $tenant->domains()->where('is_primary', true)->first()
            ?? $tenant->domains()->first();

        if ($domain) {
            $domain->update([
                'domain' => $domainInput,
                'is_primary' => true,
            ]);
        } else {
            $tenant->domains()->create([
                'domain' => $domainInput,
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

    protected function normalizeDomainInput(string $domain): string
    {
        $candidate = trim(Str::lower($domain));

        if (! str_contains($candidate, '://')) {
            $candidate = 'http://'.$candidate;
        }

        return parse_url($candidate, PHP_URL_HOST) ?: trim(Str::lower($domain));
    }
}
