<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $connection = config('tenancy.database.central_connection', config('database.default'));
        $database = env('TENANT_DB_DATABASE', 'tenant_template');
        $charset = config("database.connections.mysql.charset", 'utf8mb4');
        $collation = config("database.connections.mysql.collation", 'utf8mb4_unicode_ci');

        DB::connection($connection)->statement(
            "CREATE DATABASE IF NOT EXISTS `{$database}` CHARACTER SET `{$charset}` COLLATE `{$collation}`",
        );
    }

    public function down(): void
    {
        $connection = config('tenancy.database.central_connection', config('database.default'));
        $database = env('TENANT_DB_DATABASE', 'tenant_template');

        DB::connection($connection)->statement("DROP DATABASE IF EXISTS `{$database}`");
    }
};
