<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $connection = config('tenancy.database.central_connection', config('database.default'));
        $templateConnection = config('tenancy.database.template_tenant_connection', 'mysql');
        $database = config("database.connections.{$templateConnection}.database", env('TENANT_DB_DATABASE', 'tenant_template'));
        $charset = config("database.connections.mysql.charset", 'utf8mb4');
        $collation = config("database.connections.mysql.collation", 'utf8mb4_unicode_ci');

        DB::connection($connection)->statement(
            "CREATE DATABASE IF NOT EXISTS `{$database}` CHARACTER SET `{$charset}` COLLATE `{$collation}`",
        );

        DB::purge($templateConnection);

        $exitCode = Artisan::call('migrate', [
            '--database' => $templateConnection,
            '--path' => database_path('migrations/tenant'),
            '--realpath' => true,
            '--force' => true,
        ]);

        if ($exitCode !== 0) {
            throw new RuntimeException('Tenant template database migrations failed: '.trim(Artisan::output()));
        }
    }

    public function down(): void
    {
        $connection = config('tenancy.database.central_connection', config('database.default'));
        $templateConnection = config('tenancy.database.template_tenant_connection', 'mysql');
        $database = config("database.connections.{$templateConnection}.database", env('TENANT_DB_DATABASE', 'tenant_template'));

        DB::purge($templateConnection);

        DB::connection($connection)->statement("DROP DATABASE IF EXISTS `{$database}`");
    }
};
