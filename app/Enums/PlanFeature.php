<?php

namespace App\Enums;

use Illuminate\Support\Str;

enum PlanFeature: string
{
    case STUDENT_MANAGEMENT = 'student-management';
    case BASIC_REPORTING = 'basic-reporting';
    case SINGLE_ADMIN = 'single-admin';
    case UNLIMITED_STUDENTS = 'unlimited-students';
    case ATTENDANCE_FEES_AUTOMATION = 'attendance-fees-automation';
    case PRIORITY_SUPPORT = 'priority-support';
    case QUESTION_PAPER_GENERATOR = 'question-paper-generator';
    case MARKS_ENTRY_SYSTEM = 'marks-entry-system';
    case FINAL_EXAM_SEATING_ARRANGEMENT = 'final-exam-seating-arrangement';
    case TIMETABLE_GENERATOR = 'timetable-generator';
    case POSTER_STUDIO = 'poster-studio';
    case BOARD_RESULT_LIVE_FETCH = 'board-result-live-fetch';

    public function label(): string
    {
        return match ($this) {
            self::STUDENT_MANAGEMENT => 'Student Management',
            self::BASIC_REPORTING => 'Basic Reporting',
            self::SINGLE_ADMIN => 'Single Admin',
            self::UNLIMITED_STUDENTS => 'Unlimited Students',
            self::ATTENDANCE_FEES_AUTOMATION => 'Attendance + Fees Automation',
            self::PRIORITY_SUPPORT => 'Priority Support',
            self::QUESTION_PAPER_GENERATOR => 'Question Paper Generator',
            self::MARKS_ENTRY_SYSTEM => 'Marks Entry System',
            self::FINAL_EXAM_SEATING_ARRANGEMENT => 'Final Exam Seating Arrangement',
            self::TIMETABLE_GENERATOR => 'Timetable Generator',
            self::POSTER_STUDIO => 'Poster Studio',
            self::BOARD_RESULT_LIVE_FETCH => 'Board Result Live Fetch',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::STUDENT_MANAGEMENT => 'Manage student profiles, admissions, and core academic records in one place.',
            self::BASIC_REPORTING => 'Access essential academic and administrative reports for day-to-day school operations.',
            self::SINGLE_ADMIN => 'Provide access for one primary administrator to manage the school system.',
            self::UNLIMITED_STUDENTS => 'Remove student count limits so the platform can scale with school growth.',
            self::ATTENDANCE_FEES_AUTOMATION => 'Automate attendance tracking and fee workflows to reduce manual admin work.',
            self::PRIORITY_SUPPORT => 'Get faster response times and higher-priority assistance for critical issues.',
            self::QUESTION_PAPER_GENERATOR => 'Create structured question papers quickly with configurable sections and formats.',
            self::MARKS_ENTRY_SYSTEM => 'Enter examination marks manually or import multilingual subject-wise marks through Excel.',
            self::FINAL_EXAM_SEATING_ARRANGEMENT => 'Generate organized exam hall seating plans for final assessments.',
            self::TIMETABLE_GENERATOR => 'Build class and teacher schedules with less manual timetable planning.',
            self::POSTER_STUDIO => 'Design school posters and visual announcements for events and campaigns.',
            self::BOARD_RESULT_LIVE_FETCH => 'Fetch live RBSE school-wise board results from the official result website using one roll number.',
        };
    }

    public function sortOrder(): int
    {
        return match ($this) {
            self::STUDENT_MANAGEMENT => 10,
            self::BASIC_REPORTING => 20,
            self::SINGLE_ADMIN => 30,
            self::UNLIMITED_STUDENTS => 40,
            self::ATTENDANCE_FEES_AUTOMATION => 50,
            self::PRIORITY_SUPPORT => 60,
            self::QUESTION_PAPER_GENERATOR => 70,
            self::MARKS_ENTRY_SYSTEM => 75,
            self::FINAL_EXAM_SEATING_ARRANGEMENT => 80,
            self::TIMETABLE_GENERATOR => 90,
            self::POSTER_STUDIO => 100,
            self::BOARD_RESULT_LIVE_FETCH => 110,
        };
    }

    /**
     * @return array<string, string>
     */
    public static function labels(): array
    {
        $map = [];

        foreach (self::cases() as $case) {
            $map[$case->value] = $case->label();
        }

        return $map;
    }

    /**
     * @param  array<string, string>  $customLabels
     */
    public static function labelFor(string $key, array $customLabels = []): string
    {
        $trimmed = trim($key);

        if ($trimmed === '') {
            return '';
        }

        if (isset($customLabels[$trimmed]) && $customLabels[$trimmed] !== '') {
            return $customLabels[$trimmed];
        }

        $case = self::tryFrom($trimmed);

        return $case?->label() ?? Str::headline(str_replace('-', ' ', $trimmed));
    }

    /**
     * @param  array<int, string>  $keys
     * @param  array<string, string>  $customLabels
     * @return list<string>
     */
    public static function resolveLabels(array $keys, array $customLabels = []): array
    {
        return collect($keys)
            ->map(fn ($key) => self::labelFor((string) $key, $customLabels))
            ->filter(fn (string $label) => $label !== '')
            ->values()
            ->all();
    }
}
