<?php

namespace Database\Seeders;

use App\Enums\PlanFeature;
use App\Models\Central\Plan;
use Illuminate\Database\Seeder;

class PlanSeeder extends Seeder
{
    public function run(): void
    {
        $plans = [
            [
                'name' => 'Starter',
                'slug' => 'starter',
                'price' => 0,
                'description' => 'Free plan for schools getting started.',
                'features' => [
                    PlanFeature::STUDENT_MANAGEMENT->value,
                    PlanFeature::BASIC_REPORTING->value,
                    PlanFeature::SINGLE_ADMIN->value,
                ],
            ],
            [
                'name' => 'Launch',
                'slug' => 'launch',
                'price' => 49,
                'description' => 'Starter pack for growing schools.',
                'features' => [
                    PlanFeature::STUDENT_MANAGEMENT->value,
                    PlanFeature::BASIC_REPORTING->value,
                    PlanFeature::ATTENDANCE_FEES_AUTOMATION->value,
                    PlanFeature::MARKS_ENTRY_SYSTEM->value,
                    PlanFeature::BOARD_RESULT_LIVE_FETCH->value,
                ],
            ],
            [
                'name' => 'Growth',
                'slug' => 'growth',
                'price' => 99,
                'description' => 'Full-feature plan with unlimited students and staff.',
                'features' => [
                    PlanFeature::UNLIMITED_STUDENTS->value,
                    PlanFeature::ATTENDANCE_FEES_AUTOMATION->value,
                    PlanFeature::PRIORITY_SUPPORT->value,
                    PlanFeature::QUESTION_PAPER_GENERATOR->value,
                    PlanFeature::MARKS_ENTRY_SYSTEM->value,
                    PlanFeature::FINAL_EXAM_SEATING_ARRANGEMENT->value,
                    PlanFeature::TIMETABLE_GENERATOR->value,
                    PlanFeature::POSTER_STUDIO->value,
                    PlanFeature::BOARD_RESULT_LIVE_FETCH->value,
                ],
            ],
        ];

        foreach ($plans as $plan) {
            Plan::updateOrCreate([
                'slug' => $plan['slug'],
            ], $plan);
        }
    }
}
