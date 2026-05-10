<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleAndPermissionSeeder::class,
            SuperAdminSeeder::class,
            DeveloperAdminSeeder::class,
            SupportAdminSeeder::class,
            FeatureSeeder::class,
            PlanSeeder::class,
            BlogSeeder::class,
            AdminDemoEContentSeeder::class,
            PreviousYearPaperDemoSeeder::class,
            DemoTenantSeeder::class,
            SchoolTestimonialSeeder::class,
            TenantIdCardBrandingSeeder::class,
        ]);
    }
}
