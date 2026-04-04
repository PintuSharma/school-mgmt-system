<?php

declare(strict_types=1);

use App\Models\Central\Tenant;
use App\Support\SchoolCommunicationSettings;
use Database\Seeders\TenantRoleAndPermissionSeeder;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $this->restoreTenantConnectionConfiguration();

        $templateConnection = config('tenancy.database.template_tenant_connection', 'mysql');

        DB::purge($templateConnection);

        $templateExitCode = Artisan::call('migrate', [
            '--database' => $templateConnection,
            '--path' => database_path('migrations/tenant'),
            '--realpath' => true,
            '--force' => true,
        ]);

        if ($templateExitCode !== 0) {
            throw new RuntimeException('Tenant template communication settings sync failed: '.trim(Artisan::output()));
        }

        $tenantExitCode = Artisan::call('tenants:migrate', [
            '--path' => database_path('migrations/tenant'),
            '--realpath' => true,
            '--force' => true,
        ]);

        if ($tenantExitCode !== 0) {
            throw new RuntimeException('Tenant communication settings migration failed: '.trim(Artisan::output()));
        }

        $this->restoreTenantConnectionConfiguration();

        Tenant::query()->get()->each(function (Tenant $tenant): void {
            $this->restoreTenantConnectionConfiguration();

            $communication = SchoolCommunicationSettings::normalize(
                Arr::get($tenant->data ?? [], 'communication', [])
            );

            $tenant->run(function () use ($communication): void {
                \App\Models\Tenant\CommunicationSetting::query()->updateOrCreate(
                    ['id' => 1],
                    [
                        'sender_name' => $communication['sender_name'],
                        'allow_single' => $communication['allow_single'],
                        'allow_bulk' => $communication['allow_bulk'],
                        'preferred_channel' => $communication['preferred_channel'],
                        'whatsapp' => $communication['whatsapp'],
                        'email' => $communication['email'],
                        'twilio' => $communication['twilio'],
                        'social_media_ads' => $communication['social_media_ads'],
                    ]
                );

                app(TenantRoleAndPermissionSeeder::class)->run();
            });
        });

        $this->restoreTenantConnectionConfiguration();
    }

    public function down(): void {}

    protected function restoreTenantConnectionConfiguration(): void
    {
        $tenantConnection = config('database.connections.tenant');

        if ($tenantConnection === null) {
            $tenantConnection = Arr::except(config('database.connections.mysql', []), ['database']);
            $tenantConnection['driver'] = $tenantConnection['driver'] ?? 'mysql';
            $tenantConnection['database'] = env('TENANT_DB_DATABASE', 'tenant_template');
        }

        Config::set('database.connections.tenant', $tenantConnection);
        DB::purge('tenant');
    }
};
