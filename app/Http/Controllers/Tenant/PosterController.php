<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Poster;
use App\Support\MpdfHtmlWriter;
use App\Support\PosterTemplateCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Mpdf\Config\ConfigVariables;
use Mpdf\Config\FontVariables;
use Mpdf\Mpdf;
use Symfony\Component\Process\Process;
use Yajra\DataTables\Facades\DataTables;

class PosterController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $canManage = $this->canManage($request);
        $baseQuery = Poster::query()->with('creator:id,name');

        $transformPoster = fn (Poster $poster): array => [
            'id' => $poster->id,
            'category' => $poster->category,
            'template_key' => $poster->template_key,
            'template_name' => PosterTemplateCatalog::find($poster->template_key)['name'] ?? Str::headline(str_replace('-', ' ', $poster->template_key)),
            'title' => $poster->title_en,
            'subtitle' => $poster->subtitle_en,
            'status' => $poster->status,
            'language_mode' => $poster->language_mode,
            'background_image_url' => $this->browserImageUrl($poster->background_image_url),
            'creator_name' => $poster->creator?->name,
            'updated_at' => $poster->updated_at?->format('d M Y'),
            'show_url' => route('tenant.posters.show', $poster),
            'edit_url' => $canManage ? route('tenant.posters.edit', $poster) : null,
            'delete_url' => $canManage ? route('tenant.posters.destroy', $poster) : null,
            'pdf_url' => route('tenant.posters.pdf', $poster),
            'png_url' => route('tenant.posters.download', ['poster' => $poster, 'format' => 'png']),
            'jpg_url' => route('tenant.posters.download', ['poster' => $poster, 'format' => 'jpg']),
        ];

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($baseQuery)
                ->filterColumn('title', function ($q, string $keyword): void {
                    $q->where('title_en', 'like', "%{$keyword}%");
                })
                ->orderColumn('title', function ($q, string $order): void {
                    $q->orderBy('title_en', $order);
                });

            return \App\Support\YajraDataTableResponder::make($dataTable, $transformPoster);
        }

        $posters = (clone $baseQuery)
            ->latest('created_at')
            ->paginate(12)
            ->through($transformPoster);

        return Inertia::render('Tenant/Posters/Index', [
            'posters' => $posters,
            'can_manage' => $canManage,
            'routes' => [
                'create' => $canManage ? route('tenant.posters.create') : null,
            ],
            'templates_by_category' => PosterTemplateCatalog::groupedByCategory(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/Posters/Create', [
            'poster' => $this->blankPoster(),
            'templates' => PosterTemplateCatalog::all(),
            'templates_by_category' => PosterTemplateCatalog::groupedByCategory(),
            'submit_url' => route('tenant.posters.store'),
            'index_url' => route('tenant.posters.index'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatePoster($request);

        $poster = new Poster();
        $this->savePoster($poster, $validated, $request);

        return Redirect::route('tenant.posters.show', $poster)
            ->with('success', 'Poster created successfully.');
    }

    public function edit(Poster $poster): Response
    {
        return Inertia::render('Tenant/Posters/Edit', [
            'poster' => $this->posterFormPayload($poster),
            'templates' => PosterTemplateCatalog::all(),
            'templates_by_category' => PosterTemplateCatalog::groupedByCategory(),
            'submit_url' => route('tenant.posters.update', $poster),
            'index_url' => route('tenant.posters.index'),
        ]);
    }

    public function update(Request $request, Poster $poster): RedirectResponse
    {
        $validated = $this->validatePoster($request);
        $this->savePoster($poster, $validated, $request);

        return Redirect::route('tenant.posters.show', $poster)
            ->with('success', 'Poster updated successfully.');
    }

    public function show(Poster $poster): Response
    {
        return Inertia::render('Tenant/Posters/Show', [
            'poster' => $this->posterPayload($poster),
            'index_url' => route('tenant.posters.index'),
            'pdf_url' => route('tenant.posters.pdf', $poster),
            'png_url' => route('tenant.posters.download', ['poster' => $poster, 'format' => 'png']),
            'jpg_url' => route('tenant.posters.download', ['poster' => $poster, 'format' => 'jpg']),
            'edit_url' => route('tenant.posters.edit', $poster),
        ]);
    }

    public function destroy(Poster $poster): RedirectResponse
    {
        foreach ($this->imageUrlsFromPoster($poster) as $imageUrl) {
            $this->deleteStoredImage($imageUrl);
        }

        $poster->delete();

        return Redirect::route('tenant.posters.index')
            ->with('success', 'Poster deleted successfully.');
    }

    public function pdf(Poster $poster): HttpResponse
    {
        $fileName = str($poster->title_en)->slug('-')->append('.pdf')->toString();
        $pdfBinary = $this->renderPosterPdfBinary($this->posterPayload($poster, false), $fileName);

        return response($pdfBinary, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
    }

    public function download(Poster $poster, string $format): HttpResponse
    {
        abort_unless(in_array($format, ['png', 'jpg'], true), 404);

        $fileName = str($poster->title_en)->slug('-')->append('.'.$format)->toString();
        $pdfBinary = $this->renderPosterPdfBinary(
            $this->posterPayload($poster, false),
            str($poster->title_en)->slug('-')->append('.pdf')->toString(),
        );
        $imageBinary = $this->renderPosterImageBinary($pdfBinary, $format);

        return response($imageBinary, 200, [
            'Content-Type' => $format === 'png' ? 'image/png' : 'image/jpeg',
            'Content-Disposition' => 'attachment; filename="'.$fileName.'"',
        ]);
    }

    protected function renderPosterPdfBinary(array $payload, string $fileName): string
    {
        $html = view('tenant.posters.pdf', [
            'poster' => $payload,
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
            'format' => [297, 420],
            'margin_left' => 0,
            'margin_right' => 0,
            'margin_top' => 0,
            'margin_bottom' => 0,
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

        return $mpdf->Output($fileName, 'S');
    }

    protected function renderPosterImageBinary(string $pdfBinary, string $format): string
    {
        $renderDir = storage_path('app/poster-renders');

        if (! is_dir($renderDir)) {
            mkdir($renderDir, 0775, true);
        }

        $basename = (string) Str::uuid();
        $pdfPath = $renderDir.'/'.$basename.'.pdf';
        $outputPrefix = $renderDir.'/'.$basename;
        $outputPath = $outputPrefix.'.'.$format;

        file_put_contents($pdfPath, $pdfBinary);

        try {
            $pdftoppmBin = trim((string) shell_exec('command -v pdftoppm 2>/dev/null')) ?: (is_executable('/usr/bin/pdftoppm') ? '/usr/bin/pdftoppm' : '');

            if ($pdftoppmBin !== '') {
                $command = [
                    $pdftoppmBin,
                    '-singlefile',
                    '-r',
                    '220',
                    $format === 'png' ? '-png' : '-jpeg',
                ];

                if ($format === 'jpg') {
                    $command[] = '-jpegopt';
                    $command[] = 'quality=92,optimize=y,progressive=y';
                }

                $command[] = $pdfPath;
                $command[] = $outputPrefix;

                $process = new Process($command);
                $process->run();

                if ($process->isSuccessful() && is_file($outputPath)) {
                    $contents = file_get_contents($outputPath);

                    if ($contents !== false) {
                        return $contents;
                    }
                }
            }

            $gsBin = trim((string) shell_exec('command -v gs 2>/dev/null')) ?: (is_executable('/usr/bin/gs') ? '/usr/bin/gs' : '');

            if ($gsBin !== '') {
                $gsCommand = [
                    $gsBin,
                    '-dSAFER',
                    '-dBATCH',
                    '-dNOPAUSE',
                    '-dFirstPage=1',
                    '-dLastPage=1',
                    '-r200',
                    $format === 'png' ? '-sDEVICE=png16m' : '-sDEVICE=jpeg',
                    '-sOutputFile='.$outputPath,
                    $pdfPath,
                ];

                $gsProcess = new Process($gsCommand);
                $gsProcess->run();

                if ($gsProcess->isSuccessful() && is_file($outputPath)) {
                    $contents = file_get_contents($outputPath);

                    if ($contents !== false) {
                        return $contents;
                    }
                }
            }

            if (extension_loaded('imagick')) {
                $imagick = new \Imagick();
                $imagick->setResolution(200, 200);
                $imagick->readImage($pdfPath.'[0]');
                $imagick->setImageFormat($format === 'png' ? 'png' : 'jpeg');

                if ($format === 'jpg') {
                    $imagick->setImageCompressionQuality(92);
                }

                $blob = $imagick->getImageBlob();
                $imagick->clear();
                $imagick->destroy();

                return $blob;
            }

            throw new \RuntimeException('Unable to render poster image export. Install poppler-utils (pdftoppm), ghostscript, or php-imagick.');
        } finally {
            @unlink($pdfPath);
            @unlink($outputPrefix.'.png');
            @unlink($outputPrefix.'.jpg');
        }
    }

    protected function validatePoster(Request $request): array
    {
        $templateKey = (string) $request->input('template_key', '');
        $template = PosterTemplateCatalog::find($templateKey);
        $fields = collect($template['fields'] ?? []);

        $validated = $request->validate([
            'category' => ['required', Rule::in(PosterTemplateCatalog::categories())],
            'template_key' => ['required', Rule::in(array_keys(PosterTemplateCatalog::templates()))],
            'language_mode' => ['required', Rule::in(['english', 'hindi', 'bilingual'])],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'settings' => ['nullable', 'array'],
            'settings.theme_style' => ['nullable', Rule::in(array_keys($this->themeOptions()))],
            'settings.frame_style' => ['nullable', Rule::in(array_keys($this->frameOptions()))],
            'title_en' => ['required', 'string', 'max:255'],
            'title_hi' => ['nullable', 'string', 'max:255'],
            'subtitle_en' => ['nullable', 'string', 'max:255'],
            'subtitle_hi' => ['nullable', 'string', 'max:255'],
            'body_en' => ['nullable', 'string', 'max:3000'],
            'body_hi' => ['nullable', 'string', 'max:3000'],
            'existing_background_image_url' => ['nullable', 'string', 'max:2048'],
            'existing_school_logo_url' => ['nullable', 'string', 'max:2048'],
            'background_image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'school_logo' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'details' => ['nullable', 'array'],
            'details.schedule_date' => ['nullable', 'date'],
            'details.schedule_time' => ['nullable', 'string', 'max:100'],
            'details.venue_en' => ['nullable', 'string', 'max:255'],
            'details.venue_hi' => ['nullable', 'string', 'max:255'],
            'details.audience_en' => ['nullable', 'string', 'max:255'],
            'details.audience_hi' => ['nullable', 'string', 'max:255'],
            'details.result_stats_en' => ['nullable', 'array'],
            'details.result_stats_en.*' => ['nullable', 'string', 'max:120'],
            'details.result_stats_hi' => ['nullable', 'array'],
            'details.result_stats_hi.*' => ['nullable', 'string', 'max:120'],
            'details.bullet_points_en' => ['nullable', 'array'],
            'details.bullet_points_en.*' => ['nullable', 'string', 'max:255'],
            'details.bullet_points_hi' => ['nullable', 'array'],
            'details.bullet_points_hi.*' => ['nullable', 'string', 'max:255'],
            'details.achievement_highlights_en' => ['nullable', 'array'],
            'details.achievement_highlights_en.*' => ['nullable', 'string', 'max:255'],
            'details.achievement_highlights_hi' => ['nullable', 'array'],
            'details.achievement_highlights_hi.*' => ['nullable', 'string', 'max:255'],
            'details.honour_roll_en' => ['nullable', 'array'],
            'details.honour_roll_en.*' => ['nullable', 'string', 'max:255'],
            'details.honour_roll_hi' => ['nullable', 'array'],
            'details.honour_roll_hi.*' => ['nullable', 'string', 'max:255'],
            'details.hero_student' => ['nullable', 'array'],
            'details.hero_student.name_en' => ['nullable', 'string', 'max:255'],
            'details.hero_student.name_hi' => ['nullable', 'string', 'max:255'],
            'details.hero_student.father_name_en' => ['nullable', 'string', 'max:255'],
            'details.hero_student.father_name_hi' => ['nullable', 'string', 'max:255'],
            'details.hero_student.class_name_en' => ['nullable', 'string', 'max:120'],
            'details.hero_student.class_name_hi' => ['nullable', 'string', 'max:120'],
            'details.hero_student.percentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'details.hero_student.marks' => ['nullable', 'string', 'max:120'],
            'details.hero_student.highlight_en' => ['nullable', 'string', 'max:255'],
            'details.hero_student.highlight_hi' => ['nullable', 'string', 'max:255'],
            'details.hero_student.existing_image_url' => ['nullable', 'string', 'max:2048'],
            'details.hero_student.image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'details.winners' => ['nullable', 'array'],
            'details.winners.*.position' => ['nullable', 'string', 'max:32'],
            'details.winners.*.name_en' => ['nullable', 'string', 'max:255'],
            'details.winners.*.name_hi' => ['nullable', 'string', 'max:255'],
            'details.winners.*.father_name_en' => ['nullable', 'string', 'max:255'],
            'details.winners.*.father_name_hi' => ['nullable', 'string', 'max:255'],
            'details.winners.*.percentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'details.winners.*.marks' => ['nullable', 'string', 'max:120'],
            'details.winners.*.existing_image_url' => ['nullable', 'string', 'max:2048'],
            'details.winners.*.image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'details.showcase' => ['nullable', 'array'],
            'details.showcase.class_12_title' => ['nullable', 'string', 'max:255'],
            'details.showcase.class_10_title' => ['nullable', 'string', 'max:255'],
            'details.showcase.admission_title' => ['nullable', 'string', 'max:255'],
            'details.showcase.admission_session' => ['nullable', 'string', 'max:255'],
            'details.showcase.quote_text' => ['nullable', 'string', 'max:1000'],
            'details.showcase.footer_text' => ['nullable', 'string', 'max:1000'],
            'details.showcase.feature_points' => ['nullable', 'array'],
            'details.showcase.feature_points.*' => ['nullable', 'string', 'max:255'],
            'details.showcase.admission_lines' => ['nullable', 'array'],
            'details.showcase.admission_lines.*' => ['nullable', 'string', 'max:255'],
            'details.showcase.existing_campus_image_url' => ['nullable', 'string', 'max:2048'],
            'details.showcase.campus_image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'details.showcase.left_toppers' => ['nullable', 'array'],
            'details.showcase.left_toppers.*.name' => ['nullable', 'string', 'max:255'],
            'details.showcase.left_toppers.*.parent' => ['nullable', 'string', 'max:255'],
            'details.showcase.left_toppers.*.score' => ['nullable', 'string', 'max:120'],
            'details.showcase.left_toppers.*.existing_image_url' => ['nullable', 'string', 'max:2048'],
            'details.showcase.left_toppers.*.image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'details.showcase.right_toppers' => ['nullable', 'array'],
            'details.showcase.right_toppers.*.name' => ['nullable', 'string', 'max:255'],
            'details.showcase.right_toppers.*.parent' => ['nullable', 'string', 'max:255'],
            'details.showcase.right_toppers.*.score' => ['nullable', 'string', 'max:120'],
            'details.showcase.right_toppers.*.existing_image_url' => ['nullable', 'string', 'max:2048'],
            'details.showcase.right_toppers.*.image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'details.showcase.gallery_items' => ['nullable', 'array'],
            'details.showcase.gallery_items.*.title' => ['nullable', 'string', 'max:255'],
            'details.showcase.gallery_items.*.existing_image_url' => ['nullable', 'string', 'max:2048'],
            'details.showcase.gallery_items.*.image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'details.showcase.staff_rows' => ['nullable', 'array'],
            'details.showcase.staff_rows.*.name' => ['nullable', 'string', 'max:255'],
            'details.showcase.staff_rows.*.designation' => ['nullable', 'string', 'max:255'],
            'details.showcase.staff_rows.*.experience' => ['nullable', 'string', 'max:120'],
            'details.showcase.stat_boxes' => ['nullable', 'array'],
            'details.showcase.stat_boxes.*.title' => ['nullable', 'string', 'max:255'],
            'details.showcase.stat_boxes.*.lines' => ['nullable', 'array'],
            'details.showcase.stat_boxes.*.lines.*' => ['nullable', 'string', 'max:255'],
            'details.showcase.merit_students' => ['nullable', 'array'],
            'details.showcase.merit_students.*.name' => ['nullable', 'string', 'max:255'],
            'details.showcase.merit_students.*.score' => ['nullable', 'string', 'max:120'],
            'details.showcase.merit_students.*.existing_image_url' => ['nullable', 'string', 'max:2048'],
            'details.showcase.merit_students.*.image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        if (($template['category'] ?? null) !== ($validated['category'] ?? null)) {
            throw ValidationException::withMessages([
                'template_key' => 'Selected template does not belong to the chosen category.',
            ]);
        }

        if ($fields->contains('winners')) {
            $winnerCount = count($validated['details']['winners'] ?? []);

            if ($winnerCount < 3) {
                throw ValidationException::withMessages([
                    'details.winners' => 'This result template requires first, second, and third position entries.',
                ]);
            }
        }

        return $validated;
    }

    protected function savePoster(Poster $poster, array $validated, Request $request): void
    {
        $details = $validated['details'] ?? [];
        $status = $validated['status'];
        $languageMode = $validated['language_mode'];
        $settings = $this->normalizePosterSettings($validated['settings'] ?? ($poster->settings ?? []));

        $backgroundImageUrl = $this->syncSingleImage(
            $validated['existing_background_image_url'] ?? null,
            $validated['background_image'] ?? null,
            $poster->background_image_url,
            'backgrounds',
        );

        $schoolLogoUrl = $this->syncSingleImage(
            $validated['existing_school_logo_url'] ?? null,
            $validated['school_logo'] ?? null,
            $poster->school_logo_url,
            'logos',
        );

        if (isset($details['hero_student']) && is_array($details['hero_student'])) {
            $heroStudent = $details['hero_student'];
            $heroStudent['image_url'] = $this->syncSingleImage(
                $heroStudent['existing_image_url'] ?? null,
                $heroStudent['image'] ?? null,
                data_get($poster->details, 'hero_student.image_url'),
                'students',
            );
            unset($heroStudent['existing_image_url'], $heroStudent['image']);
            $details['hero_student'] = $heroStudent;
        }

        $posterWinners = collect($details['winners'] ?? [])
            ->values()
            ->map(function (mixed $winner, int $index) use ($poster) {
                if (! is_array($winner)) {
                    return null;
                }

                $existingUrl = data_get($poster->details, "winners.{$index}.image_url");
                $winner['image_url'] = $this->syncSingleImage(
                    $winner['existing_image_url'] ?? null,
                    $winner['image'] ?? null,
                    $existingUrl,
                    'winners',
                );
                unset($winner['existing_image_url'], $winner['image']);

                return $winner;
            })
            ->filter()
            ->values()
            ->all();

        if ($posterWinners !== []) {
            $details['winners'] = $posterWinners;
        }

        if (isset($details['showcase']) && is_array($details['showcase'])) {
            $showcase = $details['showcase'];
            $showcase['campus_image_url'] = $this->syncSingleImage(
                $showcase['existing_campus_image_url'] ?? null,
                $showcase['campus_image'] ?? null,
                data_get($poster->details, 'showcase.campus_image_url'),
                'showcase',
            );
            unset($showcase['existing_campus_image_url'], $showcase['campus_image']);

            $showcase['left_toppers'] = $this->syncImageEntries(
                $showcase['left_toppers'] ?? [],
                data_get($poster->details, 'showcase.left_toppers', []),
                'showcase-left',
            );
            $showcase['right_toppers'] = $this->syncImageEntries(
                $showcase['right_toppers'] ?? [],
                data_get($poster->details, 'showcase.right_toppers', []),
                'showcase-right',
            );
            $showcase['gallery_items'] = $this->syncImageEntries(
                $showcase['gallery_items'] ?? [],
                data_get($poster->details, 'showcase.gallery_items', []),
                'showcase-gallery',
            );
            $showcase['merit_students'] = $this->syncImageEntries(
                $showcase['merit_students'] ?? [],
                data_get($poster->details, 'showcase.merit_students', []),
                'showcase-merit',
            );

            $details['showcase'] = $showcase;
        }

        $poster->fill([
            'category' => $validated['category'],
            'template_key' => $validated['template_key'],
            'language_mode' => $languageMode,
            'status' => $status,
            'title' => $this->primaryCopy($validated['title_en'] ?? null, $validated['title_hi'] ?? null, $languageMode) ?? trim((string) $validated['title_en']),
            'title_en' => trim((string) $validated['title_en']),
            'title_hi' => $this->nullableTrim($validated['title_hi'] ?? null),
            'subtitle' => $this->primaryCopy($validated['subtitle_en'] ?? null, $validated['subtitle_hi'] ?? null, $languageMode),
            'subtitle_en' => $this->nullableTrim($validated['subtitle_en'] ?? null),
            'subtitle_hi' => $this->nullableTrim($validated['subtitle_hi'] ?? null),
            'body' => $this->primaryCopy($validated['body_en'] ?? null, $validated['body_hi'] ?? null, $languageMode),
            'body_en' => $this->nullableTrim($validated['body_en'] ?? null),
            'body_hi' => $this->nullableTrim($validated['body_hi'] ?? null),
            'background_image_url' => $backgroundImageUrl,
            'school_logo_url' => $schoolLogoUrl,
            'details' => $this->normalizeDetails($details),
            'settings' => $settings + [
                'template' => PosterTemplateCatalog::find($validated['template_key']),
            ],
            'meta' => [
                'school_name' => tenant()?->displayName() ?? config('app.name'),
                'school_slogan' => tenant()?->slogan,
            ],
            'created_by' => $poster->exists ? $poster->created_by : $request->user('tenant')?->id,
            'updated_by' => $request->user('tenant')?->id,
            'published_at' => $status === 'published' ? ($poster->published_at ?? now()) : null,
        ]);

        $poster->save();
    }

    protected function normalizeDetails(array $details): array
    {
        $arrayKeys = [
            'result_stats_en',
            'result_stats_hi',
            'bullet_points_en',
            'bullet_points_hi',
            'achievement_highlights_en',
            'achievement_highlights_hi',
            'honour_roll_en',
            'honour_roll_hi',
        ];

        foreach ($arrayKeys as $key) {
            $details[$key] = collect($details[$key] ?? [])
                ->map(fn (mixed $value) => $this->nullableTrim($value))
                ->filter()
                ->values()
                ->all();
        }

        if (isset($details['showcase']) && is_array($details['showcase'])) {
            $details['showcase']['feature_points'] = collect($details['showcase']['feature_points'] ?? [])
                ->map(fn (mixed $value) => $this->nullableTrim($value))
                ->filter()
                ->values()
                ->all();

            $details['showcase']['admission_lines'] = collect($details['showcase']['admission_lines'] ?? [])
                ->map(fn (mixed $value) => $this->nullableTrim($value))
                ->filter()
                ->values()
                ->all();

            $details['showcase']['stat_boxes'] = collect($details['showcase']['stat_boxes'] ?? [])
                ->map(function (mixed $box): ?array {
                    if (! is_array($box)) {
                        return null;
                    }

                    $box['title'] = $this->nullableTrim($box['title'] ?? null);
                    $box['lines'] = collect($box['lines'] ?? [])
                        ->map(fn (mixed $value) => $this->nullableTrim($value))
                        ->filter()
                        ->values()
                        ->all();

                    return $box['title'] || $box['lines'] !== [] ? $box : null;
                })
                ->filter()
                ->values()
                ->all();
        }

        return $details;
    }

    /**
     * @param  array<int, mixed>  $items
     * @param  array<int, mixed>  $currentItems
     * @return array<int, mixed>
     */
    protected function syncImageEntries(array $items, array $currentItems, string $folder): array
    {
        return collect($items)
            ->values()
            ->map(function (mixed $item, int $index) use ($currentItems, $folder) {
                if (! is_array($item)) {
                    return null;
                }

                $item['image_url'] = $this->syncSingleImage(
                    $item['existing_image_url'] ?? null,
                    $item['image'] ?? null,
                    data_get($currentItems, "{$index}.image_url"),
                    $folder,
                );
                unset($item['existing_image_url'], $item['image']);

                return $item;
            })
            ->filter()
            ->values()
            ->all();
    }

    protected function syncSingleImage(mixed $keptValue, mixed $uploadedFile, ?string $currentUrl, string $folder): ?string
    {
        $keepExisting = is_string($keptValue) ? $this->normalizeStoredImageUrl($keptValue) : null;

        if ($uploadedFile instanceof UploadedFile) {
            if ($currentUrl && $currentUrl !== $keepExisting) {
                $this->deleteStoredImage($currentUrl);
            }

            $path = $this->storeUploadedImage($uploadedFile, $folder);

            return '/storage/'.$path;
        }

        if ($keepExisting !== null) {
            return $keepExisting;
        }

        if ($currentUrl) {
            $this->deleteStoredImage($currentUrl);
        }

        return null;
    }

    protected function storeUploadedImage(UploadedFile $uploadedImage, string $folder): string
    {
        $tenantKey = (string) (tenant()?->id ?? 'default');
        $extension = $uploadedImage->getClientOriginalExtension() ?: $uploadedImage->extension() ?: 'jpg';
        $filename = Str::uuid()->toString().'.'.$extension;

        return $uploadedImage->storeAs(
            "posters/{$tenantKey}/{$folder}",
            $filename,
            'public',
        );
    }

    protected function deleteStoredImage(string $imageUrl): void
    {
        if (! str_starts_with($imageUrl, '/storage/')) {
            return;
        }

        Storage::disk('public')->delete(Str::after($imageUrl, '/storage/'));
    }

    /**
     * @return array<int, string>
     */
    protected function imageUrlsFromPoster(Poster $poster): array
    {
        $details = $poster->details ?? [];

        return collect([
            $poster->background_image_url,
            $poster->school_logo_url,
            data_get($details, 'hero_student.image_url'),
            ...collect($details['winners'] ?? [])->pluck('image_url')->all(),
        ])
            ->filter(fn (mixed $value) => is_string($value) && $value !== '')
            ->unique()
            ->values()
            ->all();
    }

    protected function canManage(Request $request): bool
    {
        $user = $request->user('tenant');

        if (! $user) {
            return false;
        }

        return $user->can('tenant.posters.manage')
            || (method_exists($user, 'hasRole') && $user->hasRole('admin'));
    }

    protected function blankPoster(): array
    {
        return [
            'category' => 'result',
            'template_key' => 'result-merit-trio',
            'language_mode' => 'bilingual',
            'status' => 'draft',
            'settings' => $this->defaultPosterSettings(),
            'title_en' => 'Board Result Celebration 2026',
            'title_hi' => 'बोर्ड परीक्षा परिणाम 2026',
            'subtitle_en' => 'Celebrating academic excellence and school pride',
            'subtitle_hi' => 'शैक्षणिक उत्कृष्टता और विद्यालय गौरव का उत्सव',
            'body_en' => 'Our students have brought glory to the school with disciplined effort, family support, and teacher guidance.',
            'body_hi' => 'हमारे विद्यार्थियों ने अनुशासन, परिवार के सहयोग और शिक्षकों के मार्गदर्शन से विद्यालय का नाम रोशन किया है।',
            'existing_background_image_url' => null,
            'existing_school_logo_url' => null,
            'background_image' => null,
            'school_logo' => null,
            'details' => [
                'schedule_date' => '',
                'schedule_time' => '',
                'venue_en' => '',
                'venue_hi' => '',
                'audience_en' => '',
                'audience_hi' => '',
                'result_stats_en' => ['School result 98%', 'Distinction achievers 24', 'First division 96'],
                'result_stats_hi' => ['विद्यालय परिणाम 98%', 'विशिष्ट श्रेणी 24', 'प्रथम श्रेणी 96'],
                'bullet_points_en' => ['Join us for the celebration', 'Parents and students are welcome'],
                'bullet_points_hi' => ['उत्सव में शामिल हों', 'अभिभावक और छात्र आमंत्रित हैं'],
                'achievement_highlights_en' => ['District-level recognition', 'Outstanding consistency', 'School leadership honour'],
                'achievement_highlights_hi' => ['जिला स्तर पर सम्मान', 'उत्कृष्ट निरंतरता', 'विद्यालय नेतृत्व सम्मान'],
                'honour_roll_en' => ['State merit list entry', 'Science fair gold medal', 'Sports excellence award'],
                'honour_roll_hi' => ['राज्य मेरिट सूची', 'विज्ञान प्रदर्शनी स्वर्ण पदक', 'खेल उत्कृष्टता पुरस्कार'],
                'hero_student' => [
                    'name_en' => '',
                    'name_hi' => '',
                    'father_name_en' => '',
                    'father_name_hi' => '',
                    'class_name_en' => '',
                    'class_name_hi' => '',
                    'percentage' => '',
                    'marks' => '',
                    'highlight_en' => '',
                    'highlight_hi' => '',
                    'existing_image_url' => null,
                    'image' => null,
                ],
                'winners' => [
                    [
                        'position' => '1st',
                        'name_en' => '',
                        'name_hi' => '',
                        'father_name_en' => '',
                        'father_name_hi' => '',
                        'percentage' => '',
                        'marks' => '',
                        'existing_image_url' => null,
                        'image' => null,
                    ],
                    [
                        'position' => '2nd',
                        'name_en' => '',
                        'name_hi' => '',
                        'father_name_en' => '',
                        'father_name_hi' => '',
                        'percentage' => '',
                        'marks' => '',
                        'existing_image_url' => null,
                        'image' => null,
                    ],
                    [
                        'position' => '3rd',
                        'name_en' => '',
                        'name_hi' => '',
                        'father_name_en' => '',
                        'father_name_hi' => '',
                        'percentage' => '',
                        'marks' => '',
                        'existing_image_url' => null,
                        'image' => null,
                    ],
                ],
                'showcase' => [
                    'class_12_title' => 'कक्षा:- 12 परीक्षा परिणाम',
                    'class_10_title' => 'कक्षा:- 10 परीक्षा परिणाम',
                    'admission_title' => 'प्रवेश प्रारंभ',
                    'admission_session' => '1 अप्रैल 2026 से कक्षा 1 से 12 सत्र 2026-27',
                    'quote_text' => 'शिक्षा वह शेरनी का दूध है, जो पियेगा, वही दहाड़ेगा।',
                    'footer_text' => 'निवेदक:- प्राचार्य, SDMC / SMC सदस्य एवं विद्यालय परिवार',
                    'feature_points' => [
                        'उपलब्ध सुविधाएं',
                        'स्मार्ट कक्षाएं और कंप्यूटर लैब',
                        'बालिका शिक्षा पर विशेष ध्यान',
                        'खेलकूद, सांस्कृतिक और एनएसएस गतिविधियां',
                    ],
                    'admission_lines' => [
                        'प्रवेश खुला है',
                        'विद्यालय में गुणवत्तापूर्ण शिक्षा',
                        'नियमित अनुशासन और अनुभवी स्टाफ',
                    ],
                    'existing_campus_image_url' => null,
                    'campus_image' => null,
                    'left_toppers' => [
                        ['name' => '', 'parent' => '', 'score' => '90.00%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'parent' => '', 'score' => '84.80%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'parent' => '', 'score' => '84.80%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'parent' => '', 'score' => '83.20%', 'existing_image_url' => null, 'image' => null],
                    ],
                    'right_toppers' => [
                        ['name' => '', 'parent' => '', 'score' => '86.33%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'parent' => '', 'score' => '83.83%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'parent' => '', 'score' => '80.83%', 'existing_image_url' => null, 'image' => null],
                    ],
                    'gallery_items' => [
                        ['title' => 'राष्ट्रीय सेवा योजना', 'existing_image_url' => null, 'image' => null],
                        ['title' => 'प्रार्थना सभा', 'existing_image_url' => null, 'image' => null],
                        ['title' => 'शैक्षिक भ्रमण', 'existing_image_url' => null, 'image' => null],
                        ['title' => 'खेलकूद गतिविधि', 'existing_image_url' => null, 'image' => null],
                        ['title' => 'टेबलेट वितरण', 'existing_image_url' => null, 'image' => null],
                        ['title' => 'वृक्षारोपण अभियान', 'existing_image_url' => null, 'image' => null],
                    ],
                    'staff_rows' => [
                        ['name' => 'श्री उदाहरण', 'designation' => 'व्याख्याता', 'experience' => '14 वर्ष'],
                        ['name' => 'श्रीमती उदाहरण', 'designation' => 'वरिष्ठ अध्यापक', 'experience' => '9 वर्ष'],
                        ['name' => 'श्री स्टाफ सदस्य', 'designation' => 'अध्यापक', 'experience' => '6 वर्ष'],
                    ],
                    'stat_boxes' => [
                        ['title' => 'कक्षा 12 परिणाम', 'lines' => ['80% से अधिक 9', '75% से अधिक 21', '70% से अधिक 29']],
                        ['title' => 'कक्षा 10 परिणाम', 'lines' => ['80% से अधिक 7', '75% से अधिक 16', '70% से अधिक 29']],
                    ],
                    'merit_students' => [
                        ['name' => '', 'score' => '83.00%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'score' => '82.80%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'score' => '81.80%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'score' => '80.00%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'score' => '79.17%', 'existing_image_url' => null, 'image' => null],
                        ['name' => '', 'score' => '78.83%', 'existing_image_url' => null, 'image' => null],
                    ],
                ],
            ],
        ];
    }

    protected function posterFormPayload(Poster $poster): array
    {
        $details = $poster->details ?? [];
        $hero = $details['hero_student'] ?? [];

        $winners = collect($details['winners'] ?? [])->values()->map(fn (mixed $winner) => [
            'position' => data_get($winner, 'position', ''),
            'name_en' => data_get($winner, 'name_en', ''),
            'name_hi' => data_get($winner, 'name_hi', ''),
            'father_name_en' => data_get($winner, 'father_name_en', ''),
            'father_name_hi' => data_get($winner, 'father_name_hi', ''),
            'percentage' => data_get($winner, 'percentage', ''),
            'marks' => data_get($winner, 'marks', ''),
            'existing_image_url' => $this->browserImageUrl(data_get($winner, 'image_url')),
            'image' => null,
        ])->all();
        $showcase = $details['showcase'] ?? [];

        return [
            'category' => $poster->category,
            'template_key' => $poster->template_key,
            'language_mode' => $poster->language_mode,
            'status' => $poster->status,
            'settings' => $this->normalizePosterSettings($poster->settings ?? []),
            'title_en' => $poster->title_en,
            'title_hi' => $poster->title_hi ?? '',
            'subtitle_en' => $poster->subtitle_en ?? '',
            'subtitle_hi' => $poster->subtitle_hi ?? '',
            'body_en' => $poster->body_en ?? '',
            'body_hi' => $poster->body_hi ?? '',
            'existing_background_image_url' => $this->browserImageUrl($poster->background_image_url),
            'existing_school_logo_url' => $this->browserImageUrl($poster->school_logo_url),
            'background_image' => null,
            'school_logo' => null,
            'details' => [
                'schedule_date' => (string) ($details['schedule_date'] ?? ''),
                'schedule_time' => (string) ($details['schedule_time'] ?? ''),
                'venue_en' => (string) ($details['venue_en'] ?? ''),
                'venue_hi' => (string) ($details['venue_hi'] ?? ''),
                'audience_en' => (string) ($details['audience_en'] ?? ''),
                'audience_hi' => (string) ($details['audience_hi'] ?? ''),
                'result_stats_en' => $details['result_stats_en'] ?? [''],
                'result_stats_hi' => $details['result_stats_hi'] ?? [''],
                'bullet_points_en' => $details['bullet_points_en'] ?? [''],
                'bullet_points_hi' => $details['bullet_points_hi'] ?? [''],
                'achievement_highlights_en' => $details['achievement_highlights_en'] ?? [''],
                'achievement_highlights_hi' => $details['achievement_highlights_hi'] ?? [''],
                'honour_roll_en' => $details['honour_roll_en'] ?? [''],
                'honour_roll_hi' => $details['honour_roll_hi'] ?? [''],
                'hero_student' => [
                    'name_en' => (string) ($hero['name_en'] ?? ''),
                    'name_hi' => (string) ($hero['name_hi'] ?? ''),
                    'father_name_en' => (string) ($hero['father_name_en'] ?? ''),
                    'father_name_hi' => (string) ($hero['father_name_hi'] ?? ''),
                    'class_name_en' => (string) ($hero['class_name_en'] ?? ''),
                    'class_name_hi' => (string) ($hero['class_name_hi'] ?? ''),
                    'percentage' => (string) ($hero['percentage'] ?? ''),
                    'marks' => (string) ($hero['marks'] ?? ''),
                    'highlight_en' => (string) ($hero['highlight_en'] ?? ''),
                    'highlight_hi' => (string) ($hero['highlight_hi'] ?? ''),
                    'existing_image_url' => $this->browserImageUrl($hero['image_url'] ?? null),
                    'image' => null,
                ],
                'winners' => $winners === [] ? $this->blankPoster()['details']['winners'] : $winners,
                'showcase' => [
                    'class_12_title' => (string) ($showcase['class_12_title'] ?? ''),
                    'class_10_title' => (string) ($showcase['class_10_title'] ?? ''),
                    'admission_title' => (string) ($showcase['admission_title'] ?? ''),
                    'admission_session' => (string) ($showcase['admission_session'] ?? ''),
                    'quote_text' => (string) ($showcase['quote_text'] ?? ''),
                    'footer_text' => (string) ($showcase['footer_text'] ?? ''),
                    'feature_points' => $showcase['feature_points'] ?? [''],
                    'admission_lines' => $showcase['admission_lines'] ?? [''],
                    'existing_campus_image_url' => $this->browserImageUrl($showcase['campus_image_url'] ?? null),
                    'campus_image' => null,
                    'left_toppers' => $this->formImageEntries($showcase['left_toppers'] ?? []),
                    'right_toppers' => $this->formImageEntries($showcase['right_toppers'] ?? []),
                    'gallery_items' => $this->formImageEntries($showcase['gallery_items'] ?? []),
                    'staff_rows' => $showcase['staff_rows'] ?? [['name' => '', 'designation' => '', 'experience' => '']],
                    'stat_boxes' => $showcase['stat_boxes'] ?? [['title' => '', 'lines' => ['']]],
                    'merit_students' => $this->formImageEntries($showcase['merit_students'] ?? []),
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function posterPayload(Poster $poster, bool $forBrowser = true): array
    {
        $poster->loadMissing('creator:id,name');
        $template = PosterTemplateCatalog::find($poster->template_key);
        $details = $poster->details ?? [];
        $tenantData = tenant()?->data ?? [];
        $settings = $this->normalizePosterSettings($poster->settings ?? []);

        if ($forBrowser && isset($details['hero_student']) && is_array($details['hero_student'])) {
            $details['hero_student']['image_url'] = $this->browserImageUrl($details['hero_student']['image_url'] ?? null);
        }

        if ($forBrowser && isset($details['winners']) && is_array($details['winners'])) {
            $details['winners'] = collect($details['winners'])
                ->map(function (mixed $winner): mixed {
                    if (! is_array($winner)) {
                        return $winner;
                    }

                    $winner['image_url'] = $this->browserImageUrl($winner['image_url'] ?? null);

                    return $winner;
                })
                ->all();
        }

        if ($forBrowser && isset($details['showcase']) && is_array($details['showcase'])) {
            $details['showcase']['campus_image_url'] = $this->browserImageUrl($details['showcase']['campus_image_url'] ?? null);
            $details['showcase']['left_toppers'] = $this->browserReadyImageEntries($details['showcase']['left_toppers'] ?? []);
            $details['showcase']['right_toppers'] = $this->browserReadyImageEntries($details['showcase']['right_toppers'] ?? []);
            $details['showcase']['gallery_items'] = $this->browserReadyImageEntries($details['showcase']['gallery_items'] ?? []);
            $details['showcase']['merit_students'] = $this->browserReadyImageEntries($details['showcase']['merit_students'] ?? []);
        }

        return [
            'id' => $poster->id,
            'category' => $poster->category,
            'template_key' => $poster->template_key,
            'template' => $template,
            'language_mode' => $poster->language_mode,
            'status' => $poster->status,
            'title_en' => $poster->title_en,
            'title_hi' => $poster->title_hi,
            'subtitle_en' => $poster->subtitle_en,
            'subtitle_hi' => $poster->subtitle_hi,
            'body_en' => $poster->body_en,
            'body_hi' => $poster->body_hi,
            'background_image_url' => $forBrowser ? $this->browserImageUrl($poster->background_image_url) : $poster->background_image_url,
            'school_logo_url' => $forBrowser ? $this->browserImageUrl($poster->school_logo_url) : $poster->school_logo_url,
            'details' => $details,
            'settings' => $settings,
            'school' => [
                'name' => $tenantData['name'] ?? tenant()?->id ?? config('app.name'),
                'slogan' => $tenantData['slogan'] ?? '',
                'board' => $tenantData['board'] ?? '',
                'location' => $tenantData['location'] ?? '',
                'phone' => $tenantData['phone'] ?? '',
            ],
            'creator_name' => $poster->creator?->name,
            'updated_at' => $poster->updated_at?->format('d M Y, h:i A'),
        ];
    }

    protected function nullableTrim(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $trimmed = trim((string) $value);

        return $trimmed === '' ? null : $trimmed;
    }

    /**
     * @param  array<int, mixed>  $items
     * @return array<int, mixed>
     */
    protected function formImageEntries(array $items): array
    {
        $entries = collect($items)->values()->map(function (mixed $item): array {
            return [
                'name' => (string) data_get($item, 'name', ''),
                'parent' => (string) data_get($item, 'parent', ''),
                'score' => (string) data_get($item, 'score', ''),
                'title' => (string) data_get($item, 'title', ''),
                'existing_image_url' => $this->browserImageUrl(data_get($item, 'image_url')),
                'image' => null,
            ];
        })->all();

        return $entries === [] ? [['name' => '', 'parent' => '', 'score' => '', 'title' => '', 'existing_image_url' => null, 'image' => null]] : $entries;
    }

    /**
     * @param  array<int, mixed>  $items
     * @return array<int, mixed>
     */
    protected function browserReadyImageEntries(array $items): array
    {
        return collect($items)
            ->map(function (mixed $item): mixed {
                if (! is_array($item)) {
                    return $item;
                }

                $item['image_url'] = $this->browserImageUrl($item['image_url'] ?? null);

                return $item;
            })
            ->all();
    }

    protected function primaryCopy(?string $english, ?string $hindi, string $languageMode): ?string
    {
        return match ($languageMode) {
            'hindi' => $this->nullableTrim($hindi) ?? $this->nullableTrim($english),
            default => $this->nullableTrim($english) ?? $this->nullableTrim($hindi),
        };
    }

    protected function defaultPosterSettings(): array
    {
        return [
            'theme_style' => 'aurora',
            'frame_style' => 'glass',
        ];
    }

    /**
     * @return array<string, array<string, string>>
     */
    protected function themeOptions(): array
    {
        return [
            'aurora' => ['label' => 'Aurora Glow', 'accent' => '#f59e0b'],
            'spotlight' => ['label' => 'Spotlight Blue', 'accent' => '#38bdf8'],
            'celebration' => ['label' => 'Celebration Rose', 'accent' => '#fb7185'],
            'scholastic' => ['label' => 'Scholastic Emerald', 'accent' => '#34d399'],
        ];
    }

    /**
     * @return array<string, array<string, string>>
     */
    protected function frameOptions(): array
    {
        return [
            'none' => ['label' => 'Minimal'],
            'glass' => ['label' => 'Glass Frame'],
            'gold' => ['label' => 'Gold Gala'],
            'neon' => ['label' => 'Neon Edge'],
        ];
    }

    protected function normalizePosterSettings(array $settings): array
    {
        $settings = array_merge($this->defaultPosterSettings(), $settings);

        if (! array_key_exists($settings['theme_style'], $this->themeOptions())) {
            $settings['theme_style'] = $this->defaultPosterSettings()['theme_style'];
        }

        if (! array_key_exists($settings['frame_style'], $this->frameOptions())) {
            $settings['frame_style'] = $this->defaultPosterSettings()['frame_style'];
        }

        return [
            'theme_style' => $settings['theme_style'],
            'frame_style' => $settings['frame_style'],
        ];
    }

    protected function normalizeStoredImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = $this->nullableTrim($imageUrl);

        if ($imageUrl === null) {
            return null;
        }

        if (Str::startsWith($imageUrl, '/storage/')) {
            return $imageUrl;
        }

        $path = parse_url($imageUrl, PHP_URL_PATH);

        if (! is_string($path) || $path === '') {
            return $imageUrl;
        }

        if (str_contains($path, '/storage/')) {
            return '/storage/'.ltrim(Str::after($path, '/storage/'), '/');
        }

        if (str_contains($path, '/tenancy/assets/')) {
            return '/storage/'.ltrim(Str::after($path, '/tenancy/assets/'), '/');
        }

        return $imageUrl;
    }

    protected function browserImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = $this->nullableTrim($imageUrl);

        if ($imageUrl === null) {
            return null;
        }

        if (Str::startsWith($imageUrl, ['http://', 'https://', '//', 'data:'])) {
            return $imageUrl;
        }

        if (Str::startsWith($imageUrl, '/storage/')) {
            return tenant_asset(Str::after($imageUrl, '/storage/'));
        }

        return asset(ltrim($imageUrl, '/'));
    }
}
