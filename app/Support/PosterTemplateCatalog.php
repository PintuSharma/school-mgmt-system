<?php

namespace App\Support;

class PosterTemplateCatalog
{
    /**
     * @return array<string, array<string, mixed>>
     */
    public static function templates(): array
    {
        return [
            'result-merit-trio' => [
                'key' => 'result-merit-trio',
                'category' => 'result',
                'name' => 'Merit Trio',
                'description' => 'Top 3 result poster with ranks, percentage, marks, student image, and parent details.',
                'accent' => 'from-emerald-500 to-teal-600',
                'fields' => ['winners', 'result_stats'],
            ],
            'result-single-topper' => [
                'key' => 'result-single-topper',
                'category' => 'result',
                'name' => 'Single Topper',
                'description' => 'Focused topper poster for a single student with score highlights and support copy.',
                'accent' => 'from-sky-500 to-indigo-600',
                'fields' => ['hero_student', 'result_stats'],
            ],
            'result-stream-toppers' => [
                'key' => 'result-stream-toppers',
                'category' => 'result',
                'name' => 'Stream Toppers',
                'description' => 'Celebrate science, commerce, and arts toppers with compact result highlights.',
                'accent' => 'from-cyan-500 to-blue-700',
                'fields' => ['honour_roll', 'result_stats'],
            ],
            'result-class-achievers' => [
                'key' => 'result-class-achievers',
                'category' => 'result',
                'name' => 'Class Achievers',
                'description' => 'Result poster for class-wise excellence, section performance, and high scorers.',
                'accent' => 'from-lime-500 to-emerald-700',
                'fields' => ['bullet_points', 'result_stats'],
            ],
            'result-school-showcase' => [
                'key' => 'result-school-showcase',
                'category' => 'result',
                'name' => 'School Showcase Poster',
                'description' => 'Large school-result collage poster with topper rows, admission badge, activities, staff list, and merit strip.',
                'accent' => 'from-fuchsia-600 via-pink-500 to-amber-400',
                'fields' => ['school_showcase'],
            ],
            'result-compact-banner' => [
                'key' => 'result-compact-banner',
                'category' => 'result',
                'name' => 'Compact Result & Admission Banner',
                'description' => 'Landscape/compact result banner with campus header, Class 12 & 10 topper cards, admission hexagon, and result stat pills.',
                'accent' => 'from-pink-500 via-purple-600 to-emerald-600',
                'fields' => ['school_showcase'],
            ],
            'achievement-student-spotlight' => [
                'key' => 'achievement-student-spotlight',
                'category' => 'achievement',
                'name' => 'Student Spotlight',
                'description' => 'Celebrate an individual school achievement with image, award title, and supporting notes.',
                'accent' => 'from-amber-500 to-orange-600',
                'fields' => ['hero_student', 'achievement_highlights'],
            ],
            'achievement-school-honours' => [
                'key' => 'achievement-school-honours',
                'category' => 'achievement',
                'name' => 'School Honours',
                'description' => 'School-wide achievement poster for medals, board results, and public recognition.',
                'accent' => 'from-fuchsia-500 to-rose-600',
                'fields' => ['achievement_highlights', 'honour_roll'],
            ],
            'achievement-teacher-excellence' => [
                'key' => 'achievement-teacher-excellence',
                'category' => 'achievement',
                'name' => 'Teacher Excellence',
                'description' => 'Recognize outstanding teachers, mentors, or coordinators with a spotlight layout.',
                'accent' => 'from-amber-400 to-red-600',
                'fields' => ['hero_student', 'achievement_highlights'],
            ],
            'achievement-team-victory' => [
                'key' => 'achievement-team-victory',
                'category' => 'achievement',
                'name' => 'Team Victory',
                'description' => 'Celebrate club, house, sports team, or competition winners with highlight bullets.',
                'accent' => 'from-pink-500 to-orange-600',
                'fields' => ['achievement_highlights', 'bullet_points'],
            ],
            'achievement-award-ceremony' => [
                'key' => 'achievement-award-ceremony',
                'category' => 'achievement',
                'name' => 'Award Ceremony',
                'description' => 'Public award and honour ceremony poster with recognition list and event notes.',
                'accent' => 'from-yellow-500 to-amber-700',
                'fields' => ['honour_roll', 'schedule', 'bullet_points'],
            ],
            'event-announcement' => [
                'key' => 'event-announcement',
                'category' => 'event',
                'name' => 'Event Announcement',
                'description' => 'Announcement poster with date, time, venue, and event highlights.',
                'accent' => 'from-violet-500 to-purple-600',
                'fields' => ['schedule', 'bullet_points'],
            ],
            'event-annual-function' => [
                'key' => 'event-annual-function',
                'category' => 'event',
                'name' => 'Annual Function',
                'description' => 'Invitation-style poster for annual function celebrations, guests, and performances.',
                'accent' => 'from-purple-600 to-pink-600',
                'fields' => ['schedule', 'bullet_points'],
            ],
            'event-sports-day' => [
                'key' => 'event-sports-day',
                'category' => 'event',
                'name' => 'Sports Day',
                'description' => 'Sports meet or annual sports day poster with schedule and event highlights.',
                'accent' => 'from-orange-500 to-red-600',
                'fields' => ['schedule', 'bullet_points'],
            ],
            'event-admission-open' => [
                'key' => 'event-admission-open',
                'category' => 'event',
                'name' => 'Admission Open',
                'description' => 'Admissions campaign poster with session details, school strengths, and call to action.',
                'accent' => 'from-teal-500 to-cyan-600',
                'fields' => ['bullet_points', 'achievement_highlights'],
            ],
            'event-cultural-fest' => [
                'key' => 'event-cultural-fest',
                'category' => 'event',
                'name' => 'Cultural Fest',
                'description' => 'Festival, exhibition, or celebration poster with venue, timing, and showcase points.',
                'accent' => 'from-rose-500 to-fuchsia-700',
                'fields' => ['schedule', 'bullet_points'],
            ],
            'event-exam-timetable' => [
                'key' => 'event-exam-timetable',
                'category' => 'event',
                'name' => 'Exam Timetable',
                'description' => 'Exam notice poster for timetable release, instructions, and preparation reminders.',
                'accent' => 'from-indigo-500 to-slate-700',
                'fields' => ['schedule', 'bullet_points'],
            ],
            'event-holiday-notice' => [
                'key' => 'event-holiday-notice',
                'category' => 'event',
                'name' => 'Holiday Notice',
                'description' => 'Simple school closure or public holiday notice poster.',
                'accent' => 'from-slate-500 to-blue-700',
                'fields' => ['schedule', 'bullet_points'],
            ],
            'event-school-notice-banner' => [
                'key' => 'event-school-notice-banner',
                'category' => 'event',
                'name' => 'School Notice / Reopen Banner',
                'description' => 'Vibrant parent notice banner with navy school header, red greeting ribbon, yellow note box, and principal signature pill.',
                'accent' => 'from-blue-800 via-red-600 to-amber-400',
                'fields' => ['schedule', 'audience', 'bullet_points'],
            ],
            'meeting-notice' => [
                'key' => 'meeting-notice',
                'category' => 'meeting',
                'name' => 'Meeting Notice',
                'description' => 'Parent, staff, or committee meeting poster with agenda and venue information.',
                'accent' => 'from-slate-600 to-slate-800',
                'fields' => ['schedule', 'audience', 'bullet_points'],
            ],
            'meeting-parent-teacher' => [
                'key' => 'meeting-parent-teacher',
                'category' => 'meeting',
                'name' => 'Parent Teacher Meeting',
                'description' => 'PTM poster with class audience, meeting time, and discussion agenda.',
                'accent' => 'from-blue-600 to-indigo-800',
                'fields' => ['schedule', 'audience', 'bullet_points'],
            ],
            'meeting-staff-briefing' => [
                'key' => 'meeting-staff-briefing',
                'category' => 'meeting',
                'name' => 'Staff Briefing',
                'description' => 'Internal staff meeting or academic briefing poster with focused agenda items.',
                'accent' => 'from-stone-600 to-slate-900',
                'fields' => ['schedule', 'audience', 'bullet_points'],
            ],
            'meeting-management-committee' => [
                'key' => 'meeting-management-committee',
                'category' => 'meeting',
                'name' => 'Management Committee',
                'description' => 'School management committee or advisory board meeting notice poster.',
                'accent' => 'from-emerald-700 to-slate-900',
                'fields' => ['schedule', 'audience', 'bullet_points'],
            ],
            'meeting-principal-message' => [
                'key' => 'meeting-principal-message',
                'category' => 'meeting',
                'name' => 'Principal Message',
                'description' => 'Principal communication poster for school announcements, appeals, and guidance.',
                'accent' => 'from-violet-700 to-slate-900',
                'fields' => ['audience', 'bullet_points'],
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function all(): array
    {
        return array_values(self::templates());
    }

    /**
     * @return array<string, array<int, array<string, mixed>>>
     */
    public static function groupedByCategory(): array
    {
        return collect(self::all())
            ->groupBy('category')
            ->map(fn ($group) => $group->values()->all())
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    public static function find(string $key): array
    {
        return self::templates()[$key] ?? [];
    }

    /**
     * @return list<string>
     */
    public static function categories(): array
    {
        return ['result', 'achievement', 'event', 'meeting'];
    }
}
