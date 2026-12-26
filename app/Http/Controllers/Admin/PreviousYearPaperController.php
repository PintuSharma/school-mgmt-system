<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\PreviousYearPaper;
use App\Support\YajraDataTableResponder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Yajra\DataTables\Facades\DataTables;

class PreviousYearPaperController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $baseQuery = PreviousYearPaper::query()->with('uploader:id,name');

        $transformPaper = fn (PreviousYearPaper $paper): array => [
            'id' => $paper->id,
            'title' => $paper->title,
            'slug' => $paper->slug,
            'board' => $paper->board,
            'exam_year' => $paper->exam_year,
            'exam_session' => $paper->exam_session,
            'language' => $paper->language,
            'class_name' => $paper->class_name,
            'subject_name' => $paper->subject_name,
            'description' => $paper->description,
            'paper_text' => $paper->paper_text,
            'pdf_url' => $this->paperPdfUrl($paper->pdf_file_path),
            'is_published' => $paper->is_published,
            'sort_order' => $paper->sort_order,
            'uploaded_by' => $paper->uploader?->name,
            'edit_url' => route('admin.previous-year-papers.edit', $paper),
        ];

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($baseQuery)
                ->filterColumn('title', function ($q, string $keyword): void {
                    $q->where(function ($sub) use ($keyword): void {
                        $sub->where('title', 'like', "%{$keyword}%")
                            ->orWhere('subject_name', 'like', "%{$keyword}%")
                            ->orWhere('class_name', 'like', "%{$keyword}%")
                            ->orWhere('slug', 'like', "%{$keyword}%");
                    });
                })
                ->filterColumn('board', function ($q, string $keyword): void {
                    $q->where(function ($sub) use ($keyword): void {
                        $sub->where('board', 'like', "%{$keyword}%")
                            ->orWhere('exam_year', 'like', "%{$keyword}%")
                            ->orWhere('exam_session', 'like', "%{$keyword}%");
                    });
                })
                ->filterColumn('is_published', function ($q, string $keyword): void {
                    $normalized = strtolower(trim($keyword));
                    if ($normalized === 'published' || $normalized === '1') {
                        $q->where('is_published', true);
                    } elseif ($normalized === 'draft' || $normalized === '0') {
                        $q->where('is_published', false);
                    }
                });

            return YajraDataTableResponder::make($dataTable, $transformPaper);
        }

        return Inertia::render('Admin/PreviousYearPapers/Index', [
            'stats' => [
                'total_papers' => PreviousYearPaper::query()->count(),
                'published_papers' => PreviousYearPaper::query()->where('is_published', true)->count(),
                'draft_papers' => PreviousYearPaper::query()->where('is_published', false)->count(),
                'pdf_attached' => PreviousYearPaper::query()->whereNotNull('pdf_file_path')->count(),
            ],
            'routes' => [
                'create' => route('admin.previous-year-papers.create'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/PreviousYearPapers/Form', [
            'paper' => $this->blankPaper(),
            'routes' => [
                'index' => route('admin.previous-year-papers.index'),
                'submit' => route('admin.previous-year-papers.store'),
            ],
            'mode' => 'create',
        ]);
    }

    public function edit(PreviousYearPaper $previousYearPaper): Response
    {
        return Inertia::render('Admin/PreviousYearPapers/Form', [
            'paper' => [
                ...$this->paperPayload($previousYearPaper),
                'existing_pdf_url' => $this->paperPdfUrl($previousYearPaper->pdf_file_path),
            ],
            'routes' => [
                'index' => route('admin.previous-year-papers.index'),
                'submit' => route('admin.previous-year-papers.update', $previousYearPaper),
                'delete' => route('admin.previous-year-papers.destroy', $previousYearPaper),
            ],
            'mode' => 'edit',
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatePaper($request);
        $pdfPath = $this->storePdf($validated['paper_pdf'] ?? null);

        PreviousYearPaper::query()->create([
            ...$this->paperAttributes($validated),
            'pdf_file_path' => $pdfPath,
            'uploaded_by' => $request->user()?->id,
        ]);

        return Redirect::route('admin.previous-year-papers.index')
            ->with('success', 'Previous year paper uploaded successfully.');
    }

    public function update(Request $request, PreviousYearPaper $previousYearPaper): RedirectResponse
    {
        $validated = $this->validatePaper($request, false);
        $pdfPath = $previousYearPaper->pdf_file_path;

        if (($validated['paper_pdf'] ?? null) instanceof UploadedFile) {
            $pdfPath = $this->storePdf($validated['paper_pdf']);

            if ($previousYearPaper->pdf_file_path && $previousYearPaper->pdf_file_path !== $pdfPath) {
                Storage::disk('public')->delete($previousYearPaper->pdf_file_path);
            }
        }

        $previousYearPaper->update([
            ...$this->paperAttributes($validated),
            'pdf_file_path' => $pdfPath,
        ]);

        return Redirect::route('admin.previous-year-papers.index')
            ->with('success', 'Previous year paper updated successfully.');
    }

    public function destroy(PreviousYearPaper $previousYearPaper): RedirectResponse
    {
        if ($previousYearPaper->pdf_file_path) {
            Storage::disk('public')->delete($previousYearPaper->pdf_file_path);
        }

        $previousYearPaper->delete();

        return Redirect::route('admin.previous-year-papers.index')
            ->with('success', 'Previous year paper deleted successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    protected function validatePaper(Request $request, bool $requirePdf = false): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'board' => ['required', 'string', 'max:255'],
            'exam_year' => ['required', 'integer', 'min:2000', 'max:2100'],
            'exam_session' => ['required', 'in:first_term,second_term,half_yearly,yearly'],
            'language' => ['required', 'in:english,hindi,bilingual'],
            'class_name' => ['nullable', 'string', 'max:120'],
            'subject_name' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
            'paper_text' => ['required', 'string', 'min:20'],
            'paper_pdf' => [$requirePdf ? 'nullable' : 'nullable', 'file', 'mimes:pdf', 'max:15360'],
            'is_published' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
        ]);
    }

    protected function storePdf(?UploadedFile $file): ?string
    {
        if (! $file instanceof UploadedFile) {
            return null;
        }

        $filename = Str::uuid()->toString().'.'.$file->getClientOriginalExtension();

        return $file->storeAs('previous-year-papers', $filename, 'public');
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
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    protected function paperAttributes(array $validated): array
    {
        return [
            'title' => trim((string) $validated['title']),
            'board' => trim((string) $validated['board']),
            'exam_year' => (int) $validated['exam_year'],
            'exam_session' => $validated['exam_session'],
            'language' => $validated['language'],
            'class_name' => $this->nullableTrim($validated['class_name'] ?? null),
            'subject_name' => $this->nullableTrim($validated['subject_name'] ?? null),
            'description' => $this->nullableTrim($validated['description'] ?? null),
            'paper_text' => trim((string) $validated['paper_text']),
            'is_published' => (bool) ($validated['is_published'] ?? false),
            'sort_order' => $validated['sort_order'] ?? null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function blankPaper(): array
    {
        return [
            'title' => '',
            'board' => '',
            'exam_year' => (int) now()->year,
            'exam_session' => 'yearly',
            'language' => 'english',
            'class_name' => '',
            'subject_name' => '',
            'description' => '',
            'paper_text' => '',
            'is_published' => true,
            'sort_order' => 0,
            'existing_pdf_url' => null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function paperPayload(PreviousYearPaper $paper): array
    {
        return [
            'id' => $paper->id,
            'title' => $paper->title,
            'board' => $paper->board,
            'exam_year' => $paper->exam_year,
            'exam_session' => $paper->exam_session,
            'language' => $paper->language,
            'class_name' => $paper->class_name,
            'subject_name' => $paper->subject_name,
            'description' => $paper->description,
            'paper_text' => $paper->paper_text,
            'is_published' => $paper->is_published,
            'sort_order' => $paper->sort_order ?? 0,
        ];
    }

    protected function nullableTrim(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }
}
