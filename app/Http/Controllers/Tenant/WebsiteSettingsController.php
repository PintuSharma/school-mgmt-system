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
                'slogan' => $tenant->slogan ?? '',
                'logo_url' => $tenant->logo_url,
                'board' => $tenant->board ?? '',
                'address' => $tenant->address ?? $tenant->location ?? '',
                'latitude' => filled($tenant->latitude) ? (string) $tenant->latitude : '',
                'longitude' => filled($tenant->longitude) ? (string) $tenant->longitude : '',
                'principal' => $tenant->principal ?? '',
                'phone' => $tenant->phone ?? '',
                'email' => $tenant->email ?? '',
                'established' => $tenant->established ?? '',
                'overview' => $tenant->overview ?? '',
                'hero_title' => $tenant->hero_title ?? '',
                'hero_description' => $tenant->hero_description ?? '',
                'admission_note' => $tenant->admission_note ?? '',
                'communication' => SchoolCommunicationSettings::forTenant($tenant),
            ],
        ]);
    }

    public function editTheme(): Response
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $themeAccess = collect(SchoolThemeCatalog::all())
            ->mapWithKeys(function (array $theme) use ($tenant): array {
                $themeKey = $theme['key'];
                $productCode = SchoolThemeCatalog::paymentProductCode($themeKey);
                $product = $productCode
                    ? PaymentProduct::query()->where('code', $productCode)->first()
                    : null;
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
            'logo' => 'nullable|file|image|mimes:jpg,jpeg,png,webp|max:5120',
            'board' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:1000',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'principal' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'established' => 'nullable|string|max:255',
            'overview' => 'nullable|string|max:1000',
            'hero_title' => 'nullable|string|max:255',
            'hero_description' => 'nullable|string|max:1000',
            'admission_note' => 'nullable|string|max:1000',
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
        $tenant->logo_url = $this->replaceStoredImage(
            $uploadedLogo,
            $tenant->logo_url,
            'tenant-assets/'.$tenant->id.'/logos'
        );
        $tenant->board = $data['board'] ?? null;
        $tenant->address = $data['address'] ?? null;
        $tenant->location = null;
        $tenant->latitude = $this->normalizeCoordinate($data['latitude'] ?? null);
        $tenant->longitude = $this->normalizeCoordinate($data['longitude'] ?? null);
        $tenant->principal = $data['principal'] ?? null;
        $tenant->phone = $data['phone'] ?? null;
        $tenant->email = $data['email'] ?? null;
        $tenant->established = $data['established'] ?? null;
        $tenant->overview = $data['overview'] ?? null;
        $tenant->hero_title = $data['hero_title'] ?? null;
        $tenant->hero_description = $data['hero_description'] ?? null;
        $tenant->admission_note = $data['admission_note'] ?? null;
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
