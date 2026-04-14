<?php

namespace Database\Seeders;

use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Models\Tenant\CommunicationSetting;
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
                'communication' => [
                    'sender_name' => 'GGSSS Mandar Office',
                    'allow_single' => true,
                    'allow_bulk' => true,
                    'preferred_channel' => 'whatsapp',
                    'whatsapp' => [
                        'enabled' => true,
                        'business_number' => '+91 94140 22118',
                        'api_url' => 'https://graph.facebook.com/v20.0/123456789/messages',
                        'access_token' => 'demo-whatsapp-token',
                        'default_country_code' => '+91',
                        'template_namespace' => 'ggsss_mandar_alerts',
                    ],
                    'email' => [
                        'enabled' => true,
                        'provider' => 'Google Workspace',
                        'from_name' => 'GGSSS Mandar',
                        'from_address' => 'notices@ggsssmandar.test',
                        'reply_to' => 'office@ggsssmandar.test',
                        'smtp_host' => 'smtp.gmail.com',
                        'smtp_port' => '587',
                        'smtp_username' => 'notices@ggsssmandar.test',
                        'smtp_password' => 'demo-email-password',
                        'smtp_encryption' => 'tls',
                    ],
                    'twilio' => [
                        'enabled' => true,
                        'account_sid' => 'ACXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
                        'auth_token' => 'demo-twilio-token',
                        'from_number' => '+15005550006',
                        'messaging_service_sid' => 'MGXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
                        'whatsapp_from_number' => 'whatsapp:+14155238886',
                    ],
                ],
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

            CommunicationSetting::query()->updateOrCreate(
                ['id' => 1],
                [
                    'sender_name' => 'GGSSS Mandar Office',
                    'allow_single' => true,
                    'allow_bulk' => true,
                    'preferred_channel' => 'whatsapp',
                    'whatsapp' => [
                        'enabled' => true,
                        'business_number' => '+91 94140 22118',
                        'api_url' => 'https://graph.facebook.com/v20.0/123456789/messages',
                        'access_token' => 'demo-whatsapp-token',
                        'default_country_code' => '+91',
                        'template_namespace' => 'ggsss_mandar_alerts',
                    ],
                    'email' => [
                        'enabled' => true,
                        'provider' => 'Google Workspace',
                        'from_name' => 'GGSSS Mandar',
                        'from_address' => 'notices@ggsssmandar.test',
                        'reply_to' => 'office@ggsssmandar.test',
                        'smtp_host' => 'smtp.gmail.com',
                        'smtp_port' => '587',
                        'smtp_username' => 'notices@ggsssmandar.test',
                        'smtp_password' => 'demo-email-password',
                        'smtp_encryption' => 'tls',
                    ],
                    'twilio' => [
                        'enabled' => true,
                        'account_sid' => 'ACXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
                        'auth_token' => 'demo-twilio-token',
                        'from_number' => '+15005550006',
                        'messaging_service_sid' => 'MGXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
                        'whatsapp_from_number' => 'whatsapp:+14155238886',
                    ],
                    'social_media_ads' => [
                        'enabled' => true,
                        'facebook_page_url' => 'https://facebook.com/ggsssmandar',
                        'instagram_handle' => '@ggsssmandar',
                        'youtube_channel_url' => 'https://youtube.com/@ggsssmandar',
                        'campaign_landing_url' => 'https://ggsssmandar.test/admissions',
                        'meta_pixel_id' => 'META-PIXEL-DEMO',
                        'google_ads_conversion_id' => 'AW-DEMO-123456',
                    ],
                ]
            );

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
                TenantDemoGallerySeeder::class,
                TenantDemoExamDatesheetSeeder::class,
                TenantDemoEContentSeeder::class,
                TenantDemoMarksEntrySeeder::class,
                TenantDemoStudentAccountSeeder::class,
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
