<?php

namespace App\Http\Controllers;

use App\Enums\PlanFeature;
use App\Http\Controllers\Concerns\HandlesStoredImages;
use App\Mail\SchoolWebsiteRequestReceivedMail;
use App\Models\Central\Domain;
use App\Models\Central\Feature;
use App\Models\Central\PaymentTransaction;
use App\Models\Central\Plan;
use App\Models\Central\SchoolWebsiteRequest;
use App\Models\Central\Tenant;
use App\Services\Domains\GoDaddyDomainService;
use App\Services\Payments\PaymentService;
use App\Support\DomainRequestType;
use App\Support\SchoolThemeCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class SchoolWebsiteRequestController extends Controller
{
    use HandlesStoredImages;

    public function __construct(
        protected PaymentService $paymentService,
        protected GoDaddyDomainService $goDaddyDomainService,
    ) {}

    public function create(): Response
    {
        $plans = Plan::query()
            ->where('is_active', true)
            ->orderBy('price')
            ->get(['id', 'name', 'slug', 'price', 'description', 'features', 'auto_provision_on_payment', 'default_theme_key']);
        $customFeatureLabels = Feature::query()
            ->pluck('name', 'slug')
            ->all();
        $activeSchools = Tenant::query()
            ->whereHas('subscriptions', function ($query) {
                $query->where('status', 'active')
                    ->where('is_active', true);
            })
            ->with('domains')
            ->orderBy('name')
            ->get();

        return Inertia::render('SchoolWebsiteRequests/Create', [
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
                'default_theme_key' => $plan->default_theme_key,
            ]),
            'gateway' => [
                'configured' => $this->paymentService->gatewayConfigured(),
                'supported_methods' => ['Debit cards', 'Credit cards', 'UPI', 'Net banking', 'UPI apps', 'QR'],
            ],
            'domainRequestTypes' => collect(DomainRequestType::labels())
                ->map(fn (string $label, string $value) => [
                    'value' => $value,
                    'label' => $label,
                ])
                ->values(),
            'centralDomain' => $this->primaryCentralDomain(),
            'existingDomains' => Domain::query()->pluck('domain')->all(),
            'themes' => collect(SchoolThemeCatalog::all())
                ->map(fn (array $theme) => [
                    'key' => $theme['key'],
                    'name' => $theme['name'],
                    'description' => $theme['description'],
                    'access' => $theme['access'],
                    'unlock_mode' => $theme['unlock_mode'],
                    'primary' => $theme['primary'],
                    'secondary' => $theme['secondary'],
                    'accent' => $theme['accent'],
                ])
                ->values(),
            'activeSchools' => $activeSchools
                ->map(function (Tenant $tenant): array {
                    $primaryDomain = $tenant->domains->firstWhere('is_primary', true)?->domain
                        ?? $tenant->domains->first()?->domain;

                    return [
                        'id' => $tenant->id,
                        'name' => $tenant->name ?? data_get($tenant->data, 'name') ?? $tenant->id,
                        'domain' => $primaryDomain,
                        'location' => $tenant->address
                            ?? data_get($tenant->data, 'address')
                            ?? $tenant->location
                            ?? data_get($tenant->data, 'location'),
                        'lat' => $this->tenantCoordinate($tenant->latitude ?? data_get($tenant->data, 'latitude')),
                        'lng' => $this->tenantCoordinate($tenant->longitude ?? data_get($tenant->data, 'longitude')),
                        'logo_url' => $tenant->logo_url,
                        'website_url' => $this->tenantWebsiteUrl($primaryDomain),
                        'created_at' => $tenant->created_at?->toDateString(),
                    ];
                })
                ->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'requester_name' => 'required|string|max:255',
            'requester_email' => 'required|email|max:255',
            'requester_phone' => 'nullable|string|max:255',
            'school_name' => 'required|string|max:255',
            'school_email' => 'nullable|email|max:255',
            'school_phone' => 'nullable|string|max:255',
            'board' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'logo' => 'nullable|file|image|mimes:jpg,jpeg,png,webp|max:5120',
            'desired_domain' => 'nullable|string|max:255',
            'domain_request_type' => 'required|string|in:'.implode(',', DomainRequestType::values()),
            'plan_id' => 'required|exists:plans,id',
            'theme_key' => 'nullable|string|in:'.implode(',', SchoolThemeCatalog::keys()),
            'message' => 'nullable|string|max:2000',
        ]);

        $uploadedLogo = $data['logo'] ?? null;
        unset($data['logo']);

        $plan = Plan::query()->findOrFail($data['plan_id']);
        $themeKey = $data['theme_key'] ?? $plan->default_theme_key ?? 'ocean';
        SchoolThemeCatalog::ensureThemeAccessibleForPlan($themeKey, $plan);

        if ($data['domain_request_type'] === DomainRequestType::SUBDOMAIN) {
            $centralDomain = $this->primaryCentralDomain();
            $rawSubdomain = strtolower(trim((string) ($data['desired_domain'] ?? '')));
            if ($rawSubdomain !== '' && str_ends_with($rawSubdomain, '.'.$centralDomain)) {
                $rawSubdomain = substr($rawSubdomain, 0, -strlen('.'.$centralDomain));
            }
            $normalizedDomain = $this->ensureUniqueSubdomainDomain($rawSubdomain !== '' ? $rawSubdomain : $data['school_name']);
            $data['desired_domain'] = $normalizedDomain;
            $domainStatus = [
                'provider' => 'central_wildcard',
                'normalized_domain' => $normalizedDomain,
                'lookup_domain' => null,
                'status' => 'subdomain',
                'message' => 'Ready on central wildcard subdomain.',
            ];
        } else {
            if (blank($data['desired_domain'] ?? null)) {
                throw ValidationException::withMessages([
                    'desired_domain' => 'Please enter a domain name.',
                ]);
            }

            $domainStatus = $this->goDaddyDomainService->inspect($data['desired_domain']);
            $normalizedDomain = (string) ($domainStatus['normalized_domain'] ?? '');
            $assignedToTenant = $normalizedDomain !== ''
                && Domain::query()->where('domain', $normalizedDomain)->exists();
            $validationMessage = DomainRequestType::validationMessage(
                $data['domain_request_type'],
                $domainStatus,
                $assignedToTenant,
            );

            if ($validationMessage !== null) {
                throw ValidationException::withMessages([
                    'desired_domain' => $validationMessage,
                ]);
            }

            $data['desired_domain'] = $normalizedDomain;
        }

        $isFreePlan = (float) $plan->price <= 0;

        $websiteRequest = SchoolWebsiteRequest::create([
            ...$data,
            ...$this->goDaddyDomainService->toPersistenceAttributes($domainStatus),
            'status' => $isFreePlan ? 'pending' : 'pending-payment',
            'payment_status' => $isFreePlan ? 'free' : 'pending',
            'theme_key' => $themeKey,
            'logo_url' => $this->replaceStoredImage(
                $uploadedLogo,
                null,
                'school-website-requests/logos'
            ),
        ]);

        $websiteRequest->setRelation('plan', $plan);

        try {
            Mail::to($websiteRequest->requester_email)->send(
                new SchoolWebsiteRequestReceivedMail($websiteRequest)
            );
        } catch (Throwable $exception) {
            Log::warning('Failed to send school website request confirmation email.', [
                'school_website_request_id' => $websiteRequest->id,
                'requester_email' => $websiteRequest->requester_email,
                'error' => $exception->getMessage(),
            ]);
        }

        if ($isFreePlan) {
            return Redirect::route('school-website-request.submitted', [
                'schoolWebsiteRequest' => $websiteRequest->id,
            ]);
        }

        $transaction = $this->paymentService->createSchoolPlanTransaction(
            $websiteRequest,
            $plan,
            null,
        );

        $transaction->update([
            'redirect_url' => route('school-website-request.checkout', ['paymentTransaction' => $transaction->uuid]),
        ]);

        return Redirect::route('school-website-request.checkout', ['paymentTransaction' => $transaction->uuid]);
    }

    public function submitted(SchoolWebsiteRequest $schoolWebsiteRequest): Response
    {
        $schoolWebsiteRequest->loadMissing('plan');

        return Inertia::render('SchoolWebsiteRequests/Submitted', [
            'request' => [
                'id' => $schoolWebsiteRequest->id,
                'school_name' => $schoolWebsiteRequest->school_name,
                'desired_domain' => $schoolWebsiteRequest->desired_domain,
                'requester_name' => $schoolWebsiteRequest->requester_name,
                'requester_email' => $schoolWebsiteRequest->requester_email,
                'plan_name' => $schoolWebsiteRequest->plan?->name,
                'status' => $schoolWebsiteRequest->status,
                'payment_status' => $schoolWebsiteRequest->payment_status,
                'created_at' => $schoolWebsiteRequest->created_at?->toDateTimeString(),
            ],
            'routes' => [
                'create' => route('school-website-request.create'),
                'home' => url('/'),
            ],
        ]);
    }

    public function checkout(PaymentTransaction $paymentTransaction): Response
    {
        abort_unless($paymentTransaction->purpose_type === PaymentTransaction::PURPOSE_SCHOOL_PLAN, 404);

        $paymentTransaction->loadMissing(['plan', 'schoolWebsiteRequest']);
        $customFeatureLabels = Feature::query()->pluck('name', 'slug')->all();

        return Inertia::render('SchoolWebsiteRequests/Checkout', [
            'transaction' => [
                'uuid' => $paymentTransaction->uuid,
                'subject_name' => $paymentTransaction->subject_name,
                'amount' => $paymentTransaction->amount,
                'currency' => $paymentTransaction->currency,
                'status' => $paymentTransaction->status,
                'fulfillment_status' => $paymentTransaction->fulfillment_status,
                'school_name' => $paymentTransaction->schoolWebsiteRequest?->school_name,
                'desired_domain' => $paymentTransaction->schoolWebsiteRequest?->desired_domain,
                'purchaser_name' => $paymentTransaction->purchaser_name,
                'purchaser_email' => $paymentTransaction->purchaser_email,
                'purchaser_phone' => $paymentTransaction->purchaser_phone,
                'plan' => [
                    'name' => $paymentTransaction->plan?->name,
                    'slug' => $paymentTransaction->plan?->slug,
                    'description' => $paymentTransaction->plan?->description,
                    'auto_provision_on_payment' => $paymentTransaction->plan?->auto_provision_on_payment,
                    'features' => PlanFeature::resolveLabels(
                        $paymentTransaction->plan?->features ?? [],
                        $customFeatureLabels,
                    ),
                ],
            ],
            'gateway' => [
                'configured' => $this->paymentService->gatewayConfigured(),
                'supported_methods' => ['Debit cards', 'Credit cards', 'UPI', 'Net banking', 'UPI apps', 'QR'],
            ],
            'routes' => [
                'order' => route('school-website-request.checkout.order', $paymentTransaction->uuid),
                'verify' => route('school-website-request.checkout.verify', $paymentTransaction->uuid),
                'restart' => route('school-website-request.create'),
            ],
        ]);
    }

    public function createPaymentOrder(PaymentTransaction $paymentTransaction): JsonResponse
    {
        abort_unless($paymentTransaction->purpose_type === PaymentTransaction::PURPOSE_SCHOOL_PLAN, 404);

        return response()->json([
            'transaction_uuid' => $paymentTransaction->uuid,
            'checkout' => $this->paymentService->prepareCheckout($paymentTransaction),
        ]);
    }

    public function verifyPayment(Request $request, PaymentTransaction $paymentTransaction): JsonResponse
    {
        abort_unless($paymentTransaction->purpose_type === PaymentTransaction::PURPOSE_SCHOOL_PLAN, 404);

        $validated = $request->validate([
            'razorpay_payment_id' => ['required', 'string'],
            'razorpay_order_id' => ['required', 'string'],
            'razorpay_signature' => ['required', 'string'],
        ]);

        try {
            $transaction = $this->paymentService->verifyAndFulfill($paymentTransaction, [
                ...$validated,
                'customer' => [
                    'name' => $paymentTransaction->purchaser_name,
                    'email' => $paymentTransaction->purchaser_email,
                    'contact' => $paymentTransaction->purchaser_phone,
                ],
            ]);
        } catch (Throwable $exception) {
            return response()->json([
                'status' => 'paid',
                'redirect_url' => route('school-website-request.checkout', ['paymentTransaction' => $paymentTransaction->uuid]),
                'website_url' => null,
                'message' => 'Payment was received, but automatic provisioning needs superadmin review: '.$exception->getMessage(),
            ]);
        }

        $requestRecord = $transaction->schoolWebsiteRequest?->fresh();
        $tenantDomain = $requestRecord?->tenant?->domains()?->first()?->domain;
        $tenantUrl = $this->tenantWebsiteUrl($tenantDomain);

        return response()->json([
            'status' => $transaction->fulfillment_status,
            'redirect_url' => route('school-website-request.checkout', ['paymentTransaction' => $transaction->uuid]),
            'website_url' => $tenantUrl,
            'message' => $requestRecord?->status === 'paid-awaiting-approval'
                ? 'Payment received. Your school website request is now in the superadmin approval queue.'
                : 'Payment received successfully.',
        ]);
    }

    protected function tenantCoordinate(mixed $value): ?float
    {
        return is_numeric($value) ? (float) $value : null;
    }

    protected function tenantWebsiteUrl(?string $domain): ?string
    {
        if (! filled($domain)) {
            return null;
        }

        $scheme = app()->environment(['local', 'testing'])
            || str_ends_with($domain, '.test')
            || str_ends_with($domain, '.local')
            ? 'http'
            : 'https';

        return $scheme.'://'.$domain;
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
