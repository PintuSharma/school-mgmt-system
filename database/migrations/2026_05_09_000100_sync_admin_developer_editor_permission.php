<?php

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
        //
    }
};
