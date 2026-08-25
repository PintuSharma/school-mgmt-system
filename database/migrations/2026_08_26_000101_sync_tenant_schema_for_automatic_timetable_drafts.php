<?php

declare(strict_types=1);

use App\Models\Central\Tenant;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $template = config('tenancy.database.template_tenant_connection', 'mysql');
        DB::purge($template);

        $templateExitCode = Artisan::call('migrate', [
            '--database' => $template,
            '--path' => database_path('migrations/tenant'),
            '--realpath' => true,
            '--force' => true,
        ]);

        if ($templateExitCode !== 0) {
            throw new RuntimeException('Tenant template schema sync failed: '.trim(Artisan::output()));
        }

        Tenant::query()->get()->each(function (Tenant $tenant): void {
            $database = $tenant->database()->getName();
            if (! $tenant->database()->manager()->databaseExists($database)) {
                return;
            }

            $exitCode = Artisan::call('tenants:migrate', [
                '--tenants' => [$tenant->getTenantKey()],
                '--path' => database_path('migrations/tenant'),
                '--realpath' => true,
                '--force' => true,
            ]);

            if ($exitCode !== 0) {
                throw new RuntimeException('Tenant schema sync failed: '.trim(Artisan::output()));
            }
        });
    }

    public function down(): void
    {
    }
};
