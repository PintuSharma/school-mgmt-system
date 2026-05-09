<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DeveloperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('DEVELOPER_ADMIN_EMAIL', 'developer@example.com');
        $name = env('DEVELOPER_ADMIN_NAME', 'Demo Developer');
        $password = env('DEVELOPER_ADMIN_PASSWORD', 'password');

        User::updateOrCreate([
            'email' => $email,
        ], [
            'name' => $name,
            'email_verified_at' => now(),
            'password' => Hash::make($password),
        ]);

        User::where('email', $email)
            ->first()?->syncRoles(['developer-admin']);
    }
}
