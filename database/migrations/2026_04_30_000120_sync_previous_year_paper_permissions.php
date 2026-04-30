<?php

declare(strict_types=1);

use App\Support\PermissionCatalog;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        PermissionCatalog::seedGuard('web', PermissionCatalog::centralRoles());
        PermissionCatalog::seedGuard('tenant', PermissionCatalog::tenantRoles());
    }

    public function down(): void
    {
        // Shared permission state should remain available on rollback.
    }
};
