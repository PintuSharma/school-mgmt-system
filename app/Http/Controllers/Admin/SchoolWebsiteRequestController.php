<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PlanFeature;
use App\Http\Controllers\Concerns\HandlesStoredImages;
use App\Http\Controllers\Controller;
use App\Mail\SchoolWebsiteApprovedMail;
use App\Models\Central\Feature;
use App\Models\Central\Plan;
use App\Models\Central\SchoolWebsiteRequest;
use App\Models\Central\Tenant;
use App\Services\Domains\GoDaddyDomainService;
use App\Services\TenantProvisioner;
use App\Services\TenantVirtualHostManager;
use App\Support\DomainRequestType;
use App\Support\SchoolThemeCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class SchoolWebsiteRequestController extends Controller
{
    use HandlesStoredImages;

    public function __construct(
        protected TenantProvisioner $tenantProvisioner,
        protected GoDaddyDomainService $goDaddyDomainService,
        protected TenantVirtualHostManager $tenantVirtualHostManager,
    ) {}

    public function index(): Response
    {
        $requests = SchoolWebsiteRequest::query()
            ->with(['approver', 'tenant.domains', 'plan'])
            ->latest()
            ->get();

        return Inertia::render('Admin/SchoolWebsiteRequests/Index', [
            'requests' => $requests->map(fn (SchoolWebsiteRequest $websiteRequest) => [
                'id' => $websiteRequest->id,
                'status' => $websiteRequest->status,
                'requester_name' => $websiteRequest->requester_name,
                'requester_email' => $websiteRequest->requester_email,
                'school_name' => $websiteRequest->school_name,
                'logo_url' => $websiteRequest->logo_url,
                'location' => $websiteRequest->location,
                'desired_domain' => $websiteRequest->desired_domain,
                'domain_request_type' => $websiteRequest->domain_request_type ?? DomainRequestType::OWNED_DOMAIN,
                'domain_request_type_label' => DomainRequestType::label($websiteRequest->domain_request_type),
                'plan_name' => $websiteRequest->plan?->name,
                'payment_status' => $websiteRequest->payment_status,
                'created_at' => $websiteRequest->created_at?->toDateTimeString(),
                'approved_at' => $websiteRequest->approved_at?->toDateTimeString(),
                'approved_by' => $websiteRequest->approver?->name,
                'tenant_id' => $websiteRequest->approved_tenant_id,
                'tenant_domain' => $websiteRequest->tenant?->domains->first()?->domain,
            ]),
        ]);
    }

    public function edit(SchoolWebsiteRequest $schoolWebsiteRequest): Response
    {
        $plans = Plan::orderBy('price')->get(['id', 'name', 'slug', 'price', 'description', 'features', 'auto_provision_on_payment']);
        $customFeatureLabels = Feature::query()->pluck('name', 'slug')->all();

        return Inertia::render('Admin/SchoolWebsiteRequests/Edit', [
            'request' => [
                'id' => $schoolWebsiteRequest->id,
                'status' => $schoolWebsiteRequest->status,
                'payment_status' => $schoolWebsiteRequest->payment_status,
                'requester_name' => $schoolWebsiteRequest->requester_name,
                'requester_email' => $schoolWebsiteRequest->requester_email,
                'requester_phone' => $schoolWebsiteRequest->requester_phone,
                'school_name' => $schoolWebsiteRequest->school_name,
                'school_email' => $schoolWebsiteRequest->school_email,
                'school_phone' => $schoolWebsiteRequest->school_phone,
                'board' => $schoolWebsiteRequest->board,
                'location' => $schoolWebsiteRequest->location,
                'logo_url' => $schoolWebsiteRequest->logo_url,
                'desired_domain' => $schoolWebsiteRequest->desired_domain,
                'domain_request_type' => $schoolWebsiteRequest->domain_request_type ?? DomainRequestType::OWNED_DOMAIN,
                'domain_request_type_label' => DomainRequestType::label($schoolWebsiteRequest->domain_request_type),
                'plan_id' => $schoolWebsiteRequest->plan_id,
                'theme_key' => $schoolWebsiteRequest->theme_key,
                'message' => $schoolWebsiteRequest->message,
                'approved_tenant_id' => $schoolWebsiteRequest->approved_tenant_id,
            ],
            'defaults' => [
                'name' => $schoolWebsiteRequest->school_name,
                'slug' => $this->buildUniqueSlug($schoolWebsiteRequest->school_name),
                'domain' => $schoolWebsiteRequest->desired_domain,
                'plan_id' => $schoolWebsiteRequest->plan_id,
                'theme_key' => $schoolWebsiteRequest->theme_key ?: 'ocean',
                'board' => $schoolWebsiteRequest->board,
                'address' => $schoolWebsiteRequest->location,
                'latitude' => '',
                'longitude' => '',
                'phone' => $schoolWebsiteRequest->school_phone,
                'email' => $schoolWebsiteRequest->school_email ?: $schoolWebsiteRequest->requester_email,
                'tenant_admin_email' => $schoolWebsiteRequest->school_email ?: $schoolWebsiteRequest->requester_email,
                'tenant_admin_name' => $schoolWebsiteRequest->requester_name,
                'hero_title' => $schoolWebsiteRequest->school_name,
                'hero_description' => 'Official school website, admissions, academics, notices, and portal access.',
            ],
            'plans' => $plans->map(fn (Plan $plan) => [
                'id' => $plan->id,
                'name' => $plan->name,
                'slug' => $plan->slug,
                'price' => $plan->price,
                'description' => $plan->description,
                'features' => PlanFeature::resolveLabels(
                    $plan->features ?? [],
                    $customFeatureLabels,
                ),
                'auto_provision_on_payment' => $plan->auto_provision_on_payment,
            ]),
            'themes' => SchoolThemeCatalog::labels(),
            'databaseTemplate' => [
                'prefix' => config('tenancy.database.prefix', 'school_'),
                'suffix' => config('tenancy.database.suffix', ''),
            ],
        ]);
    }

    public function approve(Request $request, SchoolWebsiteRequest $schoolWebsiteRequest)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:tenants,id',
            'domain' => 'required|string|max:255|unique:domains,domain',
            'plan_id' => 'required|exists:plans,id',
            'theme_key' => 'required|string|in:'.implode(',', SchoolThemeCatalog::keys()),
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
            'tenant_admin_name' => 'nullable|string|max:255',
            'tenant_admin_email' => 'nullable|email|max:255',
            'tenant_admin_password' => 'nullable|string|max:255',
        ]);

        $uploadedLogo = $data['logo'] ?? null;
        unset($data['logo']);

        $plan = Plan::query()->findOrFail($data['plan_id']);
        SchoolThemeCatalog::ensureThemeAccessibleForPlan($data['theme_key'], $plan);

        $requestLogoUrl = $this->replaceStoredImage(
            $uploadedLogo,
            $schoolWebsiteRequest->logo_url,
            'school-website-requests/logos'
        );

        $isCentralSubdomain = $this->isCentralSubdomain($data['domain'])
            || $schoolWebsiteRequest->domain_request_type === DomainRequestType::SUBDOMAIN;

        $domainStatus = $isCentralSubdomain
            ? [
                'provider' => 'central_wildcard',
                'normalized_domain' => $data['domain'],
                'lookup_domain' => null,
                'status' => 'subdomain',
                'message' => 'Ready on central wildcard subdomain.',
            ]
            : $this->goDaddyDomainService->inspect($data['domain']);

        $schoolWebsiteRequest->update(
            [
                ...$this->goDaddyDomainService->toPersistenceAttributes($domainStatus),
                'logo_url' => $requestLogoUrl,
            ]
        );
        $data['domain_status_payload'] = $domainStatus;
        $data['logo_url'] = $this->copyStoredImage(
            $requestLogoUrl,
            'tenant-assets/'.trim((string) $data['slug'], '/').'/logos'
        );

        $tenant = $this->tenantProvisioner->provision(
            $data,
            $schoolWebsiteRequest,
            $request->user()?->id,
            createVirtualHost: false,
        );

        $schoolWebsiteRequest->paymentTransactions()
            ->latest()
            ->first()
            ?->update([
                'tenant_id' => $tenant->id,
                'fulfillment_status' => 'succeeded',
                'fulfilled_at' => now(),
                'fulfillment_error' => null,
            ]);

        $normalizedDomain = strtolower(trim((string) $data['domain']));
        $scheme = app()->environment(['local', 'testing'])
            || str_ends_with($normalizedDomain, '.test')
            || str_ends_with($normalizedDomain, '.local')
            ? 'http'
            : 'https';
        $websiteUrl = $scheme.'://'.$normalizedDomain;
        $loginUrl = $websiteUrl.'/login';
        $adminEmail = filled($data['tenant_admin_email'] ?? null)
            ? (string) $data['tenant_admin_email']
            : 'admin@'.$normalizedDomain;
        $adminPassword = filled($data['tenant_admin_password'] ?? null)
            ? (string) $data['tenant_admin_password']
            : 'password';
        $manualUrl = url('/admin-manual');

        try {
            $mailer = Mail::to($schoolWebsiteRequest->requester_email);
            if (strcasecmp($adminEmail, $schoolWebsiteRequest->requester_email) !== 0) {
                $mailer->cc($adminEmail);
            }

            $mailer->send(new SchoolWebsiteApprovedMail(
                websiteRequest: $schoolWebsiteRequest->fresh() ?? $schoolWebsiteRequest,
                websiteUrl: $websiteUrl,
                loginUrl: $loginUrl,
                adminEmail: $adminEmail,
                adminPassword: $adminPassword,
                manualUrl: $manualUrl,
            ));
        } catch (Throwable $exception) {
            Log::warning('Failed to send school website approval email.', [
                'school_website_request_id' => $schoolWebsiteRequest->id,
                'requester_email' => $schoolWebsiteRequest->requester_email,
                'error' => $exception->getMessage(),
            ]);
        }

        return Redirect::route('admin.school-website-requests.index')
            ->with(
                'success',
                $isCentralSubdomain
                    ? 'School request approved and subdomain portal provisioned.'
                    : 'School request approved and tenant provisioned.'
            );
    }

    public function createVirtualHost(SchoolWebsiteRequest $schoolWebsiteRequest): RedirectResponse
    {
        if ($schoolWebsiteRequest->domain_request_type !== DomainRequestType::OWNED_DOMAIN) {
            return Redirect::route('admin.school-website-requests.index')
                ->with('error', 'Virtual host creation from this action is only for already purchased domains.');
        }

        $domain = strtolower(trim((string) (
            $schoolWebsiteRequest->tenant?->domains()->first()?->domain
            ?? $schoolWebsiteRequest->desired_domain
            ?? ''
        )));

        if ($domain === '') {
            return Redirect::route('admin.school-website-requests.index')
                ->with('error', 'No domain is set on this school website request.');
        }

        try {
            $this->tenantVirtualHostManager->syncForDomainOrFail($domain);

            return Redirect::route('admin.school-website-requests.index')
                ->with('success', "Virtual host created successfully for {$domain}.");
        } catch (Throwable $exception) {
            return Redirect::route('admin.school-website-requests.index')
                ->with('error', $exception->getMessage());
        }
    }

    public function addHostsEntry(SchoolWebsiteRequest $schoolWebsiteRequest): RedirectResponse
    {
        $domain = strtolower(trim((string) (
            $schoolWebsiteRequest->tenant?->domains()->first()?->domain
            ?? $schoolWebsiteRequest->desired_domain
            ?? ''
        )));

        if ($domain === '') {
            return Redirect::route('admin.school-website-requests.index')
                ->with('error', 'No domain is set on this school website request.');
        }

        try {
            $result = $this->tenantProvisioner->addLocalHostsEntry($domain);

            return Redirect::route('admin.school-website-requests.index')
                ->with(
                    'success',
                    $result['already_exists']
                        ? "{$result['domain']} is already present in /etc/hosts."
                        : "Added {$result['ip']} {$result['domain']} to /etc/hosts."
                );
        } catch (Throwable $exception) {
            return Redirect::route('admin.school-website-requests.index')
                ->with('error', $exception->getMessage());
        }
    }

    public function decline(SchoolWebsiteRequest $schoolWebsiteRequest)
    {
        if ($schoolWebsiteRequest->status === 'approved') {
            return Redirect::route('admin.school-website-requests.index')
                ->with('error', 'Approved requests cannot be declined.');
        }

        $schoolWebsiteRequest->update([
            'status' => 'declined',
        ]);

        return Redirect::route('admin.school-website-requests.index')
            ->with('success', 'School website request declined.');
    }

    public function destroy(SchoolWebsiteRequest $schoolWebsiteRequest)
    {
        if ($schoolWebsiteRequest->approved_tenant_id) {
            return Redirect::route('admin.school-website-requests.index')
                ->with('error', 'Cannot delete a request that is already linked to a provisioned tenant.');
        }

        $schoolWebsiteRequest->delete();

        return Redirect::route('admin.school-website-requests.index')
            ->with('success', 'School website request deleted.');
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
}
