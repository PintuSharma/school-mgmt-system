<?php

namespace Database\Seeders;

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
                    'student-management',
                    'basic-reporting',
                    'single-admin',
                ],
            ],
            [
                'name' => 'Launch',
                'slug' => 'launch',
                'price' => 49,
                'description' => 'Starter pack for growing schools.',
                'features' => [
                    'student-management',
                    'basic-reporting',
                    'attendance-fees-automation',
                    'marks-entry-system',
                    'board-result-live-fetch',
                ],
            ],
            [
                'name' => 'Growth',
                'slug' => 'growth',
                'price' => 99,
                'description' => 'Full-feature plan with unlimited students and staff.',
                'features' => [
                    'unlimited-students',
                    'attendance-fees-automation',
                    'priority-support',
                    'question-paper-generator',
                    'marks-entry-system',
                    'final-exam-seating-arrangement',
                    'timetable-generator',
                    'poster-studio',
                    'board-result-live-fetch',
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
