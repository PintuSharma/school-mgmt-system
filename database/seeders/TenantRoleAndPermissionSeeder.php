<?php

namespace Database\Seeders;

use App\Support\PermissionCatalog;
use Illuminate\Database\Seeder;

class TenantRoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        PermissionCatalog::seedGuard('tenant', PermissionCatalog::tenantRoles());
    }
}
