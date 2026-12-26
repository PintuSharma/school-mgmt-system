<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Concerns\HandlesStoredImages;
use App\Http\Controllers\Controller;
use App\Models\Central\PaymentProduct;
use App\Models\Tenant\CommunicationSetting;
use App\Support\SchoolCommunicationSettings;
use App\Support\SchoolThemeCatalog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class WebsiteSettingsController extends Controller
{
    use HandlesStoredImages;

    public function edit(): Response
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        return Inertia::render('Tenant/WebsiteSettings/Edit', [
            'settings' => [
                'name' => $tenant->name ?? $tenant->id,
                'name_hi' => data_get($tenant->data, 'name_hi', ''),
                'slogan' => $tenant->slogan ?? '',
                'slogan_hi' => data_get($tenant->data, 'slogan_hi', ''),
                'logo_url' => $tenant->logo_url,
                'board' => $tenant->board ?? '',
                'board_hi' => data_get($tenant->data, 'board_hi', ''),
                'address' => $tenant->address ?? $tenant->location ?? '',
                'location_hi' => data_get($tenant->data, 'location_hi', ''),
                'latitude' => filled($tenant->latitude) ? (string) $tenant->latitude : '',
                'longitude' => filled($tenant->longitude) ? (string) $tenant->longitude : '',
                'principal' => $tenant->principal ?? '',
                'principal_hi' => data_get($tenant->data, 'principal_hi', ''),
                'phone' => $tenant->phone ?? '',
                'email' => $tenant->email ?? '',
                'established' => $tenant->established ?? '',
                'overview' => $tenant->overview ?? '',
                'overview_hi' => data_get($tenant->data, 'overview_hi', ''),
                'hero_title' => $tenant->hero_title ?? '',
                'hero_title_hi' => data_get($tenant->data, 'hero_title_hi', ''),
                'hero_description' => $tenant->hero_description ?? '',
                'hero_description_hi' => data_get($tenant->data, 'hero_description_hi', ''),
                'admission_note' => $tenant->admission_note ?? '',
                'admission_note_hi' => data_get($tenant->data, 'admission_note_hi', ''),
                'communication' => SchoolCommunicationSettings::forTenant($tenant),
            ],
        ]);
    }

    public function editTheme(): Response
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $catalog = SchoolThemeCatalog::all();
        $productCodes = collect($catalog)
            ->map(fn (array $theme) => SchoolThemeCatalog::paymentProductCode($theme['key']))
            ->filter()
            ->unique()
            ->values()
            ->all();

        $productsByCode = $productCodes !== []
            ? PaymentProduct::query()->whereIn('code', $productCodes)->get()->keyBy('code')
            : collect();

        $themeAccess = collect($catalog)
            ->mapWithKeys(function (array $theme) use ($tenant, $productsByCode): array {
                $themeKey = $theme['key'];
                $productCode = SchoolThemeCatalog::paymentProductCode($themeKey);
                $product = $productCode ? $productsByCode->get($productCode) : null;
                $checkoutAvailable = SchoolThemeCatalog::requiresSeparatePurchase($themeKey)
                    && $product?->is_active;

                return [$themeKey => [
                    'is_unlocked' => SchoolThemeCatalog::themeAccessibleForTenant($themeKey, $tenant),
                    'requires_paid_plan' => SchoolThemeCatalog::requiresPaidPlan($themeKey),
                    'requires_separate_payment' => SchoolThemeCatalog::requiresSeparatePurchase($themeKey),
                    'checkout_url' => $checkoutAvailable
                        ? route('tenant.payments.themes.show', ['themeKey' => $themeKey])
                        : null,
                    'is_checkout_available' => (bool) $checkoutAvailable,
                    'payment_product_name' => $product?->name,
                    'payment_product_price' => $product?->price,
                    'payment_product_currency' => $product?->currency,
                ]];
            })
            ->all();

        return Inertia::render('Tenant/WebsiteTheme/Edit', [
            'settings' => [
                'theme_key' => $tenant->theme_key ?? 'ocean',
            ],
            'themes' => SchoolThemeCatalog::labels(),
            'themePalettes' => SchoolThemeCatalog::all(),
            'themeAccess' => $themeAccess,
            'previewUrl' => route('tenant.website.home'),
        ]);
    }

    public function update(Request $request)
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slogan' => 'nullable|string|max:255',
            'slogan_hi' => 'nullable|string|max:255',
            'logo' => 'nullable|file|image|mimes:jpg,jpeg,png,webp|max:5120',
            'board' => 'nullable|string|max:255',
            'board_hi' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:1000',
            'location_hi' => 'nullable|string|max:1000',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'principal' => 'nullable|string|max:255',
            'principal_hi' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'established' => 'nullable|string|max:255',
            'overview' => 'nullable|string|max:1000',
            'overview_hi' => 'nullable|string|max:1000',
            'hero_title' => 'nullable|string|max:255',
            'hero_title_hi' => 'nullable|string|max:255',
            'hero_description' => 'nullable|string|max:1000',
            'hero_description_hi' => 'nullable|string|max:1000',
            'admission_note' => 'nullable|string|max:1000',
            'admission_note_hi' => 'nullable|string|max:1000',
            'communication' => 'nullable|array',
            'communication.sender_name' => 'nullable|string|max:255',
            'communication.allow_single' => 'nullable|boolean',
            'communication.allow_bulk' => 'nullable|boolean',
            'communication.preferred_channel' => 'nullable|string|in:whatsapp,email,twilio',
            'communication.whatsapp' => 'nullable|array',
            'communication.whatsapp.enabled' => 'nullable|boolean',
            'communication.whatsapp.business_number' => 'nullable|string|max:255',
            'communication.whatsapp.api_url' => 'nullable|string|max:500',
            'communication.whatsapp.access_token' => 'nullable|string|max:1000',
            'communication.whatsapp.default_country_code' => 'nullable|string|max:20',
            'communication.whatsapp.template_namespace' => 'nullable|string|max:255',
            'communication.email' => 'nullable|array',
            'communication.email.enabled' => 'nullable|boolean',
            'communication.email.provider' => 'nullable|string|max:255',
            'communication.email.from_name' => 'nullable|string|max:255',
            'communication.email.from_address' => 'nullable|email|max:255',
            'communication.email.reply_to' => 'nullable|email|max:255',
            'communication.email.smtp_host' => 'nullable|string|max:255',
            'communication.email.smtp_port' => 'nullable|string|max:10',
            'communication.email.smtp_username' => 'nullable|string|max:255',
            'communication.email.smtp_password' => 'nullable|string|max:255',
            'communication.email.smtp_encryption' => 'nullable|string|in:tls,ssl,none',
            'communication.twilio' => 'nullable|array',
            'communication.twilio.enabled' => 'nullable|boolean',
            'communication.twilio.account_sid' => 'nullable|string|max:255',
            'communication.twilio.auth_token' => 'nullable|string|max:255',
            'communication.twilio.from_number' => 'nullable|string|max:255',
            'communication.twilio.messaging_service_sid' => 'nullable|string|max:255',
            'communication.twilio.whatsapp_from_number' => 'nullable|string|max:255',
            'communication.social_media_ads' => 'nullable|array',
            'communication.social_media_ads.enabled' => 'nullable|boolean',
            'communication.social_media_ads.facebook_page_url' => 'nullable|string|max:500',
            'communication.social_media_ads.instagram_handle' => 'nullable|string|max:255',
            'communication.social_media_ads.youtube_channel_url' => 'nullable|string|max:500',
            'communication.social_media_ads.campaign_landing_url' => 'nullable|string|max:500',
            'communication.social_media_ads.meta_pixel_id' => 'nullable|string|max:255',
            'communication.social_media_ads.google_ads_conversion_id' => 'nullable|string|max:255',
        ]);

        $uploadedLogo = $data['logo'] ?? null;
        unset($data['logo']);

        $data['communication'] = SchoolCommunicationSettings::normalize($data['communication'] ?? []);

        CommunicationSetting::query()->updateOrCreate(
            ['id' => 1],
            [
                'sender_name' => $data['communication']['sender_name'],
                'allow_single' => $data['communication']['allow_single'],
                'allow_bulk' => $data['communication']['allow_bulk'],
                'preferred_channel' => $data['communication']['preferred_channel'],
                'whatsapp' => $data['communication']['whatsapp'],
                'email' => $data['communication']['email'],
                'twilio' => $data['communication']['twilio'],
                'social_media_ads' => $data['communication']['social_media_ads'],
            ]
        );

        $tenant->name = $data['name'];
        $tenant->slogan = $data['slogan'] ?? null;
        $tenantData = $tenant->data ?? [];
        $tenantData['name_hi'] = $data['name_hi'] ?? null;
        $tenantData['slogan_hi'] = $data['slogan_hi'] ?? null;
        $tenant->logo_url = $this->replaceStoredImage(
            $uploadedLogo,
            $tenant->logo_url,
            'tenant-assets/'.$tenant->id.'/logos'
        );
        $tenant->board = $data['board'] ?? null;
        $tenantData['board_hi'] = $data['board_hi'] ?? null;
        $tenant->address = $data['address'] ?? null;
        $tenant->location = null;
        $tenantData['location_hi'] = $data['location_hi'] ?? null;
        $tenant->latitude = $this->normalizeCoordinate($data['latitude'] ?? null);
        $tenant->longitude = $this->normalizeCoordinate($data['longitude'] ?? null);
        $tenant->principal = $data['principal'] ?? null;
        $tenantData['principal_hi'] = $data['principal_hi'] ?? null;
        $tenant->phone = $data['phone'] ?? null;
        $tenant->email = $data['email'] ?? null;
        $tenant->established = $data['established'] ?? null;
        $tenant->overview = $data['overview'] ?? null;
        $tenantData['overview_hi'] = $data['overview_hi'] ?? null;
        $tenant->hero_title = $data['hero_title'] ?? null;
        $tenantData['hero_title_hi'] = $data['hero_title_hi'] ?? null;
        $tenant->hero_description = $data['hero_description'] ?? null;
        $tenantData['hero_description_hi'] = $data['hero_description_hi'] ?? null;
        $tenant->admission_note = $data['admission_note'] ?? null;
        $tenantData['admission_note_hi'] = $data['admission_note_hi'] ?? null;
        $tenant->data = $tenantData;
        $tenant->save();

        return Redirect::route('tenant.website-settings.edit')
            ->with('success', 'School website settings updated.');
    }

    public function updateTheme(Request $request)
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $data = $request->validate([
            'theme_key' => 'required|string|in:'.implode(',', SchoolThemeCatalog::keys()),
        ]);

        SchoolThemeCatalog::ensureThemeAccessibleForTenant($data['theme_key'], $tenant);

        $tenant->theme_key = $data['theme_key'];
        $tenant->save();

        return Redirect::route('tenant.website-theme.edit')
            ->with('success', 'School website theme updated.');
    }

    protected function normalizeCoordinate(mixed $value): ?float
    {
        if (! filled($value) || ! is_numeric($value)) {
            return null;
        }

        return (float) $value;
    }
}
