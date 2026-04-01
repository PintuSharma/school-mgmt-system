<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Poster;
use App\Support\PosterTemplateCatalog;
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

class PosterController extends Controller
{
    public function index(Request $request): Response
    {
        $canManage = $this->canManage($request);

        $posters = Poster::query()
            ->with('creator:id,name')
            ->latest('created_at')
            ->paginate(12)
            ->through(fn (Poster $poster) => [
                'id' => $poster->id,
                'category' => $poster->category,
                'template_key' => $poster->template_key,
                'template_name' => PosterTemplateCatalog::find($poster->template_key)['name'] ?? Str::headline(str_replace('-', ' ', $poster->template_key)),
                'title' => $poster->title_en,
                'subtitle' => $poster->subtitle_en,
                'status' => $poster->status,
                'language_mode' => $poster->language_mode,
                'background_image_url' => $poster->background_image_url,
                'creator_name' => $poster->creator?->name,
                'updated_at' => $poster->updated_at?->format('d M Y'),
                'show_url' => route('tenant.posters.show', $poster),
                'edit_url' => $canManage ? route('tenant.posters.edit', $poster) : null,
                'delete_url' => $canManage ? route('tenant.posters.destroy', $poster) : null,
                'pdf_url' => route('tenant.posters.pdf', $poster),
            ]);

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
        $payload = $this->posterPayload($poster);
        $fileName = str($poster->title_en)->slug('-')->append('.pdf')->toString();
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

        $mpdf->WriteHTML($html);

        return response($mpdf->Output($fileName, 'S'), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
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
            'settings' => [
                'template' => PosterTemplateCatalog::find($validated['template_key']),
            ],
            'meta' => [
                'school_name' => tenant()?->data['name'] ?? tenant()?->id ?? config('app.name'),
                'school_slogan' => tenant()?->data['slogan'] ?? null,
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

        return $details;
    }

    protected function syncSingleImage(mixed $keptValue, mixed $uploadedFile, ?string $currentUrl, string $folder): ?string
    {
        $keepExisting = is_string($keptValue) ? $this->nullableTrim($keptValue) : null;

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
            'existing_image_url' => data_get($winner, 'image_url'),
            'image' => null,
        ])->all();

        return [
            'category' => $poster->category,
            'template_key' => $poster->template_key,
            'language_mode' => $poster->language_mode,
            'status' => $poster->status,
            'title_en' => $poster->title_en,
            'title_hi' => $poster->title_hi ?? '',
            'subtitle_en' => $poster->subtitle_en ?? '',
            'subtitle_hi' => $poster->subtitle_hi ?? '',
            'body_en' => $poster->body_en ?? '',
            'body_hi' => $poster->body_hi ?? '',
            'existing_background_image_url' => $poster->background_image_url,
            'existing_school_logo_url' => $poster->school_logo_url,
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
                    'existing_image_url' => $hero['image_url'] ?? null,
                    'image' => null,
                ],
                'winners' => $winners === [] ? $this->blankPoster()['details']['winners'] : $winners,
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function posterPayload(Poster $poster): array
    {
        $poster->loadMissing('creator:id,name');
        $template = PosterTemplateCatalog::find($poster->template_key);
        $details = $poster->details ?? [];
        $tenantData = tenant()?->data ?? [];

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
            'background_image_url' => $poster->background_image_url,
            'school_logo_url' => $poster->school_logo_url,
            'details' => $details,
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

    protected function primaryCopy(?string $english, ?string $hindi, string $languageMode): ?string
    {
        return match ($languageMode) {
            'hindi' => $this->nullableTrim($hindi) ?? $this->nullableTrim($english),
            default => $this->nullableTrim($english) ?? $this->nullableTrim($hindi),
        };
    }
}
