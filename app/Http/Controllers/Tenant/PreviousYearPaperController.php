<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\PaymentProduct;
use App\Models\Central\PreviousYearPaper;
use App\Models\Tenant\Student;
use App\Models\Tenant\StudentAiFeatureAccess;
use App\Models\Tenant\User;
use App\Services\AI\PreviousYearPaperAnswerService;
use App\Support\SchoolThemeCatalog;
use App\Support\SchoolWebsiteData;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class PreviousYearPaperController extends Controller
{
    public function __construct(
        protected PreviousYearPaperAnswerService $answerService,
        protected SchoolWebsiteData $schoolWebsiteData,
    )
    {
    }

    public function index(Request $request): Response
    {
        return $this->renderIndexPage($request, 'tenant.website.previous-year-papers.show');
    }

    public function studentIndex(Request $request): Response
    {
        return $this->renderIndexPage($request, 'tenant.student.previous-year-papers.show');
    }

    public function show(Request $request, PreviousYearPaper $previousYearPaper): Response
    {
        return $this->renderShowPage(
            $request,
            $previousYearPaper,
            'tenant.website.previous-year-papers.show',
        );
    }

    public function studentShow(Request $request, PreviousYearPaper $previousYearPaper): Response
    {
        return $this->renderShowPage(
            $request,
            $previousYearPaper,
            'tenant.student.previous-year-papers.show',
        );
    }

    protected function renderIndexPage(Request $request, string $showRouteName): Response
    {
        $board = trim((string) $request->string('board')->toString());
        $portalMode = str_starts_with($showRouteName, 'tenant.student.')
            ? 'student'
            : 'public';
        $studentClassNames = $portalMode === 'student'
            ? $this->studentClassNames($request)
            : [];

        $papers = PreviousYearPaper::query()
            ->where('is_published', true)
            ->when($board !== '', fn ($query) => $query->where('board', $board))
            ->when(
                $portalMode === 'student' && count($studentClassNames) > 0,
                fn ($query) => $query->whereIn('class_name', $studentClassNames),
            )
            ->orderByDesc('exam_year')
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('tenant-website/previous-year-papers', array_merge(
            $this->baseWebsiteProps($request, 'Previous Year Papers', 'Browse board-wise and term-wise previous year papers with optional AI-generated answers for students.'),
            [
                'papers' => $papers->getCollection()
                    ->map(fn (PreviousYearPaper $paper) => $this->paperLibraryPayload($paper, $showRouteName))
                    ->all(),
                'portal_mode' => $portalMode,
                'selected_board' => $board,
                'pagination' => [
                    'current_page' => $papers->currentPage(),
                    'last_page' => $papers->lastPage(),
                    'per_page' => $papers->perPage(),
                    'total' => $papers->total(),
                    'from' => $papers->firstItem(),
                    'to' => $papers->lastItem(),
                    'links' => $papers->linkCollection()->map(fn ($link) => [
                        'url' => $link['url'],
                        'label' => html_entity_decode((string) $link['label']),
                        'active' => $link['active'],
                    ])->all(),
                ],
            ],
        ));
    }

    protected function renderShowPage(
        Request $request,
        PreviousYearPaper $previousYearPaper,
        string $showRouteName,
    ): Response
    {
        abort_unless($previousYearPaper->is_published, 404);
        $portalMode = str_starts_with($showRouteName, 'tenant.student.')
            ? 'student'
            : 'public';
        $studentClassNames = $portalMode === 'student'
            ? $this->studentClassNames($request)
            : [];

        if ($portalMode === 'student' && count($studentClassNames) > 0) {
            abort_unless(
                in_array($previousYearPaper->class_name, $studentClassNames, true),
                404,
            );
        }

        $studentAccess = $this->studentAccessPayload($request);
        $resolvedLanguage = $studentAccess['preferred_answer_language'] ?? $this->paperLanguageFallback($previousYearPaper);

        return Inertia::render('tenant-website/previous-year-paper-show', array_merge(
            $this->baseWebsiteProps($request, 'Previous Year Papers', 'Open a previous year paper and generate AI answers in the paper language or your chosen language.'),
            [
                'paper' => [
                    ...$this->paperCardPayload($previousYearPaper, $showRouteName),
                    'description' => $previousYearPaper->description,
                    'paper_text' => $previousYearPaper->paper_text,
                    'pdf_url' => $this->paperPdfUrl($previousYearPaper->pdf_file_path),
                ],
                'portal_mode' => $portalMode,
                'student_ai' => [
                    ...$studentAccess,
                    'default_answer_language' => $resolvedLanguage,
                    'generate_url' => route('tenant.previous-year-papers.answer', [
                        'previousYearPaper' => $previousYearPaper->slug,
                    ]),
                    'payment_url' => route('tenant.payments.previous-year-paper-ai.show'),
                ],
            ],
        ));
    }

    public function generateAnswer(Request $request, PreviousYearPaper $previousYearPaper): JsonResponse
    {
        abort_unless($previousYearPaper->is_published, 404);

        $user = $request->user('tenant');
        abort_unless($user instanceof User && $user->hasRole('student'), HttpResponse::HTTP_FORBIDDEN, 'Only student accounts can use AI answers.');

        $student = $this->resolveStudentForUser($user);
        abort_unless($student instanceof Student, HttpResponse::HTTP_FORBIDDEN, 'Student account is not linked to a student record.');

        $validated = $request->validate([
            'answer_language' => ['required', 'in:paper,english,hindi'],
        ]);

        $access = StudentAiFeatureAccess::query()->firstOrCreate(
            ['user_id' => $user->id],
            [
                'student_id' => $student->id,
                'free_answers_used' => 0,
                'meta' => [],
            ],
        );

        $freeLimit = $this->freeAnswerLimit();
        $isUnlocked = $access->paid_unlocked_at !== null;
        $remainingFree = max(0, $freeLimit - (int) $access->free_answers_used);

        if (! $isUnlocked && $remainingFree <= 0) {
            return response()->json([
                'requires_payment' => true,
                'message' => 'Free AI answer limit is over. Complete payment to continue.',
                'payment_url' => route('tenant.payments.previous-year-paper-ai.show'),
            ], HttpResponse::HTTP_PAYMENT_REQUIRED);
        }

        $result = $this->answerService->generateAnswers($previousYearPaper, $validated['answer_language']);

        if (! $isUnlocked) {
            $access->increment('free_answers_used');
            $access->refresh();
        }

        $access->update([
            'student_id' => $student->id,
            'last_answered_at' => now(),
            'meta' => array_filter([
                ...($access->meta ?? []),
                'last_paper_id' => $previousYearPaper->id,
                'last_answer_language' => $result['language'],
                'last_model' => $result['model'],
            ]),
        ]);

        return response()->json([
            'answer' => $result['answer'],
            'language' => $result['language'],
            'remaining_free_answers' => max(0, $freeLimit - (int) $access->free_answers_used),
            'is_paid_unlocked' => $access->paid_unlocked_at !== null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    protected function paperCardPayload(
        PreviousYearPaper $paper,
        string $showRouteName = 'tenant.website.previous-year-papers.show',
    ): array
    {
        return [
            'id' => $paper->id,
            'title' => $paper->title,
            'slug' => $paper->slug,
            'board' => $paper->board,
            'exam_year' => $paper->exam_year,
            'exam_session' => $paper->exam_session,
            'language' => $paper->language,
            'class_name' => $paper->class_name,
            'subject_name' => $paper->subject_name,
            'show_url' => route($showRouteName, [
                'previousYearPaper' => $paper->slug,
            ]),
            'answer_url' => route('tenant.previous-year-papers.answer', [
                'previousYearPaper' => $paper->slug,
            ]),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function paperLibraryPayload(
        PreviousYearPaper $paper,
        string $showRouteName = 'tenant.website.previous-year-papers.show',
    ): array
    {
        return [
            ...$this->paperCardPayload($paper, $showRouteName),
            'description' => $paper->description,
            'paper_text' => $paper->paper_text,
            'pdf_url' => $this->paperPdfUrl($paper->pdf_file_path),
        ];
    }

    protected function paperPdfUrl(?string $path): ?string
    {
        if ($path === null || trim($path) === '') {
            return null;
        }

        if (filter_var($path, FILTER_VALIDATE_URL)) {
            return $path;
        }

        return asset('storage/'.ltrim($path, '/'));
    }

    /**
     * @return array<string, mixed>
     */
    protected function studentAccessPayload(Request $request): array
    {
        $user = $request->user('tenant');
        $freeLimit = $this->freeAnswerLimit();

        if (! $user instanceof User || ! $user->hasRole('student')) {
            return [
                'can_use_ai' => false,
                'is_logged_in' => $user !== null,
                'is_student' => false,
                'free_answers_allowed' => $freeLimit,
                'free_answers_used' => 0,
                'remaining_free_answers' => $freeLimit,
                'is_paid_unlocked' => false,
                'preferred_answer_language' => null,
            ];
        }

        $student = $this->resolveStudentForUser($user);
        $access = StudentAiFeatureAccess::query()->firstWhere('user_id', $user->id);
        $used = (int) ($access?->free_answers_used ?? 0);

        return [
            'can_use_ai' => $student instanceof Student,
            'is_logged_in' => true,
            'is_student' => true,
            'free_answers_allowed' => $freeLimit,
            'free_answers_used' => $used,
            'remaining_free_answers' => max(0, $freeLimit - $used),
            'is_paid_unlocked' => $access?->paid_unlocked_at !== null,
            'preferred_answer_language' => data_get($access?->meta ?? [], 'last_answer_language'),
        ];
    }

    protected function freeAnswerLimit(): int
    {
        $product = PaymentProduct::query()
            ->where('code', PaymentProduct::PREVIOUS_YEAR_PAPER_AI)
            ->first();

        return max(0, (int) data_get($product?->settings ?? [], 'free_answers_count', 3));
    }

    protected function paperLanguageFallback(PreviousYearPaper $paper): string
    {
        return $paper->language === 'hindi' ? 'hindi' : 'english';
    }

    protected function resolveStudentForUser(User $user): ?Student
    {
        return $user->student ?: Student::query()->firstWhere('email', $user->email);
    }

    /**
     * @return array<int, string>
     */
    protected function studentClassNames(Request $request): array
    {
        $user = $request->user('tenant');

        if (! $user instanceof User || ! $user->hasRole('student')) {
            return [];
        }

        $student = $this->resolveStudentForUser($user);

        if (! $student instanceof Student) {
            return [];
        }

        $student->loadMissing('schoolClass');

        return array_values(array_filter([
            trim((string) ($student->schoolClass?->name_en ?: '')),
            trim((string) ($student->schoolClass?->name ?: '')),
        ]));
    }

    /**
     * @return array<string, mixed>
     */
    protected function baseWebsiteProps(Request $request, string $pageName, string $description): array
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $host = $request->getHost();
        $website = $this->schoolWebsiteData->buildWebsite($host, $tenant);
        $previewThemeKey = $this->resolvePreviewThemeKey($request);

        if ($previewThemeKey !== null) {
            $website['school']['theme'] = SchoolThemeCatalog::resolve($previewThemeKey);
        }

        return [
            'host' => $host,
            'authenticated' => Auth::guard('tenant')->check(),
            'links' => [
                'login' => route('tenant.login'),
                'dashboard' => route('tenant.dashboard'),
            ],
            'school' => $website['school'],
            'sections' => $website['sections'],
            'page' => [
                'name' => $pageName,
                'description' => $description,
                'nav' => [
                    ['label' => 'Home', 'href' => $this->previewAwareUrl(route('tenant.website.home'), $previewThemeKey), 'key' => 'Home'],
                    ['label' => 'About Us', 'href' => $this->previewAwareUrl(route('tenant.website.about'), $previewThemeKey), 'key' => 'About Us'],
                    ['label' => 'Academics', 'href' => $this->previewAwareUrl(route('tenant.website.academics'), $previewThemeKey), 'key' => 'Academics'],
                    ['label' => 'Admissions', 'href' => $this->previewAwareUrl(route('tenant.website.admissions'), $previewThemeKey), 'key' => 'Admissions'],
                    ['label' => 'Facilities', 'href' => $this->previewAwareUrl(route('tenant.website.facilities'), $previewThemeKey), 'key' => 'Facilities'],
                    ['label' => 'Gallery', 'href' => $this->previewAwareUrl(route('tenant.website.gallery'), $previewThemeKey), 'key' => 'Gallery'],
                    ['label' => 'Board Results', 'href' => $this->previewAwareUrl(route('tenant.website.board-results'), $previewThemeKey), 'key' => 'Board Results'],
                    ['label' => 'Previous Papers', 'href' => $this->previewAwareUrl(route('tenant.website.previous-year-papers.index'), $previewThemeKey), 'key' => 'Previous Papers'],
                    ['label' => 'Blogs', 'href' => $this->previewAwareUrl(route('tenant.website.blogs'), $previewThemeKey), 'key' => 'Blogs'],
                    ['label' => 'Contact', 'href' => $this->previewAwareUrl(route('tenant.website.contact'), $previewThemeKey), 'key' => 'Contact'],
                ],
            ],
        ];
    }

    protected function resolvePreviewThemeKey(Request $request): ?string
    {
        $themeKey = trim((string) $request->query('preview_theme', ''));

        if ($themeKey === '') {
            return null;
        }

        $user = Auth::guard('tenant')->user();

        if ($user === null || ! $user->can('tenant.website-settings.manage')) {
            return null;
        }

        return array_key_exists($themeKey, SchoolThemeCatalog::labels())
            ? $themeKey
            : null;
    }

    protected function previewAwareUrl(string $url, ?string $previewThemeKey): string
    {
        if ($previewThemeKey === null) {
            return $url;
        }

        $separator = str_contains($url, '?') ? '&' : '?';

        return $url.$separator.'preview_theme='.urlencode($previewThemeKey);
    }
}
