<?php

namespace Database\Seeders;

use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class TenantDemoStudentAccountSeeder extends Seeder
{
    public function run(): void
    {
        Student::query()
            ->where('is_active', true)
            ->get()
            ->each(function (Student $student): void {
                $email = strtolower((string) ($student->email ?: $this->fallbackEmail($student)));
                $name = trim($student->first_name.' '.$student->last_name) ?: 'Student User';

                $user = User::query()->updateOrCreate(
                    [
                        'email' => $email,
                    ],
                    [
                        'name' => $name,
                        'phone' => $student->contact_number,
                        'student_id' => $student->id,
                        'email_verified_at' => now(),
                        'password' => Hash::make('Student@123'),
                    ],
                );

                if ((int) ($user->student_id ?? 0) !== $student->id) {
                    $user->update(['student_id' => $student->id]);
                }

                $user->syncRoles(['student']);
            });
    }

    protected function fallbackEmail(Student $student): string
    {
        $base = strtolower(trim($student->first_name.'-'.$student->admission_number, '-'));

        return $base !== '' ? "{$base}@school.local" : "student-{$student->id}@school.local";
    }
}
