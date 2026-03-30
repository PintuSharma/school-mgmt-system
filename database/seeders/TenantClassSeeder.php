<?php

namespace Database\Seeders;

use App\Models\Tenant\SchoolClass;
use Illuminate\Database\Seeder;

class TenantClassSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->classes() as $class) {
            SchoolClass::query()->firstOrCreate(
                [
                    'name' => $class['name'],
                    'section' => $class['section'],
                ],
                [
                    'grade' => $class['grade'],
                    'teacher_id' => null,
                ],
            );
        }
    }

    /**
     * @return array<int, array{name: string, section: null, grade: string}>
     */
    protected function classes(): array
    {
        return [
            ['name' => 'Nursery', 'section' => null, 'grade' => 'Pre-Primary'],
            ['name' => 'LKG', 'section' => null, 'grade' => 'Pre-Primary'],
            ['name' => 'UKG', 'section' => null, 'grade' => 'Pre-Primary'],
            ['name' => '1', 'section' => null, 'grade' => 'Primary'],
            ['name' => '2', 'section' => null, 'grade' => 'Primary'],
            ['name' => '3', 'section' => null, 'grade' => 'Primary'],
            ['name' => '4', 'section' => null, 'grade' => 'Primary'],
            ['name' => '5', 'section' => null, 'grade' => 'Primary'],
            ['name' => '6', 'section' => null, 'grade' => 'Middle'],
            ['name' => '7', 'section' => null, 'grade' => 'Middle'],
            ['name' => '8', 'section' => null, 'grade' => 'Middle'],
            ['name' => '9', 'section' => null, 'grade' => 'Secondary'],
            ['name' => '10', 'section' => null, 'grade' => 'Secondary'],
            ['name' => '11', 'section' => null, 'grade' => 'Senior Secondary'],
            ['name' => '12', 'section' => null, 'grade' => 'Senior Secondary'],
        ];
    }
}
