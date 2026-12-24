import { Link, useForm } from '@inertiajs/react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';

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

type WebsiteSettingsForm = {
    name: string;
    name_hi: string;
    slogan: string;
    slogan_hi: string;
    logo_url: string | null;
    logo: File | null;
    board: string;
    board_hi: string;
    address: string;
    location_hi: string;
    latitude: string;
    longitude: string;
    principal: string;
    principal_hi: string;
    phone: string;
    email: string;
    established: string;
    overview: string;
    overview_hi: string;
    hero_title: string;
    hero_title_hi: string;
    hero_description: string;
    hero_description_hi: string;
    admission_note: string;
    admission_note_hi: string;
    communication: CommunicationSettings;
};

type Props = {
    settings: Omit<WebsiteSettingsForm, 'logo'>;
};

export default function WebsiteSettingsEdit({ settings }: Props) {
    const form = useForm<WebsiteSettingsForm>({
        ...settings,
        logo: null,
    });

    const updateCommunication = (
        updater: (current: CommunicationSettings) => CommunicationSettings,
    ) => {
        form.setData({
            ...form.data,
            communication: updater(form.data.communication),
        });
    };

    const updateWhatsapp = (
        updater: (
            current: CommunicationSettings['whatsapp'],
        ) => CommunicationSettings['whatsapp'],
    ) => {
        updateCommunication((current) => ({
            ...current,
            whatsapp: updater(current.whatsapp),
        }));
    };

    const updateEmail = (
        updater: (
            current: CommunicationSettings['email'],
        ) => CommunicationSettings['email'],
    ) => {
        updateCommunication((current) => ({
            ...current,
            email: updater(current.email),
        }));
    };

    const updateTwilio = (
        updater: (
            current: CommunicationSettings['twilio'],
        ) => CommunicationSettings['twilio'],
    ) => {
        updateCommunication((current) => ({
            ...current,
            twilio: updater(current.twilio),
        }));
    };

    const updateSocialAds = (
        updater: (
            current: CommunicationSettings['social_media_ads'],
        ) => CommunicationSettings['social_media_ads'],
    ) => {
        updateCommunication((current) => ({
            ...current,
            social_media_ads: updater(current.social_media_ads),
        }));
    };

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="mb-4">
                            <h1 className="dashboard-display mb-1 text-lg font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                Website settings
                            </h1>
                            <p className="mb-0 text-sm text-[var(--dashboard-muted)]">
                                Update your school website content and manage
                                communication credentials for single or bulk
                                outreach.
                            </p>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.patch('/website-settings', {
                                    forceFormData: true,
                                });
                            }}
                        >
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">
                                        School name
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        School name (Hindi)
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.name_hi}
                                        onChange={(event) =>
                                            form.setData(
                                                'name_hi',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="विद्यालय का नाम"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        School logo
                                    </label>
                                    <input
                                        className="form-control"
                                        type="file"
                                        accept="image/png,image/jpeg,image/jpg,image/webp"
                                        onChange={(event) =>
                                            form.setData(
                                                'logo',
                                                event.target.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                    <div className="form-text">
                                        {form.data.logo
                                            ? `Selected: ${form.data.logo.name}`
                                            : 'Shown on the public school website header.'}
                                    </div>
                                    {settings.logo_url ? (
                                        <img
                                            src={settings.logo_url}
                                            alt={settings.name}
                                            className="mt-3 h-16 rounded border bg-white object-contain p-2"
                                        />
                                    ) : null}
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Slogan</label>
                                    <input
                                        className="form-control"
                                        value={form.data.slogan}
                                        onChange={(event) =>
                                            form.setData(
                                                'slogan',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">
                                        Slogan (Hindi)
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.slogan_hi}
                                        onChange={(event) =>
                                            form.setData(
                                                'slogan_hi',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="विद्यालय की टैगलाइन"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Board</label>
                                    <input
                                        className="form-control"
                                        value={form.data.board}
                                        onChange={(event) =>
                                            form.setData(
                                                'board',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Board (Hindi)
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.board_hi}
                                        onChange={(event) =>
                                            form.setData(
                                                'board_hi',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="राजस्थान राज्य बोर्ड"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        School address
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.address}
                                        onChange={(event) =>
                                            form.setData(
                                                'address',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Near Main Bus Stand, Mandar, Sirohi, Rajasthan"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Location (Hindi)
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.location_hi}
                                        onChange={(event) =>
                                            form.setData(
                                                'location_hi',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="विद्यालय का स्थान"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Latitude
                                    </label>
                                    <input
                                        className="form-control"
                                        type="number"
                                        step="any"
                                        value={form.data.latitude}
                                        onChange={(event) =>
                                            form.setData(
                                                'latitude',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="24.8836"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Longitude
                                    </label>
                                    <input
                                        className="form-control"
                                        type="number"
                                        step="any"
                                        value={form.data.longitude}
                                        onChange={(event) =>
                                            form.setData(
                                                'longitude',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="72.8574"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Principal
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.principal}
                                        onChange={(event) =>
                                            form.setData(
                                                'principal',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Principal (Hindi)
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.principal_hi}
                                        onChange={(event) =>
                                            form.setData(
                                                'principal_hi',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="प्रधानाचार्य का नाम"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Established
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.established}
                                        onChange={(event) =>
                                            form.setData(
                                                'established',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Phone</label>
                                    <input
                                        className="form-control"
                                        value={form.data.phone}
                                        onChange={(event) =>
                                            form.setData(
                                                'phone',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Email</label>
                                    <input
                                        className="form-control"
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) =>
                                            form.setData(
                                                'email',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Hero title
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.hero_title}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_title',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Hero title (Hindi)
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.hero_title_hi}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_title_hi',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="मुख्य शीर्षक"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Hero description
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.hero_description}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_description',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Hero description (Hindi)
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.hero_description_hi}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_description_hi',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="मुख्य विवरण"
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">
                                        Overview
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={4}
                                        value={form.data.overview}
                                        onChange={(event) =>
                                            form.setData(
                                                'overview',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">
                                        Overview (Hindi)
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={4}
                                        value={form.data.overview_hi}
                                        onChange={(event) =>
                                            form.setData(
                                                'overview_hi',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="स्कूल का परिचय"
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">
                                        Admission note
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={3}
                                        value={form.data.admission_note}
                                        onChange={(event) =>
                                            form.setData(
                                                'admission_note',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">
                                        Admission note (Hindi)
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={3}
                                        value={form.data.admission_note_hi}
                                        onChange={(event) =>
                                            form.setData(
                                                'admission_note_hi',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="प्रवेश नोट"
                                    />
                                </div>
                            </div>

                            <hr className="my-4" />

                            <div className="mb-4">
                                <h2 className="dashboard-display mb-1 text-base font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                    Communication credentials
                                </h2>
                                <p className="mb-0 text-sm text-[var(--dashboard-muted)]">
                                    Save the provider credentials your school
                                    team will use for WhatsApp, email, and
                                    Twilio-based messages.
                                </p>
                            </div>

                            <div className="row g-3">
                                <div className="col-md-4">
                                    <label className="form-label">
                                        Sender name
                                    </label>
                                    <input
                                        className="form-control"
                                        value={
                                            form.data.communication.sender_name
                                        }
                                        onChange={(event) =>
                                            updateCommunication((current) => ({
                                                ...current,
                                                sender_name: event.target.value,
                                            }))
                                        }
                                        placeholder="School Office"
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">
                                        Preferred channel
                                    </label>
                                    <select
                                        className="form-select"
                                        value={
                                            form.data.communication
                                                .preferred_channel
                                        }
                                        onChange={(event) =>
                                            updateCommunication((current) => ({
                                                ...current,
                                                preferred_channel: event.target
                                                    .value as CommunicationSettings['preferred_channel'],
                                            }))
                                        }
                                    >
                                        <option value="whatsapp">
                                            WhatsApp
                                        </option>
                                        <option value="email">Email</option>
                                        <option value="twilio">Twilio</option>
                                    </select>
                                </div>
                                <div className="col-md-2">
                                    <label className="form-label d-block">
                                        Single send
                                    </label>
                                    <div className="form-check form-switch mt-2">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={
                                                form.data.communication
                                                    .allow_single
                                            }
                                            onChange={(event) =>
                                                updateCommunication(
                                                    (current) => ({
                                                        ...current,
                                                        allow_single:
                                                            event.target
                                                                .checked,
                                                    }),
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="col-md-2">
                                    <label className="form-label d-block">
                                        Bulk send
                                    </label>
                                    <div className="form-check form-switch mt-2">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={
                                                form.data.communication
                                                    .allow_bulk
                                            }
                                            onChange={(event) =>
                                                updateCommunication(
                                                    (current) => ({
                                                        ...current,
                                                        allow_bulk:
                                                            event.target
                                                                .checked,
                                                    }),
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="alert alert-light mt-4 mb-0 border">
                                These credentials are stored per school tenant,
                                so each school can control its own messaging
                                setup independently.
                            </div>

                            <div className="card bg-light mt-4 border-0">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div>
                                            <h3 className="dashboard-display mb-1 text-sm font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                                WhatsApp settings
                                            </h3>
                                            <p className="mb-0 text-xs text-[var(--dashboard-muted)]">
                                                Use your school business number
                                                and API credentials for direct
                                                WhatsApp delivery.
                                            </p>
                                        </div>
                                        <div className="form-check form-switch">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={
                                                    form.data.communication
                                                        .whatsapp.enabled
                                                }
                                                onChange={(event) =>
                                                    updateWhatsapp(
                                                        (current) => ({
                                                            ...current,
                                                            enabled:
                                                                event.target
                                                                    .checked,
                                                        }),
                                                    )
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
                                                    form.data.communication
                                                        .whatsapp
                                                        .business_number
                                                }
                                                onChange={(event) =>
                                                    updateWhatsapp(
                                                        (current) => ({
                                                            ...current,
                                                            business_number:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="+919999999999"
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Default country code
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .whatsapp
                                                        .default_country_code
                                                }
                                                onChange={(event) =>
                                                    updateWhatsapp(
                                                        (current) => ({
                                                            ...current,
                                                            default_country_code:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="+91"
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label">
                                                API URL
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .whatsapp.api_url
                                                }
                                                onChange={(event) =>
                                                    updateWhatsapp(
                                                        (current) => ({
                                                            ...current,
                                                            api_url:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="https://graph.facebook.com/..."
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
                                                    form.data.communication
                                                        .whatsapp.access_token
                                                }
                                                onChange={(event) =>
                                                    updateWhatsapp(
                                                        (current) => ({
                                                            ...current,
                                                            access_token:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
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
                                                    form.data.communication
                                                        .whatsapp
                                                        .template_namespace
                                                }
                                                onChange={(event) =>
                                                    updateWhatsapp(
                                                        (current) => ({
                                                            ...current,
                                                            template_namespace:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="school_alerts"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card bg-light mt-4 border-0">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div>
                                            <h3 className="dashboard-display mb-1 text-sm font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                                Email settings
                                            </h3>
                                            <p className="mb-0 text-xs text-[var(--dashboard-muted)]">
                                                Add the sending mailbox and SMTP
                                                credentials used for notices,
                                                reminders, and outreach.
                                            </p>
                                        </div>
                                        <div className="form-check form-switch">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={
                                                    form.data.communication
                                                        .email.enabled
                                                }
                                                onChange={(event) =>
                                                    updateEmail((current) => ({
                                                        ...current,
                                                        enabled:
                                                            event.target
                                                                .checked,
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
                                                value={
                                                    form.data.communication
                                                        .email.provider
                                                }
                                                onChange={(event) =>
                                                    updateEmail((current) => ({
                                                        ...current,
                                                        provider:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="Google Workspace"
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label">
                                                From name
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .email.from_name
                                                }
                                                onChange={(event) =>
                                                    updateEmail((current) => ({
                                                        ...current,
                                                        from_name:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="GGSSS Mandar"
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
                                                    form.data.communication
                                                        .email.from_address
                                                }
                                                onChange={(event) =>
                                                    updateEmail((current) => ({
                                                        ...current,
                                                        from_address:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="notices@school.test"
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label">
                                                Reply-to email
                                            </label>
                                            <input
                                                className="form-control"
                                                type="email"
                                                value={
                                                    form.data.communication
                                                        .email.reply_to
                                                }
                                                onChange={(event) =>
                                                    updateEmail((current) => ({
                                                        ...current,
                                                        reply_to:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="office@school.test"
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label">
                                                SMTP host
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .email.smtp_host
                                                }
                                                onChange={(event) =>
                                                    updateEmail((current) => ({
                                                        ...current,
                                                        smtp_host:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="smtp.gmail.com"
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label">
                                                SMTP port
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .email.smtp_port
                                                }
                                                onChange={(event) =>
                                                    updateEmail((current) => ({
                                                        ...current,
                                                        smtp_port:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="587"
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">
                                                SMTP username
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .email.smtp_username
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
                                                    form.data.communication
                                                        .email.smtp_password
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
                                        <div className="col-md-4">
                                            <label className="form-label">
                                                Encryption
                                            </label>
                                            <select
                                                className="form-select"
                                                value={
                                                    form.data.communication
                                                        .email.smtp_encryption
                                                }
                                                onChange={(event) =>
                                                    updateEmail((current) => ({
                                                        ...current,
                                                        smtp_encryption: event
                                                            .target
                                                            .value as CommunicationSettings['email']['smtp_encryption'],
                                                    }))
                                                }
                                            >
                                                <option value="tls">TLS</option>
                                                <option value="ssl">SSL</option>
                                                <option value="none">
                                                    None
                                                </option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card bg-light mt-4 border-0">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div>
                                            <h3 className="dashboard-display mb-1 text-sm font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                                Twilio settings
                                            </h3>
                                            <p className="mb-0 text-xs text-[var(--dashboard-muted)]">
                                                Save Twilio details for SMS or
                                                WhatsApp delivery where your
                                                school uses Twilio as the
                                                provider.
                                            </p>
                                        </div>
                                        <div className="form-check form-switch">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={
                                                    form.data.communication
                                                        .twilio.enabled
                                                }
                                                onChange={(event) =>
                                                    updateTwilio((current) => ({
                                                        ...current,
                                                        enabled:
                                                            event.target
                                                                .checked,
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
                                                value={
                                                    form.data.communication
                                                        .twilio.account_sid
                                                }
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
                                                value={
                                                    form.data.communication
                                                        .twilio.auth_token
                                                }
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
                                                value={
                                                    form.data.communication
                                                        .twilio.from_number
                                                }
                                                onChange={(event) =>
                                                    updateTwilio((current) => ({
                                                        ...current,
                                                        from_number:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="+15005550006"
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label">
                                                Messaging service SID
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .twilio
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
                                                    form.data.communication
                                                        .twilio
                                                        .whatsapp_from_number
                                                }
                                                onChange={(event) =>
                                                    updateTwilio((current) => ({
                                                        ...current,
                                                        whatsapp_from_number:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="whatsapp:+14155238886"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card bg-light mt-4 border-0">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div>
                                            <h3 className="dashboard-display mb-1 text-sm font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                                Social media advertising
                                            </h3>
                                            <p className="mb-0 text-xs text-[var(--dashboard-muted)]">
                                                Keep your campaign links and ad
                                                identifiers in one tenant
                                                settings record for Facebook,
                                                Instagram, YouTube, and landing
                                                pages.
                                            </p>
                                        </div>
                                        <div className="form-check form-switch">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={
                                                    form.data.communication
                                                        .social_media_ads
                                                        .enabled
                                                }
                                                onChange={(event) =>
                                                    updateSocialAds(
                                                        (current) => ({
                                                            ...current,
                                                            enabled:
                                                                event.target
                                                                    .checked,
                                                        }),
                                                    )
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
                                                    form.data.communication
                                                        .social_media_ads
                                                        .facebook_page_url
                                                }
                                                onChange={(event) =>
                                                    updateSocialAds(
                                                        (current) => ({
                                                            ...current,
                                                            facebook_page_url:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="https://facebook.com/your-school"
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Instagram handle
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .social_media_ads
                                                        .instagram_handle
                                                }
                                                onChange={(event) =>
                                                    updateSocialAds(
                                                        (current) => ({
                                                            ...current,
                                                            instagram_handle:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="@your-school"
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">
                                                YouTube channel URL
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .social_media_ads
                                                        .youtube_channel_url
                                                }
                                                onChange={(event) =>
                                                    updateSocialAds(
                                                        (current) => ({
                                                            ...current,
                                                            youtube_channel_url:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="https://youtube.com/@your-school"
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Campaign landing URL
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .social_media_ads
                                                        .campaign_landing_url
                                                }
                                                onChange={(event) =>
                                                    updateSocialAds(
                                                        (current) => ({
                                                            ...current,
                                                            campaign_landing_url:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="https://school.test/admissions"
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Meta pixel ID
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .social_media_ads
                                                        .meta_pixel_id
                                                }
                                                onChange={(event) =>
                                                    updateSocialAds(
                                                        (current) => ({
                                                            ...current,
                                                            meta_pixel_id:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="META-PIXEL-123"
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">
                                                Google Ads conversion ID
                                            </label>
                                            <input
                                                className="form-control"
                                                value={
                                                    form.data.communication
                                                        .social_media_ads
                                                        .google_ads_conversion_id
                                                }
                                                onChange={(event) =>
                                                    updateSocialAds(
                                                        (current) => ({
                                                            ...current,
                                                            google_ads_conversion_id:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                                placeholder="AW-123456789"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={form.processing}
                                >
                                    Save website settings
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <div className="col-lg-4">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h2 className="dashboard-display mb-1 text-base font-semibold tracking-tight text-[var(--dashboard-heading)]">
                            Website theme
                        </h2>
                        <p className="mb-3 text-xs leading-relaxed text-[var(--dashboard-muted)]">
                            Theme selection now lives in its own menu so you can
                            preview designs in a new window before making them
                            live.
                        </p>
                        <Link
                            href="/website-theme"
                            className="btn btn-outline-primary btn-sm"
                        >
                            Open theme settings
                        </Link>
                    </div>
                </div>

                <div className="card mt-4 shadow-sm">
                    <div className="card-body">
                        <h2 className="dashboard-display mb-3 text-base font-semibold tracking-tight text-[var(--dashboard-heading)]">
                            Messaging readiness
                        </h2>
                        <div className="d-grid gap-2.5 text-sm">
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-[var(--dashboard-muted)]">
                                    Single recipient
                                </span>
                                <strong className="font-semibold text-[var(--dashboard-heading)]">
                                    {form.data.communication.allow_single
                                        ? 'Enabled'
                                        : 'Disabled'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-[var(--dashboard-muted)]">
                                    Bulk delivery
                                </span>
                                <strong className="font-semibold text-[var(--dashboard-heading)]">
                                    {form.data.communication.allow_bulk
                                        ? 'Enabled'
                                        : 'Disabled'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-[var(--dashboard-muted)]">
                                    Preferred channel
                                </span>
                                <strong className="text-capitalize font-semibold text-[var(--dashboard-heading)]">
                                    {form.data.communication.preferred_channel}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-[var(--dashboard-muted)]">
                                    WhatsApp
                                </span>
                                <strong className="font-semibold text-[var(--dashboard-heading)]">
                                    {form.data.communication.whatsapp.enabled
                                        ? 'Connected'
                                        : 'Off'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-[var(--dashboard-muted)]">
                                    Email
                                </span>
                                <strong className="font-semibold text-[var(--dashboard-heading)]">
                                    {form.data.communication.email.enabled
                                        ? 'Connected'
                                        : 'Off'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-[var(--dashboard-muted)]">
                                    Twilio
                                </span>
                                <strong className="font-semibold text-[var(--dashboard-heading)]">
                                    {form.data.communication.twilio.enabled
                                        ? 'Connected'
                                        : 'Off'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="text-[var(--dashboard-muted)]">
                                    Social ads
                                </span>
                                <strong className="font-semibold text-[var(--dashboard-heading)]">
                                    {form.data.communication.social_media_ads
                                        .enabled
                                        ? 'Configured'
                                        : 'Off'}
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

WebsiteSettingsEdit.layout = (page: React.ReactNode) => (
    <TenantLayout title="Website Settings">{page}</TenantLayout>
);
