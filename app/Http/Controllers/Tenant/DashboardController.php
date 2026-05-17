<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\AdminEContent;
use App\Models\Tenant\AcademicSession;
use App\Models\Tenant\Attendance;
use App\Models\Tenant\Fee;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use App\Models\Central\PreviousYearPaper;
use App\Services\Tenant\StudentVocabularyService;
use Inertia\Response;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class DashboardController extends Controller
{
    public function __construct(
        protected StudentVocabularyService $studentVocabularyService,
    ) {
    }

    public function __invoke(): Response
    {
        $user = request()->user('tenant');

        if ($user instanceof User && $user->hasRole('student')) {
            return $this->studentDashboard($user);
        }

        $students = Student::count();
        $staffCount = Staff::count();
        $classes = SchoolClass::count();
        $attendance = Attendance::whereDate('date', now())->count();
        $feesDue = Fee::where('status', 'pending')->sum('amount');

        return Inertia::render('Tenant/Dashboard', [
            'students' => $students,
            'staffCount' => $staffCount,
            'classes' => $classes,
            'todayAttendance' => $attendance,
            'feesDue' => $feesDue,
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
            'vocabulary' => $this->studentVocabularyService->dashboardPreview($student),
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
                'vocabulary' => route('tenant.student.vocabulary'),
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
