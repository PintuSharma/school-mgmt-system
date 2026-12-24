<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\PaymentProduct;
use App\Models\Central\Tenant;
use App\Models\Tenant\Student;
use App\Services\Payments\PaymentService;
use App\Support\MpdfHtmlWriter;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Mpdf\Config\ConfigVariables;
use Mpdf\Config\FontVariables;
use Mpdf\Mpdf;

class StudentIdCardController extends Controller
{
    public function __construct(protected PaymentService $paymentService)
    {
    }

    public function index(Request $request): Response
    {
        $canManage = $this->canManageStudents($request);
        $settings = $this->idCardSettings();
        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);
        $product = $this->paymentService->findProduct(PaymentProduct::STUDENT_ID_CARD_DOWNLOAD);
        $isUnlocked = $this->paymentService->tenantHasPaidProduct($tenant, $product->code);

        $students = Student::query()
            ->with('schoolClass:id,name,name_en,name_hi,section,section_en,section_hi')
            ->leftJoin('classes', 'students.class_id', '=', 'classes.id')
            ->select('students.*')
            ->tap(fn (Builder $query) => $this->applyClassWiseOrdering($query))
            ->get()
            ->map(fn (Student $student) => [
                'id' => $student->id,
                'name' => trim($student->first_name.' '.$student->last_name),
                'admission_number' => $student->admission_number,
                'contact_number' => $student->contact_number,
                'student_nic_code' => $student->student_nic_code,
                'apaar_id' => $student->apaar_id,
                'class_name' => $student->schoolClass?->name,
                'section' => $student->schoolClass?->section,
                'class_roll_no' => $student->class_roll_no,
                'photo_url' => $this->browserImageUrl($student->photo_url),
                'photo_upload_url' => $canManage ? route('tenant.students.id-cards.photo', $student) : null,
            ])
            ->values()
            ->all();

        return Inertia::render('Tenant/Students/IdCards', [
            'students' => $students,
            'settings' => $settings,
            'templates' => $this->idCardTemplates(),
            'language_modes' => [
                ['key' => 'english', 'name' => 'English'],
                ['key' => 'hindi', 'name' => 'Hindi'],
                ['key' => 'bilingual', 'name' => 'Both'],
            ],
            'layout_modes' => [
                ['key' => 'portrait', 'name' => 'Portrait PVC'],
                ['key' => 'landscape', 'name' => 'Landscape PVC'],
            ],
            'routes' => [
                'students_index' => route('tenant.students.index'),
                'save_settings' => $canManage ? route('tenant.students.id-cards.settings') : null,
                'download' => route('tenant.students.id-cards.download'),
                'checkout' => route('tenant.payments.student-id-cards.show'),
            ],
            'can_manage' => $canManage,
            'payment' => [
                'is_unlocked' => $isUnlocked,
                'price' => $product->price,
                'currency' => $product->currency,
                'name' => $product->name,
                'description' => $product->description,
                'watermark_text' => $product->settings['watermark_text'] ?? 'Preview Only',
                'gateway_configured' => $this->paymentService->gatewayConfigured(),
            ],
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        abort_unless($this->canManageStudents($request), 403);

        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:255'],
            'school_name_hi' => ['nullable', 'string', 'max:255'],
            'school_address' => ['nullable', 'string', 'max:1000'],
            'school_address_hi' => ['nullable', 'string', 'max:1000'],
            'school_contact' => ['nullable', 'string', 'max:255'],
            'academic_session' => ['nullable', 'string', 'max:100'],
            'principal_name' => ['nullable', 'string', 'max:255'],
            'principal_name_hi' => ['nullable', 'string', 'max:255'],
            'existing_school_logo_url' => ['nullable', 'string', 'max:2048'],
            'existing_principal_signature_url' => ['nullable', 'string', 'max:2048'],
            'school_logo' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'principal_signature' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $existingSettings = $this->storedIdCardSettings($tenant);

        $settings = [
            'school_name' => trim((string) $validated['school_name']),
            'school_name_hi' => $this->nullableTrim($validated['school_name_hi'] ?? null),
            'school_address' => $this->nullableTrim($validated['school_address'] ?? null),
            'school_address_hi' => $this->nullableTrim($validated['school_address_hi'] ?? null),
            'school_contact' => $this->nullableTrim($validated['school_contact'] ?? null),
            'academic_session' => $this->nullableTrim($validated['academic_session'] ?? null),
            'principal_name' => $this->nullableTrim($validated['principal_name'] ?? null),
            'principal_name_hi' => $this->nullableTrim($validated['principal_name_hi'] ?? null),
            'school_logo_url' => $this->syncSingleImage(
                $validated['existing_school_logo_url'] ?? null,
                $validated['school_logo'] ?? null,
                $existingSettings['school_logo_url'] ?? null,
                'logos',
            ),
            'principal_signature_url' => $this->syncSingleImage(
                $validated['existing_principal_signature_url'] ?? null,
                $validated['principal_signature'] ?? null,
                $existingSettings['principal_signature_url'] ?? null,
                'signatures',
            ),
        ];

        $tenant->id_card = $settings;
        $tenant->save();

        return Redirect::route('tenant.students.id-cards.index')
            ->with('success', 'Student ID card settings updated.');
    }

    public function updateStudentPhoto(Request $request, Student $student): RedirectResponse
    {
        abort_unless($this->canManageStudents($request), 403);

        $validated = $request->validate([
            'photo' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $student->update([
            'photo_url' => $this->syncSingleImage(
                null,
                $validated['photo'],
                $student->photo_url,
                'students',
            ),
        ]);

        return Redirect::route('tenant.students.id-cards.index')
            ->with('success', 'Student photo updated.');
    }

    public function download(Request $request): HttpResponse
    {
        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);
        $product = $this->paymentService->findProduct(PaymentProduct::STUDENT_ID_CARD_DOWNLOAD);

        $validated = $request->validate([
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['integer', 'exists:students,id'],
            'template_key' => ['required', Rule::in(array_column($this->idCardTemplates(), 'key'))],
            'language_mode' => ['required', Rule::in(['english', 'hindi', 'bilingual'])],
            'layout_mode' => ['required', Rule::in(['portrait', 'landscape'])],
            'show_class' => ['nullable', 'boolean'],
            'show_session' => ['nullable', 'boolean'],
            'show_roll_number' => ['nullable', 'boolean'],
        ]);

        $studentIds = array_values(array_unique(array_map('intval', $validated['student_ids'])));
        $isUnlocked = $this->paymentService->tenantHasPaidProduct($tenant, $product->code);
        $isPreview = ! $isUnlocked;

        abort_if(
            $isPreview && count($studentIds) !== 1,
            422,
            'Select exactly one student to download the watermarked preview before payment. Complete payment to unlock bulk PDF downloads.',
        );

        $settings = $this->idCardSettings();
        $display = [
            'layout_mode' => (string) $validated['layout_mode'],
            'show_class' => (bool) ($validated['show_class'] ?? false),
            'show_session' => (bool) ($validated['show_session'] ?? false),
            'show_roll_number' => (bool) ($validated['show_roll_number'] ?? false),
        ];

        $students = Student::query()
            ->whereIn('students.id', $studentIds)
            ->with('schoolClass:id,name,name_en,name_hi,section,section_en,section_hi')
            ->leftJoin('classes', 'students.class_id', '=', 'classes.id')
            ->select('students.*')
            ->tap(fn (Builder $query) => $this->applyClassWiseOrdering($query))
            ->get();

        abort_if($students->isEmpty(), 422, 'Please choose at least one student to generate ID cards.');

        $cards = $students
            ->map(fn (Student $student) => $this->studentCardPayload(
                $student,
                $settings,
                (string) $validated['language_mode'],
                (string) $validated['template_key'],
                $display,
            ))
            ->values();

        $html = view('tenant.students.id-cards.pdf', [
            'cards' => $cards,
            'templateKey' => $validated['template_key'],
            'layoutMode' => $validated['layout_mode'],
            'page' => $this->cardPageConfig((string) $validated['layout_mode']),
            'watermarkText' => $isPreview ? ($product->settings['watermark_text'] ?? 'Preview Only') : null,
        ])->render();

        $fileName = ($isPreview ? 'student-id-card-preview-' : 'student-id-cards-').now()->format('Ymd-His').'.pdf';

        return response($this->renderPdfBinary(
            $html,
            $fileName,
            $this->cardPageConfig((string) $validated['layout_mode']),
        ), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
    }

    public function publicShow(string $uuid)
    {
        $student = Student::query()
            ->with('schoolClass:id,name,name_en,name_hi,section,section_en,section_hi')
            ->where('uuid', $uuid)
            ->firstOrFail();

        $settings = $this->idCardSettings();

        return view('tenant.students.id-card-public', [
            'student' => [
                'name' => trim($student->first_name.' '.$student->last_name),
                'father_name' => $student->father_name,
                'mother_name' => $student->mother_name,
                'address' => $student->permanent_address,
                'contact_number' => $student->contact_number,
                'date_of_birth' => $student->date_of_birth?->format('d/m/Y'),
                'gender' => $student->gender,
                'admission_number' => $student->admission_number,
                'student_nic_code' => $student->student_nic_code ?: $this->fallbackNicCode($student),
                'apaar_id' => $student->apaar_id,
                'class_name' => $this->classLabel($student, 'bilingual'),
                'roll_number' => $student->class_roll_no,
                'session' => $settings['academic_session'],
                'photo_url' => $this->browserImageUrl($student->photo_url),
            ],
            'school' => [
                'name' => $this->localizedValue($settings['school_name'], $settings['school_name_hi'], 'bilingual'),
                'address' => $this->localizedValue($settings['school_address'], $settings['school_address_hi'], 'bilingual'),
                'contact' => $settings['school_contact'],
                'principal' => $this->localizedValue($settings['principal_name'], $settings['principal_name_hi'], 'bilingual'),
                'logo_url' => $this->browserImageUrl($settings['school_logo_url']),
            ],
        ]);
    }

    protected function renderPdfBinary(string $html, string $fileName, array $page): string
    {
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
            'format' => [$page['width_mm'], $page['height_mm']],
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
            'default_font' => 'freesans',
            'autoScriptToLang' => true,
            'autoLangToFont' => true,
        ]);

        MpdfHtmlWriter::writeInChunks($mpdf, $html);

        return $mpdf->Output($fileName, 'S');
    }

    protected function studentCardPayload(
        Student $student,
        array $settings,
        string $languageMode,
        string $templateKey,
        array $display
    ): array {
        $studentName = trim($student->first_name.' '.$student->last_name);
        $publicUrl = route('tenant.students.id-cards.public', ['uuid' => $student->uuid]);

        return [
            'template_key' => $templateKey,
            'layout_mode' => $display['layout_mode'] ?? 'portrait',
            'language_mode' => $languageMode,
            'school_name' => $this->localizedValue($settings['school_name'], $settings['school_name_hi'], $languageMode),
            'school_address' => $this->localizedValue($settings['school_address'], $settings['school_address_hi'], $languageMode),
            'school_contact' => $settings['school_contact'],
            'principal_name' => $this->localizedValue($settings['principal_name'], $settings['principal_name_hi'], $languageMode),
            'academic_session' => $settings['academic_session'],
            'school_logo_path' => $this->pdfImagePath($settings['school_logo_url']),
            'principal_signature_path' => $this->pdfImagePath($settings['principal_signature_url']),
            'student_photo_path' => $this->pdfImagePath($student->photo_url),
            'qr_code' => $this->qrSvgDataUri($publicUrl),
            'qr_target' => $publicUrl,
            'name' => $studentName,
            'father_name' => $student->father_name,
            'mother_name' => $student->mother_name,
            'address' => $student->permanent_address,
            'contact_number' => $student->contact_number,
            'date_of_birth' => $student->date_of_birth?->format('d/m/Y'),
            'gender' => $student->gender,
            'admission_number' => $student->admission_number,
            'student_nic_code' => $student->student_nic_code ?: $this->fallbackNicCode($student),
            'apaar_id' => $student->apaar_id,
            'class_name' => $display['show_class'] ? $this->classLabel($student, $languageMode) : null,
            'roll_number' => $display['show_roll_number'] ? $student->class_roll_no : null,
            'session' => $display['show_session'] ? $settings['academic_session'] : null,
            'issue_date' => now()->format('d/m/Y'),
            'expiry_date' => now()->addYear()->format('d/m/Y'),
            'terms' => $this->cardTerms($languageMode),
            'labels' => $this->labels($languageMode),
        ];
    }

    protected function idCardSettings(): array
    {
        $tenant = tenant();
        $tenantData = is_array($tenant?->data) ? $tenant->data : [];
        $settings = $tenant instanceof Tenant ? $this->storedIdCardSettings($tenant) : [];

        return [
            'school_name' => $settings['school_name'] ?? ($tenantData['name'] ?? ($tenant?->id ?? config('app.name'))),
            'school_name_hi' => $settings['school_name_hi'] ?? null,
            'school_address' => $settings['school_address'] ?? ($tenantData['location'] ?? ''),
            'school_address_hi' => $settings['school_address_hi'] ?? null,
            'school_contact' => $settings['school_contact'] ?? ($tenantData['phone'] ?? ''),
            'academic_session' => $settings['academic_session'] ?? now()->format('Y').'-'.now()->addYear()->format('y'),
            'principal_name' => $settings['principal_name'] ?? ($tenantData['principal'] ?? ''),
            'principal_name_hi' => $settings['principal_name_hi'] ?? null,
            'school_logo_url' => $settings['school_logo_url'] ?? null,
            'principal_signature_url' => $settings['principal_signature_url'] ?? null,
            'existing_school_logo_url' => $settings['school_logo_url'] ?? null,
            'existing_principal_signature_url' => $settings['principal_signature_url'] ?? null,
        ];
    }

    protected function storedIdCardSettings(Tenant $tenant): array
    {
        $settings = $tenant->getAttribute('id_card');

        if (is_array($settings)) {
            return $settings;
        }

        $tenantData = is_array($tenant->data) ? $tenant->data : [];
        $legacySettings = $tenantData['id_card'] ?? null;

        return is_array($legacySettings) ? $legacySettings : [];
    }

    /**
     * @return array<int, array{key:string, name:string}>
     */
    protected function idCardTemplates(): array
    {
        return [
            ['key' => 'classic-wave', 'name' => 'Classic Wave'],
            ['key' => 'school-pride', 'name' => 'School Pride'],
            ['key' => 'studio-red-black', 'name' => 'Studio Red Black'],
            ['key' => 'emerald-stripe', 'name' => 'Emerald Stripe'],
            ['key' => 'sunrise-band', 'name' => 'Sunrise Band'],
            ['key' => 'royal-frame', 'name' => 'Royal Frame'],
            ['key' => 'maroon-crest', 'name' => 'Maroon Crest'],
            ['key' => 'premium', 'name' => 'Premium'],
            ['key' => 'modern-wave', 'name' => 'Modern Wave'],
            ['key' => 'girlsid', 'name' => 'Girls ID'],
            ['key' => 'royal-blue', 'name' => 'Royal Blue'],
            ['key' => 'purple', 'name' => 'Purple'],
            ['key' => 'forest-green', 'name' => 'Forest Green'],
            ['key' => 'navy-orange', 'name' => 'Navy & Orange'],
        ];
    }

    protected function canManageStudents(Request $request): bool
    {
        $user = $request->user('tenant');

        if (! $user) {
            return false;
        }

        return $user->can('tenant.students.manage')
            || (method_exists($user, 'hasRole') && $user->hasRole('admin'));
    }

    protected function classLabel(Student $student, string $languageMode): ?string
    {
        $class = $student->schoolClass;

        if (! $class) {
            return null;
        }

        $name = $this->localizedValue($class->name_en ?: $class->name, $class->name_hi, $languageMode);
        $section = $this->localizedValue($class->section_en ?: $class->section, $class->section_hi, $languageMode);

        return collect([$name, $section])->filter()->join(' - ');
    }

    protected function labels(string $languageMode): array
    {
        $labels = [
            'identity_card' => ['Identity Card', 'पहचान पत्र'],
            'name' => ['Name', 'नाम'],
            'father_name' => ['Father Name', 'पिता का नाम'],
            'mother_name' => ['Mother Name', 'माता का नाम'],
            'address' => ['Address', 'पता'],
            'contact_number' => ['Contact', 'संपर्क'],
            'date_of_birth' => ['D.O.B.', 'जन्म तिथि'],
            'gender' => ['Gender', 'लिंग'],
            'admission_number' => ['Admission No.', 'प्रवेश संख्या'],
            'student_nic_code' => ['NIC Code', 'एनआईसी कोड'],
            'apaar_id' => ['APAAR ID', 'अपार आईडी'],
            'class_name' => ['Class', 'कक्षा'],
            'roll_number' => ['Roll No.', 'रोल नंबर'],
            'session' => ['Session', 'सत्र'],
            'principal' => ['Principal', 'प्रधानाचार्य'],
            'scan_qr' => ['Scan QR for details', 'विवरण हेतु क्यूआर स्कैन करें'],
            'photo' => ['Photo', 'फोटो'],
            'issue_date' => ['Issue Date', 'जारी तिथि'],
            'expiry_date' => ['Expiry Date', 'समाप्ति तिथि'],
            'terms_conditions' => ['Terms & Conditions', 'नियम एवं शर्तें'],
            'authorised_signature' => ['Authorised Signature', 'अधिकृत हस्ताक्षर'],
            'valid_from' => ['Valid From', 'मान्य तिथि प्रारंभ'],
            'valid_till' => ['Valid Till', 'मान्य तिथि समाप्त'],
            'school_address_label' => ['School Address', 'विद्यालय पता'],
            'student_details_verification' => ['Scan for Student Details / Verification', 'विद्यार्थी विवरण / सत्यापन हेतु स्कैन करें'],
            'sr_no' => ['SR No.', 'क्रमांक'],
            'emergency_contact' => ['Emergency Contact', 'आपातकालीन संपर्क'],
            'important_instructions' => ['Important Instructions', 'महत्वपूर्ण निर्देश'],
        ];

        return collect($labels)
            ->map(fn (array $pair) => $this->localizedValue($pair[0], $pair[1], $languageMode))
            ->all();
    }

    /**
     * @return array<int, string>
     */
    protected function cardTerms(string $languageMode): array
    {
        $terms = [
            ['Carry this card during school hours.', 'विद्यालय समय में यह कार्ड साथ रखें।'],
            ['This card is non-transferable and must be returned if requested.', 'यह कार्ड हस्तांतरणीय नहीं है और माँगने पर लौटाना होगा।'],
            ['If found, please contact the school office immediately.', 'मिलने पर कृपया विद्यालय कार्यालय से तुरंत संपर्क करें।'],
        ];

        return collect($terms)
            ->map(fn (array $pair) => $this->localizedValue($pair[0], $pair[1], $languageMode))
            ->all();
    }

    protected function localizedValue(?string $english, ?string $hindi, string $languageMode): string
    {
        $english = trim((string) $english);
        $hindi = trim((string) $hindi);

        if ($languageMode === 'hindi') {
            return $hindi !== '' ? $hindi : $english;
        }

        if ($languageMode === 'english') {
            return $english !== '' ? $english : $hindi;
        }

        return collect([$english, $hindi])
            ->filter()
            ->unique()
            ->join(' / ');
    }

    protected function fallbackNicCode(Student $student): string
    {
        $source = $student->admission_number ?: $student->uuid;

        return 'NIC-'.Str::upper(Str::substr(preg_replace('/[^A-Za-z0-9]+/', '', (string) $source) ?? 'STUDENT', 0, 12));
    }

    protected function cardPageConfig(string $layoutMode): array
    {
        return $layoutMode === 'landscape'
            ? [
                'width_mm' => 86,
                'height_mm' => 54,
            ]
            : [
                'width_mm' => 54,
                'height_mm' => 86,
            ];
    }

    protected function qrSvgDataUri(string $content): string
    {
        $writer = new Writer(
            new ImageRenderer(
                new RendererStyle(140),
                new SvgImageBackEnd(),
            )
        );

        return 'data:image/svg+xml;base64,'.base64_encode($writer->writeString($content));
    }

    protected function pdfImagePath(?string $imageUrl): ?string
    {
        $imageUrl = trim((string) $imageUrl);

        if ($imageUrl === '') {
            return null;
        }

        if (str_starts_with($imageUrl, '/storage/')) {
            $storedPath = storage_path('app/public/'.ltrim(Str::after($imageUrl, '/storage/'), '/'));

            return is_file($storedPath) ? $storedPath : null;
        }

        $publicPath = public_path(ltrim($imageUrl, '/'));

        return is_file($publicPath) ? $publicPath : null;
    }

    protected function syncSingleImage(mixed $keptValue, mixed $uploadedFile, ?string $currentUrl, string $folder): ?string
    {
        $keepExisting = is_string($keptValue) ? $this->normalizeStoredImageUrl($keptValue) : null;

        if ($uploadedFile instanceof UploadedFile) {
            if ($currentUrl) {
                $this->deleteStoredImage($currentUrl);
            }

            return '/storage/'.$this->storeUploadedImage($uploadedFile, $folder);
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
            "id-cards/{$tenantKey}/{$folder}",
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

    protected function normalizeStoredImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = trim((string) $imageUrl);

        return $imageUrl !== '' ? $imageUrl : null;
    }

    protected function browserImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = $this->normalizeStoredImageUrl($imageUrl);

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

    protected function nullableTrim(mixed $value): ?string
    {
        $value = trim((string) $value);

        return $value !== '' ? $value : null;
    }

    protected function applyClassWiseOrdering(Builder $query): void
    {
        $query
            ->orderByRaw(
                "CASE
                    WHEN COALESCE(NULLIF(classes.grade_en, ''), NULLIF(classes.name_en, ''), NULLIF(classes.grade, ''), classes.name) REGEXP '^[0-9]+'
                        THEN CAST(COALESCE(NULLIF(classes.grade_en, ''), NULLIF(classes.name_en, ''), NULLIF(classes.grade, ''), classes.name) AS UNSIGNED)
                    ELSE 999
                END"
            )
            ->orderByRaw("COALESCE(NULLIF(classes.grade_en, ''), NULLIF(classes.name_en, ''), NULLIF(classes.grade, ''), classes.name)")
            ->orderBy('classes.section')
            ->orderBy('students.first_name')
            ->orderBy('students.last_name');
    }
}
