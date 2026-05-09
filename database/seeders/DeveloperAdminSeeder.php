<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DeveloperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('DEVELOPER_ADMIN_EMAIL', 'singhdeepika41815@gmail.com');
        $name = env('DEVELOPER_ADMIN_NAME', 'Developer Admin');
        $password = env('DEVELOPER_ADMIN_PASSWORD', 'password');

        $user = User::updateOrCreate([
            'email' => $email,
        ], [
            'name' => $name,
            'email_verified_at' => now(),
            'password' => Hash::make($password),
        ]);

        $user->syncRoles(['developer-admin']);
    }
}
