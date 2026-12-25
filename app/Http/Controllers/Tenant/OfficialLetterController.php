<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\Tenant as CentralTenant;
use App\Models\Tenant\OfficialLetter;
use App\Models\Tenant\OfficialLetterTemplate;
use App\Support\KrutiDevConverter;
use App\Support\MpdfHtmlWriter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Mpdf\Config\ConfigVariables;
use Mpdf\Config\FontVariables;
use Mpdf\Mpdf;
use Yajra\DataTables\Facades\DataTables;

class OfficialLetterController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $canManage = $this->canManage($request);
        $baseQuery = OfficialLetter::query()->with('template:id,name');

        $transformLetter = fn (OfficialLetter $letter): array => [
            'id' => $letter->id,
            'title' => $letter->title,
            'language_mode' => $letter->language_mode,
            'status' => $letter->status,
            'reference_no' => $letter->reference_no,
            'issued_on' => $letter->issued_on?->format('d M Y'),
            'subject' => $letter->subject,
            'template_name' => $letter->template?->name,
            'show_url' => route('tenant.official-letters.show', $letter),
            'edit_url' => $canManage ? route('tenant.official-letters.edit', $letter) : null,
            'delete_url' => $canManage ? route('tenant.official-letters.destroy', $letter) : null,
            'pdf_url' => route('tenant.official-letters.pdf', $letter),
        ];

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($baseQuery)
                ->filterColumn('template_name', function ($q, string $keyword): void {
                    $q->whereHas('template', fn ($t) => $t->where('name', 'like', "%{$keyword}%"));
                });

            return \App\Support\YajraDataTableResponder::make($dataTable, $transformLetter);
        }

        $letters = (clone $baseQuery)
            ->latest('issued_on')
            ->latest('created_at')
            ->paginate(10)
            ->through($transformLetter);

        $templatesCount = OfficialLetterTemplate::query()->count();

        return Inertia::render('Tenant/OfficialLetters/Index', [
            'letters' => $letters,
            'templates_count' => $templatesCount,
            'can_manage' => $canManage,
            'routes' => [
                'create' => $canManage ? route('tenant.official-letters.create') : null,
                'templates_index' => $canManage ? route('tenant.official-letters.templates.index') : null,
            ],
        ]);
    }

    public function templatesIndex(Request $request): Response
    {
        $templates = OfficialLetterTemplate::query()
            ->latest('updated_at')
            ->get()
            ->map(fn (OfficialLetterTemplate $template) => $this->templatePayload($template))
            ->values();

        return Inertia::render('Tenant/OfficialLetters/Templates', [
            'templates' => $templates,
            'can_manage' => $this->canManage($request),
            'routes' => [
                'letters_index' => route('tenant.official-letters.index'),
                'create_letter' => route('tenant.official-letters.create'),
                'templates_store' => route('tenant.official-letters.templates.store'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/OfficialLetters/Create', [
            'letter' => $this->blankLetter(),
            'templates' => OfficialLetterTemplate::query()
                ->latest('updated_at')
                ->get()
                ->map(fn (OfficialLetterTemplate $template) => $this->templatePayload($template))
                ->values(),
            'supports_kruti_font' => $this->hasKrutiFontSupport(),
            'submit_url' => route('tenant.official-letters.store'),
            'index_url' => route('tenant.official-letters.index'),
            'templates_store_url' => route('tenant.official-letters.templates.store'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->letterRules());

        $letter = OfficialLetter::create($this->letterAttributes($validated, $request));

        return Redirect::route('tenant.official-letters.show', $letter)
            ->with('success', 'Official letter created successfully.');
    }

    public function edit(OfficialLetter $officialLetter): Response
    {
        return Inertia::render('Tenant/OfficialLetters/Edit', [
            'letter' => $this->letterFormPayload($officialLetter),
            'templates' => OfficialLetterTemplate::query()
                ->latest('updated_at')
                ->get()
                ->map(fn (OfficialLetterTemplate $template) => $this->templatePayload($template))
                ->values(),
            'supports_kruti_font' => $this->hasKrutiFontSupport(),
            'submit_url' => route('tenant.official-letters.update', $officialLetter),
            'index_url' => route('tenant.official-letters.index'),
            'templates_store_url' => route('tenant.official-letters.templates.store'),
        ]);
    }

    public function update(Request $request, OfficialLetter $officialLetter): RedirectResponse
    {
        $validated = $request->validate($this->letterRules());

        $officialLetter->update($this->letterAttributes($validated, $request, $officialLetter));

        return Redirect::route('tenant.official-letters.show', $officialLetter)
            ->with('success', 'Official letter updated successfully.');
    }

    public function show(OfficialLetter $officialLetter): Response
    {
        $canManage = request()->user('tenant')?->hasPermissionTo('tenant.official-letters.manage', 'tenant') ?? false;

        return Inertia::render('Tenant/OfficialLetters/Show', [
            'letter' => $this->letterPayload($officialLetter),
            'index_url' => route('tenant.official-letters.index'),
            'pdf_url' => route('tenant.official-letters.pdf', $officialLetter),
            'edit_url' => $canManage ? route('tenant.official-letters.edit', $officialLetter) : null,
            'supports_kruti_font' => $this->hasKrutiFontSupport(),
        ]);
    }

    public function destroy(OfficialLetter $officialLetter): RedirectResponse
    {
        $officialLetter->delete();

        return Redirect::route('tenant.official-letters.index')
            ->with('success', 'Official letter deleted successfully.');
    }

    public function pdf(OfficialLetter $officialLetter): HttpResponse
    {
        $payload = $this->letterPayload($officialLetter);
        $useKrutiFont = $this->hasKrutiFontSupport();

        if ($useKrutiFont) {
            foreach (['header', 'content', 'footer'] as $section) {
                $krutiKey = "{$section}_hi_kruti";
                $unicodeKey = "{$section}_hi";
                $unicodeVal = (string) ($payload[$unicodeKey] ?? '');

                if (trim(strip_tags($unicodeVal)) !== '') {
                    $payload[$krutiKey] = KrutiDevConverter::toKrutiDev($unicodeVal);
                } else {
                    $currentKruti = (string) ($payload[$krutiKey] ?? '');
                    if (KrutiDevConverter::containsUnicodeDevanagari($currentKruti)) {
                        $payload[$krutiKey] = KrutiDevConverter::toKrutiDev($currentKruti);
                    }
                }
            }

            $payload['reference_no_kruti'] = KrutiDevConverter::toKrutiDev($payload['reference_no'] ?? null);
            $payload['subject_hi_kruti'] = KrutiDevConverter::toKrutiDev($payload['subject_hi'] ?? null);
            $payload['recipient_hi_kruti'] = KrutiDevConverter::toKrutiDev($payload['recipient_hi'] ?? null);
        }

        if (! empty($payload['school_logo_url']) && is_string($payload['school_logo_url'])) {
            $parsedPath = parse_url($payload['school_logo_url'], PHP_URL_PATH);

            if (is_string($parsedPath) && str_starts_with($parsedPath, '/storage/')) {
                $localFile = public_path(ltrim($parsedPath, '/'));

                $payload['school_logo_url'] = is_file($localFile) ? $localFile : null;
            } else {
                $payload['school_logo_url'] = null;
            }
        }

        $fileName = str($officialLetter->title)->slug('-')->append('.pdf')->toString();
        $html = view('tenant.official-letters.pdf', [
            'letter' => $payload,
            'useKrutiFont' => $useKrutiFont,
        ])->render();

        $defaultConfig = (new ConfigVariables())->getDefaults();
        $fontDirs = $defaultConfig['fontDir'];
        $krutiFontPath = $this->krutiFontPath();
        $customFontDirs = array_values(array_filter([
            realpath(storage_path('fonts')),
            realpath(resource_path('fonts')),
            $krutiFontPath ? dirname($krutiFontPath) : null,
            '/usr/share/fonts/truetype/lohit-devanagari',
            '/usr/share/fonts/truetype/samyak',
        ]));

        $defaultFontConfig = (new FontVariables())->getDefaults();
        $fontData = $defaultFontConfig['fontdata'];

        $fontDataConfig = [
            'lohitdevanagari' => [
                'R' => 'Lohit-Devanagari.ttf',
                'useOTL' => 0xFF,
                'useKashida' => 75,
            ],
        ];

        if ($useKrutiFont && $this->krutiFontFileName() !== null) {
            $fontDataConfig['krutidev010'] = [
                'R' => $this->krutiFontFileName(),
            ];
        }

        $mpdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => 'A4',
            'margin_left' => 12,
            'margin_right' => 12,
            'margin_top' => 8,
            'margin_bottom' => 8,
            'tempDir' => storage_path('app/mpdf'),
            'fontDir' => array_merge($fontDirs, $customFontDirs),
            'fontdata' => $fontData + $fontDataConfig,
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

    public function storeTemplate(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->templateRules());

        OfficialLetterTemplate::create($this->templateAttributes($validated, $request));

        return Redirect::back()
            ->with('success', 'Reusable letter template saved successfully.');
    }

    public function updateTemplate(Request $request, OfficialLetterTemplate $officialLetterTemplate): RedirectResponse
    {
        $validated = $request->validate($this->templateRules());

        $officialLetterTemplate->update($this->templateAttributes($validated, $request, $officialLetterTemplate));

        return Redirect::back()
            ->with('success', 'Reusable letter template updated successfully.');
    }

    public function destroyTemplate(OfficialLetterTemplate $officialLetterTemplate): RedirectResponse
    {
        $officialLetterTemplate->delete();

        return Redirect::back()
            ->with('success', 'Reusable letter template deleted successfully.');
    }

    protected function letterRules(): array
    {
        return [
            'template_id' => ['nullable', 'integer', 'exists:tenant.official_letter_templates,id'],
            'title' => ['required', 'string', 'max:255'],
            'language_mode' => ['required', Rule::in(['english', 'hindi', 'bilingual'])],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'reference_no' => ['nullable', 'string', 'max:120'],
            'issued_on' => ['nullable', 'date'],
            'subject_en' => ['nullable', 'string', 'max:255'],
            'subject_hi' => ['nullable', 'string', 'max:255'],
            'recipient_en' => ['nullable', 'string'],
            'recipient_hi' => ['nullable', 'string'],
            'header_en' => ['nullable', 'string'],
            'header_hi' => ['nullable', 'string'],
            'header_hi_kruti' => ['nullable', 'string'],
            'content_en' => ['nullable', 'string'],
            'content_hi' => ['nullable', 'string'],
            'content_hi_kruti' => ['nullable', 'string'],
            'footer_en' => ['nullable', 'string'],
            'footer_hi' => ['nullable', 'string'],
            'footer_hi_kruti' => ['nullable', 'string'],
            'logo_file' => ['nullable', 'image', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
        ];
    }

    protected function templateRules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'language_mode' => ['required', Rule::in(['english', 'hindi', 'bilingual'])],
            'header_en' => ['nullable', 'string'],
            'header_hi' => ['nullable', 'string'],
            'header_hi_kruti' => ['nullable', 'string'],
            'content_en' => ['nullable', 'string'],
            'content_hi' => ['nullable', 'string'],
            'content_hi_kruti' => ['nullable', 'string'],
            'footer_en' => ['nullable', 'string'],
            'footer_hi' => ['nullable', 'string'],
            'footer_hi_kruti' => ['nullable', 'string'],
        ];
    }

    protected function letterAttributes(array $validated, Request $request, ?OfficialLetter $letter = null): array
    {
        $languageMode = $validated['language_mode'];
        $now = now();

        $logoUrl = $letter
            ? data_get($letter->meta, 'school_logo_url')
            : null;

        if ($request->boolean('remove_logo')) {
            $logoUrl = null;
        }

        if ($request->hasFile('logo_file')) {
            $storedPath = $request->file('logo_file')->store('official-letters/logos', 'public');
            $logoUrl = Storage::disk('public')->url($storedPath);
        }

        $headerHi = $this->normalizeBlock($validated['header_hi'] ?? null);
        $contentHi = $this->normalizeBlock($validated['content_hi'] ?? null);
        $footerHi = $this->normalizeBlock($validated['footer_hi'] ?? null);

        return [
            'template_id' => $validated['template_id'] ?? null,
            'title' => trim((string) $validated['title']),
            'language_mode' => $languageMode,
            'status' => $validated['status'],
            'reference_no' => $this->nullableTrim($validated['reference_no'] ?? null),
            'issued_on' => $validated['issued_on'] ?? null,
            'subject' => $this->primaryCopy($validated['subject_en'] ?? null, $validated['subject_hi'] ?? null, $languageMode),
            'subject_en' => $this->nullableTrim($validated['subject_en'] ?? null),
            'subject_hi' => $this->nullableTrim($validated['subject_hi'] ?? null),
            'recipient' => $this->primaryCopy($validated['recipient_en'] ?? null, $validated['recipient_hi'] ?? null, $languageMode),
            'recipient_en' => $this->nullableTrim($validated['recipient_en'] ?? null),
            'recipient_hi' => $this->nullableTrim($validated['recipient_hi'] ?? null),
            'header_en' => $this->normalizeBlock($validated['header_en'] ?? null),
            'header_hi' => $headerHi,
            'header_hi_kruti' => $this->normalizeBlock($validated['header_hi_kruti'] ?? null) ?? ($headerHi ? KrutiDevConverter::toKrutiDev($headerHi) : null),
            'content_en' => $this->normalizeBlock($validated['content_en'] ?? null),
            'content_hi' => $contentHi,
            'content_hi_kruti' => $this->normalizeBlock($validated['content_hi_kruti'] ?? null) ?? ($contentHi ? KrutiDevConverter::toKrutiDev($contentHi) : null),
            'footer_en' => $this->normalizeBlock($validated['footer_en'] ?? null),
            'footer_hi' => $footerHi,
            'footer_hi_kruti' => $this->normalizeBlock($validated['footer_hi_kruti'] ?? null) ?? ($footerHi ? KrutiDevConverter::toKrutiDev($footerHi) : null),
            'meta' => [
                'school_name' => $this->tenantName(),
                'school_logo_url' => $logoUrl,
            ],
            'created_by' => $letter?->created_by ?? $request->user('tenant')?->id,
            'updated_by' => $request->user('tenant')?->id,
            'published_at' => $validated['status'] === 'published' ? ($letter?->published_at ?? $now) : null,
        ];
    }

    protected function templateAttributes(array $validated, Request $request, ?OfficialLetterTemplate $template = null): array
    {
        return [
            'name' => trim((string) $validated['name']),
            'language_mode' => $validated['language_mode'],
            'header_en' => $this->normalizeBlock($validated['header_en'] ?? null),
            'header_hi' => $this->normalizeBlock($validated['header_hi'] ?? null),
            'header_hi_kruti' => $this->normalizeBlock($validated['header_hi_kruti'] ?? null),
            'content_en' => $this->normalizeBlock($validated['content_en'] ?? null),
            'content_hi' => $this->normalizeBlock($validated['content_hi'] ?? null),
            'content_hi_kruti' => $this->normalizeBlock($validated['content_hi_kruti'] ?? null),
            'footer_en' => $this->normalizeBlock($validated['footer_en'] ?? null),
            'footer_hi' => $this->normalizeBlock($validated['footer_hi'] ?? null),
            'footer_hi_kruti' => $this->normalizeBlock($validated['footer_hi_kruti'] ?? null),
            'created_by' => $template?->created_by ?? $request->user('tenant')?->id,
            'updated_by' => $request->user('tenant')?->id,
        ];
    }

    protected function blankLetter(): array
    {
        return [
            'id' => null,
            'template_id' => null,
            'title' => '',
            'language_mode' => '',
            'status' => 'draft',
            'reference_no' => '',
            'issued_on' => now()->toDateString(),
            'subject_en' => '',
            'subject_hi' => '',
            'recipient_en' => '',
            'recipient_hi' => '',
            'header_en' => '',
            'header_hi' => '',
            'header_hi_kruti' => '',
            'content_en' => '',
            'content_hi' => '',
            'content_hi_kruti' => '',
            'footer_en' => '',
            'footer_hi' => '',
            'footer_hi_kruti' => '',
            'school_logo_url' => null,
            'logo_file' => null,
            'remove_logo' => false,
        ];
    }

    protected function letterFormPayload(OfficialLetter $letter): array
    {
        return [
            'id' => $letter->id,
            'template_id' => $letter->template_id,
            'title' => $letter->title,
            'language_mode' => $letter->language_mode,
            'status' => $letter->status,
            'reference_no' => $letter->reference_no ?? '',
            'issued_on' => $letter->issued_on?->toDateString() ?? '',
            'subject_en' => $letter->subject_en ?? '',
            'subject_hi' => $letter->subject_hi ?? '',
            'recipient_en' => $letter->recipient_en ?? '',
            'recipient_hi' => $letter->recipient_hi ?? '',
            'header_en' => $letter->header_en ?? '',
            'header_hi' => $letter->header_hi ?? '',
            'header_hi_kruti' => $letter->header_hi_kruti ?? '',
            'content_en' => $letter->content_en ?? '',
            'content_hi' => $letter->content_hi ?? '',
            'content_hi_kruti' => $letter->content_hi_kruti ?? '',
            'footer_en' => $letter->footer_en ?? '',
            'footer_hi' => $letter->footer_hi ?? '',
            'footer_hi_kruti' => $letter->footer_hi_kruti ?? '',
            'school_logo_url' => data_get($letter->meta, 'school_logo_url'),
            'logo_file' => null,
            'remove_logo' => false,
        ];
    }

    protected function letterPayload(OfficialLetter $letter): array
    {
        $letter->loadMissing('template:id,name');

        return [
            'id' => $letter->id,
            'title' => $letter->title,
            'language_mode' => $letter->language_mode,
            'status' => $letter->status,
            'reference_no' => $letter->reference_no,
            'issued_on' => $letter->issued_on?->format('d/m/Y'),
            'subject_en' => $letter->subject_en,
            'subject_hi' => $letter->subject_hi,
            'recipient_en' => $letter->recipient_en,
            'recipient_hi' => $letter->recipient_hi,
            'header_en' => $letter->header_en,
            'header_hi' => $letter->header_hi,
            'header_hi_kruti' => $letter->header_hi_kruti,
            'content_en' => $letter->content_en,
            'content_hi' => $letter->content_hi,
            'content_hi_kruti' => $letter->content_hi_kruti,
            'footer_en' => $letter->footer_en,
            'footer_hi' => $letter->footer_hi,
            'footer_hi_kruti' => $letter->footer_hi_kruti,
            'template_name' => $letter->template?->name,
            'school_name' => data_get($letter->meta, 'school_name', $this->tenantName()),
            'school_logo_url' => data_get($letter->meta, 'school_logo_url'),
        ];
    }

    protected function templatePayload(OfficialLetterTemplate $template): array
    {
        return [
            'id' => $template->id,
            'name' => $template->name,
            'language_mode' => $template->language_mode,
            'header_en' => $template->header_en ?? '',
            'header_hi' => $template->header_hi ?? '',
            'header_hi_kruti' => $template->header_hi_kruti ?? '',
            'content_en' => $template->content_en ?? '',
            'content_hi' => $template->content_hi ?? '',
            'content_hi_kruti' => $template->content_hi_kruti ?? '',
            'footer_en' => $template->footer_en ?? '',
            'footer_hi' => $template->footer_hi ?? '',
            'footer_hi_kruti' => $template->footer_hi_kruti ?? '',
            'edit_url' => route('tenant.official-letters.templates.update', $template),
            'delete_url' => route('tenant.official-letters.templates.destroy', $template),
        ];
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

    protected function nullableTrim(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $trimmed = trim(str_replace("\r\n", "\n", $value));

        return $trimmed === '' ? null : $trimmed;
    }

    protected function normalizeBlock(?string $value): ?string
    {
        return $this->nullableTrim($value);
    }

    protected function canManage(Request $request): bool
    {
        return $request->user('tenant')?->hasPermissionTo('tenant.official-letters.manage', 'tenant') ?? false;
    }

    protected function tenantName(): string
    {
        $tenant = tenant();

        return $tenant instanceof CentralTenant ? $tenant->displayName() : config('app.name');
    }

    protected function tenantLogoUrl(): ?string
    {
        $tenant = tenant();

        return $tenant instanceof CentralTenant ? ($tenant->logo_url ?: null) : null;
    }

    protected function hasKrutiFontSupport(): bool
    {
        return $this->krutiFontPath() !== null;
    }

    protected function krutiFontPath(): ?string
    {
        $candidates = [
            public_path('fonts/KrutiDev010.ttf'),
            public_path('fonts/Kruti Dev 010.ttf'),
            resource_path('fonts/KrutiDev010.ttf'),
            resource_path('fonts/Kruti Dev 010.ttf'),
            storage_path('fonts/KrutiDev010.ttf'),
            storage_path('fonts/Kruti Dev 010.ttf'),
        ];

        foreach ($candidates as $path) {
            if (is_file($path)) {
                return $path;
            }
        }

        return null;
    }

    protected function krutiFontFileName(): ?string
    {
        $path = $this->krutiFontPath();

        return $path ? basename($path) : null;
    }
}
