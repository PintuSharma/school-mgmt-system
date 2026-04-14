<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\AdminEContent;
use App\Models\Central\AdminEContentInteraction;
use App\Support\SchoolClassCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class EContentController extends Controller
{
    public function index(Request $request): Response
    {
        $selectedClassName = SchoolClassCatalog::normalizeClassName((string) $request->string('class_name'));
        $selectedSectionName = SchoolClassCatalog::normalizeSection((string) $request->string('section_name'));
        $selectedStatus = $this->normalizeEnum((string) $request->string('status'), ['approved', 'pending', 'rejected']);
        $selectedSource = $this->normalizeEnum((string) $request->string('source_type'), ['super_admin', 'school']);
        $selectedSubject = $this->nullableTrim($request->string('subject')->toString());
        $selectedLesson = $this->nullableTrim($request->string('lesson')->toString());
        $selectedTopic = $this->nullableTrim($request->string('topic')->toString());
        $search = $this->nullableTrim($request->string('search')->toString());

        $filterOptions = AdminEContent::query()
            ->select(['subject_name_en', 'subject_name_hi', 'lesson_name_en', 'lesson_name_hi', 'topic_covered_en', 'topic_covered_hi'])
            ->get();

        $contentItems = AdminEContent::query()
            ->with(['uploader:id,name', 'reviewer:id,name', 'tenant.domains'])
            ->when($selectedClassName !== null, fn ($query) => $query->where('class_name', $selectedClassName))
            ->when($selectedSectionName !== null, fn ($query) => $query->where(function ($scope) use ($selectedSectionName): void {
                $scope->whereNull('section_name')
                    ->orWhere('section_name', $selectedSectionName);
            }))
            ->when($selectedStatus !== null, fn ($query) => $query->where('status', $selectedStatus))
            ->when($selectedSource !== null, fn ($query) => $query->where('source_type', $selectedSource))
            ->when($selectedSubject !== null, function ($query) use ($selectedSubject): void {
                $slug = Str::slug($selectedSubject);
                $query->where(function ($scope) use ($selectedSubject, $slug): void {
                    $scope->where('subject_name', $selectedSubject)
                        ->orWhere('subject_name_en', $selectedSubject)
                        ->orWhere('subject_name_hi', $selectedSubject)
                        ->orWhere('subject_slug', $slug);
                });
            })
            ->when($selectedLesson !== null, function ($query) use ($selectedLesson): void {
                $slug = Str::slug($selectedLesson);
                $query->where(function ($scope) use ($selectedLesson, $slug): void {
                    $scope->where('lesson_name', $selectedLesson)
                        ->orWhere('lesson_name_en', $selectedLesson)
                        ->orWhere('lesson_name_hi', $selectedLesson)
                        ->orWhere('lesson_slug', $slug);
                });
            })
            ->when($selectedTopic !== null, function ($query) use ($selectedTopic): void {
                $slug = Str::slug($selectedTopic);
                $query->where(function ($scope) use ($selectedTopic, $slug): void {
                    $scope->where('topic_covered', $selectedTopic)
                        ->orWhere('topic_covered_en', $selectedTopic)
                        ->orWhere('topic_covered_hi', $selectedTopic)
                        ->orWhere('topic_slug', $slug);
                });
            })
            ->when($search !== null, function ($query) use ($search): void {
                $query->where(function ($scope) use ($search): void {
                    $scope->where('title', 'like', "%{$search}%")
                        ->orWhere('title_en', 'like', "%{$search}%")
                        ->orWhere('title_hi', 'like', "%{$search}%")
                        ->orWhere('subject_name_en', 'like', "%{$search}%")
                        ->orWhere('lesson_name_en', 'like', "%{$search}%")
                        ->orWhere('topic_covered_en', 'like', "%{$search}%");
                });
            })
            ->orderByRaw('COALESCE(reviewed_at, approved_at, published_at, created_at) desc')
            ->latest('id')
            ->get()
            ->map(fn (AdminEContent $content) => $this->transformForAdmin($content))
            ->values()
            ->all();

        return Inertia::render('Admin/EContent/Index', [
            'filters' => [
                'class_name' => $selectedClassName ?? '',
                'section_name' => $selectedSectionName ?? '',
                'status' => $selectedStatus ?? '',
                'source_type' => $selectedSource ?? '',
                'subject' => $selectedSubject ?? '',
                'lesson' => $selectedLesson ?? '',
                'topic' => $selectedTopic ?? '',
                'search' => $search ?? '',
            ],
            'class_options' => collect(SchoolClassCatalog::classNames())
                ->map(fn (string $className) => [
                    'value' => $className,
                    'label' => 'Class '.$className,
                ])
                ->values()
                ->all(),
            'section_options' => collect(SchoolClassCatalog::sectionNames())
                ->map(fn (string $section) => [
                    'value' => $section,
                    'label' => 'Section '.$section,
                ])
                ->values()
                ->all(),
            'status_options' => [
                ['value' => 'approved', 'label' => 'Approved'],
                ['value' => 'pending', 'label' => 'Pending'],
                ['value' => 'rejected', 'label' => 'Rejected'],
            ],
            'source_options' => [
                ['value' => 'super_admin', 'label' => 'Super Admin'],
                ['value' => 'school', 'label' => 'School Submission'],
            ],
            'subject_options' => $this->stringOptions($filterOptions, ['subject_name_en', 'subject_name_hi']),
            'lesson_options' => $this->stringOptions($filterOptions, ['lesson_name_en', 'lesson_name_hi']),
            'topic_options' => $this->stringOptions($filterOptions, ['topic_covered_en', 'topic_covered_hi']),
            'contents' => $contentItems,
            'summary' => [
                'total' => count($contentItems),
                'pending' => collect($contentItems)->where('status', 'pending')->count(),
                'approved' => collect($contentItems)->where('status', 'approved')->count(),
                'rejected' => collect($contentItems)->where('status', 'rejected')->count(),
            ],
            'routes' => [
                'index' => route('admin.e-content.index'),
                'create' => route('admin.e-content.create'),
                'store' => route('admin.e-content.store'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/EContent/Create', [
            'class_options' => collect(SchoolClassCatalog::classNames())
                ->map(fn (string $className) => [
                    'value' => $className,
                    'label' => 'Class '.$className,
                ])
                ->values()
                ->all(),
            'section_options' => collect(SchoolClassCatalog::sectionNames())
                ->map(fn (string $section) => [
                    'value' => $section,
                    'label' => 'Section '.$section,
                ])
                ->values()
                ->all(),
            'routes' => [
                'index' => route('admin.e-content.index'),
                'store' => route('admin.e-content.store'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateContent($request, true);
        $file = $validated['attachment'] ?? null;
        $storedPath = $file instanceof UploadedFile ? $this->storeAttachment($file, 'central') : null;

        $content = AdminEContent::query()->create([
            'tenant_id' => null,
            'source_type' => 'super_admin',
            'status' => 'approved',
            'class_name' => $validated['class_name'],
            'class_name_hi' => $validated['class_name'],
            'section_name' => $this->nullableTrim($validated['section_name'] ?? null),
            'section_name_hi' => $this->nullableTrim($validated['section_name'] ?? null),
            'uploaded_by' => $request->user()?->id,
            'submitted_by_name' => $request->user()?->name,
            'submitted_by_email' => $request->user()?->email,
            'reviewed_by' => $request->user()?->id,
            'reviewed_at' => now(),
            'approved_at' => now(),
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
            'display_order' => (int) ($validated['display_order'] ?? 0),
            'comments' => [],
            'is_published' => (bool) $validated['is_published'],
            'published_at' => (bool) $validated['is_published'] ? now() : null,
        ]);

        $this->syncInteractions($content, $validated['interactions'] ?? []);

        return Redirect::route('admin.e-content.index')->with('success', 'Shared e-content uploaded successfully.');
    }

    public function approve(Request $request, AdminEContent $eContent): RedirectResponse
    {
        $eContent->update([
            'status' => 'approved',
            'is_published' => true,
            'reviewed_by' => $request->user()?->id,
            'reviewed_at' => now(),
            'approved_at' => now(),
            'rejection_reason' => null,
            'published_at' => $eContent->published_at ?? now(),
        ]);

        return Redirect::route('admin.e-content.index')->with('success', 'School submission approved successfully.');
    }

    public function reject(Request $request, AdminEContent $eContent): RedirectResponse
    {
        $validated = $request->validate([
            'rejection_reason' => ['nullable', 'string', 'max:1000'],
        ]);

        $eContent->update([
            'status' => 'rejected',
            'is_published' => false,
            'reviewed_by' => $request->user()?->id,
            'reviewed_at' => now(),
            'approved_at' => null,
            'rejection_reason' => $this->nullableTrim($validated['rejection_reason'] ?? null),
            'published_at' => null,
        ]);

        return Redirect::route('admin.e-content.index')->with('success', 'School submission rejected successfully.');
    }

    public function destroy(AdminEContent $eContent): RedirectResponse
    {
        if ($eContent->file_path) {
            Storage::disk('public')->delete($eContent->file_path);
        }

        $eContent->delete();

        return Redirect::route('admin.e-content.index')->with('success', 'E-content deleted successfully.');
    }

    protected function validateContent(Request $request, bool $forSuperAdmin = false): array
    {
        $validated = $request->validate([
            'class_name' => ['required', 'string', 'in:'.implode(',', SchoolClassCatalog::classNames())],
            'section_name' => ['nullable', 'string', 'in:'.implode(',', SchoolClassCatalog::sectionNames())],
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
            'display_order' => ['nullable', 'integer', 'min:0', 'max:999999'],
            'interactions' => ['nullable', 'array'],
            'interactions.*.interaction_type' => ['required_with:interactions', Rule::in(['quiz', 'question_answer'])],
            'interactions.*.trigger_at_seconds' => ['required_with:interactions', 'integer', 'min:0', 'max:86400'],
            'interactions.*.title_en' => ['nullable', 'string', 'max:255'],
            'interactions.*.title_hi' => ['nullable', 'string', 'max:255'],
            'interactions.*.prompt_en' => ['nullable', 'string', 'max:5000'],
            'interactions.*.prompt_hi' => ['nullable', 'string', 'max:5000'],
            'interactions.*.answer_en' => ['nullable', 'string', 'max:5000'],
            'interactions.*.answer_hi' => ['nullable', 'string', 'max:5000'],
            'interactions.*.options' => ['nullable', 'array'],
            'interactions.*.options.*.id' => ['nullable', 'string', 'max:120'],
            'interactions.*.options.*.label_en' => ['nullable', 'string', 'max:255'],
            'interactions.*.options.*.label_hi' => ['nullable', 'string', 'max:255'],
            'interactions.*.options.*.is_correct' => ['nullable', 'boolean'],
            'interactions.*.options.*.feedback_en' => ['nullable', 'string', 'max:1000'],
            'interactions.*.options.*.feedback_hi' => ['nullable', 'string', 'max:1000'],
            'is_published' => [$forSuperAdmin ? 'required' : 'sometimes', 'boolean'],
        ]);

        if (! $request->hasFile('attachment') && blank($validated['external_url'] ?? null)) {
            return throw \Illuminate\Validation\ValidationException::withMessages([
                'attachment' => 'Upload a file or add an external URL.',
            ]);
        }

        return $validated;
    }

    protected function transformForAdmin(AdminEContent $content): array
    {
        return [
            'key' => 'content-'.$content->id,
            'id' => $content->id,
            'source_type' => $content->source_type,
            'source_label' => $content->sourceLabel(),
            'status' => $content->status,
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
            'approved_at' => $content->approved_at?->format('d M Y h:i A'),
            'rejection_reason' => $content->rejection_reason,
            'file_url' => $content->file_path ? asset('storage/'.ltrim($content->file_path, '/')) : null,
            'file_name' => $content->file_name,
            'external_url' => $content->external_url,
            'submitter_name' => $content->submitterLabel(),
            'submitter_email' => $content->submitted_by_email,
            'reviewer_name' => $content->reviewer?->name,
            'stats' => [
                'likes' => $content->like_count,
                'dislikes' => $content->dislike_count,
                'views' => $content->view_count,
                'shares' => $content->share_count,
                'comments' => $content->comment_count,
            ],
            'approve_url' => $content->source_type === 'school' ? route('admin.e-content.approve', $content) : null,
            'reject_url' => $content->source_type === 'school' ? route('admin.e-content.reject', $content) : null,
            'delete_url' => route('admin.e-content.destroy', $content),
        ];
    }

    protected function nullableTrim(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $cleaned = trim((string) $value);

        return $cleaned === '' ? null : $cleaned;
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

    protected function syncInteractions(AdminEContent $content, array $interactions): void
    {
        if ($interactions === [] || $content->content_type !== 'video') {
            return;
        }

        foreach (array_values($interactions) as $index => $interaction) {
            $options = collect($interaction['options'] ?? [])
                ->filter(fn ($option) => filled($option['label_en'] ?? null) || filled($option['label_hi'] ?? null))
                ->values()
                ->all();

            AdminEContentInteraction::query()->create([
                'admin_e_content_id' => $content->id,
                'interaction_type' => $interaction['interaction_type'],
                'trigger_at_seconds' => (int) $interaction['trigger_at_seconds'],
                'title_en' => $this->nullableTrim($interaction['title_en'] ?? null),
                'title_hi' => $this->nullableTrim($interaction['title_hi'] ?? null),
                'prompt_en' => $this->nullableTrim($interaction['prompt_en'] ?? null),
                'prompt_hi' => $this->nullableTrim($interaction['prompt_hi'] ?? null),
                'answer_en' => $this->nullableTrim($interaction['answer_en'] ?? null),
                'answer_hi' => $this->nullableTrim($interaction['answer_hi'] ?? null),
                'options' => $options === [] ? null : $options,
                'sort_order' => $index,
                'is_active' => true,
            ]);
        }
    }

    protected function buildSlug(?string $primary, ?string $secondary = null): ?string
    {
        $source = $this->nullableTrim($primary) ?: $this->nullableTrim($secondary);

        return $source ? Str::slug($source) : null;
    }

    protected function stringOptions(\Illuminate\Support\Collection $rows, array $keys): array
    {
        return $rows
            ->flatMap(fn ($row) => collect($keys)->map(fn ($key) => data_get($row, $key)))
            ->filter(fn ($value) => is_string($value) && trim($value) !== '')
            ->map(fn ($value) => trim((string) $value))
            ->unique()
            ->sort()
            ->values()
            ->map(fn (string $value) => ['value' => $value, 'label' => $value])
            ->all();
    }

    protected function normalizeEnum(string $value, array $allowed): ?string
    {
        $normalized = trim($value);

        return in_array($normalized, $allowed, true) ? $normalized : null;
    }

    protected function storeAttachment(UploadedFile $file, string $directory): string
    {
        $filename = Str::uuid()->toString().'.'.($file->getClientOriginalExtension() ?: $file->extension() ?: 'bin');

        return $file->storeAs("e-content/{$directory}", $filename, 'public');
    }
}
