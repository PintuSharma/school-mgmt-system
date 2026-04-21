<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Services\TenantProvisioner;
use App\Support\SchoolThemeCatalog;
use App\Support\TenantSuperAdminAccess;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TenantController extends Controller
{
    public function __construct(
        protected TenantProvisioner $tenantProvisioner,
    ) {}

    public function index()
    {
        $tenants = Tenant::with('domains')->orderBy('created_at', 'desc')->get();
        $plansBySlug = Plan::pluck('name', 'slug');
        $themeLabels = SchoolThemeCatalog::labels();

        return Inertia::render('Admin/Tenants/Index', [
            'tenants' => $tenants->map(fn (Tenant $tenant) => [
                'id' => $tenant->id,
                'name' => $tenant->name ?? $tenant->id,
                'created_at' => $tenant->created_at?->toDateTimeString(),
                'domains' => $tenant->domains->pluck('domain'),
                'database_name' => $tenant->getInternal('db_name'),
                'plan' => ($plansBySlug[$tenant->plan ?? ''] ?? null)
                    ?? ($tenant->plan ?? null),
                'theme' => $themeLabels[$tenant->theme_key ?? ''] ?? 'Default',
            ]),
        ]);
    }

    public function create()
    {
        $plans = Plan::orderBy('price')->get(['id', 'name', 'slug', 'price', 'description', 'features']);

        return Inertia::render('Admin/Tenants/Create', [
            'plans' => $plans->mapWithKeys(fn (Plan $plan) => [$plan->id => $plan->name]),
            'planDetails' => $plans->map(fn (Plan $plan) => [
                'id' => $plan->id,
                'name' => $plan->name,
                'slug' => $plan->slug,
                'price' => $plan->price,
                'description' => $plan->description,
                'features' => $plan->features ?? [],
            ])->values(),
            'databaseTemplate' => [
                'prefix' => config('tenancy.database.prefix', 'school_'),
                'suffix' => config('tenancy.database.suffix', ''),
            ],
            'themes' => SchoolThemeCatalog::labels(),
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
                'name' => $tenant->name ?? $tenant->id,
                'domain' => $tenant->domains->first()?->domain,
                'database_name' => $tenant->getInternal('db_name'),
                'plan_id' => $subscription?->plan_id,
                'board' => $tenant->board ?? '',
                'location' => $tenant->location ?? '',
                'principal' => $tenant->principal ?? '',
                'phone' => $tenant->phone ?? '',
                'email' => $tenant->email ?? '',
                'slogan' => $tenant->slogan ?? '',
                'established' => $tenant->established ?? '',
                'overview' => $tenant->overview ?? '',
                'hero_title' => $tenant->hero_title ?? '',
                'hero_description' => $tenant->hero_description ?? '',
                'admission_note' => $tenant->admission_note ?? '',
                'theme_key' => $tenant->theme_key ?? 'ocean',
            ],
            'plans' => Plan::pluck('name', 'id'),
            'themes' => SchoolThemeCatalog::labels(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:tenants,id',
            'domain' => 'required|string|max:255|unique:domains,domain',
            'plan_id' => 'required|exists:plans,id',
            'board' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'principal' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'slogan' => 'nullable|string|max:255',
            'established' => 'nullable|string|max:255',
            'overview' => 'nullable|string|max:1000',
            'hero_title' => 'nullable|string|max:255',
            'hero_description' => 'nullable|string|max:1000',
            'admission_note' => 'nullable|string|max:1000',
            'theme_key' => 'required|string|in:'.implode(',', SchoolThemeCatalog::keys()),
        ]);

        $plan = Plan::query()->findOrFail($data['plan_id']);
        SchoolThemeCatalog::ensureThemeAccessibleForPlan($data['theme_key'], $plan);

        $this->tenantProvisioner->provision($data);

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
            'hero_title' => 'nullable|string|max:255',
            'hero_description' => 'nullable|string|max:1000',
            'admission_note' => 'nullable|string|max:1000',
            'theme_key' => 'required|string|in:'.implode(',', SchoolThemeCatalog::keys()),
        ]);

        $plan = Plan::findOrFail($data['plan_id']);
        SchoolThemeCatalog::ensureThemeAssignableToTenant($data['theme_key'], $tenant, $plan);
        $domainInput = $this->tenantProvisioner->normalizeDomainInput($data['domain']);
        $domainRule = Rule::unique('domains', 'domain');
        $primaryDomain = $tenant->domains()->where('is_primary', true)->first() ?? $tenant->domains()->first();

        if ($primaryDomain) {
            $domainRule->ignore($primaryDomain->id);
        }

        validator(['domain' => $domainInput], [
            'domain' => ['required', 'string', 'max:255', $domainRule],
        ])->validate();
        $tenant->name = $data['name'];
        $tenant->plan = $plan->slug;
        $tenant->theme_key = $data['theme_key'];
        $tenant->board = $data['board'] ?? null;
        $tenant->location = $data['location'] ?? null;
        $tenant->principal = $data['principal'] ?? null;
        $tenant->phone = $data['phone'] ?? null;
        $tenant->email = $data['email'] ?? null;
        $tenant->slogan = $data['slogan'] ?? null;
        $tenant->established = $data['established'] ?? null;
        $tenant->overview = $data['overview'] ?? null;
        $tenant->hero_title = $data['hero_title'] ?? null;
        $tenant->hero_description = $data['hero_description'] ?? null;
        $tenant->admission_note = $data['admission_note'] ?? null;
        $tenant->save();

        $domain = $primaryDomain;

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

    public function login(Request $request, Tenant $tenant)
    {
        return Redirect::away(TenantSuperAdminAccess::loginUrl($tenant, $request));
    }
}
