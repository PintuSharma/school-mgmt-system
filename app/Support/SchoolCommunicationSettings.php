<?php

namespace App\Support;

use App\Models\Central\Tenant;
use Illuminate\Support\Arr;

class SchoolCommunicationSettings
{
    /**
     * @return array<string, mixed>
     */
    public static function forTenant(Tenant $tenant): array
    {
        return self::normalize(Arr::get($tenant->data ?? [], 'communication', []));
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
        ];
    }
}
