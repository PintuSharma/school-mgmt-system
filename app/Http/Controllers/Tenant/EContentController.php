<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\AdminEContent;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use App\Support\SchoolClassCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class EContentController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User, HttpResponse::HTTP_FORBIDDEN);

        $isManager = $user->can('tenant.e-content.manage') || $user->hasRole('admin');
        $student = $this->resolveStudentForUser($user);
        abort_if(! $isManager && ! $student, HttpResponse::HTTP_FORBIDDEN, 'Student account is not linked to a student record.');

        $currentTenantId = (string) (tenant()?->id ?? '');

        if (! $isManager && $student instanceof Student) {
            return $this->studentIndex($request, $student, $currentTenantId);
        }

        $selectedClassId = $request->integer('class_id');

        $classes = SchoolClass::query()
            ->orderByRaw(SchoolClassCatalog::numericOrderCase())
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
            ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
            ->get(['id', 'name', 'name_en', 'name_hi', 'section', 'section_en', 'section_hi']);

        $selectedClass = $selectedClassId > 0 ? $classes->firstWhere('id', $selectedClassId) : null;
        $selectedStatus = $this->normalizeEnum((string) $request->string('status'), ['approved', 'pending', 'rejected']);
        if ($isManager && ! $request->has('status')) {
            $selectedStatus = 'pending';
        }

        $selectedSource = $this->normalizeEnum((string) $request->string('source_type'), ['super_admin', 'school']);
        if ($isManager && ! $request->has('source_type')) {
            $selectedSource = 'school';
        }

        $selectedContentType = $this->normalizeEnum((string) $request->string('content_type'), ['document', 'video', 'link', 'worksheet', 'notes']);
        if ($isManager && ! $request->has('content_type')) {
            $selectedContentType = 'video';
        }

        $selectedSubject = $this->nullableTrim($request->string('subject')->toString());
        $selectedLesson = $this->nullableTrim($request->string('lesson')->toString());
        $selectedTopic = $this->nullableTrim($request->string('topic')->toString());
        $search = $this->nullableTrim($request->string('search')->toString());
        $perPage = max(6, min(36, (int) $request->integer('per_page', 12)));
        $currentPage = max(1, (int) $request->integer('page', 1));

        $globalItems = $this->approvedContentQuery($selectedClass, $currentTenantId)
            ->with(['uploader:id,name', 'tenant.domains', 'interactions'])
            ->when($selectedSubject !== null, fn ($query) => $this->applyLearningFilter($query, 'subject', $selectedSubject))
            ->when($selectedLesson !== null, fn ($query) => $this->applyLearningFilter($query, 'lesson', $selectedLesson))
            ->when($selectedTopic !== null, fn ($query) => $this->applyLearningFilter($query, 'topic', $selectedTopic))
            ->when($search !== null, fn ($query) => $this->applySearchFilter($query, $search))
            ->orderByRaw('COALESCE(published_at, approved_at, created_at) desc')
            ->orderByDesc('id')
            ->get()
            ->map(fn (AdminEContent $content) => $this->transformForTenant($content, $currentTenantId, $isManager));

        $schoolItems = collect();

        if ($isManager) {
            $schoolItems = $this->schoolSubmissionQuery($currentTenantId, $selectedClass)
                ->with(['tenant.domains', 'interactions'])
                ->when($selectedSubject !== null, fn ($query) => $this->applyLearningFilter($query, 'subject', $selectedSubject))
                ->when($selectedLesson !== null, fn ($query) => $this->applyLearningFilter($query, 'lesson', $selectedLesson))
                ->when($selectedTopic !== null, fn ($query) => $this->applyLearningFilter($query, 'topic', $selectedTopic))
                ->when($search !== null, fn ($query) => $this->applySearchFilter($query, $search))
                ->orderByRaw('COALESCE(reviewed_at, created_at) desc')
                ->orderByDesc('id')
                ->get()
                ->map(fn (AdminEContent $content) => $this->transformForTenant($content, $currentTenantId, true));
        }

        $baseCollection = $schoolItems
            ->concat($globalItems->whereNotIn('id', $schoolItems->pluck('id')->all()))
            ->sortByDesc('id')
            ->values();

        $filteredCollection = $baseCollection
            ->when($selectedStatus !== null, fn ($rows) => $rows->where('status', $selectedStatus))
            ->when($selectedSource !== null, fn ($rows) => $rows->where('source_type', $selectedSource))
            ->when($selectedContentType !== null, fn ($rows) => $rows->where('content_type', $selectedContentType))
            ->values();

        $total = $filteredCollection->count();
        $lastPage = max(1, (int) ceil(max(1, $total) / $perPage));
        $currentPage = min($currentPage, $lastPage);
        $contents = $filteredCollection
            ->forPage($currentPage, $perPage)
            ->values()
            ->all();

        $summaryCollection = $baseCollection
            ->when($selectedSource !== null, fn ($rows) => $rows->where('source_type', $selectedSource))
            ->when($selectedContentType !== null, fn ($rows) => $rows->where('content_type', $selectedContentType))
            ->values();

        $lessonCards = collect($contents)
            ->map(fn (array $item): ?array => (filled($item['lesson_name_en'] ?? null) || filled($item['lesson_name_hi'] ?? null))
                ? ['value' => (string) ($item['lesson_name_en'] ?: $item['lesson_name_hi']), 'label' => (string) ($item['lesson_name_en'] ?: $item['lesson_name_hi'])]
                : null)
            ->filter()
            ->unique('value')
            ->sortBy('label')
            ->values()
            ->all();

        return Inertia::render('Tenant/EContent/Index', [
            'filters' => [
                'class_id' => $selectedClassId > 0 ? (string) $selectedClassId : '',
                'status' => $selectedStatus ?? '',
                'source_type' => $selectedSource ?? '',
                'content_type' => $selectedContentType ?? '',
                'subject' => $selectedSubject ?? '',
                'lesson' => $selectedLesson ?? '',
                'topic' => $selectedTopic ?? '',
                'search' => $search ?? '',
                'per_page' => (string) $perPage,
            ],
            'class_options' => $classes->map(fn (SchoolClass $class) => [
                'value' => (string) $class->id,
                'label' => $this->classLabel($class),
            ])->values()->all(),
            'status_options' => [
                ['value' => '', 'label' => 'All statuses'],
                ['value' => 'approved', 'label' => 'Approved'],
                ['value' => 'pending', 'label' => 'Pending'],
                ['value' => 'rejected', 'label' => 'Rejected'],
            ],
            'source_options' => [
                ['value' => '', 'label' => 'All sources'],
                ['value' => 'school', 'label' => 'School Submission'],
                ['value' => 'super_admin', 'label' => 'Super Admin'],
            ],
            'content_type_options' => [
                ['value' => '', 'label' => 'All types'],
                ['value' => 'video', 'label' => 'Video'],
                ['value' => 'document', 'label' => 'Document'],
                ['value' => 'link', 'label' => 'Link'],
                ['value' => 'worksheet', 'label' => 'Worksheet'],
                ['value' => 'notes', 'label' => 'Notes'],
            ],
            'contents' => $contents,
            'lesson_cards' => $lessonCards,
            'subject_options' => $this->buildFilterOptions($filteredCollection->all(), ['subject_name_en', 'subject_name_hi']),
            'lesson_options' => $this->buildFilterOptions($filteredCollection->all(), ['lesson_name_en', 'lesson_name_hi']),
            'topic_options' => $this->buildFilterOptions($filteredCollection->all(), ['topic_covered_en', 'topic_covered_hi']),
            'summary' => [
                'total' => $summaryCollection->count(),
                'pending' => $summaryCollection->where('status', 'pending')->count(),
                'approved' => $summaryCollection->where('status', 'approved')->count(),
                'rejected' => $summaryCollection->where('status', 'rejected')->count(),
            ],
            'pagination' => [
                'current_page' => $currentPage,
                'last_page' => $lastPage,
                'per_page' => $perPage,
                'total' => $total,
                'from' => $total === 0 ? null : (($currentPage - 1) * $perPage) + 1,
                'to' => $total === 0 ? null : min($currentPage * $perPage, $total),
            ],
            'routes' => [
                'index' => route('tenant.e-content.index'),
                'create' => $isManager ? route('tenant.e-content.create') : null,
                'store' => $isManager ? route('tenant.e-content.store') : null,
            ],
        ]);
    }

    protected function studentIndex(Request $request, Student $student, string $currentTenantId): Response
    {
        $contentItems = $this->approvedContentQuery($student->schoolClass, $currentTenantId)
            ->with(['interactions'])
            ->orderByRaw('CASE WHEN display_order IS NULL THEN 1 ELSE 0 END')
            ->orderBy('display_order')
            ->orderByRaw('COALESCE(published_at, approved_at, created_at) desc')
            ->orderByDesc('id')
            ->get()
            ->map(fn (AdminEContent $content) => $this->transformForStudent($content, $currentTenantId))
            ->values();

        $subjects = $this->buildStudentSubjectTree($contentItems->all());
        $selectedSubjectId = $this->nullableTrim($request->string('subject')->toString());
        $selectedLessonId = $this->nullableTrim($request->string('lesson')->toString());
        $selectedSubject = collect($subjects)->firstWhere('id', $selectedSubjectId);

        if (! is_array($selectedSubject)) {
            $selectedSubjectId = null;
            $selectedLessonId = null;
        } else {
            $selectedLesson = collect($selectedSubject['lessons'] ?? [])->firstWhere('id', $selectedLessonId);

            if (! is_array($selectedLesson)) {
                $selectedLessonId = null;
            }
        }

        return Inertia::render('Tenant/EContent/StudentIndex', [
            'student' => [
                'name' => trim($student->first_name.' '.$student->last_name),
                'first_name' => $student->first_name,
                'class_name' => $this->classLabel($student->schoolClass),
            ],
            'library' => [
                'subject_count' => count($subjects),
                'lesson_count' => collect($subjects)->sum('lesson_count'),
                'video_count' => $contentItems->where('content_type', 'video')->count(),
                'resource_count' => $contentItems->where('content_type', '!=', 'video')->count(),
                'total_count' => $contentItems->count(),
            ],
            'subjects' => $subjects,
            'selected' => [
                'subject_id' => $selectedSubjectId,
                'lesson_id' => $selectedLessonId,
            ],
            'routes' => [
                'dashboard' => route('tenant.dashboard'),
                'index' => route('tenant.e-content.index'),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && ($user->can('tenant.e-content.manage') || $user->hasRole('admin')), HttpResponse::HTTP_FORBIDDEN);

        $classes = SchoolClass::query()
            ->orderByRaw(SchoolClassCatalog::numericOrderCase())
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
            ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
            ->get(['id', 'name', 'name_en', 'section', 'section_en']);

        return Inertia::render('Tenant/EContent/Create', [
            'class_options' => $classes->map(fn (SchoolClass $class) => [
                'value' => (string) $class->id,
                'label' => $this->classLabel($class),
            ])->values()->all(),
            'routes' => [
                'index' => route('tenant.e-content.index'),
                'store' => route('tenant.e-content.store'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && ($user->can('tenant.e-content.manage') || $user->hasRole('admin')), HttpResponse::HTTP_FORBIDDEN);

        $validated = $request->validate([
            'class_id' => ['required', 'integer', 'exists:classes,id'],
            'language_mode' => ['required', 'in:english,hindi,bilingual'],
            'title_en' => ['required', 'string', 'max:255'],
            'title_hi' => ['nullable', 'string', 'max:255'],
            'board_name_en' => ['required', 'string', 'max:255'],
            'board_name_hi' => ['nullable', 'string', 'max:255'],
            'subject_name_en' => ['required', 'string', 'max:255'],
            'subject_name_hi' => ['nullable', 'string', 'max:255'],
            'lesson_name_en' => ['nullable', 'string', 'max:255'],
            'lesson_name_hi' => ['nullable', 'string', 'max:255'],
            'topic_covered_en' => ['required', 'string', 'max:255'],
            'topic_covered_hi' => ['nullable', 'string', 'max:255'],
            'content_type' => ['required', 'in:document,video,link,worksheet,notes'],
            'description_en' => ['nullable', 'string', 'max:5000'],
            'description_hi' => ['nullable', 'string', 'max:5000'],
            'external_url' => ['nullable', 'url', 'max:2048'],
            'attachment' => ['nullable', 'file', 'max:20480'],
            'duration_seconds' => ['nullable', 'integer', 'min:0', 'max:86400'],
        ]);

        if (! $request->hasFile('attachment') && blank($validated['external_url'] ?? null)) {
            return Redirect::back()
                ->withErrors(['attachment' => 'Upload a file or add an external URL.'])
                ->withInput();
        }

        $class = SchoolClass::query()->findOrFail((int) $validated['class_id']);
        $file = $validated['attachment'] ?? null;
        $storedPath = $file instanceof UploadedFile ? $this->storeAttachment($file) : null;

        AdminEContent::query()->create([
            'tenant_id' => (string) (tenant()?->id ?? ''),
            'source_type' => 'school',
            'status' => 'pending',
            'class_name' => (string) ($class->name_en ?: $class->name),
            'class_name_hi' => $this->nullableTrim($class->name_hi) ?: (string) ($class->name_en ?: $class->name),
            'section_name' => $this->nullableTrim($class->section_en ?: $class->section),
            'section_name_hi' => $this->nullableTrim($class->section_hi) ?: $this->nullableTrim($class->section_en ?: $class->section),
            'uploaded_by' => null,
            'submitted_by_name' => $user->name,
            'submitted_by_email' => $user->email,
            'language_mode' => $validated['language_mode'],
            'title' => $this->primaryCopy($validated['title_en'], $validated['title_hi'] ?? null, $validated['language_mode']),
            'title_en' => $this->nullableTrim($validated['title_en']),
            'title_hi' => $this->nullableTrim($validated['title_hi'] ?? null),
            'board_name' => $this->primaryCopy($validated['board_name_en'], $validated['board_name_hi'] ?? null, $validated['language_mode']),
            'board_name_en' => $this->nullableTrim($validated['board_name_en']),
            'board_name_hi' => $this->nullableTrim($validated['board_name_hi'] ?? null),
            'subject_name' => $this->primaryCopy($validated['subject_name_en'], $validated['subject_name_hi'] ?? null, $validated['language_mode']),
            'subject_name_en' => $this->nullableTrim($validated['subject_name_en']),
            'subject_name_hi' => $this->nullableTrim($validated['subject_name_hi'] ?? null),
            'subject_slug' => $this->buildSlug($validated['subject_name_en'], $validated['subject_name_hi'] ?? null),
            'lesson_name' => $this->primaryCopy($validated['lesson_name_en'] ?? null, $validated['lesson_name_hi'] ?? null, $validated['language_mode']),
            'lesson_name_en' => $this->nullableTrim($validated['lesson_name_en'] ?? null),
            'lesson_name_hi' => $this->nullableTrim($validated['lesson_name_hi'] ?? null),
            'lesson_slug' => $this->buildSlug($validated['lesson_name_en'] ?? null, $validated['lesson_name_hi'] ?? null),
            'topic_covered' => $this->primaryCopy($validated['topic_covered_en'], $validated['topic_covered_hi'] ?? null, $validated['language_mode']),
            'topic_covered_en' => $this->nullableTrim($validated['topic_covered_en']),
            'topic_covered_hi' => $this->nullableTrim($validated['topic_covered_hi'] ?? null),
            'topic_slug' => $this->buildSlug($validated['topic_covered_en'], $validated['topic_covered_hi'] ?? null),
            'content_type' => $validated['content_type'],
            'description' => $this->primaryCopy($validated['description_en'] ?? null, $validated['description_hi'] ?? null, $validated['language_mode']),
            'description_en' => $this->nullableTrim($validated['description_en'] ?? null),
            'description_hi' => $this->nullableTrim($validated['description_hi'] ?? null),
            'external_url' => $this->nullableTrim($validated['external_url'] ?? null),
            'file_path' => $storedPath,
            'file_name' => $file?->getClientOriginalName(),
            'file_size' => $file?->getSize(),
            'duration_seconds' => $validated['duration_seconds'] ?? null,
            'comments' => [],
            'is_published' => false,
            'published_at' => null,
        ]);

        return Redirect::route('tenant.e-content.index')->with('success', 'School e-content submitted for super admin approval.');
    }

    public function destroy(Request $request, AdminEContent $eContent): RedirectResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && ($user->can('tenant.e-content.manage') || $user->hasRole('admin')), HttpResponse::HTTP_FORBIDDEN);
        abort_unless($eContent->tenant_id === (string) (tenant()?->id ?? ''), HttpResponse::HTTP_FORBIDDEN);

        if ($eContent->file_path) {
            Storage::disk('public')->delete($eContent->file_path);
        }

        $eContent->delete();

        return Redirect::route('tenant.e-content.index')->with('success', 'School e-content deleted successfully.');
    }

    protected function resolveStudentForUser(User $user): ?Student
    {
        if ($user->student_id) {
            return Student::query()
                ->with('schoolClass:id,name,name_en,name_hi,section,section_en,section_hi')
                ->find($user->student_id);
        }

        return Student::query()
            ->with('schoolClass:id,name,name_en,name_hi,section,section_en,section_hi')
            ->firstWhere('email', $user->email);
    }

    protected function classLabel(?SchoolClass $class): ?string
    {
        if (! $class) {
            return null;
        }

        return trim(($class->name_en ?: $class->name).' '.(($class->section_en ?: $class->section) ? '- '.($class->section_en ?: $class->section) : ''));
    }

    protected function approvedContentQuery(?SchoolClass $class, string $currentTenantId)
    {
        return AdminEContent::query()
            ->approvedVisible()
            ->where(function ($query) use ($currentTenantId): void {
                $query->where('source_type', 'super_admin');

                if ($currentTenantId !== '') {
                    $query->orWhere(function ($scope) use ($currentTenantId): void {
                        $scope->where('source_type', 'school')
                            ->where('tenant_id', $currentTenantId);
                    });
                }
            })
            ->when($class, function ($query) use ($class): void {
                $query->where('class_name', (string) ($class->name_en ?: $class->name))
                    ->where(function ($scope) use ($class): void {
                        $scope->whereNull('section_name')
                            ->orWhere('section_name', (string) ($class->section_en ?: $class->section));
                    });
            });
    }

    protected function schoolSubmissionQuery(string $tenantId, ?SchoolClass $class)
    {
        return AdminEContent::query()
            ->where('tenant_id', $tenantId)
            ->where('source_type', 'school')
            ->when($class, function ($query) use ($class): void {
                $query->where('class_name', (string) ($class->name_en ?: $class->name))
                    ->where(function ($scope) use ($class): void {
                        $scope->whereNull('section_name')
                            ->orWhere('section_name', (string) ($class->section_en ?: $class->section));
                    });
            });
    }

    protected function transformForTenant(AdminEContent $content, string $currentTenantId, bool $isManager): array
    {
        return [
            'id' => $content->id,
            'key' => 'content-'.$content->id,
            'status' => $content->status,
            'source_type' => $content->source_type,
            'source_label' => $content->sourceLabel($currentTenantId),
            'class_name' => trim($content->class_name.($content->section_name ? ' - '.$content->section_name : '')),
            'title_en' => $content->title_en ?: $content->title,
            'title_hi' => $content->title_hi,
            'board_name_en' => $content->board_name_en ?: $content->board_name,
            'board_name_hi' => $content->board_name_hi,
            'subject_name_en' => $content->subject_name_en ?: $content->subject_name,
            'subject_name_hi' => $content->subject_name_hi,
            'lesson_name_en' => $content->lesson_name_en ?: $content->lesson_name,
            'lesson_name_hi' => $content->lesson_name_hi,
            'topic_covered_en' => $content->topic_covered_en ?: $content->topic_covered,
            'topic_covered_hi' => $content->topic_covered_hi,
            'description_en' => $content->description_en ?: $content->description,
            'description_hi' => $content->description_hi,
            'content_type' => $content->content_type,
            'language_mode' => $content->language_mode,
            'published_at' => $content->published_at?->format('d M Y'),
            'reviewed_at' => $content->reviewed_at?->format('d M Y h:i A'),
            'rejection_reason' => $content->rejection_reason,
            'file_url' => $content->file_path ? asset('storage/'.ltrim($content->file_path, '/')) : null,
            'file_name' => $content->file_name,
            'external_url' => $content->external_url,
            'submitted_by' => $content->submitterLabel(),
            'interactive_payload' => $this->interactivePayload($content),
            'stats' => [
                'likes' => $content->like_count,
                'dislikes' => $content->dislike_count,
                'views' => $content->view_count,
                'shares' => $content->share_count,
                'comments' => $content->comment_count,
            ],
            'delete_url' => $isManager && $content->tenant_id === $currentTenantId
                ? route('tenant.e-content.destroy', $content)
                : null,
        ];
    }

    protected function transformForStudent(AdminEContent $content, string $currentTenantId): array
    {
        $subjectLabel = $this->nullableTrim($content->subject_name_en ?: $content->subject_name_hi ?: $content->subject_name) ?: 'General Subject';
        $lessonLabel = $this->nullableTrim($content->lesson_name_en ?: $content->lesson_name_hi ?: $content->topic_covered_en ?: $content->topic_covered_hi) ?: 'General Lesson';

        return [
            'id' => $content->id,
            'key' => 'content-'.$content->id,
            'source_type' => $content->source_type,
            'source_label' => $content->sourceLabel($currentTenantId),
            'class_name' => trim($content->class_name.($content->section_name ? ' - '.$content->section_name : '')),
            'title_en' => $content->title_en ?: $content->title,
            'title_hi' => $content->title_hi,
            'board_name_en' => $content->board_name_en ?: $content->board_name,
            'board_name_hi' => $content->board_name_hi,
            'subject_name_en' => $content->subject_name_en ?: $content->subject_name,
            'subject_name_hi' => $content->subject_name_hi,
            'lesson_name_en' => $content->lesson_name_en ?: $content->lesson_name,
            'lesson_name_hi' => $content->lesson_name_hi,
            'topic_covered_en' => $content->topic_covered_en ?: $content->topic_covered,
            'topic_covered_hi' => $content->topic_covered_hi,
            'description_en' => $content->description_en ?: $content->description,
            'description_hi' => $content->description_hi,
            'content_type' => $content->content_type,
            'published_at' => $content->published_at?->format('d M Y'),
            'file_url' => $content->file_path ? asset('storage/'.ltrim($content->file_path, '/')) : null,
            'file_name' => $content->file_name,
            'external_url' => $content->external_url,
            'duration_seconds' => $content->duration_seconds,
            'interactive_payload' => $this->interactivePayload($content),
            'subject_key' => $content->subject_slug ?: Str::slug($subjectLabel) ?: 'subject-'.$content->id,
            'lesson_key' => $content->lesson_slug ?: Str::slug($lessonLabel) ?: 'lesson-'.$content->id,
            'subject_sort' => Str::lower($subjectLabel),
            'lesson_sort' => Str::lower($lessonLabel),
        ];
    }

    protected function buildStudentSubjectTree(array $items): array
    {
        return collect($items)
            ->groupBy('subject_key')
            ->map(function ($subjectItems, $subjectKey): array {
                $subject = $subjectItems->first();

                $lessons = collect($subjectItems)
                    ->groupBy('lesson_key')
                    ->map(function ($lessonItems, $lessonKey): array {
                        $lesson = $lessonItems->first();
                        $videos = collect($lessonItems)
                            ->where('content_type', 'video')
                            ->values()
                            ->map(fn (array $item) => $this->presentStudentContentItem($item))
                            ->all();
                        $resources = collect($lessonItems)
                            ->reject(fn (array $item) => $item['content_type'] === 'video')
                            ->values()
                            ->map(fn (array $item) => $this->presentStudentContentItem($item))
                            ->all();

                        return [
                            'id' => $lessonKey,
                            'name_en' => $lesson['lesson_name_en'] ?: $lesson['topic_covered_en'] ?: $lesson['title_en'],
                            'name_hi' => $lesson['lesson_name_hi'] ?: $lesson['topic_covered_hi'] ?: $lesson['title_hi'],
                            'video_count' => count($videos),
                            'resource_count' => count($resources),
                            'videos' => $videos,
                            'resources' => $resources,
                            'sort_label' => $lesson['lesson_sort'],
                        ];
                    })
                    ->sortBy('sort_label')
                    ->values()
                    ->map(function (array $lesson): array {
                        unset($lesson['sort_label']);

                        return $lesson;
                    })
                    ->all();

                return [
                    'id' => (string) $subjectKey,
                    'name_en' => $subject['subject_name_en'] ?: $subject['title_en'],
                    'name_hi' => $subject['subject_name_hi'] ?: $subject['title_hi'],
                    'lesson_count' => count($lessons),
                    'video_count' => collect($lessons)->sum('video_count'),
                    'resource_count' => collect($lessons)->sum('resource_count'),
                    'lessons' => $lessons,
                    'sort_label' => $subject['subject_sort'],
                ];
            })
            ->sortBy('sort_label')
            ->values()
            ->map(function (array $subject): array {
                unset($subject['sort_label']);

                return $subject;
            })
            ->all();
    }

    protected function presentStudentContentItem(array $item): array
    {
        unset($item['subject_key'], $item['lesson_key'], $item['subject_sort'], $item['lesson_sort']);

        return $item;
    }

    protected function primaryCopy(?string $englishValue, ?string $hindiValue, string $languageMode): ?string
    {
        $english = $this->nullableTrim($englishValue);
        $hindi = $this->nullableTrim($hindiValue);

        if ($languageMode === 'hindi') {
            return $hindi ?: $english;
        }

        return $english ?: $hindi;
    }

    protected function nullableTrim(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $cleaned = trim((string) $value);

        return $cleaned === '' ? null : $cleaned;
    }

    protected function storeAttachment(UploadedFile $file): string
    {
        $tenantKey = (string) (tenant()?->id ?? 'tenant');
        $filename = Str::uuid()->toString().'.'.($file->getClientOriginalExtension() ?: $file->extension() ?: 'bin');

        return $file->storeAs("e-content/schools/{$tenantKey}", $filename, 'public');
    }

    protected function interactivePayload(AdminEContent $content): ?array
    {
        if ($content->relationLoaded('interactions') && $content->interactions->isNotEmpty()) {
            return [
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
            ];
        }

        return data_get($content->comments, 'interactive_demo');
    }

    protected function applyLearningFilter($query, string $type, string $value): void
    {
        $slug = Str::slug($value);
        $columnMap = [
            'subject' => ['subject_name', 'subject_name_en', 'subject_name_hi', 'subject_slug'],
            'lesson' => ['lesson_name', 'lesson_name_en', 'lesson_name_hi', 'lesson_slug'],
            'topic' => ['topic_covered', 'topic_covered_en', 'topic_covered_hi', 'topic_slug'],
        ];

        $columns = $columnMap[$type] ?? [];

        $query->where(function ($scope) use ($columns, $value, $slug): void {
            foreach ($columns as $index => $column) {
                $candidate = str_ends_with($column, '_slug') ? $slug : $value;

                if ($index === 0) {
                    $scope->where($column, $candidate);
                } else {
                    $scope->orWhere($column, $candidate);
                }
            }
        });
    }

    protected function applySearchFilter($query, string $search): void
    {
        $query->where(function ($scope) use ($search): void {
            $scope->where('title', 'like', "%{$search}%")
                ->orWhere('title_en', 'like', "%{$search}%")
                ->orWhere('title_hi', 'like', "%{$search}%")
                ->orWhere('subject_name_en', 'like', "%{$search}%")
                ->orWhere('lesson_name_en', 'like', "%{$search}%")
                ->orWhere('topic_covered_en', 'like', "%{$search}%");
        });
    }

    protected function buildFilterOptions(array $items, array $keys): array
    {
        return collect($items)
            ->flatMap(fn (array $item) => collect($keys)->map(fn ($key) => $item[$key] ?? null))
            ->filter(fn ($value) => is_string($value) && trim($value) !== '')
            ->map(fn ($value) => trim((string) $value))
            ->unique()
            ->sort()
            ->values()
            ->map(fn (string $value) => ['value' => $value, 'label' => $value])
            ->all();
    }

    protected function buildSlug(?string $primary, ?string $secondary = null): ?string
    {
        $source = $this->nullableTrim($primary) ?: $this->nullableTrim($secondary);

        return $source ? Str::slug($source) : null;
    }

    protected function normalizeEnum(string $value, array $allowed): ?string
    {
        $normalized = trim($value);

        return in_array($normalized, $allowed, true) ? $normalized : null;
    }
}
