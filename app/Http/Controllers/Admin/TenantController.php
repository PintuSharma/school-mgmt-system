<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PlanFeature;
use App\Http\Controllers\Concerns\HandlesStoredImages;
use App\Http\Controllers\Controller;
use App\Models\Central\Domain;
use App\Models\Central\Plan;
use App\Models\Central\SchoolWebsiteRequest;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use Illuminate\Support\Str;
use App\Services\TenantProvisioner;
use App\Services\TenantVirtualHostManager;
use App\Services\TenantWebsiteSetupManager;
use App\Support\SchoolThemeCatalog;
use App\Support\TenantSuperAdminAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Throwable;

class TenantController extends Controller
{
    use HandlesStoredImages;

    public function __construct(
        protected TenantProvisioner $tenantProvisioner,
        protected TenantVirtualHostManager $tenantVirtualHostManager,
        protected TenantWebsiteSetupManager $tenantWebsiteSetupManager,
    ) {}

    public function index()
    {
        $tenants = Tenant::with(['domains', 'approvedWebsiteRequest:id,approved_tenant_id,status'])
            ->orderBy('created_at', 'desc')
            ->get();
        $websiteRequests = SchoolWebsiteRequest::query()
            ->with('plan')
            ->whereNull('approved_tenant_id')
            ->latest()
            ->limit(8)
            ->get();
        $plansBySlug = Plan::pluck('name', 'slug');
        $themeLabels = SchoolThemeCatalog::labels();

        return Inertia::render('Admin/Tenants/Index', [
            'tenants' => $tenants->map(fn (Tenant $tenant) => [
                'id' => $tenant->id,
                'name' => $tenant->name ?? $tenant->id,
                'logo_url' => $tenant->logo_url,
                'created_at' => $tenant->created_at?->toDateTimeString(),
                'domains' => $tenant->domains->pluck('domain'),
                'database_name' => $tenant->getInternal('db_name'),
                'plan' => ($plansBySlug[$tenant->plan ?? ''] ?? null)
                    ?? ($tenant->plan ?? null),
                'theme' => $themeLabels[$tenant->theme_key ?? ''] ?? 'Default',
                'has_approved_request' => $tenant->approvedWebsiteRequest?->status === 'approved',
                'uses_custom_domain' => ! $this->isCentralSubdomain((string) ($tenant->domains->first()?->domain ?? '')),
            ]),
            'websiteRequests' => $websiteRequests->map(fn (SchoolWebsiteRequest $websiteRequest) => [
                'id' => $websiteRequest->id,
                'school_name' => $websiteRequest->school_name,
                'logo_url' => $websiteRequest->logo_url,
                'requester_name' => $websiteRequest->requester_name,
                'desired_domain' => $websiteRequest->desired_domain,
                'plan_name' => $websiteRequest->plan?->name,
                'status' => $websiteRequest->status,
                'payment_status' => $websiteRequest->payment_status,
                'created_at' => $websiteRequest->created_at?->toDateTimeString(),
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
                'features' => PlanFeature::resolveLabels($plan->features ?? []),
            ])->values(),
            'databaseTemplate' => [
                'prefix' => config('tenancy.database.prefix', 'school_'),
                'suffix' => config('tenancy.database.suffix', ''),
            ],
            'centralDomain' => $this->primaryCentralDomain(),
            'existingDomains' => Domain::query()->pluck('domain')->all(),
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
                'logo_url' => $tenant->logo_url,
                'domain' => $tenant->domains->first()?->domain,
                'database_name' => $tenant->getInternal('db_name'),
                'plan_id' => $subscription?->plan_id,
                'board' => $tenant->board ?? '',
                'address' => $tenant->address ?? $tenant->location ?? '',
                'latitude' => filled($tenant->latitude) ? (string) $tenant->latitude : '',
                'longitude' => filled($tenant->longitude) ? (string) $tenant->longitude : '',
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
            'domain_mode' => ['nullable', 'string', Rule::in(['subdomain', 'custom'])],
            'subdomain' => 'nullable|string|max:63|alpha_dash',
            'domain' => 'nullable|string|max:255',
            'plan_id' => 'required|exists:plans,id',
            'board' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:1000',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'principal' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'slogan' => 'nullable|string|max:255',
            'established' => 'nullable|string|max:255',
            'overview' => 'nullable|string|max:1000',
            'hero_title' => 'nullable|string|max:255',
            'hero_description' => 'nullable|string|max:1000',
            'admission_note' => 'nullable|string|max:1000',
            'logo' => 'nullable|file|image|mimes:jpg,jpeg,png,webp|max:5120',
            'theme_key' => 'required|string|in:'.implode(',', SchoolThemeCatalog::keys()),
        ]);

        $domainMode = (string) ($data['domain_mode'] ?? 'subdomain');
        if ($domainMode === 'custom' && filled($data['domain'] ?? null)) {
            $resolvedDomain = $this->tenantProvisioner->normalizeDomainInput((string) $data['domain']);
        } else {
            $requestedSubdomain = trim((string) ($data['subdomain'] ?? ''));
            $resolvedDomain = $requestedSubdomain !== ''
                ? $this->ensureUniqueSubdomainDomain($requestedSubdomain)
                : $this->generateUniqueSubdomainDomain((string) $data['name']);
        }

        validator(['domain' => $resolvedDomain], [
            'domain' => ['required', 'string', 'max:255', 'unique:domains,domain'],
        ])->validate();

        $data['domain'] = $resolvedDomain;
        $shouldCreateVirtualHost = ! $this->isCentralSubdomain($resolvedDomain);

        $uploadedLogo = $data['logo'] ?? null;
        unset($data['logo'], $data['domain_mode'], $data['subdomain']);

        $plan = Plan::query()->findOrFail($data['plan_id']);
        SchoolThemeCatalog::ensureThemeAccessibleForPlan($data['theme_key'], $plan);
        $data['logo_url'] = $this->replaceStoredImage(
            $uploadedLogo,
            null,
            'tenant-assets/'.trim((string) $data['slug'], '/').'/logos'
        );

        $this->tenantProvisioner->provision($data, createVirtualHost: false);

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
            'address' => 'nullable|string|max:1000',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'principal' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'slogan' => 'nullable|string|max:255',
            'established' => 'nullable|string|max:255',
            'overview' => 'nullable|string|max:1000',
            'hero_title' => 'nullable|string|max:255',
            'hero_description' => 'nullable|string|max:1000',
            'admission_note' => 'nullable|string|max:1000',
            'logo' => 'nullable|file|image|mimes:jpg,jpeg,png,webp|max:5120',
            'theme_key' => 'required|string|in:'.implode(',', SchoolThemeCatalog::keys()),
        ]);

        $uploadedLogo = $data['logo'] ?? null;
        unset($data['logo']);

        $plan = Plan::findOrFail($data['plan_id']);
        SchoolThemeCatalog::ensureThemeAssignableToTenant($data['theme_key'], $tenant, $plan);
        $domainInput = $this->tenantProvisioner->normalizeDomainInput($data['domain']);
        $domainRule = Rule::unique('domains', 'domain');
        $primaryDomain = $tenant->domains()->where('is_primary', true)->first() ?? $tenant->domains()->first();
        $previousDomain = $primaryDomain?->domain;

        if ($primaryDomain) {
            $domainRule->ignore($primaryDomain->id);
        }

        validator(['domain' => $domainInput], [
            'domain' => ['required', 'string', 'max:255', $domainRule],
        ])->validate();
        if (! $this->isCentralSubdomain($domainInput)) {
            $this->tenantVirtualHostManager->syncForTenant($tenant, $domainInput);
        }

        try {
            $tenant->name = $data['name'];
            $tenant->plan = $plan->slug;
            $tenant->theme_key = $data['theme_key'];
            $tenant->board = $data['board'] ?? null;
            $tenant->address = $data['address'] ?? null;
            $tenant->location = null;
            $tenant->latitude = $this->normalizeCoordinate($data['latitude'] ?? null);
            $tenant->longitude = $this->normalizeCoordinate($data['longitude'] ?? null);
            $tenant->principal = $data['principal'] ?? null;
            $tenant->phone = $data['phone'] ?? null;
            $tenant->email = $data['email'] ?? null;
            $tenant->slogan = $data['slogan'] ?? null;
            $tenant->established = $data['established'] ?? null;
            $tenant->overview = $data['overview'] ?? null;
            $tenant->hero_title = $data['hero_title'] ?? null;
            $tenant->hero_description = $data['hero_description'] ?? null;
            $tenant->admission_note = $data['admission_note'] ?? null;
            $tenant->logo_url = $this->replaceStoredImage(
                $uploadedLogo,
                $tenant->logo_url,
                'tenant-assets/'.$tenant->id.'/logos'
            );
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
        } catch (\Throwable $exception) {
            $this->tenantVirtualHostManager->forgetForTenant($tenant, $domainInput);

            throw $exception;
        }

        if ($previousDomain && $previousDomain !== $domainInput) {
            $this->tenantVirtualHostManager->forgetForTenant($tenant, $previousDomain);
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

    public function createVirtualHost(Tenant $tenant): RedirectResponse
    {
        return $this->performManualWebsiteSetup(
            $tenant,
            function () use ($tenant): string {
                $this->tenantWebsiteSetupManager->createVirtualHostOrFail($tenant);

                return "Virtual host created successfully for {$tenant->displayName()}.";
            },
        );
    }

    public function addHostsEntry(Tenant $tenant): RedirectResponse
    {
        $domain = strtolower(trim((string) (
            $tenant->domains()->where('is_primary', true)->value('domain')
            ?? $tenant->domains()->value('domain')
            ?? ''
        )));

        if ($domain === '') {
            return Redirect::route('admin.tenants.index')
                ->with('error', "No domain is configured for {$tenant->displayName()}.");
        }

        try {
            $result = $this->tenantProvisioner->addLocalHostsEntry($domain);

            return Redirect::route('admin.tenants.index')
                ->with(
                    'success',
                    $result['already_exists']
                        ? "{$result['domain']} is already present in /etc/hosts."
                        : "Added {$result['ip']} {$result['domain']} to /etc/hosts."
                );
        } catch (Throwable $exception) {
            return Redirect::route('admin.tenants.index')
                ->with('error', $exception->getMessage());
        }
    }

    public function pointDomain(Tenant $tenant): RedirectResponse
    {
        return $this->performManualWebsiteSetup(
            $tenant,
            function () use ($tenant): string {
                $result = $this->tenantWebsiteSetupManager->pointDomainOrFail($tenant);

                return "Domain pointing completed successfully for {$result['domain']}.";
            },
        );
    }

    public function destroy(Tenant $tenant)
    {
        $this->tenantVirtualHostManager->forgetForTenant($tenant);

        Subscription::where('tenant_id', $tenant->id)->delete();
        $tenant->domains()->delete();
        $tenant->delete();

        return Redirect::route('admin.tenants.index')->with('success', 'Tenant deleted.');
    }

    public function login(Request $request, Tenant $tenant)
    {
        return Redirect::away(TenantSuperAdminAccess::loginUrl($tenant, $request));
    }

    protected function normalizeCoordinate(mixed $value): ?float
    {
        if (! filled($value) || ! is_numeric($value)) {
            return null;
        }

        return (float) $value;
    }

    protected function performManualWebsiteSetup(Tenant $tenant, callable $action): RedirectResponse
    {
        if (! $this->supportsManualWebsiteSetup($tenant)) {
            return Redirect::route('admin.tenants.index')
                ->with('error', 'These actions are available only for approved website requests.');
        }

        try {
            return Redirect::route('admin.tenants.index')
                ->with('success', $action());
        } catch (Throwable $exception) {
            return Redirect::route('admin.tenants.index')
                ->with('error', $exception->getMessage());
        }
    }

    protected function supportsManualWebsiteSetup(Tenant $tenant): bool
    {
        $tenant->loadMissing('approvedWebsiteRequest');

        return $tenant->approvedWebsiteRequest?->status === 'approved';
    }

    protected function primaryCentralDomain(): string
    {
        foreach ((array) config('tenancy.central_domains', []) as $candidate) {
            $normalized = strtolower(trim((string) $candidate));
            if ($normalized !== '' && $normalized !== 'localhost' && ! filter_var($normalized, FILTER_VALIDATE_IP)) {
                return $normalized;
            }
        }

        return parse_url((string) config('app.url'), PHP_URL_HOST) ?: 'schoolms.test';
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

    protected function generateUniqueSubdomainDomain(string $schoolName): string
    {
        $base = Str::lower(preg_replace('/[^a-z0-9]+/i', '', Str::ascii($schoolName)) ?: 'school');

        return $this->ensureUniqueSubdomainDomain($base);
    }

    protected function ensureUniqueSubdomainDomain(string $subdomain): string
    {
        $centralDomain = $this->primaryCentralDomain();
        $clean = Str::lower(preg_replace('/[^a-z0-9-]+/i', '', Str::ascii($subdomain)) ?: 'school');
        $clean = trim($clean, '-');
        if ($clean === '') {
            $clean = 'school';
        }

        $candidate = $clean.'.'.$centralDomain;
        $suffix = 2;

        while (Domain::query()->where('domain', $candidate)->exists()) {
            $candidate = $clean.$suffix.'.'.$centralDomain;
            $suffix++;
        }

        return $candidate;
    }
}
