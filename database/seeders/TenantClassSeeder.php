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
            ...$this->withDefaultSections('Nursery', 'नर्सरी', 'Pre-Primary', 'पूर्व-प्राथमिक'),
            ...$this->withDefaultSections('LKG', 'एलकेजी', 'Pre-Primary', 'पूर्व-प्राथमिक'),
            ...$this->withDefaultSections('UKG', 'यूकेजी', 'Pre-Primary', 'पूर्व-प्राथमिक'),
            ...$this->withDefaultSections('1', '1', 'Primary', 'प्राथमिक'),
            ...$this->withDefaultSections('2', '2', 'Primary', 'प्राथमिक'),
            ...$this->withDefaultSections('3', '3', 'Primary', 'प्राथमिक'),
            ...$this->withDefaultSections('4', '4', 'Primary', 'प्राथमिक'),
            ...$this->withDefaultSections('5', '5', 'Primary', 'प्राथमिक'),
            ...$this->withDefaultSections('6', '6', 'Middle', 'मिडिल'),
            ...$this->withDefaultSections('7', '7', 'Middle', 'मिडिल'),
            ...$this->withDefaultSections('8', '8', 'Middle', 'मिडिल'),
            ...$this->withDefaultSections('9', '9', 'Secondary', 'माध्यमिक'),
            ...$this->withDefaultSections('10', '10', 'Secondary', 'माध्यमिक'),
            ...$this->withDefaultSections('11', '11', 'Senior Secondary', 'उच्च माध्यमिक'),
            ...$this->withDefaultSections('12', '12', 'Senior Secondary', 'उच्च माध्यमिक'),
        ];
    }

    /**
     * @return array<int, array{name_en: string, name_hi: string|null, section_en: string|null, section_hi: string|null, grade_en: string, grade_hi: string|null}>
     */
    protected function withDefaultSections(string $nameEn, ?string $nameHi, string $gradeEn, ?string $gradeHi): array
    {
        return [
            ['name_en' => $nameEn, 'name_hi' => $nameHi, 'section_en' => 'A', 'section_hi' => 'अ', 'grade_en' => $gradeEn, 'grade_hi' => $gradeHi],
            ['name_en' => $nameEn, 'name_hi' => $nameHi, 'section_en' => 'B', 'section_hi' => 'ब', 'grade_en' => $gradeEn, 'grade_hi' => $gradeHi],
        ];
    }
}
