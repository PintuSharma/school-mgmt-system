<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Exam;
use App\Models\Tenant\QuestionPaper;
use App\Models\Tenant\QuestionPaperQuestion;
use App\Models\Tenant\QuestionPaperSection;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Subject;
use App\Support\MpdfHtmlWriter;
use App\Support\SchoolClassCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Mpdf\Config\ConfigVariables;
use Mpdf\Config\FontVariables;
use Mpdf\Mpdf;
use Yajra\DataTables\Facades\DataTables;

class QuestionPaperController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $canManage = $this->canManage($request);
        $baseQuery = QuestionPaper::query()
            ->with(['schoolClass:id,name,name_en,section,section_en', 'subject:id,name,name_en'])
            ->withCount('sections')
            ->withSum('sections as questions_count', 'question_count');

        $transformPaper = fn (QuestionPaper $paper): array => [
            'id' => $paper->id,
            'title' => $paper->title,
            'exam_type' => $paper->exam_type,
            'language_mode' => $paper->language_mode,
            'status' => $paper->status,
            'scheduled_on' => $paper->scheduled_on?->format('d M Y'),
            'max_marks' => $paper->max_marks,
            'duration_minutes' => $paper->duration_minutes,
            'class_name' => $paper->schoolClass?->name_en ?? $paper->schoolClass?->name,
            'subject_name' => $paper->subject?->name_en ?? $paper->subject?->name,
            'sections_count' => $paper->sections_count,
            'questions_count' => (int) ($paper->questions_count ?? 0),
            'show_url' => route('tenant.question-papers.show', $paper),
        ];

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($baseQuery)
                ->filterColumn('class_name', function ($q, string $keyword): void {
                    $q->whereHas('schoolClass', fn ($c) => $c->where('name', 'like', "%{$keyword}%"));
                })
                ->filterColumn('subject_name', function ($q, string $keyword): void {
                    $q->whereHas('subject', fn ($s) => $s->where('name', 'like', "%{$keyword}%"));
                });

            return \App\Support\YajraDataTableResponder::make($dataTable, $transformPaper);
        }

        $papers = (clone $baseQuery)
            ->latest('created_at')
            ->paginate(12)
            ->through($transformPaper);

        return Inertia::render('Tenant/QuestionPapers/Index', [
            'papers' => $papers,
            'can_manage' => $canManage,
            'routes' => [
                'create' => $canManage ? route('tenant.question-papers.create') : null,
            ],
        ]);
    }

    public function create(): Response
    {
        $classes = SchoolClass::query()
            ->orderByRaw(SchoolClassCatalog::numericOrderCase())
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
            ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
            ->get()
            ->map(fn (SchoolClass $class) => [
                'id' => $class->id,
                'name' => (string) ($class->name_en ?? $class->name),
                'section' => (string) ($class->section_en ?? $class->section ?? ''),
                'label' => collect([
                    $class->name_en ?? $class->name,
                    $class->section_en ?? $class->section,
                ])->filter()->join(' - '),
            ])
            ->values();

        $subjects = Subject::query()
            ->orderBy('name_en')
            ->get()
            ->map(fn (Subject $subject) => [
                'id' => $subject->id,
                'class_id' => $subject->class_id,
                'label' => $subject->name_en ?? $subject->name,
            ])
            ->values();

        $exams = Exam::query()
            ->with(['schoolClass:id,name,name_en', 'subject:id,name,name_en'])
            ->where('type', 'question_paper')
            ->orderBy('date')
            ->get()
            ->map(fn (Exam $exam) => [
                'id' => $exam->id,
                'label' => collect([
                    $exam->name,
                    $exam->schoolClass?->name_en ?? $exam->schoolClass?->name,
                    $exam->subject?->name_en ?? $exam->subject?->name,
                    $exam->date?->format('d M Y'),
                ])->filter()->join(' - '),
            ])
            ->values();

        return Inertia::render('Tenant/QuestionPapers/Create', [
            'paper' => $this->blankPaper(),
            'class_options' => $classes,
            'subject_options' => $subjects,
            'exam_options' => $exams,
            'submit_url' => route('tenant.question-papers.store'),
            'index_url' => route('tenant.question-papers.index'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'exam_type' => ['required', Rule::in(['test', 'ardhvarshik', 'varshik'])],
            'language_mode' => ['required', Rule::in(['english', 'hindi', 'bilingual'])],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'paper_code' => ['nullable', 'string', 'max:100'],
            'series' => ['nullable', 'string', 'max:100'],
            'set_number' => ['nullable', 'string', 'max:100'],
            'academic_session' => ['nullable', 'string', 'max:100'],
            'class_id' => ['required', 'integer', 'exists:tenant.classes,id'],
            'subject_id' => ['required', 'integer', 'exists:tenant.subjects,id'],
            'exam_id' => ['nullable', 'integer', 'exists:tenant.exams,id'],
            'scheduled_on' => ['nullable', 'date'],
            'duration_minutes' => ['required', 'integer', 'min:1', 'max:600'],
            'max_marks' => ['required', 'integer', 'min:1', 'max:500'],
            'pass_marks' => ['nullable', 'integer', 'min:0', 'max:500'],
            'instructions_en' => ['nullable', 'string'],
            'instructions_hi' => ['nullable', 'string'],
            'header_notes_en' => ['nullable', 'string'],
            'header_notes_hi' => ['nullable', 'string'],
            'footer_notes_en' => ['nullable', 'string'],
            'footer_notes_hi' => ['nullable', 'string'],
            'pdf_settings' => ['array'],
            'pdf_settings.show_qr_note' => ['boolean'],
            'pdf_settings.show_roll_boxes' => ['boolean'],
            'pdf_settings.show_watermark' => ['boolean'],
            'sections' => ['required', 'array', 'min:1'],
            'sections.*.title_en' => ['required', 'string', 'max:255'],
            'sections.*.title_hi' => ['nullable', 'string', 'max:255'],
            'sections.*.instructions_en' => ['nullable', 'string'],
            'sections.*.instructions_hi' => ['nullable', 'string'],
            'sections.*.question_type' => ['required', Rule::in(['objective', 'short', 'long', 'mixed'])],
            'sections.*.marks_per_question' => ['nullable', 'integer', 'min:0', 'max:100'],
            'sections.*.answer_word_limit' => ['nullable', 'integer', 'min:0', 'max:2000'],
            'sections.*.questions' => ['required', 'array', 'min:1'],
            'sections.*.questions.*.question_type' => ['required', Rule::in(['objective', 'short', 'long'])],
            'sections.*.questions.*.difficulty_level' => ['nullable', Rule::in(['easy', 'medium', 'hard'])],
            'sections.*.questions.*.marks' => ['required', 'integer', 'min:1', 'max:100'],
            'sections.*.questions.*.answer_lines' => ['nullable', 'integer', 'min:0', 'max:30'],
            'sections.*.questions.*.text_en' => ['required', 'string'],
            'sections.*.questions.*.text_hi' => ['nullable', 'string'],
            'sections.*.questions.*.options_en' => ['nullable', 'array'],
            'sections.*.questions.*.options_en.*' => ['nullable', 'string', 'max:255'],
            'sections.*.questions.*.options_hi' => ['nullable', 'array'],
            'sections.*.questions.*.options_hi.*' => ['nullable', 'string', 'max:255'],
        ]);

        $paper = DB::transaction(function () use ($validated, $request): QuestionPaper {
            $languageMode = $validated['language_mode'];
            $now = now();

            $paper = QuestionPaper::create([
                'title' => trim($validated['title']),
                'exam_type' => $validated['exam_type'],
                'language_mode' => $languageMode,
                'status' => $validated['status'],
                'paper_code' => $this->nullableTrim($validated['paper_code'] ?? null),
                'series' => $this->nullableTrim($validated['series'] ?? null),
                'set_number' => $this->nullableTrim($validated['set_number'] ?? null),
                'academic_session' => $this->nullableTrim($validated['academic_session'] ?? null),
                'class_id' => $validated['class_id'],
                'subject_id' => $validated['subject_id'],
                'exam_id' => $validated['exam_id'] ?? null,
                'scheduled_on' => $validated['scheduled_on'] ?? null,
                'duration_minutes' => $validated['duration_minutes'],
                'max_marks' => $validated['max_marks'],
                'pass_marks' => $validated['pass_marks'] ?? null,
                'instructions' => $this->primaryCopy($validated['instructions_en'] ?? null, $validated['instructions_hi'] ?? null, $languageMode),
                'instructions_en' => $this->nullableTrim($validated['instructions_en'] ?? null),
                'instructions_hi' => $this->nullableTrim($validated['instructions_hi'] ?? null),
                'header_notes' => $this->primaryCopy($validated['header_notes_en'] ?? null, $validated['header_notes_hi'] ?? null, $languageMode),
                'header_notes_en' => $this->nullableTrim($validated['header_notes_en'] ?? null),
                'header_notes_hi' => $this->nullableTrim($validated['header_notes_hi'] ?? null),
                'footer_notes' => $this->primaryCopy($validated['footer_notes_en'] ?? null, $validated['footer_notes_hi'] ?? null, $languageMode),
                'footer_notes_en' => $this->nullableTrim($validated['footer_notes_en'] ?? null),
                'footer_notes_hi' => $this->nullableTrim($validated['footer_notes_hi'] ?? null),
                'pdf_settings' => [
                    'show_qr_note' => (bool) ($validated['pdf_settings']['show_qr_note'] ?? true),
                    'show_roll_boxes' => (bool) ($validated['pdf_settings']['show_roll_boxes'] ?? true),
                    'show_watermark' => (bool) ($validated['pdf_settings']['show_watermark'] ?? false),
                ],
                'meta' => [
                    'generated_from' => 'school-side-question-paper-generator',
                ],
                'created_by' => $request->user('tenant')?->id,
                'updated_by' => $request->user('tenant')?->id,
                'published_at' => $validated['status'] === 'published' ? $now : null,
            ]);

            foreach ($validated['sections'] as $sectionIndex => $sectionData) {
                $section = $paper->sections()->create([
                    'sort_order' => $sectionIndex + 1,
                    'title' => $this->primaryCopy($sectionData['title_en'] ?? null, $sectionData['title_hi'] ?? null, $languageMode) ?? 'Section '.($sectionIndex + 1),
                    'title_en' => trim((string) $sectionData['title_en']),
                    'title_hi' => $this->nullableTrim($sectionData['title_hi'] ?? null),
                    'instructions' => $this->primaryCopy($sectionData['instructions_en'] ?? null, $sectionData['instructions_hi'] ?? null, $languageMode),
                    'instructions_en' => $this->nullableTrim($sectionData['instructions_en'] ?? null),
                    'instructions_hi' => $this->nullableTrim($sectionData['instructions_hi'] ?? null),
                    'question_type' => $sectionData['question_type'],
                    'marks_per_question' => $sectionData['marks_per_question'] ?? null,
                    'question_count' => count($sectionData['questions']),
                    'answer_word_limit' => $sectionData['answer_word_limit'] ?? null,
                    'meta' => [],
                ]);

                foreach ($sectionData['questions'] as $questionIndex => $questionData) {
                    $optionsEn = $this->cleanOptions($questionData['options_en'] ?? []);
                    $optionsHi = $this->cleanOptions($questionData['options_hi'] ?? []);

                    $section->questions()->create([
                        'sort_order' => $questionIndex + 1,
                        'question_number' => $questionIndex + 1,
                        'question_type' => $questionData['question_type'],
                        'difficulty_level' => $questionData['difficulty_level'] ?? null,
                        'marks' => $questionData['marks'],
                        'answer_lines' => $questionData['answer_lines'] ?? null,
                        'text' => $this->primaryCopy($questionData['text_en'] ?? null, $questionData['text_hi'] ?? null, $languageMode),
                        'text_en' => trim((string) $questionData['text_en']),
                        'text_hi' => $this->nullableTrim($questionData['text_hi'] ?? null),
                        'options' => $this->primaryOptions($optionsEn, $optionsHi, $languageMode),
                        'options_en' => $optionsEn,
                        'options_hi' => $optionsHi,
                        'answer_key' => null,
                        'answer_key_en' => null,
                        'answer_key_hi' => null,
                        'meta' => [],
                    ]);
                }
            }

            return $paper;
        });

        return Redirect::route('tenant.question-papers.show', $paper)
            ->with('success', 'Question paper generated successfully.');
    }

    public function show(QuestionPaper $questionPaper): Response
    {
        return Inertia::render('Tenant/QuestionPapers/Show', [
            'paper' => $this->paperPayload($questionPaper),
            'index_url' => route('tenant.question-papers.index'),
            'pdf_url' => route('tenant.question-papers.pdf', $questionPaper),
        ]);
    }

    public function pdf(QuestionPaper $questionPaper): HttpResponse
    {
        $paper = $this->paperPayload($questionPaper);
        $fileName = str($questionPaper->title)
            ->slug('-')
            ->append('.pdf')
            ->toString();
        $html = view('tenant.question-papers.pdf', [
            'paper' => $paper,
        ])->render();

        $defaultConfig = (new ConfigVariables())->getDefaults();
        $fontDirs = $defaultConfig['fontDir'];
        $customFontDirs = array_values(array_filter([
            realpath(storage_path('fonts')),
            realpath(resource_path('fonts')),
            '/usr/share/fonts/truetype/lohit-devanagari',
            '/usr/share/fonts/truetype/samyak',
        ]));

        $defaultFontConfig = (new FontVariables())->getDefaults();
        $fontData = $defaultFontConfig['fontdata'];

        $mpdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => 'A4',
            'margin_left' => 12,
            'margin_right' => 12,
            'margin_top' => 14,
            'margin_bottom' => 14,
            'tempDir' => storage_path('app/mpdf'),
            'fontDir' => array_merge($fontDirs, $customFontDirs),
            'fontdata' => $fontData + [
                'lohitdevanagari' => [
                    'R' => 'Lohit-Devanagari.ttf',
                    'useOTL' => 0xFF,
                    'useKashida' => 75,
                ],
            ],
            'default_font' => 'lohitdevanagari',
            'autoScriptToLang' => true,
            'autoLangToFont' => true,
        ]);

        MpdfHtmlWriter::writeInChunks($mpdf, $html);

        return response($mpdf->Output($fileName, 'S'), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
    }

    protected function canManage(Request $request): bool
    {
        $user = $request->user('tenant');

        if (! $user) {
            return false;
        }

        return $user->can('tenant.question-papers.manage')
            || (method_exists($user, 'hasRole') && $user->hasRole('admin'));
    }

    protected function blankPaper(): array
    {
        return [
            'title' => '',
            'exam_type' => 'test',
            'language_mode' => 'bilingual',
            'status' => 'draft',
            'paper_code' => '',
            'series' => '',
            'set_number' => 'SET-1',
            'academic_session' => '',
            'class_id' => '',
            'subject_id' => '',
            'exam_id' => '',
            'scheduled_on' => '',
            'duration_minutes' => '180',
            'max_marks' => '80',
            'pass_marks' => '27',
            'instructions_en' => 'Answer all questions carefully. Read the paper before starting.',
            'instructions_hi' => 'सभी प्रश्नों को ध्यानपूर्वक हल करें। शुरू करने से पहले प्रश्नपत्र ध्यान से पढ़ें।',
            'header_notes_en' => 'Please check that this question paper contains all printed pages.',
            'header_notes_hi' => 'कृपया जांच लें कि इस प्रश्नपत्र के सभी मुद्रित पृष्ठ सही हैं।',
            'footer_notes_en' => 'Attempt every section as instructed.',
            'footer_notes_hi' => 'निर्देशानुसार प्रत्येक खंड हल करें।',
            'pdf_settings' => [
                'show_qr_note' => true,
                'show_roll_boxes' => true,
                'show_watermark' => false,
            ],
            'sections' => [
                [
                    'title_en' => 'Section A',
                    'title_hi' => 'खंड अ',
                    'instructions_en' => 'Choose the correct option.',
                    'instructions_hi' => 'सही विकल्प चुनिए।',
                    'question_type' => 'objective',
                    'marks_per_question' => '1',
                    'answer_word_limit' => '',
                    'questions' => [
                        [
                            'question_type' => 'objective',
                            'difficulty_level' => 'easy',
                            'marks' => '1',
                            'answer_lines' => '0',
                            'text_en' => '',
                            'text_hi' => '',
                            'options_en' => ['Option A', 'Option B', 'Option C', 'Option D'],
                            'options_hi' => ['विकल्प A', 'विकल्प B', 'विकल्प C', 'विकल्प D'],
                        ],
                    ],
                ],
            ],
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

    protected function primaryCopy(?string $english, ?string $hindi, string $languageMode): ?string
    {
        return match ($languageMode) {
            'hindi' => $this->nullableTrim($hindi) ?? $this->nullableTrim($english),
            default => $this->nullableTrim($english) ?? $this->nullableTrim($hindi),
        };
    }

    protected function cleanOptions(array $options): array
    {
        return collect($options)
            ->map(fn (mixed $option) => $this->nullableTrim($option))
            ->filter()
            ->values()
            ->all();
    }

    protected function primaryOptions(array $englishOptions, array $hindiOptions, string $languageMode): array
    {
        return match ($languageMode) {
            'hindi' => $hindiOptions !== [] ? $hindiOptions : $englishOptions,
            default => $englishOptions !== [] ? $englishOptions : $hindiOptions,
        };
    }

    /**
     * @return array<string, mixed>
     */
    protected function paperPayload(QuestionPaper $questionPaper): array
    {
        $questionPaper->load([
            'schoolClass',
            'subject',
            'sections.questions',
            'creator:id,name',
        ]);

        return [
            'id' => $questionPaper->id,
            'title' => $questionPaper->title,
            'exam_type' => $questionPaper->exam_type,
            'language_mode' => $questionPaper->language_mode,
            'status' => $questionPaper->status,
            'paper_code' => $questionPaper->paper_code,
            'series' => $questionPaper->series,
            'set_number' => $questionPaper->set_number,
            'academic_session' => $questionPaper->academic_session,
            'scheduled_on' => $questionPaper->scheduled_on?->format('d/m/Y'),
            'duration_minutes' => $questionPaper->duration_minutes,
            'max_marks' => $questionPaper->max_marks,
            'pass_marks' => $questionPaper->pass_marks,
            'instructions_en' => $questionPaper->instructions_en,
            'instructions_hi' => $questionPaper->instructions_hi,
            'header_notes_en' => $questionPaper->header_notes_en,
            'header_notes_hi' => $questionPaper->header_notes_hi,
            'footer_notes_en' => $questionPaper->footer_notes_en,
            'footer_notes_hi' => $questionPaper->footer_notes_hi,
            'pdf_settings' => $questionPaper->pdf_settings ?? [],
            'class_name' => $questionPaper->schoolClass?->name_en ?? $questionPaper->schoolClass?->name,
            'subject_name' => $questionPaper->subject?->name_en ?? $questionPaper->subject?->name,
            'created_by' => $questionPaper->creator?->name,
            'sections' => $questionPaper->sections->map(fn (QuestionPaperSection $section) => [
                'id' => $section->id,
                'title_en' => $section->title_en,
                'title_hi' => $section->title_hi,
                'instructions_en' => $section->instructions_en,
                'instructions_hi' => $section->instructions_hi,
                'marks_per_question' => $section->marks_per_question,
                'question_count' => $section->question_count,
                'questions' => $section->questions->map(fn (QuestionPaperQuestion $question) => [
                    'id' => $question->id,
                    'question_number' => $question->question_number,
                    'question_type' => $question->question_type,
                    'marks' => $question->marks,
                    'answer_lines' => $question->answer_lines,
                    'text_en' => $question->text_en,
                    'text_hi' => $question->text_hi,
                    'options_en' => $question->options_en ?? [],
                    'options_hi' => $question->options_hi ?? [],
                ])->values(),
            ])->values(),
        ];
    }
}
