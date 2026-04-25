<?php

use App\Models\Central\SchoolTestimonial;
use App\Models\Central\Tenant;
use App\Models\User;
use App\Support\PermissionCatalog;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    if (! in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
        $this->markTestSkipped('PDO SQLite driver is not installed in this environment.');
    }

    $databasePath = database_path('test-school-testimonials.sqlite');

    if (file_exists($databasePath)) {
        unlink($databasePath);
    }

    touch($databasePath);

    $sqliteConnection = [
        'driver' => 'sqlite',
        'url' => null,
        'database' => $databasePath,
        'prefix' => '',
        'foreign_key_constraints' => true,
        'busy_timeout' => null,
        'journal_mode' => null,
        'synchronous' => null,
        'transaction_mode' => 'DEFERRED',
    ];

    config()->set('database.default', 'central');
    config()->set('database.connections.central', $sqliteConnection);
    config()->set('database.connections.sqlite', $sqliteConnection);
    config()->set('database.connections.mysql', $sqliteConnection);
    config()->set('database.connections.tenant', $sqliteConnection);

    Artisan::call('migrate:fresh', [
        '--database' => 'central',
        '--force' => true,
    ]);

    PermissionCatalog::seedGuard('web', PermissionCatalog::centralRoles());

    $this->centralTestDatabasePath = $databasePath;
});

afterEach(function () {
    DB::disconnect('central');

    if (isset($this->centralTestDatabasePath) && file_exists($this->centralTestDatabasePath)) {
        unlink($this->centralTestDatabasePath);
    }
});

test('central homepage only shows approved school testimonials', function () {
    $approvedTenant = Tenant::createQuietly([
        'id' => 'sunrise-public-school',
        'tenancy_db_name' => 'school_sunrise-public-school',
        'name' => 'Sunrise Public School',
        'board' => 'CBSE',
    ]);

    $approvedTenant->domains()->create([
        'domain' => 'sunrise.test',
        'is_primary' => true,
    ]);

    $pendingTenant = Tenant::createQuietly([
        'id' => 'riverdale-academy',
        'tenancy_db_name' => 'school_riverdale-academy',
        'name' => 'Riverdale Academy',
        'board' => 'RBSE',
    ]);

    $pendingTenant->domains()->create([
        'domain' => 'riverdale.test',
        'is_primary' => true,
    ]);

    SchoolTestimonial::create([
        'tenant_id' => $approvedTenant->id,
        'reviewer_name' => 'Anita Sharma',
        'reviewer_role' => 'Principal',
        'title' => 'A smoother way to run both website and admin work',
        'review' => 'School MS gave our team a clear workflow for admissions, website updates, and day-to-day school operations.',
        'rating' => 5,
        'status' => SchoolTestimonial::STATUS_APPROVED,
        'approved_at' => now(),
    ]);

    SchoolTestimonial::create([
        'tenant_id' => $pendingTenant->id,
        'reviewer_name' => 'Vikram Singh',
        'reviewer_role' => 'Director',
        'title' => 'Still waiting for approval',
        'review' => 'This should stay hidden from the homepage until the superadmin approves it.',
        'rating' => 4,
        'status' => SchoolTestimonial::STATUS_PENDING,
    ]);

    $this->get(route('home', ['central_domain' => 'localhost']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('central-site/home')
            ->has('testimonials', 1)
            ->where('testimonials.0.schoolName', 'Sunrise Public School')
            ->where('testimonials.0.schoolDomain', 'sunrise.test')
            ->where('testimonials.0.reviewerName', 'Anita Sharma')
            ->where('testimonials.0.rating', 5)
            ->where('testimonialSummary.totalApproved', 1)
            ->where('testimonialSummary.averageRating', '5.0'));
});

test('a superadmin can approve a school testimonial', function () {
    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);
    $user->assignRole('super-admin');

    $tenant = Tenant::createQuietly([
        'id' => 'green-valley-school',
        'tenancy_db_name' => 'school_green-valley-school',
        'name' => 'Green Valley School',
    ]);

    $testimonial = SchoolTestimonial::create([
        'tenant_id' => $tenant->id,
        'reviewer_name' => 'Meera Joshi',
        'reviewer_role' => 'School Admin',
        'title' => 'Ready for homepage',
        'review' => 'We want this review to appear after approval.',
        'rating' => 5,
        'status' => SchoolTestimonial::STATUS_PENDING,
    ]);

    $this->actingAs($user)->post(route('admin.testimonials.approve', $testimonial), [
        'approval_notes' => 'Clear and credible review.',
    ])->assertRedirect(route('admin.testimonials.index'));

    $testimonial->refresh();

    expect($testimonial->status)->toBe(SchoolTestimonial::STATUS_APPROVED)
        ->and($testimonial->approval_notes)->toBe('Clear and credible review.')
        ->and($testimonial->approved_by)->toBe($user->id)
        ->and($testimonial->approved_at)->not->toBeNull();
});

test('a superadmin can create an approved school testimonial', function () {
    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);
    $user->assignRole('super-admin');

    $tenant = Tenant::createQuietly([
        'id' => 'horizon-school',
        'tenancy_db_name' => 'school_horizon-school',
        'name' => 'Horizon School',
    ]);

    $this->actingAs($user)->post(route('admin.testimonials.store'), [
        'tenant_id' => $tenant->id,
        'reviewer_name' => 'Ritu Kapoor',
        'reviewer_role' => 'Principal',
        'title' => 'A stronger public presence for our school',
        'review' => 'The platform gave our team a cleaner website workflow and more confidence while managing daily updates.',
        'rating' => 5,
        'status' => SchoolTestimonial::STATUS_APPROVED,
        'approval_notes' => 'Created directly by superadmin.',
    ])->assertRedirect(route('admin.testimonials.index'));

    $testimonial = SchoolTestimonial::query()->where('tenant_id', $tenant->id)->first();

    expect($testimonial)->not->toBeNull()
        ->and($testimonial?->reviewer_name)->toBe('Ritu Kapoor')
        ->and($testimonial?->status)->toBe(SchoolTestimonial::STATUS_APPROVED)
        ->and($testimonial?->rating)->toBe(5)
        ->and($testimonial?->approved_by)->toBe($user->id)
        ->and($testimonial?->approved_at)->not->toBeNull();
});

test('creating a testimonial for the same school updates the existing record', function () {
    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);
    $user->assignRole('super-admin');

    $tenant = Tenant::createQuietly([
        'id' => 'oakridge-school',
        'tenancy_db_name' => 'school_oakridge-school',
        'name' => 'Oakridge School',
    ]);

    SchoolTestimonial::create([
        'tenant_id' => $tenant->id,
        'reviewer_name' => 'Old Reviewer',
        'reviewer_role' => 'Coordinator',
        'title' => 'Old title',
        'review' => 'Old review copy.',
        'rating' => 3,
        'status' => SchoolTestimonial::STATUS_PENDING,
    ]);

    $this->actingAs($user)->post(route('admin.testimonials.store'), [
        'tenant_id' => $tenant->id,
        'reviewer_name' => 'Neha Saini',
        'reviewer_role' => 'Director',
        'title' => 'Updated testimonial',
        'review' => 'This updated testimonial should replace the existing one for the same school.',
        'rating' => 4,
        'status' => SchoolTestimonial::STATUS_REJECTED,
        'approval_notes' => 'Needs a more specific success example.',
    ])->assertRedirect(route('admin.testimonials.index'));

    expect(SchoolTestimonial::query()->where('tenant_id', $tenant->id)->count())->toBe(1);

    $testimonial = SchoolTestimonial::query()->where('tenant_id', $tenant->id)->firstOrFail();

    expect($testimonial->reviewer_name)->toBe('Neha Saini')
        ->and($testimonial->title)->toBe('Updated testimonial')
        ->and($testimonial->status)->toBe(SchoolTestimonial::STATUS_REJECTED)
        ->and($testimonial->approval_notes)->toBe('Needs a more specific success example.')
        ->and($testimonial->approved_by)->toBe($user->id)
        ->and($testimonial->approved_at)->toBeNull();
});

test('a superadmin can disapprove a school testimonial', function () {
    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);
    $user->assignRole('super-admin');

    $tenant = Tenant::createQuietly([
        'id' => 'lotus-academy',
        'tenancy_db_name' => 'school_lotus-academy',
        'name' => 'Lotus Academy',
    ]);

    $testimonial = SchoolTestimonial::create([
        'tenant_id' => $tenant->id,
        'reviewer_name' => 'Nidhi Jain',
        'reviewer_role' => 'Principal',
        'title' => 'Needs revision',
        'review' => 'This review needs one more edit before it should go live.',
        'rating' => 3,
        'status' => SchoolTestimonial::STATUS_PENDING,
    ]);

    $this->actingAs($user)->post(route('admin.testimonials.reject', $testimonial), [
        'approval_notes' => 'Please make the feedback more specific to real workflows.',
    ])->assertRedirect(route('admin.testimonials.index'));

    $testimonial->refresh();

    expect($testimonial->status)->toBe(SchoolTestimonial::STATUS_REJECTED)
        ->and($testimonial->approval_notes)->toBe('Please make the feedback more specific to real workflows.')
        ->and($testimonial->approved_by)->toBe($user->id)
        ->and($testimonial->approved_at)->toBeNull();
});
