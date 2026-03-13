<?php

namespace Database\Seeders;

use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Models\Tenant\User as TenantUser;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Stancl\Tenancy\Facades\Tenancy;

class DemoTenantSeeder extends Seeder
{
    public function run(): void
    {
        $plan = Plan::firstWhere('slug', 'launch');

        $tenant = Tenant::updateOrCreate([
            'id' => 'demo-school',
        ], [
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

        Artisan::call('tenants:migrate', ['--tenants' => [$tenant->id], '--force' => true]);

        Tenancy::initialize($tenant);
        try {
            TenantUser::updateOrCreate([
                'email' => 'admin@school1.mysaas.local',
            ], [
                'name' => 'School Admin',
                'password' => Hash::make('password'),
                'role' => 'admin',
            ]);
        } finally {
            Tenancy::end();
        }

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
