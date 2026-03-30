<?php

declare(strict_types=1);

use App\Models\Central\Tenant;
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
            throw new RuntimeException('Tenant template schema sync failed: '.trim(Artisan::output()));
        }

        $tenantExitCode = Artisan::call('tenants:migrate', [
            '--path' => database_path('migrations/tenant'),
            '--realpath' => true,
            '--force' => true,
        ]);

        if ($tenantExitCode !== 0) {
            throw new RuntimeException('Tenant facilities migration failed: '.trim(Artisan::output()));
        }

        $this->restoreTenantConnectionConfiguration();

        Tenant::query()->get()->each(function (Tenant $tenant): void {
            $this->restoreTenantConnectionConfiguration();

            $tenant->run(function (): void {
                app(TenantRoleAndPermissionSeeder::class)->run();
            });
        });

        $this->restoreTenantConnectionConfiguration();
    }

    public function down(): void
    {
    }

    protected function restoreTenantConnectionConfiguration(): void
    {
        $tenantConnection = config('database.connections.tenant');

        if ($tenantConnection === null) {
            $tenantConnection = Arr::except(
                config('database.connections.mysql', []),
                ['database']
            );

            $tenantConnection['driver'] = $tenantConnection['driver'] ?? 'mysql';
            $tenantConnection['database'] = env('TENANT_DB_DATABASE', 'tenant_template');
        }

        Config::set('database.connections.tenant', $tenantConnection);
        DB::purge('tenant');
    }
};
