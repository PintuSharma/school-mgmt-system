<?php

namespace App\Support;

use App\Models\Central\AdminCommunicationSetting;

class PlatformCommunicationSettings
{
    /**
     * @return array<string, mixed>
     */
    public static function current(): array
    {
        $settings = AdminCommunicationSetting::query()->first();

        if (! $settings) {
            return SchoolCommunicationSettings::normalize([]);
        }

        return SchoolCommunicationSettings::normalize([
            'sender_name' => $settings->sender_name,
            'allow_single' => $settings->allow_single,
            'allow_bulk' => $settings->allow_bulk,
            'preferred_channel' => $settings->preferred_channel,
            'whatsapp' => $settings->whatsapp ?? [],
            'email' => $settings->email ?? [],
            'twilio' => $settings->twilio ?? [],
            'social_media_ads' => $settings->social_media_ads ?? [],
        ]);
    }
}
