<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\AdminCommunicationSetting;
use App\Support\PlatformCommunicationSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class CommunicationSettingController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('Admin/CommunicationSettings/Edit', [
            'settings' => PlatformCommunicationSettings::current(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'sender_name' => 'nullable|string|max:255',
            'allow_single' => 'nullable|boolean',
            'allow_bulk' => 'nullable|boolean',
            'preferred_channel' => 'nullable|string|in:whatsapp,email,twilio',
            'whatsapp' => 'nullable|array',
            'whatsapp.enabled' => 'nullable|boolean',
            'whatsapp.business_number' => 'nullable|string|max:255',
            'whatsapp.api_url' => 'nullable|string|max:500',
            'whatsapp.access_token' => 'nullable|string|max:1000',
            'whatsapp.default_country_code' => 'nullable|string|max:20',
            'whatsapp.template_namespace' => 'nullable|string|max:255',
            'email' => 'nullable|array',
            'email.enabled' => 'nullable|boolean',
            'email.provider' => 'nullable|string|max:255',
            'email.from_name' => 'nullable|string|max:255',
            'email.from_address' => 'nullable|email|max:255',
            'email.reply_to' => 'nullable|email|max:255',
            'email.smtp_host' => 'nullable|string|max:255',
            'email.smtp_port' => 'nullable|string|max:10',
            'email.smtp_username' => 'nullable|string|max:255',
            'email.smtp_password' => 'nullable|string|max:255',
            'email.smtp_encryption' => 'nullable|string|in:tls,ssl,none',
            'twilio' => 'nullable|array',
            'twilio.enabled' => 'nullable|boolean',
            'twilio.account_sid' => 'nullable|string|max:255',
            'twilio.auth_token' => 'nullable|string|max:255',
            'twilio.from_number' => 'nullable|string|max:255',
            'twilio.messaging_service_sid' => 'nullable|string|max:255',
            'twilio.whatsapp_from_number' => 'nullable|string|max:255',
            'social_media_ads' => 'nullable|array',
            'social_media_ads.enabled' => 'nullable|boolean',
            'social_media_ads.facebook_page_url' => 'nullable|string|max:500',
            'social_media_ads.instagram_handle' => 'nullable|string|max:255',
            'social_media_ads.youtube_channel_url' => 'nullable|string|max:500',
            'social_media_ads.campaign_landing_url' => 'nullable|string|max:500',
            'social_media_ads.meta_pixel_id' => 'nullable|string|max:255',
            'social_media_ads.google_ads_conversion_id' => 'nullable|string|max:255',
        ]);

        $settings = \App\Support\SchoolCommunicationSettings::normalize($data);

        AdminCommunicationSetting::query()->updateOrCreate(
            ['id' => 1],
            [
                'sender_name' => $settings['sender_name'],
                'allow_single' => $settings['allow_single'],
                'allow_bulk' => $settings['allow_bulk'],
                'preferred_channel' => $settings['preferred_channel'],
                'whatsapp' => $settings['whatsapp'],
                'email' => $settings['email'],
                'twilio' => $settings['twilio'],
                'social_media_ads' => $settings['social_media_ads'],
            ]
        );

        return Redirect::route('admin.communication-settings.edit')
            ->with('success', 'Admin communication settings updated.');
    }
}
