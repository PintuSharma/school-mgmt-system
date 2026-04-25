<?php

declare(strict_types=1);

use App\Support\PermissionCatalog;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        PermissionCatalog::seedGuard('web', PermissionCatalog::centralRoles());
    }

    public function down(): void
    {
        // Roles and permissions are shared app state. Keep them intact on rollback.
    }
};
