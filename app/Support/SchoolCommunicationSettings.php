<?php

namespace App\Support;

use App\Models\Central\Tenant;
use App\Models\Tenant\CommunicationSetting;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Schema;
use Throwable;

class SchoolCommunicationSettings
{
    /**
     * @return array<string, mixed>
     */
    public static function forTenant(?Tenant $tenant = null): array
    {
        $currentTenantSettings = self::readCurrentTenantSettings();

        if ($currentTenantSettings !== null) {
            return self::normalize($currentTenantSettings);
        }

        if ($tenant !== null) {
            try {
                /** @var array<string, mixed>|null $settings */
                $settings = $tenant->run(fn () => self::readCurrentTenantSettings());

                if ($settings !== null) {
                    return self::normalize($settings);
                }
            } catch (Throwable) {
            }

            return self::normalize(Arr::get($tenant->data ?? [], 'communication', []));
        }

        return self::normalize([]);
    }

    /**
     * @return array<string, mixed>
     */
    public static function defaults(): array
    {
        return [
            'sender_name' => '',
            'allow_single' => true,
            'allow_bulk' => true,
            'preferred_channel' => 'whatsapp',
            'whatsapp' => [
                'enabled' => false,
                'business_number' => '',
                'api_url' => '',
                'access_token' => '',
                'default_country_code' => '+91',
                'template_namespace' => '',
            ],
            'email' => [
                'enabled' => false,
                'provider' => '',
                'from_name' => '',
                'from_address' => '',
                'reply_to' => '',
                'smtp_host' => '',
                'smtp_port' => '587',
                'smtp_username' => '',
                'smtp_password' => '',
                'smtp_encryption' => 'tls',
            ],
            'twilio' => [
                'enabled' => false,
                'account_sid' => '',
                'auth_token' => '',
                'from_number' => '',
                'messaging_service_sid' => '',
                'whatsapp_from_number' => '',
            ],
            'social_media_ads' => [
                'enabled' => false,
                'facebook_page_url' => '',
                'instagram_handle' => '',
                'youtube_channel_url' => '',
                'campaign_landing_url' => '',
                'meta_pixel_id' => '',
                'google_ads_conversion_id' => '',
            ],
        ];
    }

    /**
     * @param array<string, mixed> $settings
     * @return array<string, mixed>
     */
    public static function normalize(array $settings): array
    {
        $defaults = self::defaults();
        $merged = array_replace_recursive($defaults, $settings);

        return [
            'sender_name' => (string) ($merged['sender_name'] ?? ''),
            'allow_single' => (bool) ($merged['allow_single'] ?? true),
            'allow_bulk' => (bool) ($merged['allow_bulk'] ?? true),
            'preferred_channel' => in_array($merged['preferred_channel'] ?? 'whatsapp', ['whatsapp', 'email', 'twilio'], true)
                ? $merged['preferred_channel']
                : 'whatsapp',
            'whatsapp' => [
                'enabled' => (bool) Arr::get($merged, 'whatsapp.enabled', false),
                'business_number' => (string) Arr::get($merged, 'whatsapp.business_number', ''),
                'api_url' => (string) Arr::get($merged, 'whatsapp.api_url', ''),
                'access_token' => (string) Arr::get($merged, 'whatsapp.access_token', ''),
                'default_country_code' => (string) Arr::get($merged, 'whatsapp.default_country_code', '+91'),
                'template_namespace' => (string) Arr::get($merged, 'whatsapp.template_namespace', ''),
            ],
            'email' => [
                'enabled' => (bool) Arr::get($merged, 'email.enabled', false),
                'provider' => (string) Arr::get($merged, 'email.provider', ''),
                'from_name' => (string) Arr::get($merged, 'email.from_name', ''),
                'from_address' => (string) Arr::get($merged, 'email.from_address', ''),
                'reply_to' => (string) Arr::get($merged, 'email.reply_to', ''),
                'smtp_host' => (string) Arr::get($merged, 'email.smtp_host', ''),
                'smtp_port' => (string) Arr::get($merged, 'email.smtp_port', '587'),
                'smtp_username' => (string) Arr::get($merged, 'email.smtp_username', ''),
                'smtp_password' => (string) Arr::get($merged, 'email.smtp_password', ''),
                'smtp_encryption' => in_array(Arr::get($merged, 'email.smtp_encryption', 'tls'), ['tls', 'ssl', 'none'], true)
                    ? Arr::get($merged, 'email.smtp_encryption', 'tls')
                    : 'tls',
            ],
            'twilio' => [
                'enabled' => (bool) Arr::get($merged, 'twilio.enabled', false),
                'account_sid' => (string) Arr::get($merged, 'twilio.account_sid', ''),
                'auth_token' => (string) Arr::get($merged, 'twilio.auth_token', ''),
                'from_number' => (string) Arr::get($merged, 'twilio.from_number', ''),
                'messaging_service_sid' => (string) Arr::get($merged, 'twilio.messaging_service_sid', ''),
                'whatsapp_from_number' => (string) Arr::get($merged, 'twilio.whatsapp_from_number', ''),
            ],
            'social_media_ads' => [
                'enabled' => (bool) Arr::get($merged, 'social_media_ads.enabled', false),
                'facebook_page_url' => (string) Arr::get($merged, 'social_media_ads.facebook_page_url', ''),
                'instagram_handle' => (string) Arr::get($merged, 'social_media_ads.instagram_handle', ''),
                'youtube_channel_url' => (string) Arr::get($merged, 'social_media_ads.youtube_channel_url', ''),
                'campaign_landing_url' => (string) Arr::get($merged, 'social_media_ads.campaign_landing_url', ''),
                'meta_pixel_id' => (string) Arr::get($merged, 'social_media_ads.meta_pixel_id', ''),
                'google_ads_conversion_id' => (string) Arr::get($merged, 'social_media_ads.google_ads_conversion_id', ''),
            ],
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    protected static function readCurrentTenantSettings(): ?array
    {
        try {
            if (! Schema::connection('tenant')->hasTable('communication_settings')) {
                return null;
            }

            $settings = CommunicationSetting::query()->first();

            if (! $settings) {
                return null;
            }

            return [
                'sender_name' => $settings->sender_name,
                'allow_single' => $settings->allow_single,
                'allow_bulk' => $settings->allow_bulk,
                'preferred_channel' => $settings->preferred_channel,
                'whatsapp' => $settings->whatsapp ?? [],
                'email' => $settings->email ?? [],
                'twilio' => $settings->twilio ?? [],
                'social_media_ads' => $settings->social_media_ads ?? [],
            ];
        } catch (Throwable) {
            return null;
        }
    }
}
