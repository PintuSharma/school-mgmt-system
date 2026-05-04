<?php

declare(strict_types=1);

use App\Models\Central\Tenant;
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
            throw new RuntimeException('Tenant student soft delete template migration failed: '.trim(Artisan::output()));
        }

        Tenant::query()->get()->each(function (Tenant $tenant): void {
            $tenant->database()->makeCredentials();
            $databaseName = $tenant->database()->getName();
            $manager = $tenant->database()->manager();

            if (! $databaseName || ! $manager->databaseExists($databaseName)) {
                return;
            }

            $tenantExitCode = Artisan::call('tenants:migrate', [
                '--tenants' => [$tenant->id],
                '--path' => database_path('migrations/tenant'),
                '--realpath' => true,
                '--force' => true,
            ]);

            if ($tenantExitCode !== 0) {
                throw new RuntimeException('Tenant student soft delete migration failed for ['.$tenant->id.']: '.trim(Artisan::output()));
            }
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
