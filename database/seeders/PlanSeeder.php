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
                'name' => 'Growth',
                'slug' => 'growth',
                'price' => 99,
                'description' => 'Full feature plan with unlimited students and staff.',
                'features' => [
                    'Unlimited students',
                    'Attendance + fees automation',
                    'Priority support',
                    'question-paper-generator',
                    'final-exam-seating-arrangement',
                    'timetable-generator',
                    'poster-studio',
                ],
            ],
            [
                'name' => 'Launch',
                'slug' => 'launch',
                'price' => 49,
                'description' => 'Starter pack for new schools.',
                'features' => ['Student management', 'Basic reporting', 'Single admin'],
            ],
        ];

        foreach ($plans as $plan) {
            Plan::updateOrCreate([
                'slug' => $plan['slug'],
            ], $plan);
        }
    }
}
