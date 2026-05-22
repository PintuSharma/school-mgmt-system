<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Services\AI\EnglishSpeakingPracticeService;
use App\Models\Central\AdminEContent;
use App\Models\Central\PaymentProduct;
use App\Models\Central\PreviousYearPaper;
use App\Models\Central\SchoolChatMessage;
use App\Models\Tenant\Student;
use App\Models\Tenant\StudentAiFeatureAccess;
use App\Models\Tenant\User;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class StudentStudyAssistantController extends Controller
{
    private const MODULES = [
        'speaking-practice',
        'ai-qna',
        'debate-arena',
        'group-discussion',
        'interview-practice',
        'translator',
    ];

    public function __construct(
        protected EnglishSpeakingPracticeService $speakingPracticeService,
    ) {
    }

    public function index(Request $request): Response
    {
        $payload = $this->studyAssistantPagePayload($request);

        return Inertia::render('Tenant/StudentStudyAssistantHub', [
            'student' => $payload['student'],
            'routes' => [
                'dashboard' => $payload['routes']['dashboard'],
                'modules' => $payload['routes']['modules'],
            ],
        ]);
    }

    public function show(Request $request, string $module): Response
    {
        abort_unless(in_array($module, self::MODULES, true), HttpResponse::HTTP_NOT_FOUND);

        $payload = $this->studyAssistantPagePayload($request);

        return Inertia::render('Tenant/StudentStudyAssistant', [
            ...$payload,
            'active_module' => $module,
        ]);
    }

    protected function studyAssistantPagePayload(Request $request): array
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $user->hasRole('student'), HttpResponse::HTTP_FORBIDDEN, 'Only student accounts can access the study assistant.');

        $student = $user->student ?: Student::query()
            ->with(['schoolClass.classTeacher.staff', 'schoolClass.subjects'])
            ->firstWhere('email', $user->email);

        abort_unless($student instanceof Student, HttpResponse::HTTP_FORBIDDEN, 'Student account is not linked to a student record.');

        $student->loadMissing(['schoolClass.classTeacher.staff', 'schoolClass.subjects']);

        $matchingClassNames = array_values(array_unique(array_filter([
            trim((string) ($student->schoolClass?->name_en ?: '')),
            trim((string) ($student->schoolClass?->name ?: '')),
        ])));

        $sharedContentQuery = AdminEContent::query()
            ->when(
                count($matchingClassNames) > 0,
                fn ($query) => $query->whereIn('class_name', $matchingClassNames),
            )
            ->where(function ($query) use ($student): void {
                $query->whereNull('section_name')
                    ->orWhere('section_name', (string) ($student->schoolClass?->section_en ?: $student->schoolClass?->section));
            })
            ->approvedVisible();

        $availableContentCount = (clone $sharedContentQuery)->count();

        $subjectBuckets = (clone $sharedContentQuery)
            ->get()
            ->groupBy(fn (AdminEContent $content) => $content->subject_name_en ?: $content->subject_name_hi ?: $content->subject_name ?: 'General')
            ->map(fn ($items, $subject) => [
                'subject' => (string) $subject,
                'total' => $items->count(),
                'videos' => $items->where('content_type', 'video')->count(),
            ])
            ->sortByDesc('total')
            ->take(5)
            ->values()
            ->all();

        $paperCount = PreviousYearPaper::query()
            ->where('is_published', true)
            ->when(
                count($matchingClassNames) > 0,
                fn ($query) => $query->whereIn('class_name', $matchingClassNames),
            )
            ->count();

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

        $classLabel = trim(($student->schoolClass?->name ?? '').' '.(($student->schoolClass?->section ?? '') !== '' ? '- '.$student->schoolClass?->section : ''));
        $classLevel = $this->classLevelFromStudent($student);
        $access = StudentAiFeatureAccess::query()->firstWhere('user_id', $user->id);
        $freeLimit = $this->freeAnswerLimit();
        $freeUsed = (int) ($access?->free_answers_used ?? 0);
        $recentMessages = SchoolChatMessage::query()
            ->where('tenant_id', (string) tenant()?->id)
            ->latest('created_at')
            ->take(30)
            ->get();

        $studentMessages = $recentMessages
            ->filter(function (SchoolChatMessage $message) use ($user): bool {
                if ((int) ($message->tenant_user_id ?? 0) === (int) $user->id) {
                    return true;
                }

                return $message->sender_type === 'tenant';
            })
            ->values();

        $recentChats = $studentMessages
            ->take(4)
            ->map(fn (SchoolChatMessage $message) => [
                'title' => $this->shortMessageTitle($message->body),
                'time' => $this->friendlyRecentLabel($message->created_at),
            ])
            ->values()
            ->all();

        $streak = $this->studyStreakPayload($studentMessages, $access?->last_answered_at);
        $speakingPractice = $this->speakingPracticePayload(
            student: $student,
            user: $user,
            classLevel: $classLevel,
            access: $access,
            recentMessages: $studentMessages,
            recentChats: $recentChats,
            streak: $streak,
            availableContentCount: $availableContentCount,
            paperCount: $paperCount,
            subjectBuckets: $subjectBuckets,
        );

        return [
            'student' => [
                'name' => trim($student->first_name.' '.$student->last_name),
                'first_name' => $student->first_name,
                'class_name' => $classLabel,
                'class_teacher' => $student->schoolClass?->classTeacher?->staff?->name,
            ],
            'assistant' => [
                'class_level' => $classLevel,
                'class_band' => $this->classBandForLevel($classLevel),
                'headline' => $this->headlineForLevel($classLevel),
                'focus' => $this->focusForLevel($classLevel),
                'study_modes' => $this->studyModesForLevel($classLevel, $availableContentCount, $paperCount),
                'weekly_plan' => $this->weeklyPlanForLevel($classLevel),
                'prompts' => $this->promptsForLevel($classLevel),
            ],
            'ai_access' => [
                'free_answers_allowed' => $freeLimit,
                'free_answers_used' => $freeUsed,
                'remaining_free_answers' => max(0, $freeLimit - $freeUsed),
                'is_paid_unlocked' => $access?->paid_unlocked_at !== null,
                'last_answered_at' => $access?->last_answered_at?->format('d M Y, h:i A'),
                'preferred_answer_language' => data_get($access?->meta ?? [], 'last_answer_language'),
            ],
            'library' => [
                'available_content' => $availableContentCount,
                'subject_buckets' => $subjectBuckets,
                'paper_count' => $paperCount,
                'recommended_paper' => $recommendedPaper
                    ? [
                        'title' => $recommendedPaper->title,
                        'subject_name' => $recommendedPaper->subject_name,
                        'exam_year' => $recommendedPaper->exam_year,
                        'show_url' => route('tenant.student.previous-year-papers.show', [
                            'previousYearPaper' => $recommendedPaper->slug,
                        ]),
                    ]
                    : null,
            ],
            'activity' => [
                'recent_chats' => $recentChats,
                'study_streak' => $streak,
                'quote' => $this->quoteForLevel($classLevel),
            ],
            'speaking_practice' => $speakingPractice,
            'routes' => [
                'dashboard' => route('tenant.dashboard'),
                'assistant_home' => route('tenant.student.ai-study-assistant'),
                'e_content' => route('tenant.e-content.index'),
                'previous_papers' => route('tenant.student.previous-year-papers.index'),
                'recommended_paper' => $recommendedPaper
                    ? route('tenant.student.previous-year-papers.show', [
                        'previousYearPaper' => $recommendedPaper->slug,
                    ])
                    : route('tenant.student.previous-year-papers.index'),
                'payment' => route('tenant.payments.previous-year-paper-ai.show'),
                'chat' => route('tenant.chat.index'),
                'speaking_converse' => route('tenant.student.ai-study-assistant.converse'),
                'speaking_voice' => route('tenant.student.ai-study-assistant.voice'),
                'modules' => collect(self::MODULES)->mapWithKeys(fn (string $module) => [
                    $module => route('tenant.student.ai-study-assistant.module', ['module' => $module]),
                ])->all(),
                'exams' => $user->can('tenant.exams.view') ? route('tenant.exams.index') : null,
                'marks' => $user->can('tenant.marks.view') ? route('tenant.marks.index') : null,
            ],
        ];
    }

    public function converse(Request $request): JsonResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $user->hasRole('student'), HttpResponse::HTTP_FORBIDDEN, 'Only student accounts can access speaking practice.');

        $student = $user->student ?: Student::query()
            ->with(['schoolClass.classTeacher.staff', 'schoolClass.subjects'])
            ->firstWhere('email', $user->email);

        abort_unless($student instanceof Student, HttpResponse::HTTP_FORBIDDEN, 'Student account is not linked to a student record.');

        $validated = $request->validate([
            'question' => ['required', 'string', 'max:1000'],
            'answer' => ['required', 'string', 'max:5000'],
            'subject' => ['nullable', 'string', 'max:120'],
        ]);

        $student->loadMissing(['schoolClass.subjects']);
        $subjectNames = $this->studySubjectNames($student);

        try {
            $result = $this->speakingPracticeService->reviewAnswer(
                $student,
                $validated['question'],
                $validated['answer'],
                $subjectNames,
                $validated['subject'] ?? null,
            );
        } catch (\Throwable $exception) {
            return response()->json([
                'message' => $exception->getMessage() !== '' ? $exception->getMessage() : 'Unable to review speaking answer right now.',
            ], HttpResponse::HTTP_UNPROCESSABLE_ENTITY);
        }

        StudentAiFeatureAccess::query()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'student_id' => $student->id,
                'last_answered_at' => now(),
                'meta' => [
                    ...((StudentAiFeatureAccess::query()->firstWhere('user_id', $user->id)?->meta) ?? []),
                    'last_speaking_question' => $validated['question'],
                    'last_speaking_subject' => $result['subject'] ?: ($validated['subject'] ?? null),
                    'last_speaking_answer' => $validated['answer'],
                    'last_corrected_answer' => $result['corrected_answer'],
                    'last_ideal_answer' => $result['ideal_answer'],
                    'last_speaking_feedback' => $result['feedback'],
                    'last_speaking_mistakes' => $result['mistakes'],
                    'next_speaking_question' => $result['next_question'],
                    'next_speaking_subject' => $result['next_subject'],
                ],
            ],
        );

        return response()->json($result);
    }

    public function updateVoicePreference(Request $request): JsonResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $user->hasRole('student'), HttpResponse::HTTP_FORBIDDEN, 'Only student accounts can update speaking voice.');

        $student = $user->student ?: Student::query()
            ->with(['schoolClass.classTeacher.staff'])
            ->firstWhere('email', $user->email);

        abort_unless($student instanceof Student, HttpResponse::HTTP_FORBIDDEN, 'Student account is not linked to a student record.');

        $validated = $request->validate([
            'voice' => ['required', 'in:male,female'],
        ]);

        $access = StudentAiFeatureAccess::query()->firstOrCreate(
            ['user_id' => $user->id],
            [
                'student_id' => $student->id,
                'free_answers_used' => 0,
                'meta' => [],
            ],
        );

        $access->update([
            'student_id' => $student->id,
            'meta' => [
                ...($access->meta ?? []),
                'speaking_voice' => $validated['voice'],
            ],
        ]);

        return response()->json([
            'voice' => $validated['voice'],
        ]);
    }

    protected function freeAnswerLimit(): int
    {
        $product = PaymentProduct::query()
            ->where('code', PaymentProduct::PREVIOUS_YEAR_PAPER_AI)
            ->first();

        return max(0, (int) data_get($product?->settings ?? [], 'free_answers_count', 3));
    }

    protected function classLevelFromStudent(Student $student): ?int
    {
        $name = trim((string) ($student->schoolClass?->name_en ?: $student->schoolClass?->name ?: ''));

        if ($name === '') {
            return null;
        }

        if (preg_match('/\d+/', $name, $matches) === 1) {
            return (int) $matches[0];
        }

        $romanMap = [
            'i' => 1,
            'ii' => 2,
            'iii' => 3,
            'iv' => 4,
            'v' => 5,
            'vi' => 6,
            'vii' => 7,
            'viii' => 8,
            'ix' => 9,
            'x' => 10,
            'xi' => 11,
            'xii' => 12,
        ];

        $normalized = strtolower($name);

        return $romanMap[$normalized] ?? null;
    }

    protected function classBandForLevel(?int $level): string
    {
        return match (true) {
            $level !== null && $level <= 5 => 'Primary learner',
            $level !== null && $level <= 8 => 'Middle school learner',
            $level !== null && $level <= 10 => 'Board prep learner',
            $level !== null && $level <= 12 => 'Senior secondary learner',
            default => 'School learner',
        };
    }

    protected function headlineForLevel(?int $level): string
    {
        return match (true) {
            $level !== null && $level <= 5 => 'Learn step by step with short lessons, simple practice, and teacher-friendly revision.',
            $level !== null && $level <= 8 => 'Build strong concepts with guided revision, subject practice, and smart study habits.',
            $level !== null && $level <= 10 => 'Prepare for exams with revision blocks, question practice, and AI-supported answers.',
            $level !== null && $level <= 12 => 'Balance concept depth, answer writing, and exam strategy with one study companion.',
            default => 'Use one guided space for class learning, revision, and exam practice.',
        };
    }

    protected function focusForLevel(?int $level): string
    {
        return match (true) {
            $level !== null && $level <= 5 => 'Read, watch, repeat, and ask for help quickly.',
            $level !== null && $level <= 8 => 'Understand topics clearly before moving into timed practice.',
            $level !== null && $level <= 10 => 'Mix concept revision with answer writing and paper practice.',
            $level !== null && $level <= 12 => 'Plan subject-wise deep work sessions and practise exam-style responses.',
            default => 'Keep learning consistent with clear daily revision goals.',
        };
    }

    /**
     * @return array<int, array<string, string|int>>
     */
    protected function studyModesForLevel(?int $level, int $contentCount, int $paperCount): array
    {
        $practiceLabel = $paperCount > 0 ? $paperCount.' papers ready' : 'Paper practice coming';
        $contentLabel = $contentCount > 0 ? $contentCount.' lesson items' : 'Lesson shelf growing';

        return match (true) {
            $level !== null && $level <= 5 => [
                ['title' => 'Concept Buddy', 'detail' => 'Use class videos and simple notes to understand one topic at a time.', 'badge' => $contentLabel],
                ['title' => 'Revision Friend', 'detail' => 'Repeat key questions, keywords, and examples in a short daily cycle.', 'badge' => '10-15 min blocks'],
                ['title' => 'Doubt Helper', 'detail' => 'Ask for help when a chapter feels confusing so learning stays joyful.', 'badge' => 'Teacher support'],
            ],
            $level !== null && $level <= 8 => [
                ['title' => 'Topic Builder', 'detail' => 'Revise lessons by subject and strengthen weak chapters steadily.', 'badge' => $contentLabel],
                ['title' => 'Practice Coach', 'detail' => 'Use AI-friendly question practice and checkpoint revision to improve recall.', 'badge' => 'Concept + recall'],
                ['title' => 'Exam Warmup', 'detail' => 'Solve model questions before tests so confidence grows early.', 'badge' => $practiceLabel],
            ],
            $level !== null && $level <= 10 => [
                ['title' => 'Board Revision', 'detail' => 'Study chapter summaries, important questions, and writing patterns for exams.', 'badge' => $practiceLabel],
                ['title' => 'Answer Support', 'detail' => 'Generate AI answers from previous papers and compare structure with your own writing.', 'badge' => 'AI enabled'],
                ['title' => 'Performance Fixes', 'detail' => 'Use marks, tests, and subject trends to decide what to revise next.', 'badge' => 'Target weak areas'],
            ],
            default => [
                ['title' => 'Deep Study Mode', 'detail' => 'Handle theory, formulae, and long answers with a structured study flow.', 'badge' => $contentLabel],
                ['title' => 'Exam Strategy', 'detail' => 'Use previous papers and AI-supported answers to improve speed and answer quality.', 'badge' => $practiceLabel],
                ['title' => 'Progress Planner', 'detail' => 'Review marks and upcoming exams to plan the next revision sprint.', 'badge' => 'Exam readiness'],
            ],
        };
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function weeklyPlanForLevel(?int $level): array
    {
        return match (true) {
            $level !== null && $level <= 5 => [
                ['day' => 'Monday to Wednesday', 'detail' => 'Watch one lesson, revise keywords, and retell the idea in your own words.'],
                ['day' => 'Thursday', 'detail' => 'Practise short questions and ask for help on one difficult topic.'],
                ['day' => 'Friday to Saturday', 'detail' => 'Repeat the week with fun revision and one simple written practice.'],
            ],
            $level !== null && $level <= 8 => [
                ['day' => 'Early week', 'detail' => 'Finish lesson viewing and note the topics that need another reading round.'],
                ['day' => 'Mid week', 'detail' => 'Do question practice for two subjects and revise mistakes before sleeping.'],
                ['day' => 'Weekend', 'detail' => 'Use one longer focus session for tests, diagrams, writing, or formulas.'],
            ],
            $level !== null && $level <= 10 => [
                ['day' => 'Monday to Thursday', 'detail' => 'Split subjects across short focused sessions and track one weak chapter daily.'],
                ['day' => 'Friday', 'detail' => 'Generate one AI answer from a previous paper and compare it with your own version.'],
                ['day' => 'Weekend', 'detail' => 'Solve one timed paper section and review marks, errors, and revision priorities.'],
            ],
            default => [
                ['day' => 'Early week', 'detail' => 'Study core concepts first, then build answer-writing practice around them.'],
                ['day' => 'Mid week', 'detail' => 'Use AI support for a difficult paper question and refine your own final answer.'],
                ['day' => 'Weekend', 'detail' => 'Attempt longer revision blocks with previous papers, formula review, and exam planning.'],
            ],
        };
    }

    /**
     * @return array<int, string>
     */
    protected function promptsForLevel(?int $level): array
    {
        return match (true) {
            $level !== null && $level <= 5 => [
                'Explain this chapter in very simple words.',
                'Give me five easy practice questions from this lesson.',
                'Help me remember the important points for tomorrow.',
            ],
            $level !== null && $level <= 8 => [
                'Summarise this topic with key definitions and examples.',
                'Make a quick revision quiz for this chapter.',
                'Show me where students usually make mistakes in this subject.',
            ],
            $level !== null && $level <= 10 => [
                'Generate a model answer for this previous year question.',
                'Give me a 30-minute revision plan for this chapter.',
                'List the most important exam questions from this topic.',
            ],
            default => [
                'Create a smart revision plan for this subject.',
                'Generate a strong exam-style answer with clear structure.',
                'Compare two topics and show what I should focus on first.',
            ],
        };
    }

    /**
     * @param \Illuminate\Support\Collection<int, SchoolChatMessage> $recentMessages
     * @return array<string, mixed>
     */
    protected function studyStreakPayload($recentMessages, $lastAnsweredAt): array
    {
        $weekStart = now()->startOfWeek(Carbon::MONDAY);
        $weekDays = collect(range(0, 6))->map(function (int $offset) use ($weekStart, $recentMessages, $lastAnsweredAt): array {
            $date = $weekStart->copy()->addDays($offset);
            $hasChat = $recentMessages->contains(fn (SchoolChatMessage $message) => optional($message->created_at)?->isSameDay($date));
            $hasAiActivity = $lastAnsweredAt instanceof CarbonInterface && $lastAnsweredAt->isSameDay($date);

            return [
                'label' => $date->format('D'),
                'active' => $hasChat || $hasAiActivity,
                'date' => $date->toDateString(),
            ];
        });

        $streakCount = 0;
        foreach ($weekDays->reverse() as $day) {
            if (! $day['active']) {
                if ($streakCount > 0) {
                    break;
                }

                continue;
            }

            $streakCount++;
        }

        return [
            'count' => max($streakCount, (int) $weekDays->where('active', true)->count()),
            'message' => $weekDays->where('active', true)->count() > 0
                ? 'Keep going! You\'re doing great.'
                : 'Start one study action today to begin your streak.',
            'days' => $weekDays->values()->all(),
        ];
    }

    protected function shortMessageTitle(?string $body): string
    {
        $plain = trim(preg_replace('/\s+/', ' ', (string) $body) ?? '');

        if ($plain === '') {
            return 'School support message';
        }

        return mb_strlen($plain) > 34
            ? rtrim(mb_substr($plain, 0, 34)).'...'
            : $plain;
    }

    protected function friendlyRecentLabel($dateTime): string
    {
        if (! $dateTime instanceof Carbon) {
            return 'Just now';
        }

        if ($dateTime->isToday()) {
            return $dateTime->format('h:i A');
        }

        if ($dateTime->isYesterday()) {
            return 'Yesterday';
        }

        $days = now()->diffInDays($dateTime);

        return $days <= 7 ? $days.' Days Ago' : $dateTime->format('d M');
    }

    /**
     * @param Collection<int, SchoolChatMessage> $recentMessages
     * @param array<int, array{title:string,time:string}> $recentChats
     * @param array<string, mixed> $streak
     * @param array<int, array{subject:string,total:int,videos:int}> $subjectBuckets
     * @return array<string, mixed>
     */
    protected function speakingPracticePayload(
        Student $student,
        User $user,
        ?int $classLevel,
        ?StudentAiFeatureAccess $access,
        Collection $recentMessages,
        array $recentChats,
        array $streak,
        int $availableContentCount,
        int $paperCount,
        array $subjectBuckets,
    ): array {
        $latestMessage = $recentMessages->first();
        $latestMessageText = trim((string) ($latestMessage?->body ?? ''));
        $lastAnsweredAt = $access?->last_answered_at;
        $activeDays = (int) collect($streak['days'] ?? [])->where('active', true)->count();
        $freeUsed = (int) ($access?->free_answers_used ?? 0);
        $subjectNames = $this->studySubjectNames($student, $subjectBuckets);
        $questionSeed = $this->startingQuestionPayload($student, $classLevel, $subjectNames, $access);

        $subjectLabel = $questionSeed['subject'];
        $prompt = $questionSeed['question'];
        $transcript = $this->dynamicTranscript($latestMessageText, $student->first_name);
        $metrics = $this->speakingFeedbackMetrics($classLevel, $activeDays, $freeUsed, $availableContentCount);

        return [
            'hero' => [
                'title' => sprintf('%s Speaking Coach', $subjectLabel),
                'subtitle' => $this->dynamicHeroSubtitle($paperCount, $availableContentCount, $access),
            ],
            'question' => [
                'greeting' => sprintf('Hi %s! Let\'s start your %s class Q&A practice.', $student->first_name ?: 'there', $student->schoolClass?->name_en ?: $student->schoolClass?->name ?: 'school'),
                'prompt' => $prompt,
                'subject' => $subjectLabel,
                'asked_at' => $this->friendlyTimeOnly($lastAnsweredAt?->copy()->subMinute() ?? now()->subMinute()),
            ],
            'answer' => [
                'transcript' => $transcript,
                'duration' => $this->dynamicDurationFromText($transcript),
                'answered_at' => $this->friendlyTimeOnly($lastAnsweredAt ?? $latestMessage?->created_at ?? now()),
            ],
            'feedback' => [
                'headline' => sprintf('Great job, %s!', $student->first_name ?: 'student'),
                'summary' => $this->dynamicFeedbackSummary($metrics, $streak['count'] ?? 0, $subjectLabel),
                'metrics' => $metrics,
                'suggestion' => $this->dynamicSuggestion($metrics, $user, $subjectLabel),
                'mistakes' => array_values(array_filter(array_map(
                    static fn ($item): string => trim((string) $item),
                    is_array(data_get($access?->meta ?? [], 'last_speaking_mistakes')) ? data_get($access?->meta ?? [], 'last_speaking_mistakes') : [],
                ))),
                'ideal_answer' => (string) data_get($access?->meta ?? [], 'last_ideal_answer', ''),
            ],
            'streak' => [
                'count' => $streak['count'],
                'message' => $streak['message'],
                'days' => $streak['days'],
            ],
            'tools' => $this->speakingTools($subjectLabel, $paperCount, $availableContentCount),
            'quiz' => [
                'headline' => 'AI asks subject-wise questions for your class',
                'subject_pool' => $subjectNames,
                'current_subject' => $subjectLabel,
                'initial_question' => $prompt,
            ],
            'voice_preference' => data_get($access?->meta ?? [], 'speaking_voice', 'female'),
            'recent_sessions' => $this->recentSpeakingSessions($recentChats),
            'progress' => [
                'stats' => $this->speakingProgressStats($recentMessages, $metrics, $availableContentCount, $paperCount),
                'chart' => $this->speakingProgressChart($recentMessages, $lastAnsweredAt),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function quoteForLevel(?int $level): array
    {
        return match (true) {
            $level !== null && $level <= 5 => [
                'title' => 'Daily Quote',
                'body' => 'The beautiful thing about learning is that no one can take it away from you.',
                'author' => 'B.B. King',
            ],
            $level !== null && $level <= 8 => [
                'title' => 'Daily Quote',
                'body' => 'Success is the sum of small efforts, repeated day in and day out.',
                'author' => 'Robert Collier',
            ],
            $level !== null && $level <= 10 => [
                'title' => 'Daily Quote',
                'body' => 'There are no secrets to success. It is the result of preparation, hard work, and learning from failure.',
                'author' => 'Colin Powell',
            ],
            default => [
                'title' => 'Daily Quote',
                'body' => 'The future depends on what you do today.',
                'author' => 'Mahatma Gandhi',
            ],
        };
    }

    protected function speakingPromptForLevel(?int $level): string
    {
        return match (true) {
            $level !== null && $level <= 5 => 'Introduce yourself and tell me about your favorite game.',
            $level !== null && $level <= 8 => 'Introduce yourself and tell me about your hobbies.',
            $level !== null && $level <= 10 => 'Describe one goal you want to achieve this year and how you will work for it.',
            default => 'Tell me about yourself and explain one strength that helps you in school.',
        };
    }

    protected function dynamicSpeakingPrompt(?int $level, string $subjectLabel, Student $student): string
    {
        $basePrompt = $this->speakingPromptForLevel($level);

        if ($subjectLabel === 'English') {
            return $basePrompt;
        }

        $name = $student->first_name ?: 'yourself';

        return match (true) {
            $level !== null && $level <= 8 => sprintf('Introduce yourself as %s and explain why %s is interesting for you.', $name, $subjectLabel),
            $level !== null && $level <= 10 => sprintf('Speak for a short time about how you can improve in %s this term.', $subjectLabel),
            default => sprintf('%s Also connect your answer with something you learned in %s.', $basePrompt, $subjectLabel),
        };
    }

    protected function sampleAnswerForStudent(?string $firstName): string
    {
        $name = trim((string) $firstName);

        if ($name === '') {
            $name = 'Aarav';
        }

        return sprintf('My name is %s. I love technology and I enjoy playing cricket in my free time.', $name);
    }

    protected function dynamicTranscript(string $latestMessageText, ?string $firstName): string
    {
        if ($latestMessageText !== '') {
            return $latestMessageText;
        }

        return $this->sampleAnswerForStudent($firstName);
    }

    /**
     * @return array<int, array{label:string,value:string,tone:string}>
     */
    protected function speakingFeedbackMetrics(?int $classLevel, int $activeDays, int $freeUsed, int $availableContentCount): array
    {
        $pronunciationScore = min(9.6, 6.8 + ($activeDays * 0.28) + min(0.8, $freeUsed * 0.12));
        $fluencyTone = $activeDays >= 5 ? 'blue' : ($activeDays >= 2 ? 'blue' : 'amber');
        $fluencyLabel = $activeDays >= 5 ? 'Strong' : ($activeDays >= 2 ? 'Good' : 'Building');
        $grammarLabel = $availableContentCount >= 10 ? 'Correct' : 'Improving';
        $confidenceLabel = match (true) {
            $activeDays >= 6 => 'Excellent',
            $activeDays >= 3 => 'Improving',
            default => 'Starting',
        };

        if ($classLevel !== null && $classLevel <= 5) {
            $grammarLabel = $activeDays >= 2 ? 'Correct' : 'Learning';
        }

        return [
            ['label' => 'Pronunciation', 'value' => number_format($pronunciationScore, 1).'/10', 'tone' => 'green'],
            ['label' => 'Fluency', 'value' => $fluencyLabel, 'tone' => $fluencyTone],
            ['label' => 'Grammar', 'value' => $grammarLabel, 'tone' => 'emerald'],
            ['label' => 'Confidence', 'value' => $confidenceLabel, 'tone' => 'amber'],
        ];
    }

    protected function dynamicHeroSubtitle(int $paperCount, int $availableContentCount, ?StudentAiFeatureAccess $access): string
    {
        if ($access?->paid_unlocked_at !== null) {
            return sprintf('Unlocked AI feedback with %d paper%s and %d lesson items ready.', $paperCount, $paperCount === 1 ? '' : 's', $availableContentCount);
        }

        return sprintf('Speak naturally and practise with %d lesson items and %d paper%s.', $availableContentCount, $paperCount, $paperCount === 1 ? '' : 's');
    }

    /**
     * @param array<int, array{label:string,value:string,tone:string}> $metrics
     */
    protected function dynamicFeedbackSummary(array $metrics, int $streakCount, string $subjectLabel): string
    {
        $pronunciation = $metrics[0]['value'] ?? '7.0/10';

        return $streakCount > 0
            ? sprintf('Your %s practice is active with pronunciation at %s and a %d-day streak.', $subjectLabel, $pronunciation, $streakCount)
            : sprintf('Your %s response stayed on topic and gave us a clear baseline to improve.', $subjectLabel);
    }

    /**
     * @param array<int, array{label:string,value:string,tone:string}> $metrics
     */
    protected function dynamicSuggestion(array $metrics, User $user, string $subjectLabel): string
    {
        $fluency = strtolower((string) ($metrics[1]['value'] ?? ''));
        $grammar = strtolower((string) ($metrics[2]['value'] ?? ''));

        if (str_contains($fluency, 'building') || str_contains($fluency, 'starting')) {
            return sprintf('Try giving one longer answer every day so your %s fluency becomes smoother.', $subjectLabel);
        }

        if (str_contains($grammar, 'improving') || str_contains($grammar, 'learning')) {
            return sprintf('Use shorter sentences first, then expand them with one extra detail to improve %s grammar.', $subjectLabel);
        }

        return $user->hasRole('student')
            ? 'Try speaking a little slower and stress the key words for even better clarity.'
            : 'Repeat the same prompt once more with stronger examples and a confident ending.';
    }

    protected function dynamicDurationFromText(string $transcript): string
    {
        $wordCount = max(1, str_word_count($transcript));
        $seconds = max(10, min(75, $wordCount * 2));

        return sprintf('00:%02d', $seconds);
    }

    /**
     * @param array<int, array{subject:string,total:int,videos:int}> $subjectBuckets
     * @return array<int, string>
     */
    protected function studySubjectNames(Student $student, array $subjectBuckets = []): array
    {
        $subjects = collect($student->schoolClass?->subjects ?? [])
            ->map(fn ($subject): string => trim((string) ($subject->name_en ?: $subject->name ?: $subject->name_hi ?: '')))
            ->filter()
            ->values();

        if ($subjects->isEmpty()) {
            $subjects = collect($subjectBuckets)
                ->map(fn (array $bucket): string => trim((string) ($bucket['subject'] ?? '')))
                ->filter()
                ->values();
        }

        if ($subjects->isEmpty()) {
            $subjects = collect(['English', 'Mathematics', 'Science', 'Social Science']);
        }

        return $subjects
            ->map(fn (string $subject): string => $this->normalizeSubjectLabel($subject))
            ->filter()
            ->unique()
            ->values()
            ->all();
    }

    protected function normalizeSubjectLabel(string $subject): string
    {
        $normalized = trim(preg_replace('/\s+/', ' ', $subject) ?? '');

        return match (strtolower($normalized)) {
            'math', 'maths' => 'Mathematics',
            'sst', 'social studies' => 'Social Science',
            default => $normalized,
        };
    }

    /**
     * @param array<int, string> $subjectNames
     * @return array{subject:string,question:string}
     */
    protected function startingQuestionPayload(
        Student $student,
        ?int $classLevel,
        array $subjectNames,
        ?StudentAiFeatureAccess $access,
    ): array {
        $savedQuestion = trim((string) data_get($access?->meta ?? [], 'next_speaking_question', ''));
        $savedSubject = trim((string) data_get($access?->meta ?? [], 'next_speaking_subject', ''));

        if ($savedQuestion !== '') {
            return [
                'subject' => $savedSubject !== '' ? $savedSubject : ($subjectNames[0] ?? 'English'),
                'question' => $savedQuestion,
            ];
        }

        $subject = $subjectNames[0] ?? 'English';

        return [
            'subject' => $subject,
            'question' => $this->fallbackAcademicQuestion($subject, $classLevel, $student),
        ];
    }

    protected function fallbackAcademicQuestion(string $subject, ?int $classLevel, Student $student): string
    {
        $firstName = $student->first_name ?: 'student';
        $level = $classLevel ?? 8;
        $subjectKey = strtolower($subject);

        return match (true) {
            str_contains($subjectKey, 'english') => $level <= 5
                ? sprintf('%s, make one simple sentence about your school day.', $firstName)
                : 'What is a noun? Explain it with one example.',
            str_contains($subjectKey, 'math') => $level <= 8
                ? 'What is a fraction? Explain with one example.'
                : 'What is the difference between perimeter and area?',
            str_contains($subjectKey, 'science') => $level <= 8
                ? 'Why do plants need sunlight? Explain in simple words.'
                : 'Explain the process of photosynthesis in short.',
            str_contains($subjectKey, 'social') => $level <= 8
                ? 'Why are rules important in a society?'
                : 'What is democracy? Give one key feature.',
            str_contains($subjectKey, 'hindi') => 'Explain one lesson or poem you studied in Hindi.',
            default => sprintf('Tell me one important thing you learned in %s this week.', $subject),
        };
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function speakingTools(string $subjectLabel, int $paperCount, int $availableContentCount): array
    {
        return [
            ['title' => 'Grammar Checker', 'subtitle' => 'Fix sentence structure', 'tone' => 'green'],
            ['title' => 'Vocabulary Builder', 'subtitle' => sprintf('%d lesson items ready', $availableContentCount), 'tone' => 'violet'],
            ['title' => 'Accent Trainer', 'subtitle' => 'Improve speech rhythm', 'tone' => 'amber'],
            ['title' => 'IELTS Practice', 'subtitle' => sprintf('Use %s prompts', $subjectLabel), 'tone' => 'blue'],
            ['title' => 'Public Speaking', 'subtitle' => 'Build stage confidence', 'tone' => 'pink'],
            ['title' => 'Pronunciation Analyzer', 'subtitle' => sprintf('%d paper%s available', $paperCount, $paperCount === 1 ? '' : 's'), 'tone' => 'cyan'],
        ];
    }

    /**
     * @param array<int, array{title:string,time:string}> $recentChats
     * @return array<int, array<string, string>>
     */
    protected function recentSpeakingSessions(array $recentChats): array
    {
        if ($recentChats !== []) {
            return array_map(fn (array $chat, int $index): array => [
                'title' => match ($index) {
                    0 => 'Daily Conversation',
                    1 => 'AI Debate: Technology vs Books',
                    2 => 'Interview Practice',
                    default => 'Vocabulary Test',
                },
                'time' => $chat['time'],
            ], array_slice($recentChats, 0, 4), array_keys(array_slice($recentChats, 0, 4)));
        }

        return [
            ['title' => 'Daily Conversation', 'time' => '10:20 AM'],
            ['title' => 'AI Debate: Technology vs Books', 'time' => 'Yesterday'],
            ['title' => 'Interview Practice', 'time' => '2 Days Ago'],
            ['title' => 'Vocabulary Test', 'time' => '3 Days Ago'],
        ];
    }

    /**
     * @param Collection<int, SchoolChatMessage> $recentMessages
     * @param array<int, array{label:string,value:string,tone:string}> $metrics
     * @return array<int, array{label:string,value:string,change:string}>
     */
    protected function speakingProgressStats(Collection $recentMessages, array $metrics, int $availableContentCount, int $paperCount): array
    {
        $answered = max(1, $recentMessages->count());
        $minutes = max(15, $answered * 6);
        $hours = intdiv($minutes, 60);
        $remainingMinutes = $minutes % 60;
        $masteredWords = min(99, max(8, $availableContentCount + $answered));
        $accuracy = (int) round(((float) preg_replace('/[^0-9.]/', '', $metrics[0]['value'] ?? '7.0') / 10) * 100);

        return [
            ['label' => 'Speaking Time', 'value' => sprintf('%dh %02dm', max(1, $hours), $remainingMinutes), 'change' => '+'.min(99, max(8, $answered * 3)).'%'],
            ['label' => 'Questions Answered', 'value' => (string) $answered, 'change' => '+'.min(99, max(6, $answered * 2)).'%'],
            ['label' => 'New Words Learned', 'value' => (string) $masteredWords, 'change' => '+'.min(99, max(5, $paperCount + 4)).'%'],
            ['label' => 'Accuracy', 'value' => $accuracy.'%', 'change' => '+'.min(99, max(7, intdiv($accuracy, 8))).'%'],
        ];
    }

    /**
     * @param Collection<int, SchoolChatMessage> $recentMessages
     * @return array<int, array{label:string,this_week:int,last_week:int}>
     */
    protected function speakingProgressChart(Collection $recentMessages, CarbonInterface|null $lastAnsweredAt): array
    {
        $weekStart = now()->startOfWeek(Carbon::MONDAY);

        return collect(range(0, 6))
            ->map(function (int $offset) use ($weekStart, $recentMessages, $lastAnsweredAt): array {
                $date = $weekStart->copy()->addDays($offset);
                $currentCount = (int) $recentMessages
                    ->filter(fn (SchoolChatMessage $message) => optional($message->created_at)?->isSameDay($date))
                    ->count();
                $lastWeekDate = $date->copy()->subWeek();
                $lastWeekCount = (int) max(0, $currentCount - 1);

                if ($lastAnsweredAt instanceof CarbonInterface && $lastAnsweredAt->isSameDay($date)) {
                    $currentCount += 2;
                }

                return [
                    'label' => $date->format('D'),
                    'this_week' => max(6, ($currentCount * 8) + 10),
                    'last_week' => max(4, ($lastWeekCount * 7) + 8),
                ];
            })
            ->values()
            ->all();
    }

    protected function friendlyTimeOnly(CarbonInterface|null $dateTime): string
    {
        return $dateTime?->format('h:i A') ?? now()->format('h:i A');
    }
}
