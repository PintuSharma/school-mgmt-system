<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SupportAdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate([
            'email' => 'supportadmin@example.com',
        ], [
            'name' => 'Support Admin',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
        ]);

        User::where('email', 'supportadmin@example.com')
            ->first()?->syncRoles(['support-admin']);
    }
}
