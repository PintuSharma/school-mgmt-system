<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $templateConnection = config('tenancy.database.template_tenant_connection', 'mysql');

        DB::purge($templateConnection);

        $exitCode = Artisan::call('migrate', [
            '--database' => $templateConnection,
            '--path' => database_path('migrations/tenant'),
            '--realpath' => true,
            '--force' => true,
        ]);

        if ($exitCode !== 0) {
            throw new RuntimeException('Tenant template schema sync failed: '.trim(Artisan::output()));
        }
    }

    public function down(): void
    {
    }
};
