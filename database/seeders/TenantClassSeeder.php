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
                    'name_en' => $class['name_en'],
                    'section_en' => $class['section_en'],
                ],
                [
                    'name' => $class['name_en'],
                    'name_hi' => $class['name_hi'],
                    'section' => $class['section_en'],
                    'section_hi' => $class['section_hi'],
                    'grade' => $class['grade_en'],
                    'grade_en' => $class['grade_en'],
                    'grade_hi' => $class['grade_hi'],
                    'teacher_id' => null,
                ],
            );
        }
    }

    /**
     * @return array<int, array{name_en: string, name_hi: string|null, section_en: string|null, section_hi: string|null, grade_en: string, grade_hi: string|null}>
     */
    protected function classes(): array
    {
        return [
            ['name_en' => 'Nursery', 'name_hi' => 'नर्सरी', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Pre-Primary', 'grade_hi' => 'पूर्व-प्राथमिक'],
            ['name_en' => 'LKG', 'name_hi' => 'एलकेजी', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Pre-Primary', 'grade_hi' => 'पूर्व-प्राथमिक'],
            ['name_en' => 'UKG', 'name_hi' => 'यूकेजी', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Pre-Primary', 'grade_hi' => 'पूर्व-प्राथमिक'],
            ['name_en' => '1', 'name_hi' => '1', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['name_en' => '2', 'name_hi' => '2', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['name_en' => '3', 'name_hi' => '3', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['name_en' => '4', 'name_hi' => '4', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['name_en' => '5', 'name_hi' => '5', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['name_en' => '6', 'name_hi' => '6', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Middle', 'grade_hi' => 'मिडिल'],
            ['name_en' => '7', 'name_hi' => '7', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Middle', 'grade_hi' => 'मिडिल'],
            ['name_en' => '8', 'name_hi' => '8', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Middle', 'grade_hi' => 'मिडिल'],
            ['name_en' => '9', 'name_hi' => '9', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Secondary', 'grade_hi' => 'माध्यमिक'],
            ['name_en' => '10', 'name_hi' => '10', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Secondary', 'grade_hi' => 'माध्यमिक'],
            ['name_en' => '11', 'name_hi' => '11', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Senior Secondary', 'grade_hi' => 'उच्च माध्यमिक'],
            ['name_en' => '12', 'name_hi' => '12', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Senior Secondary', 'grade_hi' => 'उच्च माध्यमिक'],
        ];
    }
}
