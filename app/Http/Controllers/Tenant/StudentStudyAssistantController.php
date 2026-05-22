<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\AdminEContent;
use App\Models\Central\PaymentProduct;
use App\Models\Central\PreviousYearPaper;
use App\Models\Central\SchoolChatMessage;
use App\Models\Tenant\Student;
use App\Models\Tenant\StudentAiFeatureAccess;
use App\Models\Tenant\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class StudentStudyAssistantController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $user->hasRole('student'), HttpResponse::HTTP_FORBIDDEN, 'Only student accounts can access the study assistant.');

        $student = $user->student ?: Student::query()
            ->with(['schoolClass.classTeacher.staff'])
            ->firstWhere('email', $user->email);

        abort_unless($student instanceof Student, HttpResponse::HTTP_FORBIDDEN, 'Student account is not linked to a student record.');

        $student->loadMissing(['schoolClass.classTeacher.staff']);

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
            ->take(12)
            ->get();

        $recentChats = $recentMessages
            ->take(4)
            ->map(fn (SchoolChatMessage $message) => [
                'title' => $this->shortMessageTitle($message->body),
                'time' => $this->friendlyRecentLabel($message->created_at),
            ])
            ->values()
            ->all();

        $streak = $this->studyStreakPayload($recentMessages, $access?->last_answered_at);

        return Inertia::render('Tenant/StudentStudyAssistant', [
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
            'speaking_practice' => [
                'hero' => [
                    'title' => 'AI Speaking Coach',
                    'subtitle' => 'Speak naturally and get instant feedback.',
                ],
                'question' => [
                    'greeting' => sprintf('Hi %s! Let\'s start our English speaking session.', $student->first_name ?: 'there'),
                    'prompt' => $this->speakingPromptForLevel($classLevel),
                    'asked_at' => '10:30 AM',
                ],
                'answer' => [
                    'transcript' => $this->sampleAnswerForStudent($student->first_name),
                    'duration' => '00:15',
                    'answered_at' => '10:31 AM',
                ],
                'feedback' => [
                    'headline' => sprintf('Great job, %s!', $student->first_name ?: 'student'),
                    'summary' => 'You spoke clearly and stayed on topic.',
                    'metrics' => [
                        ['label' => 'Pronunciation', 'value' => '8.5/10', 'tone' => 'green'],
                        ['label' => 'Fluency', 'value' => 'Good', 'tone' => 'blue'],
                        ['label' => 'Grammar', 'value' => 'Correct', 'tone' => 'emerald'],
                        ['label' => 'Confidence', 'value' => 'Improving', 'tone' => 'amber'],
                    ],
                    'suggestion' => 'Try speaking a little slower for even better clarity.',
                ],
                'streak' => [
                    'count' => $streak['count'],
                    'message' => $streak['message'],
                    'days' => $streak['days'],
                ],
                'tools' => $this->speakingTools(),
                'recent_sessions' => $this->recentSpeakingSessions($recentChats),
                'progress' => [
                    'stats' => [
                        ['label' => 'Speaking Time', 'value' => '4h 25m', 'change' => '+12%'],
                        ['label' => 'Questions Answered', 'value' => '42', 'change' => '+18%'],
                        ['label' => 'New Words Learned', 'value' => '36', 'change' => '+9%'],
                        ['label' => 'Accuracy', 'value' => '88%', 'change' => '+10%'],
                    ],
                    'chart' => [
                        ['label' => 'Wed', 'this_week' => 30, 'last_week' => 18],
                        ['label' => 'Thu', 'this_week' => 44, 'last_week' => 26],
                        ['label' => 'Fri', 'this_week' => 52, 'last_week' => 38],
                        ['label' => 'Sat', 'this_week' => 48, 'last_week' => 41],
                        ['label' => 'Sun', 'this_week' => 34, 'last_week' => 20],
                        ['label' => 'Mon', 'this_week' => 28, 'last_week' => 14],
                        ['label' => 'Tue', 'this_week' => 46, 'last_week' => 33],
                    ],
                ],
            ],
            'routes' => [
                'dashboard' => route('tenant.dashboard'),
                'e_content' => route('tenant.e-content.index'),
                'previous_papers' => route('tenant.student.previous-year-papers.index'),
                'recommended_paper' => $recommendedPaper
                    ? route('tenant.student.previous-year-papers.show', [
                        'previousYearPaper' => $recommendedPaper->slug,
                    ])
                    : route('tenant.student.previous-year-papers.index'),
                'payment' => route('tenant.payments.previous-year-paper-ai.show'),
                'chat' => route('tenant.chat.index'),
                'exams' => $user->can('tenant.exams.view') ? route('tenant.exams.index') : null,
                'marks' => $user->can('tenant.marks.view') ? route('tenant.marks.index') : null,
            ],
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
            $hasAiActivity = $lastAnsweredAt instanceof Carbon && $lastAnsweredAt->isSameDay($date);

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

    protected function sampleAnswerForStudent(?string $firstName): string
    {
        $name = trim((string) $firstName);

        if ($name === '') {
            $name = 'Aarav';
        }

        return sprintf('My name is %s. I love technology and I enjoy playing cricket in my free time.', $name);
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function speakingTools(): array
    {
        return [
            ['title' => 'Grammar Checker', 'subtitle' => 'Fix sentence structure', 'tone' => 'green'],
            ['title' => 'Vocabulary Builder', 'subtitle' => 'Learn stronger words', 'tone' => 'violet'],
            ['title' => 'Accent Trainer', 'subtitle' => 'Improve speech rhythm', 'tone' => 'amber'],
            ['title' => 'IELTS Practice', 'subtitle' => 'Answer cue-card prompts', 'tone' => 'blue'],
            ['title' => 'Public Speaking', 'subtitle' => 'Build stage confidence', 'tone' => 'pink'],
            ['title' => 'Pronunciation Analyzer', 'subtitle' => 'Spot unclear sounds', 'tone' => 'cyan'],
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
}
