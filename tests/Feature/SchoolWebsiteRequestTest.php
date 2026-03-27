<?php

use App\Models\Central\Plan;
use App\Models\Central\SchoolWebsiteRequest;
use App\Models\Central\Tenant;
use App\Models\User;
use App\Services\TenantProvisioner;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('a visitor can submit a school website request', function () {
    $response = $this->post(route('school-website-request.store'), [
        'requester_name' => 'Ravi Sharma',
        'requester_email' => 'ravi@example.com',
        'requester_phone' => '9999999999',
        'school_name' => 'Sunrise Public School',
        'school_email' => 'office@sunrise.test',
        'school_phone' => '8888888888',
        'board' => 'CBSE',
        'location' => 'Jaipur',
        'desired_domain' => 'sunrise.test',
        'message' => 'Need a branded school website with admission and contact pages.',
    ]);

    $response->assertRedirect(route('school-website-request.create'));

    $this->assertDatabaseHas('school_website_requests', [
        'requester_email' => 'ravi@example.com',
        'school_name' => 'Sunrise Public School',
        'status' => 'pending',
    ]);
});

test('an admin can approve a school website request through the provisioner', function () {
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
        'status' => 'pending',
    ]);

    $tenant = Tenant::createQuietly([
        'id' => 'green-valley-school',
        'tenancy_db_name' => 'school_green-valley-school',
        'data' => ['name' => 'Green Valley School'],
    ]);

    $provisioner = \Mockery::mock(TenantProvisioner::class);
    $provisioner->shouldReceive('provision')
        ->once()
        ->withArgs(function (array $payload, SchoolWebsiteRequest $requestModel, int $approvedBy) use ($websiteRequest, $user, $plan) {
            return $payload['slug'] === 'green-valley-school'
                && (int) $payload['plan_id'] === $plan->id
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
        'domain' => 'greenvalley.test',
        'plan_id' => $plan->id,
        'theme_key' => 'ocean',
        'board' => 'State Board',
        'location' => 'Udaipur',
        'principal' => 'Mrs. Patel',
        'phone' => '7777777777',
        'email' => 'office@greenvalley.test',
        'slogan' => 'Learning for life',
        'established' => '2010',
        'overview' => 'School overview',
        'hero_title' => 'Green Valley School',
        'hero_description' => 'School website',
        'admission_note' => 'Admissions open',
        'tenant_admin_name' => 'Anita',
        'tenant_admin_email' => 'admin@greenvalley.test',
        'tenant_admin_password' => 'password',
    ]);

    $response->assertRedirect(route('admin.school-website-requests.index'));

    $this->assertDatabaseHas('school_website_requests', [
        'id' => $websiteRequest->id,
        'status' => 'approved',
        'approved_tenant_id' => $tenant->id,
    ]);
});
