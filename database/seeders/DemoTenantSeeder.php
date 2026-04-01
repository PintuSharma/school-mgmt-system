<?php

namespace Database\Seeders;

use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Models\Tenant\User as TenantUser;
use Database\Seeders\TenantRoleAndPermissionSeeder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;

class DemoTenantSeeder extends Seeder
{
    public function run(): void
    {
        $plan = Plan::firstWhere('slug', 'growth');

        $tenant = Tenant::updateOrCreate([
            'id' => 'demo-school',
        ], [
            'tenancy_db_name' => config('tenancy.database.prefix', 'school_').'demo-school'.config('tenancy.database.suffix', ''),
            'data' => [
                'name' => 'Demo School',
                'plan' => $plan?->slug,
            ],
        ]);

        $tenant->domains()->updateOrCreate([
            'domain' => 'school1.mysaas.local',
        ], [
            'is_primary' => true,
        ]);

        $tenant->database()->makeCredentials();
        $manager = $tenant->database()->manager();

        if (! $manager->databaseExists($tenant->database()->getName())) {
            $manager->createDatabase($tenant);
        }

        Artisan::call('tenants:migrate', ['--tenants' => [$tenant->id], '--force' => true]);

        $tenant->run(function () {
            $this->call([
                TenantRoleAndPermissionSeeder::class,
                TenantClassSeeder::class,
            ]);

            TenantUser::updateOrCreate([
                'email' => 'admin@school1.mysaas.local',
            ], [
                'name' => 'School Admin',
                'password' => Hash::make('password'),
            ]);

            TenantUser::where('email', 'admin@school1.mysaas.local')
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
