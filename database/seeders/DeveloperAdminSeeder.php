<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DeveloperAdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate([
            'email' => 'developer@example.com',
        ], [
            'name' => 'Demo Developer',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
        ]);

        User::where('email', 'developer@example.com')
            ->first()?->syncRoles(['developer-admin']);
    }
}
