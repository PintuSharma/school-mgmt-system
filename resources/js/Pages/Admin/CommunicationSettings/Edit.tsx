import { useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import React from 'react';

type CommunicationSettings = {
    sender_name: string;
    allow_single: boolean;
    allow_bulk: boolean;
    preferred_channel: 'whatsapp' | 'email' | 'twilio';
    whatsapp: {
        enabled: boolean;
        business_number: string;
        api_url: string;
        access_token: string;
        default_country_code: string;
        template_namespace: string;
    };
    email: {
        enabled: boolean;
        provider: string;
        from_name: string;
        from_address: string;
        reply_to: string;
        smtp_host: string;
        smtp_port: string;
        smtp_username: string;
        smtp_password: string;
        smtp_encryption: 'tls' | 'ssl' | 'none';
    };
    twilio: {
        enabled: boolean;
        account_sid: string;
        auth_token: string;
        from_number: string;
        messaging_service_sid: string;
        whatsapp_from_number: string;
    };
    social_media_ads: {
        enabled: boolean;
        facebook_page_url: string;
        instagram_handle: string;
        youtube_channel_url: string;
        campaign_landing_url: string;
        meta_pixel_id: string;
        google_ads_conversion_id: string;
    };
};

type Props = {
    settings: CommunicationSettings;
};

export default function AdminCommunicationSettingsEdit({ settings }: Props) {
    const form = useForm<CommunicationSettings>(settings);

    const updateWhatsapp = (
        updater: (
            current: CommunicationSettings['whatsapp'],
        ) => CommunicationSettings['whatsapp'],
    ) => {
        form.setData({
            ...form.data,
            whatsapp: updater(form.data.whatsapp),
        });
    };

    const updateEmail = (
        updater: (
            current: CommunicationSettings['email'],
        ) => CommunicationSettings['email'],
    ) => {
        form.setData({
            ...form.data,
            email: updater(form.data.email),
        });
    };

    const updateTwilio = (
        updater: (
            current: CommunicationSettings['twilio'],
        ) => CommunicationSettings['twilio'],
    ) => {
        form.setData({
            ...form.data,
            twilio: updater(form.data.twilio),
        });
    };

    const updateSocialAds = (
        updater: (
            current: CommunicationSettings['social_media_ads'],
        ) => CommunicationSettings['social_media_ads'],
    ) => {
        form.setData({
            ...form.data,
            social_media_ads: updater(form.data.social_media_ads),
        });
    };

    return (
        <div className="row g-4">
            <div className="col-12">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="mb-4">
                            <h1 className="h3 mb-1">
                                Admin Communication Settings
                            </h1>
                            <p className="mb-0 text-muted">
                                Store platform-level WhatsApp, Twilio, email,
                                and social media advertisement settings for
                                superadmin actions.
                            </p>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.patch('/admin/communication-settings');
                            }}
                        >
                            <div className="row g-3">
                                <div className="col-md-4">
                                    <label className="form-label">
                                        Sender name
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.sender_name}
                                        onChange={(event) =>
                                            form.setData(
                                                'sender_name',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">
                                        Preferred channel
                                    </label>
                                    <select
                                        className="form-select"
                                        value={form.data.preferred_channel}
                                        onChange={(event) =>
                                            form.setData(
                                                'preferred_channel',
                                                event.target
                                                    .value as CommunicationSettings['preferred_channel'],
                                            )
                                        }
                                    >
                                        <option value="email">Email</option>
                                        <option value="whatsapp">
                                            WhatsApp
                                        </option>
                                        <option value="twilio">Twilio</option>
                                    </select>
                                </div>
                                <div className="col-md-2">
                                    <label className="form-label d-block">
                                        Single
                                    </label>
                                    <div className="form-check form-switch mt-2">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={form.data.allow_single}
                                            onChange={(event) =>
                                                form.setData(
                                                    'allow_single',
                                                    event.target.checked,
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="col-md-2">
                                    <label className="form-label d-block">
                                        Bulk
                                    </label>
                                    <div className="form-check form-switch mt-2">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={form.data.allow_bulk}
                                            onChange={(event) =>
                                                form.setData(
                                                    'allow_bulk',
                                                    event.target.checked,
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={form.processing}
                                >
                                    Save admin settings
                                </button>
                            </div>
                        </form>

                        <div className="card border-0 bg-light mt-4">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div>
                                        <h2 className="h5 mb-1">
                                            WhatsApp settings
                                        </h2>
                                        <p className="mb-0 text-muted small">
                                            Central WhatsApp credentials for
                                            platform-wide broadcasts.
                                        </p>
                                    </div>
                                    <div className="form-check form-switch">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={form.data.whatsapp.enabled}
                                            onChange={(event) =>
                                                updateWhatsapp((current) => ({
                                                    ...current,
                                                    enabled:
                                                        event.target.checked,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Business number
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.whatsapp
                                                    .business_number
                                            }
                                            onChange={(event) =>
                                                updateWhatsapp((current) => ({
                                                    ...current,
                                                    business_number:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Default country code
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.whatsapp
                                                    .default_country_code
                                            }
                                            onChange={(event) =>
                                                updateWhatsapp((current) => ({
                                                    ...current,
                                                    default_country_code:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label">
                                            API URL
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.whatsapp.api_url}
                                            onChange={(event) =>
                                                updateWhatsapp((current) => ({
                                                    ...current,
                                                    api_url:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Access token
                                        </label>
                                        <input
                                            className="form-control"
                                            type="password"
                                            value={
                                                form.data.whatsapp
                                                    .access_token
                                            }
                                            onChange={(event) =>
                                                updateWhatsapp((current) => ({
                                                    ...current,
                                                    access_token:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Template namespace
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.whatsapp
                                                    .template_namespace
                                            }
                                            onChange={(event) =>
                                                updateWhatsapp((current) => ({
                                                    ...current,
                                                    template_namespace:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card border-0 bg-light mt-4">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div>
                                        <h2 className="h5 mb-1">
                                            Email settings
                                        </h2>
                                        <p className="mb-0 text-muted small">
                                            SMTP and sender details for platform
                                            email broadcasts.
                                        </p>
                                    </div>
                                    <div className="form-check form-switch">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={form.data.email.enabled}
                                            onChange={(event) =>
                                                updateEmail((current) => ({
                                                    ...current,
                                                    enabled:
                                                        event.target.checked,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="row g-3">
                                    <div className="col-md-4">
                                        <label className="form-label">
                                            Provider
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.email.provider}
                                            onChange={(event) =>
                                                updateEmail((current) => ({
                                                    ...current,
                                                    provider:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">
                                            From name
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.email.from_name}
                                            onChange={(event) =>
                                                updateEmail((current) => ({
                                                    ...current,
                                                    from_name:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">
                                            From address
                                        </label>
                                        <input
                                            className="form-control"
                                            type="email"
                                            value={
                                                form.data.email.from_address
                                            }
                                            onChange={(event) =>
                                                updateEmail((current) => ({
                                                    ...current,
                                                    from_address:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">
                                            Reply-to
                                        </label>
                                        <input
                                            className="form-control"
                                            type="email"
                                            value={form.data.email.reply_to}
                                            onChange={(event) =>
                                                updateEmail((current) => ({
                                                    ...current,
                                                    reply_to:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">
                                            SMTP host
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.email.smtp_host}
                                            onChange={(event) =>
                                                updateEmail((current) => ({
                                                    ...current,
                                                    smtp_host:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">
                                            SMTP port
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.email.smtp_port}
                                            onChange={(event) =>
                                                updateEmail((current) => ({
                                                    ...current,
                                                    smtp_port:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            SMTP username
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.email.smtp_username
                                            }
                                            onChange={(event) =>
                                                updateEmail((current) => ({
                                                    ...current,
                                                    smtp_username:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            SMTP password
                                        </label>
                                        <input
                                            className="form-control"
                                            type="password"
                                            value={
                                                form.data.email.smtp_password
                                            }
                                            onChange={(event) =>
                                                updateEmail((current) => ({
                                                    ...current,
                                                    smtp_password:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card border-0 bg-light mt-4">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div>
                                        <h2 className="h5 mb-1">
                                            Twilio settings
                                        </h2>
                                        <p className="mb-0 text-muted small">
                                            SMS and WhatsApp provider settings
                                            for superadmin broadcasts.
                                        </p>
                                    </div>
                                    <div className="form-check form-switch">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={form.data.twilio.enabled}
                                            onChange={(event) =>
                                                updateTwilio((current) => ({
                                                    ...current,
                                                    enabled:
                                                        event.target.checked,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Account SID
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.twilio.account_sid}
                                            onChange={(event) =>
                                                updateTwilio((current) => ({
                                                    ...current,
                                                    account_sid:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Auth token
                                        </label>
                                        <input
                                            className="form-control"
                                            type="password"
                                            value={form.data.twilio.auth_token}
                                            onChange={(event) =>
                                                updateTwilio((current) => ({
                                                    ...current,
                                                    auth_token:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">
                                            SMS from number
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.twilio.from_number}
                                            onChange={(event) =>
                                                updateTwilio((current) => ({
                                                    ...current,
                                                    from_number:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">
                                            Messaging service SID
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.twilio
                                                    .messaging_service_sid
                                            }
                                            onChange={(event) =>
                                                updateTwilio((current) => ({
                                                    ...current,
                                                    messaging_service_sid:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label">
                                            WhatsApp from number
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.twilio
                                                    .whatsapp_from_number
                                            }
                                            onChange={(event) =>
                                                updateTwilio((current) => ({
                                                    ...current,
                                                    whatsapp_from_number:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card border-0 bg-light mt-4">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div>
                                        <h2 className="h5 mb-1">
                                            Social media advertising
                                        </h2>
                                        <p className="mb-0 text-muted small">
                                            Store central campaign links and ad
                                            identifiers for platform marketing.
                                        </p>
                                    </div>
                                    <div className="form-check form-switch">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={
                                                form.data.social_media_ads
                                                    .enabled
                                            }
                                            onChange={(event) =>
                                                updateSocialAds((current) => ({
                                                    ...current,
                                                    enabled:
                                                        event.target.checked,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Facebook page / ad URL
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.social_media_ads
                                                    .facebook_page_url
                                            }
                                            onChange={(event) =>
                                                updateSocialAds((current) => ({
                                                    ...current,
                                                    facebook_page_url:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Instagram handle
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.social_media_ads
                                                    .instagram_handle
                                            }
                                            onChange={(event) =>
                                                updateSocialAds((current) => ({
                                                    ...current,
                                                    instagram_handle:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            YouTube channel URL
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.social_media_ads
                                                    .youtube_channel_url
                                            }
                                            onChange={(event) =>
                                                updateSocialAds((current) => ({
                                                    ...current,
                                                    youtube_channel_url:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Campaign landing URL
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.social_media_ads
                                                    .campaign_landing_url
                                            }
                                            onChange={(event) =>
                                                updateSocialAds((current) => ({
                                                    ...current,
                                                    campaign_landing_url:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Meta pixel ID
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.social_media_ads
                                                    .meta_pixel_id
                                            }
                                            onChange={(event) =>
                                                updateSocialAds((current) => ({
                                                    ...current,
                                                    meta_pixel_id:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Google Ads conversion ID
                                        </label>
                                        <input
                                            className="form-control"
                                            value={
                                                form.data.social_media_ads
                                                    .google_ads_conversion_id
                                            }
                                            onChange={(event) =>
                                                updateSocialAds((current) => ({
                                                    ...current,
                                                    google_ads_conversion_id:
                                                        event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

AdminCommunicationSettingsEdit.layout = (page: React.ReactNode) => (
    <AdminLayout title="Admin Communication Settings">{page}</AdminLayout>
);
