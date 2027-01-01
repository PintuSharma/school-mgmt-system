<?php

use App\Mail\SchoolWebsiteApprovedMail;
use App\Mail\SchoolWebsiteRequestReceivedMail;
use App\Models\Central\Plan;
use App\Models\Central\SchoolWebsiteRequest;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Models\User;
use App\Services\TenantProvisioner;
use App\Support\DomainRequestType;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Middleware\PermissionMiddleware;

uses(RefreshDatabase::class);

beforeEach(function () {
    config()->set('services.godaddy.key', 'test-key');
    config()->set('services.godaddy.secret', 'test-secret');
});

test('school website request page shows active schools for the map', function () {
    $plan = Plan::create([
        'name' => 'Launch',
        'slug' => 'launch',
        'price' => 49,
        'description' => 'Starter plan',
        'features' => ['Website', 'Portal'],
        'is_active' => true,
    ]);

    DB::table('tenants')->insert([
        'id' => 'sunrise-public-school',
        'tenancy_db_name' => 'school_sunrise-public-school',
        'data' => json_encode([
            'name' => 'Sunrise Public School',
            'address' => 'C-Scheme, Jaipur, Rajasthan',
            'latitude' => 26.9124,
            'longitude' => 75.7873,
        ], JSON_THROW_ON_ERROR),
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $tenant = Tenant::query()->findOrFail('sunrise-public-school');

    $tenant->domains()->create([
        'domain' => 'sunrise.test',
        'is_primary' => true,
    ]);

    Subscription::create([
        'tenant_id' => $tenant->id,
        'plan_id' => $plan->id,
        'status' => 'active',
        'starts_at' => now(),
        'is_active' => true,
    ]);

    $this->get(route('school-website-request.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('SchoolWebsiteRequests/Create')
            ->has('domainRequestTypes', 2)
            ->where('domainRequestTypes.0.value', DomainRequestType::OWNED_DOMAIN)
            ->where('domainRequestTypes.0.label', 'Already purchased domain')
            ->where('domainRequestTypes.1.value', DomainRequestType::NEW_DOMAIN)
            ->where('domainRequestTypes.1.label', 'Find new domain')
            ->has('activeSchools', 1)
            ->where('activeSchools.0.name', 'Sunrise Public School')
            ->where('activeSchools.0.domain', 'sunrise.test')
            ->where('activeSchools.0.location', 'C-Scheme, Jaipur, Rajasthan')
            ->where('activeSchools.0.lat', 26.9124)
            ->where('activeSchools.0.lng', 75.7873)
            ->where('activeSchools.0.website_url', 'http://sunrise.test'),
        );
});

test('a visitor can submit a school website request with godaddy domain metadata', function () {
    Http::fake([
        'https://api.godaddy.com/v1/domains/available*' => Http::response([
            'available' => false,
        ]),
        'https://api.godaddy.com/v1/domains/sunrise.edu' => Http::response([
            'domain' => 'sunrise.edu',
            'expires' => '2027-05-01T00:00:00Z',
        ]),
    ]);

    $plan = Plan::create([
        'name' => 'Launch',
        'slug' => 'launch',
        'price' => 49,
        'description' => 'Starter plan',
        'features' => ['Website', 'Portal'],
        'is_active' => true,
    ]);

    $response = $this->post(route('school-website-request.store'), [
        'requester_name' => 'Ravi Sharma',
        'requester_email' => 'ravi@example.com',
        'requester_phone' => '9999999999',
        'school_name' => 'Sunrise Public School',
        'school_email' => 'office@sunrise.edu',
        'school_phone' => '8888888888',
        'board' => 'CBSE',
        'location' => 'Jaipur',
        'desired_domain' => 'portal.sunrise.edu',
        'domain_request_type' => DomainRequestType::OWNED_DOMAIN,
        'plan_id' => $plan->id,
        'message' => 'Need a branded school website with admission and contact pages.',
    ]);

    $websiteRequest = SchoolWebsiteRequest::query()->firstOrFail();

    $response->assertRedirect(route('school-website-request.checkout', [
        'paymentTransaction' => $websiteRequest->paymentTransactions()->firstOrFail()->uuid,
    ]));

    $this->assertDatabaseHas('school_website_requests', [
        'requester_email' => 'ravi@example.com',
        'school_name' => 'Sunrise Public School',
        'status' => 'pending-payment',
        'payment_status' => 'pending',
        'desired_domain' => 'portal.sunrise.edu',
        'domain_request_type' => DomainRequestType::OWNED_DOMAIN,
        'domain_lookup_domain' => 'sunrise.edu',
        'domain_status' => 'registered',
    ]);

    expect($websiteRequest->domain_expires_at?->toIso8601String())->toBe('2027-05-01T00:00:00+00:00');
});

test('domain check endpoint returns godaddy availability details', function () {
    Http::fake([
        'https://api.godaddy.com/v1/domains/available*' => Http::response([
            'available' => true,
        ]),
    ]);

    $response = $this->getJson(route('domain-check', [
        'domain' => 'greenvalleyschool.com',
    ]));

    $response
        ->assertOk()
        ->assertJsonPath('result.normalized_domain', 'greenvalleyschool.com')
        ->assertJsonPath('result.lookup_domain', 'greenvalleyschool.com')
        ->assertJsonPath('result.status', 'available')
        ->assertJsonPath('result.available', true)
        ->assertJsonPath('result.domain_request_type', DomainRequestType::OWNED_DOMAIN)
        ->assertJsonPath('result.can_use_for_owned_domain', true)
        ->assertJsonPath('result.can_use_for_new_domain', true)
        ->assertJsonPath('result.can_submit_request', true);
});

test('a visitor can submit a new domain request only when the domain is available', function () {
    Http::fake([
        'https://api.godaddy.com/v1/domains/available*' => Http::response([
            'available' => true,
        ]),
    ]);

    $plan = Plan::create([
        'name' => 'Launch',
        'slug' => 'launch',
        'price' => 49,
        'description' => 'Starter plan',
        'features' => ['Website', 'Portal'],
        'is_active' => true,
    ]);

    $response = $this->post(route('school-website-request.store'), [
        'requester_name' => 'Kiran',
        'requester_email' => 'kiran@example.com',
        'school_name' => 'Green Valley School',
        'desired_domain' => 'greenvalleyschool.com',
        'domain_request_type' => DomainRequestType::NEW_DOMAIN,
        'plan_id' => $plan->id,
    ]);

    $websiteRequest = SchoolWebsiteRequest::query()->firstOrFail();

    $response->assertRedirect(route('school-website-request.checkout', [
        'paymentTransaction' => $websiteRequest->paymentTransactions()->firstOrFail()->uuid,
    ]));

    $this->assertDatabaseHas('school_website_requests', [
        'id' => $websiteRequest->id,
        'desired_domain' => 'greenvalleyschool.com',
        'domain_request_type' => DomainRequestType::NEW_DOMAIN,
        'domain_status' => 'available',
    ]);
});

test('a visitor cannot submit a new domain request when the domain is already registered', function () {
    Http::fake([
        'https://api.godaddy.com/v1/domains/available*' => Http::response([
            'available' => false,
        ]),
        'https://api.godaddy.com/v1/domains/greenvalleyschool.com' => Http::response([
            'domain' => 'greenvalleyschool.com',
            'expires' => '2027-05-01T00:00:00Z',
        ]),
    ]);

    $plan = Plan::create([
        'name' => 'Launch',
        'slug' => 'launch',
        'price' => 49,
        'description' => 'Starter plan',
        'features' => ['Website', 'Portal'],
        'is_active' => true,
    ]);

    $response = $this->from(route('school-website-request.create'))->post(route('school-website-request.store'), [
        'requester_name' => 'Kiran',
        'requester_email' => 'kiran@example.com',
        'school_name' => 'Green Valley School',
        'desired_domain' => 'greenvalleyschool.com',
        'domain_request_type' => DomainRequestType::NEW_DOMAIN,
        'plan_id' => $plan->id,
    ]);

    $response
        ->assertRedirect(route('school-website-request.create'))
        ->assertSessionHasErrors([
            'desired_domain' => 'This new domain is not available yet. Search for a domain that GoDaddy marks as available.',
        ]);

    expect(SchoolWebsiteRequest::query()->count())->toBe(0);
});

test('a visitor cannot submit an owned domain request when the domain is already assigned in the app', function () {
    Http::fake([
        'https://api.godaddy.com/v1/domains/available*' => Http::response([
            'available' => false,
        ]),
        'https://api.godaddy.com/v1/domains/portal.sunrise.edu' => Http::response([
            'domain' => 'portal.sunrise.edu',
            'expires' => '2027-05-01T00:00:00Z',
        ]),
        'https://api.godaddy.com/v1/domains/sunrise.edu' => Http::response([
            'domain' => 'sunrise.edu',
            'expires' => '2027-05-01T00:00:00Z',
        ]),
    ]);

    $plan = Plan::create([
        'name' => 'Launch',
        'slug' => 'launch',
        'price' => 49,
        'description' => 'Starter plan',
        'features' => ['Website', 'Portal'],
        'is_active' => true,
    ]);

    DB::table('tenants')->insert([
        'id' => 'sunrise-public-school',
        'tenancy_db_name' => 'school_sunrise-public-school',
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $tenant = Tenant::query()->findOrFail('sunrise-public-school');

    $tenant->domains()->create([
        'domain' => 'portal.sunrise.edu',
        'is_primary' => true,
    ]);

    $response = $this->from(route('school-website-request.create'))->post(route('school-website-request.store'), [
        'requester_name' => 'Ravi Sharma',
        'requester_email' => 'ravi@example.com',
        'school_name' => 'Sunrise Public School',
        'desired_domain' => 'portal.sunrise.edu',
        'domain_request_type' => DomainRequestType::OWNED_DOMAIN,
        'plan_id' => $plan->id,
    ]);

    $response
        ->assertRedirect(route('school-website-request.create'))
        ->assertSessionHasErrors([
            'desired_domain' => 'This domain is already assigned to another tenant in this app.',
        ]);

    expect(SchoolWebsiteRequest::query()->count())->toBe(0);
});

test('an admin can approve a school website request through the provisioner', function () {
    Http::fake([
        'https://api.godaddy.com/v1/domains/available*' => Http::response([
            'available' => true,
        ]),
    ]);
    $this->withoutMiddleware(PermissionMiddleware::class);

    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);

    $plan = Plan::create([
        'name' => 'Launch',
        'slug' => 'launch',
        'price' => 49,
        'description' => 'Starter plan',
        'features' => ['Website', 'Portal'],
    ]);

    $websiteRequest = SchoolWebsiteRequest::create([
        'requester_name' => 'Anita',
        'requester_email' => 'anita@example.com',
        'school_name' => 'Green Valley School',
        'domain_request_type' => DomainRequestType::OWNED_DOMAIN,
        'status' => 'pending',
    ]);

    $tenant = Tenant::createQuietly([
        'id' => 'green-valley-school',
        'tenancy_db_name' => 'school_green-valley-school',
        'name' => 'Green Valley School',
    ]);

    $provisioner = Mockery::mock(TenantProvisioner::class);
    $provisioner->shouldReceive('provision')
        ->once()
        ->withArgs(function (array $payload, SchoolWebsiteRequest $requestModel, int $approvedBy) use ($websiteRequest, $user, $plan) {
            return $payload['slug'] === 'green-valley-school'
                && (int) $payload['plan_id'] === $plan->id
                && $payload['address'] === 'Near Fateh Sagar, Udaipur, Rajasthan'
                && (string) $payload['latitude'] === '24.5854'
                && (string) $payload['longitude'] === '73.7125'
                && ($payload['domain_status_payload']['status'] ?? null) === 'available'
                && $requestModel->is($websiteRequest)
                && $approvedBy === $user->id;
        })
        ->andReturnUsing(function () use ($websiteRequest, $tenant, $user) {
            $websiteRequest->update([
                'status' => 'approved',
                'approved_at' => now(),
                'approved_by' => $user->id,
                'approved_tenant_id' => $tenant->id,
            ]);

            return $tenant;
        });

    $this->instance(TenantProvisioner::class, $provisioner);

    $response = $this->actingAs($user)->post(route('admin.school-website-requests.approve', $websiteRequest), [
        'name' => 'Green Valley School',
        'slug' => 'green-valley-school',
        'domain' => 'greenvalley.edu',
        'plan_id' => $plan->id,
        'theme_key' => 'ocean',
        'board' => 'State Board',
        'address' => 'Near Fateh Sagar, Udaipur, Rajasthan',
        'latitude' => '24.5854',
        'longitude' => '73.7125',
        'principal' => 'Mrs. Patel',
        'phone' => '7777777777',
        'email' => 'office@greenvalley.edu',
        'slogan' => 'Learning for life',
        'established' => '2010',
        'overview' => 'School overview',
        'hero_title' => 'Green Valley School',
        'hero_description' => 'School website',
        'admission_note' => 'Admissions open',
        'tenant_admin_name' => 'Anita',
        'tenant_admin_email' => 'admin@greenvalley.edu',
        'tenant_admin_password' => 'password',
    ]);

    $response->assertRedirect(route('admin.school-website-requests.index'));

    $this->assertDatabaseHas('school_website_requests', [
        'id' => $websiteRequest->id,
        'status' => 'approved',
        'approved_tenant_id' => $tenant->id,
        'domain_lookup_domain' => 'greenvalley.edu',
        'domain_status' => 'available',
    ]);
});

test('submitting a school website request sends a setup confirmation email to the requester', function () {
    Mail::fake();

    $plan = Plan::create([
        'name' => 'Free Starter',
        'slug' => 'free-starter',
        'price' => 0,
        'description' => 'Free plan',
        'features' => ['Website'],
        'is_active' => true,
    ]);

    $response = $this->post(route('school-website-request.store'), [
        'requester_name' => 'Anita Verma',
        'requester_email' => 'anita@example.com',
        'school_name' => 'Lotus Valley School',
        'desired_domain' => 'lotusvalley',
        'domain_request_type' => DomainRequestType::SUBDOMAIN,
        'plan_id' => $plan->id,
    ]);

    $websiteRequest = SchoolWebsiteRequest::query()->firstOrFail();

    $response->assertRedirect(route('school-website-request.submitted', [
        'schoolWebsiteRequest' => $websiteRequest->id,
    ]));

    Mail::assertSent(SchoolWebsiteRequestReceivedMail::class, function (SchoolWebsiteRequestReceivedMail $mail) use ($websiteRequest) {
        return $mail->hasTo('anita@example.com')
            && $mail->websiteRequest->is($websiteRequest);
    });
});

test('approving a school website request sends a live website email with credentials and manual link', function () {
    Mail::fake();
    Http::fake([
        'https://api.godaddy.com/v1/domains/available*' => Http::response([
            'available' => true,
        ]),
    ]);
    $this->withoutMiddleware(PermissionMiddleware::class);

    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);

    $plan = Plan::create([
        'name' => 'Launch',
        'slug' => 'launch-mail',
        'price' => 49,
        'description' => 'Starter plan',
        'features' => ['Website'],
    ]);

    $websiteRequest = SchoolWebsiteRequest::create([
        'requester_name' => 'Anita',
        'requester_email' => 'anita@example.com',
        'school_name' => 'Green Valley School',
        'domain_request_type' => DomainRequestType::OWNED_DOMAIN,
        'status' => 'pending',
    ]);

    $tenant = Tenant::createQuietly([
        'id' => 'green-valley-school-mail',
        'tenancy_db_name' => 'school_green-valley-school-mail',
        'name' => 'Green Valley School',
    ]);

    $provisioner = Mockery::mock(TenantProvisioner::class);
    $provisioner->shouldReceive('provision')->once()->andReturn($tenant);
    $this->instance(TenantProvisioner::class, $provisioner);

    $this->actingAs($user)->post(route('admin.school-website-requests.approve', $websiteRequest), [
        'name' => 'Green Valley School',
        'slug' => 'green-valley-school-mail',
        'domain' => 'greenvalley.edu',
        'plan_id' => $plan->id,
        'theme_key' => 'ocean',
        'tenant_admin_name' => 'Anita',
        'tenant_admin_email' => 'admin@greenvalley.edu',
        'tenant_admin_password' => 'Secret@123',
    ])->assertRedirect(route('admin.school-website-requests.index'));

    Mail::assertSent(SchoolWebsiteApprovedMail::class, function (SchoolWebsiteApprovedMail $mail) {
        return $mail->hasTo('anita@example.com')
            && $mail->hasCc('admin@greenvalley.edu')
            && $mail->websiteUrl === 'http://greenvalley.edu'
            && $mail->loginUrl === 'http://greenvalley.edu/login'
            && $mail->adminEmail === 'admin@greenvalley.edu'
            && $mail->adminPassword === 'Secret@123'
            && str_ends_with($mail->manualUrl, '/admin-manual');
    });
});

test('central admin user manual page renders', function () {
    $this->get('/admin-manual')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('central-site/admin-manual'));
});

test('central help center page renders', function () {
    $this->get('/help')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('central-site/help'));
});

test('central help contact form validates and accepts inquiries', function () {
    $this->from('/help')
        ->post('/help/contact', [
            'name' => 'Rajesh Sharma',
            'school_name' => 'Sunrise Public School',
            'email' => 'rajesh@sunrise.edu.in',
            'phone' => '+91 98290 12345',
            'topic' => 'Website & Domain Setup',
            'message' => 'We would like to connect our custom domain and launch our school portal.',
        ])
        ->assertRedirect('/help')
        ->assertSessionHas('contact_submitted', true);
});

test('an admin can trigger virtual host creation for an owned domain website request', function () {
    $this->withoutMiddleware(PermissionMiddleware::class);

    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);

    $websiteRequest = SchoolWebsiteRequest::create([
        'requester_name' => 'Anita',
        'requester_email' => 'anita@example.com',
        'school_name' => 'Green Valley School',
        'desired_domain' => 'greenvalley.edu',
        'domain_request_type' => DomainRequestType::OWNED_DOMAIN,
        'status' => 'approved',
    ]);

    $vhostManager = Mockery::mock(\App\Services\TenantVirtualHostManager::class);
    $vhostManager->shouldReceive('syncForDomainOrFail')
        ->once()
        ->with('greenvalley.edu')
        ->andReturn('/etc/nginx/sites-available/greenvalley.edu.conf');
    $this->instance(\App\Services\TenantVirtualHostManager::class, $vhostManager);

    $this->actingAs($user)
        ->post(route('admin.school-website-requests.create-virtual-host', $websiteRequest))
        ->assertRedirect(route('admin.school-website-requests.index'))
        ->assertSessionHas('success', 'Virtual host created successfully for greenvalley.edu.');
});

test('an admin can add a school website request domain to etc hosts', function () {
    $this->withoutMiddleware(PermissionMiddleware::class);

    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);

    $websiteRequest = SchoolWebsiteRequest::create([
        'requester_name' => 'Anita',
        'requester_email' => 'anita@example.com',
        'school_name' => 'GGSS Mount',
        'desired_domain' => 'ggssmount.schoolms.test',
        'domain_request_type' => DomainRequestType::SUBDOMAIN,
        'status' => 'approved',
    ]);

    $provisioner = Mockery::mock(TenantProvisioner::class);
    $provisioner->shouldReceive('addLocalHostsEntry')
        ->once()
        ->with('ggssmount.schoolms.test')
        ->andReturn([
            'ip' => '127.0.0.16',
            'domain' => 'ggssmount.schoolms.test',
            'already_exists' => false,
        ]);
    $this->instance(TenantProvisioner::class, $provisioner);

    $this->actingAs($user)
        ->post(route('admin.school-website-requests.add-hosts-entry', $websiteRequest))
        ->assertRedirect(route('admin.school-website-requests.index'))
        ->assertSessionHas('success', 'Added 127.0.0.16 ggssmount.schoolms.test to /etc/hosts.');
});
