<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\AdminEContent;
use App\Models\Central\PreviousYearPaper;
use App\Models\Tenant\AcademicSession;
use App\Models\Tenant\Announcement;
use App\Models\Tenant\Attendance;
use App\Models\Tenant\Exam;
use App\Models\Tenant\Fee;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $user = request()->user('tenant');

        if ($user instanceof User && $user->hasRole('student')) {
            return $this->studentDashboard($user);
        }

        $today = Carbon::today();
        $currentSession = AcademicSession::query()->where('is_current', true)->first();
        $sessionId = $currentSession?->id;

        $students = Student::query()->where('is_active', true)->count();
        if ($students === 0) {
            $students = Student::count();
        }
        $staffCount = Staff::count();
        $classes = SchoolClass::count();

        // Today's attendance breakdown
        $todayAttendanceRows = Attendance::query()
            ->when($sessionId, fn ($q) => $q->where('session_id', $sessionId))
            ->whereDate('date', $today)
            ->select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        $todayPresentOnly = (int) ($todayAttendanceRows['present'] ?? 0);
        $todayLate = (int) ($todayAttendanceRows['late'] ?? 0);
        $todayAbsent = (int) ($todayAttendanceRows['absent'] ?? 0);
        $todayOther = (int) (($todayAttendanceRows['half_day'] ?? 0) + ($todayAttendanceRows['leave'] ?? 0));
        $todayAttendance = $todayPresentOnly + $todayLate;
        $todayMarked = $todayAttendance + $todayAbsent + $todayOther;
        $todayUnmarked = max(0, $students - $todayMarked);
        $attendanceRate = $todayMarked > 0
            ? round(($todayAttendance / $todayMarked) * 100, 1)
            : 0;

        // New admissions this month
        $monthStart = $today->copy()->startOfMonth();
        $newAdmissionsThisMonth = Student::query()
            ->where(function ($q) use ($monthStart): void {
                $q->where('date_of_admission', '>=', $monthStart)
                    ->orWhere(function ($sub) use ($monthStart): void {
                        $sub->whereNull('date_of_admission')
                            ->where('created_at', '>=', $monthStart);
                    });
            })
            ->count();

        // Gender breakdown
        $genderRows = Student::query()
            ->where('is_active', true)
            ->selectRaw("LOWER(COALESCE(NULLIF(TRIM(gender), ''), 'other')) as gender_key, COUNT(*) as total")
            ->groupBy('gender_key')
            ->pluck('total', 'gender_key');

        $maleCount = (int) (($genderRows['male'] ?? 0) + ($genderRows['m'] ?? 0) + ($genderRows['boy'] ?? 0));
        $femaleCount = (int) (($genderRows['female'] ?? 0) + ($genderRows['f'] ?? 0) + ($genderRows['girl'] ?? 0));
        $otherGenderCount = max(0, $students - $maleCount - $femaleCount);

        $genderBreakdown = collect([
            ['label' => 'Boys', 'count' => $maleCount, 'color' => '#6366f1'],
            ['label' => 'Girls', 'count' => $femaleCount, 'color' => '#ec4899'],
            ['label' => 'Other / Unspecified', 'count' => $otherGenderCount, 'color' => '#94a3b8'],
        ])->filter(fn (array $item) => $item['count'] > 0 || $item['label'] !== 'Other / Unspecified')
            ->map(function (array $item) use ($students): array {
                $item['percent'] = $students > 0 ? round(($item['count'] / $students) * 100, 1) : 0;

                return $item;
            })
            ->values()
            ->all();

        // Fee summary & collection metrics
        $feeBaseQuery = Fee::query()
            ->when($sessionId, fn ($q) => $q->where(function ($sub) use ($sessionId): void {
                $sub->where('session_id', $sessionId)->orWhereNull('session_id');
            }));

        $feesTotalBilled = (float) (clone $feeBaseQuery)->sum('amount');
        $feesCollected = (float) (clone $feeBaseQuery)->sum(DB::raw("CASE WHEN paid_amount > 0 THEN paid_amount WHEN status = 'paid' THEN amount ELSE 0 END"));
        $feesDue = (float) (clone $feeBaseQuery)
            ->where('status', '!=', 'paid')
            ->sum(DB::raw('GREATEST(0, amount - COALESCE(paid_amount, 0))'));

        $feesCollectedThisMonth = (float) (clone $feeBaseQuery)
            ->whereNotNull('paid_at')
            ->where('paid_at', '>=', $monthStart)
            ->sum(DB::raw("CASE WHEN paid_amount > 0 THEN paid_amount WHEN status = 'paid' THEN amount ELSE 0 END"));

        $overdueQuery = (clone $feeBaseQuery)
            ->where('status', '!=', 'paid')
            ->where(function ($q) use ($today): void {
                $q->where('status', 'overdue')
                    ->orWhere(function ($sub) use ($today): void {
                        $sub->whereNotNull('due_date')->whereDate('due_date', '<', $today);
                    });
            });

        $feesOverdueCount = (int) (clone $overdueQuery)->count();
        $feesOverdueAmount = (float) (clone $overdueQuery)->sum(DB::raw('GREATEST(0, amount - COALESCE(paid_amount, 0))'));
        $collectionRate = $feesTotalBilled > 0
            ? min(100, round(($feesCollected / $feesTotalBilled) * 100, 1))
            : 0;

        // Fee status breakdown
        $feeStatusRows = (clone $feeBaseQuery)
            ->selectRaw('status, COUNT(*) as count, SUM(amount) as total_amount, SUM(GREATEST(0, amount - COALESCE(paid_amount, 0))) as remaining_amount, SUM(CASE WHEN paid_amount > 0 THEN paid_amount WHEN status = \'paid\' THEN amount ELSE 0 END) as paid_sum')
            ->groupBy('status')
            ->get()
            ->keyBy('status');

        $feeStatusBreakdown = collect([
            ['status' => 'paid', 'label' => 'Paid', 'color' => '#10b981'],
            ['status' => 'partial', 'label' => 'Partial', 'color' => '#f59e0b'],
            ['status' => 'pending', 'label' => 'Pending', 'color' => '#6366f1'],
            ['status' => 'overdue', 'label' => 'Overdue', 'color' => '#f43f5e'],
        ])->map(function (array $meta) use ($feeStatusRows): array {
            $row = $feeStatusRows->get($meta['status']);
            $amount = $meta['status'] === 'paid'
                ? (float) ($row?->paid_sum ?? 0)
                : (float) ($row?->remaining_amount ?? 0);

            return [
                'status' => $meta['status'],
                'label' => $meta['label'],
                'count' => (int) ($row?->count ?? 0),
                'amount' => round($amount, 2),
                'color' => $meta['color'],
            ];
        })->values()->all();

        // Payment method breakdown
        $paymentMethodBreakdown = (clone $feeBaseQuery)
            ->where(function ($q): void {
                $q->where('paid_amount', '>', 0)->orWhere('status', 'paid');
            })
            ->selectRaw("COALESCE(NULLIF(TRIM(payment_method), ''), 'cash') as method_name, COUNT(*) as count, SUM(CASE WHEN paid_amount > 0 THEN paid_amount ELSE amount END) as total_paid")
            ->groupBy('method_name')
            ->orderByDesc('total_paid')
            ->get()
            ->map(fn ($row) => [
                'method' => ucwords(str_replace(['_', '-'], ' ', (string) $row->method_name)),
                'count' => (int) $row->count,
                'amount' => round((float) $row->total_paid, 2),
            ])
            ->values()
            ->all();

        // Monthly fee collection report (last 6 months)
        $sixMonthsStart = $today->copy()->subMonths(5)->startOfMonth();
        $monthlyFeeRows = (clone $feeBaseQuery)
            ->where(function ($q) use ($sixMonthsStart): void {
                $q->where('paid_at', '>=', $sixMonthsStart)
                    ->orWhere('due_date', '>=', $sixMonthsStart)
                    ->orWhere('created_at', '>=', $sixMonthsStart);
            })
            ->get(['amount', 'paid_amount', 'status', 'paid_at', 'due_date', 'created_at']);

        $feeMonthlyReport = collect(range(5, 0))->map(function (int $offset) use ($today, $monthlyFeeRows): array {
            $monthDate = $today->copy()->subMonths($offset);
            $monthKey = $monthDate->format('Y-m');
            $collected = 0.0;
            $pending = 0.0;

            foreach ($monthlyFeeRows as $fee) {
                $paidDate = $fee->paid_at ?? $fee->created_at;
                if ($paidDate && $paidDate->format('Y-m') === $monthKey) {
                    $paidVal = (float) $fee->paid_amount > 0
                        ? (float) $fee->paid_amount
                        : ($fee->status === 'paid' ? (float) $fee->amount : 0.0);
                    $collected += $paidVal;
                }

                $dueDate = $fee->due_date ?? $fee->created_at;
                if ($fee->status !== 'paid' && $dueDate && $dueDate->format('Y-m') === $monthKey) {
                    $pending += max(0.0, (float) $fee->amount - (float) $fee->paid_amount);
                }
            }

            return [
                'month' => $monthDate->format('M'),
                'collected' => round($collected, 2),
                'pending' => round($pending, 2),
            ];
        })->values()->all();

        // Attendance trends across timeframes (7D, 30D, 90D, 1Y)
        $oneYearStart = $today->copy()->subMonths(11)->startOfMonth();
        $attendanceHistory = Attendance::query()
            ->when($sessionId, fn ($q) => $q->where('session_id', $sessionId))
            ->whereDate('date', '>=', $oneYearStart)
            ->selectRaw("DATE(date) as day_date, SUM(CASE WHEN status IN ('present', 'late') THEN 1 ELSE 0 END) as present_count, SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_count, COUNT(*) as total_count")
            ->groupBy('day_date')
            ->orderBy('day_date')
            ->get()
            ->keyBy('day_date');

        $buildDailySeries = function (int $days) use ($today, $attendanceHistory): array {
            return collect(range($days - 1, 0))->map(function (int $offset) use ($today, $attendanceHistory, $days): array {
                $date = $today->copy()->subDays($offset);
                $row = $attendanceHistory->get($date->format('Y-m-d'));
                $present = (int) ($row?->present_count ?? 0);
                $absent = (int) ($row?->absent_count ?? 0);
                $total = (int) ($row?->total_count ?? 0);

                return [
                    'label' => $days <= 7 ? $date->format('D') : $date->format('d M'),
                    'present' => $present,
                    'absent' => $absent,
                    'rate' => $total > 0 ? round(($present / $total) * 100, 1) : 0,
                ];
            })->values()->all();
        };

        $buildMonthlySeries = function (int $months) use ($today, $attendanceHistory): array {
            return collect(range($months - 1, 0))->map(function (int $offset) use ($today, $attendanceHistory): array {
                $monthDate = $today->copy()->subMonths($offset);
                $prefix = $monthDate->format('Y-m');
                $present = 0;
                $absent = 0;
                $total = 0;

                foreach ($attendanceHistory as $day => $row) {
                    if (str_starts_with((string) $day, $prefix)) {
                        $present += (int) $row->present_count;
                        $absent += (int) $row->absent_count;
                        $total += (int) $row->total_count;
                    }
                }

                return [
                    'label' => $monthDate->format('M Y'),
                    'present' => $present,
                    'absent' => $absent,
                    'rate' => $total > 0 ? round(($present / $total) * 100, 1) : 0,
                ];
            })->values()->all();
        };

        $attendanceTrend = [
            '7D' => $buildDailySeries(7),
            '30D' => $buildDailySeries(14),
            '90D' => $buildMonthlySeries(3),
            '1Y' => $buildMonthlySeries(6),
        ];

        // Class-wise strength, attendance, and pending fees report
        $todayClassAttendance = Attendance::query()
            ->when($sessionId, fn ($q) => $q->where('session_id', $sessionId))
            ->whereDate('date', $today)
            ->selectRaw("class_id, SUM(CASE WHEN status IN ('present', 'late') THEN 1 ELSE 0 END) as present_count, COUNT(*) as marked_count")
            ->groupBy('class_id')
            ->get()
            ->keyBy('class_id');

        $classPendingFees = (clone $feeBaseQuery)
            ->where('status', '!=', 'paid')
            ->selectRaw('class_id, SUM(GREATEST(0, amount - COALESCE(paid_amount, 0))) as pending_sum')
            ->groupBy('class_id')
            ->pluck('pending_sum', 'class_id');

        $classGenderCounts = Student::query()
            ->where('is_active', true)
            ->selectRaw("class_id, COUNT(*) as total_students, SUM(CASE WHEN LOWER(COALESCE(gender, '')) IN ('male', 'm', 'boy') THEN 1 ELSE 0 END) as boys_count, SUM(CASE WHEN LOWER(COALESCE(gender, '')) IN ('female', 'f', 'girl') THEN 1 ELSE 0 END) as girls_count")
            ->groupBy('class_id')
            ->get()
            ->keyBy('class_id');

        $allClasses = SchoolClass::query()
            ->with(['classTeacher.staff:id,name', 'teacher:id,name'])
            ->orderBy('name_en')
            ->orderBy('section_en')
            ->get();

        $assignedClassTeachers = $allClasses->filter(
            fn (SchoolClass $c) => ($c->classTeacher?->staff?->name ?? $c->teacher?->name) !== null
        )->count();

        $classReport = $allClasses->map(function (SchoolClass $schoolClass) use ($classGenderCounts, $todayClassAttendance, $classPendingFees): array {
            $studentStats = $classGenderCounts->get($schoolClass->id);
            $attStats = $todayClassAttendance->get($schoolClass->id);
            $studentsCount = (int) ($studentStats?->total_students ?? 0);
            $presentCount = (int) ($attStats?->present_count ?? 0);
            $markedCount = (int) ($attStats?->marked_count ?? 0);
            $baseName = trim((string) ($schoolClass->name_en ?: $schoolClass->name));
            $section = trim((string) ($schoolClass->section_en ?: $schoolClass->section));

            return [
                'id' => $schoolClass->id,
                'name' => $section !== '' ? "{$baseName} - {$section}" : $baseName,
                'studentsCount' => $studentsCount,
                'boys' => (int) ($studentStats?->boys_count ?? 0),
                'girls' => (int) ($studentStats?->girls_count ?? 0),
                'todayPresent' => $presentCount,
                'todayMarked' => $markedCount,
                'attendanceRate' => $markedCount > 0 ? round(($presentCount / $markedCount) * 100, 1) : 0,
                'pendingFees' => round((float) ($classPendingFees[$schoolClass->id] ?? 0), 2),
                'classTeacher' => $schoolClass->classTeacher?->staff?->name ?? $schoolClass->teacher?->name ?? 'Unassigned',
            ];
        })->sortByDesc('studentsCount')->values()->all();

        // Upcoming exams
        $upcomingExams = Exam::query()
            ->with(['schoolClass:id,name,name_en,section,section_en', 'subject:id,name,name_en'])
            ->whereDate('date', '>=', $today)
            ->orderBy('date')
            ->limit(5)
            ->get()
            ->map(function (Exam $exam): array {
                $className = trim((string) ($exam->schoolClass?->name_en ?: $exam->schoolClass?->name ?: 'All Classes'));
                $section = trim((string) ($exam->schoolClass?->section_en ?: $exam->schoolClass?->section ?: ''));

                return [
                    'id' => $exam->id,
                    'name' => $exam->name,
                    'type' => ucfirst((string) ($exam->type ?: 'Exam')),
                    'className' => $section !== '' ? "{$className} - {$section}" : $className,
                    'subjectName' => (string) ($exam->subject?->name_en ?: $exam->subject?->name ?: 'General'),
                    'date' => $exam->date?->format('d M Y') ?? 'TBD',
                    'maxScore' => (int) ($exam->max_score ?? 100),
                ];
            })
            ->values()
            ->all();

        // Recent announcements
        $recentAnnouncements = Announcement::query()
            ->latest('id')
            ->limit(5)
            ->get()
            ->map(fn (Announcement $item): array => [
                'id' => $item->id,
                'title' => $item->title,
                'channel' => strtoupper((string) ($item->channel ?: 'Notice')),
                'audience' => ucfirst((string) ($item->audience ?: 'All')),
                'recipientCount' => (int) ($item->recipient_count ?? 0),
                'status' => ucfirst((string) ($item->status ?: 'Sent')),
                'createdAt' => $item->created_at?->diffForHumans() ?? 'Recently',
            ])
            ->values()
            ->all();

        return Inertia::render('Tenant/Dashboard', [
            'students' => $students,
            'staffCount' => $staffCount,
            'classes' => $classes,
            'todayAttendance' => $todayAttendance,
            'feesDue' => round($feesDue, 2),
            'overview' => [
                'sessionName' => $currentSession?->name ?? 'Current Session',
                'newAdmissionsThisMonth' => $newAdmissionsThisMonth,
                'todayPresent' => $todayPresentOnly,
                'todayLate' => $todayLate,
                'todayAbsent' => $todayAbsent,
                'todayMarked' => $todayMarked,
                'todayUnmarked' => $todayUnmarked,
                'attendanceRate' => $attendanceRate,
                'assignedClassTeachers' => $assignedClassTeachers,
                'feesTotalBilled' => round($feesTotalBilled, 2),
                'feesCollected' => round($feesCollected, 2),
                'feesCollectedThisMonth' => round($feesCollectedThisMonth, 2),
                'feesOverdueCount' => $feesOverdueCount,
                'feesOverdueAmount' => round($feesOverdueAmount, 2),
                'collectionRate' => $collectionRate,
            ],
            'attendanceTrend' => $attendanceTrend,
            'feeMonthlyReport' => $feeMonthlyReport,
            'feeStatusBreakdown' => $feeStatusBreakdown,
            'paymentMethodBreakdown' => $paymentMethodBreakdown,
            'genderBreakdown' => $genderBreakdown,
            'classReport' => $classReport,
            'upcomingExams' => $upcomingExams,
            'recentAnnouncements' => $recentAnnouncements,
        ]);
    }

    protected function studentDashboard(User $user): Response
    {
        $student = $user->student ?: Student::query()
            ->with(['schoolClass.classTeacher.staff'])
            ->firstWhere('email', $user->email);

        abort_unless($student instanceof Student, HttpResponse::HTTP_FORBIDDEN, 'Student account is not linked to a student record.');

        $student->loadMissing(['schoolClass.classTeacher.staff']);
        $currentSession = AcademicSession::current();

        $attendanceQuery = Attendance::query()
            ->where('student_id', $student->id)
            ->where('session_id', $currentSession->id);

        $workingDays = (clone $attendanceQuery)->count();
        $presentDays = (clone $attendanceQuery)
            ->whereIn('status', ['present', 'late'])
            ->count();
        $absentDays = (clone $attendanceQuery)->where('status', 'absent')->count();
        $attendanceRate = $workingDays > 0
            ? round(($presentDays / $workingDays) * 100, 1)
            : 0;

        $recentAttendance = (clone $attendanceQuery)
            ->latest('date')
            ->limit(8)
            ->get()
            ->map(fn (Attendance $attendance) => [
                'date' => $attendance->date?->format('d M Y'),
                'status' => $attendance->status,
                'notes' => $attendance->notes,
            ])
            ->values()
            ->all();

        $sharedContentQuery = AdminEContent::query()
            ->where('class_name', (string) ($student->schoolClass?->name_en ?: $student->schoolClass?->name))
            ->where(function ($query) use ($student): void {
                $query->whereNull('section_name')
                    ->orWhere('section_name', (string) ($student->schoolClass?->section_en ?: $student->schoolClass?->section));
            })
            ->approvedVisible();

        $availableContentCount = (clone $sharedContentQuery)->count();

        $sharedContent = $sharedContentQuery
            ->with(['uploader:id,name', 'tenant.domains', 'interactions'])
            ->orderByRaw('COALESCE(published_at, approved_at, created_at) desc')
            ->orderByDesc('id')
            ->get()
            ->map(fn (AdminEContent $content) => [
                'key' => 'content-'.$content->id,
                'id' => $content->id,
                'title_en' => $content->title_en ?: $content->title,
                'title_hi' => $content->title_hi,
                'description_en' => $content->description_en ?: $content->description,
                'description_hi' => $content->description_hi,
                'subject_name_en' => $content->subject_name_en ?: $content->subject_name,
                'subject_name_hi' => $content->subject_name_hi,
                'lesson_name_en' => $content->lesson_name_en ?: $content->lesson_name,
                'lesson_name_hi' => $content->lesson_name_hi,
                'topic_covered_en' => $content->topic_covered_en ?: $content->topic_covered,
                'topic_covered_hi' => $content->topic_covered_hi,
                'content_type' => $content->content_type,
                'class_name' => trim($content->class_name.($content->section_name ? ' - '.$content->section_name : '')),
                'file_url' => $content->file_path ? asset('storage/'.ltrim($content->file_path, '/')) : null,
                'file_name' => $content->file_name,
                'external_url' => $content->external_url,
                'published_at' => $content->published_at?->format('d M Y'),
                'uploaded_by' => $content->submitterLabel(),
                'source_label' => $content->sourceLabel((string) (tenant()?->id ?? '')),
                'duration_seconds' => $content->duration_seconds,
                'interactive_payload' => $content->interactions->isNotEmpty()
                    ? [
                        'duration_seconds' => $content->duration_seconds,
                        'subtitle_en' => $content->description_en ?: $content->description,
                        'subtitle_hi' => $content->description_hi,
                        'resources' => [],
                        'checkpoints' => $content->interactions->map(fn ($interaction) => [
                            'id' => 'interaction-'.$interaction->id,
                            'type' => $interaction->interaction_type,
                            'time_seconds' => $interaction->trigger_at_seconds,
                            'title_en' => $interaction->title_en,
                            'title_hi' => $interaction->title_hi,
                            'prompt_en' => $interaction->prompt_en,
                            'prompt_hi' => $interaction->prompt_hi,
                            'answer_en' => $interaction->answer_en,
                            'answer_hi' => $interaction->answer_hi,
                            'options' => $interaction->options,
                        ])->values()->all(),
                    ]
                    : data_get($content->comments, 'interactive_demo'),
                'sort_at' => optional($content->published_at)->timestamp ?? optional($content->created_at)->timestamp ?? 0,
            ]);

        $classContent = $sharedContent
            ->sortByDesc(fn (array $content) => $content['sort_at'])
            ->values()
            ->map(function (array $content): array {
                unset($content['sort_at']);

                return $content;
            })
            ->all();

        $pendingFeeCount = Fee::query()
            ->where('student_id', $student->id)
            ->where('status', 'pending')
            ->count();

        $matchingClassNames = array_values(array_filter([
            trim((string) ($student->schoolClass?->name_en ?: '')),
            trim((string) ($student->schoolClass?->name ?: '')),
        ]));

        $recommendedPaper = PreviousYearPaper::query()
            ->where('is_published', true)
            ->when(
                count($matchingClassNames) > 0,
                fn ($query) => $query->whereIn('class_name', $matchingClassNames),
            )
            ->orderByDesc('exam_year')
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->first();

        $subjectBuckets = collect($classContent)
            ->groupBy(fn (array $content) => $content['subject_name_en'] ?: $content['subject_name_hi'] ?: 'General')
            ->map(fn ($items, $subject) => [
                'subject' => (string) $subject,
                'total' => $items->count(),
                'videos' => $items->where('content_type', 'video')->count(),
            ])
            ->sortByDesc('total')
            ->take(4)
            ->values()
            ->all();

        $studyGoals = [
            [
                'id' => 'attendance',
                'title' => 'Stay regular in class',
                'description' => 'Strong attendance keeps notes, tests, and classroom practice in sync.',
                'progress' => min(100, (int) round($attendanceRate)),
                'target' => 90,
                'current_label' => $attendanceRate.'% attendance',
                'target_label' => 'Goal 90%',
            ],
            [
                'id' => 'library',
                'title' => 'Use class learning resources',
                'description' => 'Open lessons, notes, and videos from your class library every week.',
                'progress' => min(100, $availableContentCount > 0 ? (int) round(min($availableContentCount, 12) / 12 * 100) : 0),
                'target' => 12,
                'current_label' => $availableContentCount.' items available',
                'target_label' => 'Target 12+ items',
            ],
            [
                'id' => 'fees',
                'title' => 'Keep school dues clear',
                'description' => 'Clear fee reminders early so portal access and school processes stay smooth.',
                'progress' => $pendingFeeCount === 0 ? 100 : max(0, 100 - ($pendingFeeCount * 20)),
                'target' => 0,
                'current_label' => $pendingFeeCount.' pending fees',
                'target_label' => 'Goal 0 pending',
            ],
        ];

        $attentionItems = array_values(array_filter([
            $attendanceRate < 75
                ? [
                    'title' => 'Attendance needs attention',
                    'detail' => 'Your attendance is below 75%. Try not to miss revision-heavy classes.',
                    'tone' => 'warning',
                ]
                : null,
            $pendingFeeCount > 0
                ? [
                    'title' => 'Pending fees recorded',
                    'detail' => 'You have '.$pendingFeeCount.' pending fee entr'.($pendingFeeCount === 1 ? 'y' : 'ies').'.',
                    'tone' => 'alert',
                ]
                : null,
            $availableContentCount === 0
                ? [
                    'title' => 'No class e-content yet',
                    'detail' => 'Ask your school to upload videos or notes for this class.',
                    'tone' => 'muted',
                ]
                : null,
        ]));

        return Inertia::render('Tenant/StudentDashboard', [
            'student' => [
                'name' => trim($student->first_name.' '.$student->last_name),
                'first_name' => $student->first_name,
                'email' => $student->email,
                'admission_number' => $student->admission_number,
                'class_name' => trim(($student->schoolClass?->name ?? '').' '.(($student->schoolClass?->section ?? '') !== '' ? '- '.$student->schoolClass?->section : '')),
                'class_teacher' => $student->schoolClass?->classTeacher?->staff?->name,
            ],
            'attendance' => [
                'working_days' => $workingDays,
                'present_days' => $presentDays,
                'absent_days' => $absentDays,
                'attendance_rate' => $attendanceRate,
                'recent' => $recentAttendance,
            ],
            'e_contents' => $classContent,
            'summary' => [
                'pending_fees' => $pendingFeeCount,
                'available_content' => $availableContentCount,
                'session_name' => $currentSession->name,
            ],
            'study_support' => [
                'goals' => $studyGoals,
                'attention_items' => $attentionItems,
                'subject_buckets' => $subjectBuckets,
                'recommended_paper' => $recommendedPaper
                    ? [
                        'title' => $recommendedPaper->title,
                        'board' => $recommendedPaper->board,
                        'exam_year' => $recommendedPaper->exam_year,
                        'exam_session' => $recommendedPaper->exam_session,
                        'subject_name' => $recommendedPaper->subject_name,
                        'show_url' => route('tenant.website.previous-year-papers.show', [
                            'previousYearPaper' => $recommendedPaper->slug,
                        ]),
                    ]
                    : null,
            ],
            'routes' => [
                'dashboard' => route('tenant.dashboard'),
                'e_content' => route('tenant.e-content.index'),
                'fees' => route('tenant.fees.index'),
                'previous_papers' => route('tenant.student.previous-year-papers.index'),
                'ai_study_assistant' => route('tenant.student.ai-study-assistant'),
                'chat' => route('tenant.chat.index'),
                'blogs' => route('tenant.website.blogs'),
                'gallery' => route('tenant.website.gallery'),
                'board_results' => route('tenant.website.board-results'),
                'exams' => $user->can('tenant.exams.view') ? route('tenant.exams.index') : null,
                'marks' => $user->can('tenant.marks.view') ? route('tenant.marks.index') : null,
            ],
        ]);
    }
}
