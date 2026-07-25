<?php

namespace Database\Seeders;

use App\Models\Tenant\SchoolClass;
use App\Support\SchoolClassCatalog;
use Illuminate\Database\Seeder;

class TenantClassSeeder extends Seeder
{
    public function run(): void
    {
        foreach (SchoolClassCatalog::classes() as $class) {
            if ($class['section_en'] !== 'A' && $class['name_en'] !== '9') {
                continue;
            }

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
}
