<?php

namespace Database\Seeders;

use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Models\Tenant\User as TenantUser;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;

class DemoTenantSeeder extends Seeder
{
    public function run(): void
    {
        $domain = 'ggsssmandar.test';
        $tenantId = 'ggsssmandar';
        $adminEmail = 'admin@ggsssmandar.test';
        $adminPassword = '12345678';
        $plan = Plan::firstWhere('slug', 'growth');

        $tenant = Tenant::updateOrCreate([
            'id' => $tenantId,
        ], [
            'tenancy_db_name' => config('tenancy.database.prefix', 'school_').$tenantId.config('tenancy.database.suffix', ''),
            'data' => [
                'name' => 'Government Girls Senior Secondary School, Mandar',
                'plan' => $plan?->slug,
                'theme_key' => 'sunrise',
                'board' => 'Rajasthan State Board',
                'location' => 'Mandar',
                'principal' => 'Mrs. Kavita Sharma',
                'phone' => '+91 94140 22118',
                'email' => 'ggsssmandar@school.local',
                'slogan' => 'Rooted in values, rising through learning.',
                'established' => '1998',
                'overview' => 'GGSSS Mandar combines board-focused academics, student leadership, and school-wide communication through one trusted domain experience.',
                'hero_title' => 'GGSSS Mandar',
                'hero_description' => 'An inviting school website for Mandar with academics, culture, campus information, blogs, and admissions at one trusted address.',
                'admission_note' => 'Admissions for Classes VI to XII are open. Science, arts, and commerce guidance is available from the counseling desk.',
            ],
        ]);

        $tenant->domains()->updateOrCreate([
            'domain' => $domain,
        ], [
            'is_primary' => true,
        ]);

        $tenant->database()->makeCredentials();
        $manager = $tenant->database()->manager();

        if (! $manager->databaseExists($tenant->database()->getName())) {
            $manager->createDatabase($tenant);
        }

        Artisan::call('tenants:migrate', ['--tenants' => [$tenant->id], '--force' => true]);

        $tenant->run(function () use ($adminEmail, $adminPassword) {
            $this->call([
                TenantRoleAndPermissionSeeder::class,
                TenantClassSeeder::class,
            ]);

            TenantUser::updateOrCreate([
                'email' => $adminEmail,
            ], [
                'name' => 'School Admin',
                'phone' => '+91 94140 22118',
                'password' => Hash::make($adminPassword),
            ]);

            TenantUser::where('email', $adminEmail)
                ->first()?->syncRoles(['admin']);

            $this->call([
                TenantBlogSeeder::class,
                TenantFacilitySeeder::class,
                TenantDemoQuestionPaperSeeder::class,
                TenantDemoTimetableSeeder::class,
            ]);
        });

        Subscription::updateOrCreate([
            'tenant_id' => $tenant->id,
        ], [
            'plan_id' => $plan?->id,
            'status' => 'active',
            'starts_at' => now(),
            'is_active' => true,
        ]);
    }
}
