<?php

namespace Database\Seeders;

use App\Support\PermissionCatalog;
use Illuminate\Database\Seeder;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        PermissionCatalog::seedGuard('web', PermissionCatalog::centralRoles());
    }
}
