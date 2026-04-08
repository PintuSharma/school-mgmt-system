<?php

namespace Database\Seeders;

use App\Models\Central\Feature;
use Illuminate\Database\Seeder;

class FeatureSeeder extends Seeder
{
    public function run(): void
    {
        $features = [
            [
                'name' => 'Student Management',
                'slug' => 'student-management',
                'description' => 'Manage student profiles, admissions, and core academic records in one place.',
                'sort_order' => 10,
            ],
            [
                'name' => 'Basic Reporting',
                'slug' => 'basic-reporting',
                'description' => 'Access essential academic and administrative reports for day-to-day school operations.',
                'sort_order' => 20,
            ],
            [
                'name' => 'Single Admin',
                'slug' => 'single-admin',
                'description' => 'Provide access for one primary administrator to manage the school system.',
                'sort_order' => 30,
            ],
            [
                'name' => 'Unlimited Students',
                'slug' => 'unlimited-students',
                'description' => 'Remove student count limits so the platform can scale with school growth.',
                'sort_order' => 40,
            ],
            [
                'name' => 'Attendance + Fees Automation',
                'slug' => 'attendance-fees-automation',
                'description' => 'Automate attendance tracking and fee workflows to reduce manual admin work.',
                'sort_order' => 50,
            ],
            [
                'name' => 'Priority Support',
                'slug' => 'priority-support',
                'description' => 'Get faster response times and higher-priority assistance for critical issues.',
                'sort_order' => 60,
            ],
            [
                'name' => 'Question Paper Generator',
                'slug' => 'question-paper-generator',
                'description' => 'Create structured question papers quickly with configurable sections and formats.',
                'sort_order' => 70,
            ],
            [
                'name' => 'Marks Entry System',
                'slug' => 'marks-entry-system',
                'description' => 'Enter examination marks manually or import multilingual subject-wise marks through Excel.',
                'sort_order' => 75,
            ],
            [
                'name' => 'Final Exam Seating Arrangement',
                'slug' => 'final-exam-seating-arrangement',
                'description' => 'Generate organized exam hall seating plans for final assessments.',
                'sort_order' => 80,
            ],
            [
                'name' => 'Timetable Generator',
                'slug' => 'timetable-generator',
                'description' => 'Build class and teacher schedules with less manual timetable planning.',
                'sort_order' => 90,
            ],
            [
                'name' => 'Poster Studio',
                'slug' => 'poster-studio',
                'description' => 'Design school posters and visual announcements for events and campaigns.',
                'sort_order' => 100,
            ],
            [
                'name' => 'Board Result Live Fetch',
                'slug' => 'board-result-live-fetch',
                'description' => 'Fetch live RBSE school-wise board results from the official result website using one roll number.',
                'sort_order' => 110,
            ],
        ];

        foreach ($features as $feature) {
            Feature::updateOrCreate(
                ['slug' => $feature['slug']],
                [
                    'name' => $feature['name'],
                    'description' => $feature['description'] ?? null,
                    'sort_order' => $feature['sort_order'],
                    'is_active' => true,
                ],
            );
        }
    }
}
