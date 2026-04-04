import { useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type School = {
    id: string;
    name: string;
    domain: string | null;
    email: string | null;
    phone: string | null;
    whatsapp_phone: string | null;
};

type RecentAnnouncement = {
    id: number;
    title: string;
    channel: string;
    recipient_scope: string;
    school_count: number;
    success_count: number;
    failed_count: number;
    status: string;
    created_at: string | null;
};

type FormData = {
    title: string;
    message: string;
    channel: 'email' | 'sms' | 'whatsapp';
    recipient_scope: 'all-schools';
};

type Props = {
    form_defaults: FormData;
    school_summary: {
        total: number;
        email_ready: number;
        sms_ready: number;
        whatsapp_ready: number;
    };
    platform_settings: {
        sender_name: string;
        email_enabled: boolean;
        sms_enabled: boolean;
        whatsapp_enabled: boolean;
    };
    schools: School[];
    recent_announcements: RecentAnnouncement[];
};

export default function AdminAnnouncementIndex({
    form_defaults,
    school_summary,
    platform_settings,
    schools,
    recent_announcements,
}: Props) {
    const form = useForm<FormData>(form_defaults);

    return (
        <div className="row g-4">
            <div className="col-xl-7">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="mb-4">
                            <h1 className="h3 mb-1">School Broadcasts</h1>
                            <p className="mb-0 text-muted">
                                Send a superadmin announcement to every school
                                contact in the platform.
                            </p>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post('/admin/announcements');
                            }}
                        >
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Delivery method
                                    </label>
                                    <select
                                        className="form-select"
                                        value={form.data.channel}
                                        onChange={(event) =>
                                            form.setData(
                                                'channel',
                                                event.target
                                                    .value as FormData['channel'],
                                            )
                                        }
                                    >
                                        <option value="email">Email</option>
                                        <option value="sms">Phone / SMS</option>
                                        <option value="whatsapp">
                                            WhatsApp
                                        </option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Recipient scope
                                    </label>
                                    <input
                                        className="form-control"
                                        value="All schools"
                                        readOnly
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Title</label>
                                    <input
                                        className="form-control"
                                        value={form.data.title}
                                        onChange={(event) =>
                                            form.setData(
                                                'title',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Platform maintenance update"
                                        required
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">
                                        Message
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={5}
                                        value={form.data.message}
                                        onChange={(event) =>
                                            form.setData(
                                                'message',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Dear school admin, the platform maintenance window is scheduled for tonight from 11 PM to 11:30 PM."
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={form.processing}
                                >
                                    Send to all schools
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <div className="col-xl-5">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Reach summary</h2>
                        <div className="d-grid gap-2">
                            <div className="d-flex justify-content-between">
                                <span>Total schools</span>
                                <strong>{school_summary.total}</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Email contacts</span>
                                <strong>{school_summary.email_ready}</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Phone contacts</span>
                                <strong>{school_summary.sms_ready}</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>WhatsApp contacts</span>
                                <strong>{school_summary.whatsapp_ready}</strong>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card shadow-sm mt-4">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Platform sender</h2>
                        <div className="d-grid gap-2 mb-4">
                            <div className="d-flex justify-content-between">
                                <span>Sender name</span>
                                <strong>
                                    {platform_settings.sender_name ||
                                        'Super Admin'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Email</span>
                                <strong>
                                    {platform_settings.email_enabled
                                        ? 'Ready'
                                        : 'Off'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Phone / SMS</span>
                                <strong>
                                    {platform_settings.sms_enabled
                                        ? 'Ready'
                                        : 'Off'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>WhatsApp</span>
                                <strong>
                                    {platform_settings.whatsapp_enabled
                                        ? 'Ready'
                                        : 'Off'}
                                </strong>
                            </div>
                        </div>

                        <h2 className="h5 mb-3">How it works</h2>
                        <div className="small text-muted d-grid gap-2">
                            <div>
                                Broadcasts target each school’s saved top-level
                                contact details.
                            </div>
                            <div>
                                Delivery uses the platform admin settings, not
                                the school’s own sender configuration.
                            </div>
                            <div>
                                Schools without a usable contact for the chosen
                                channel will be marked failed in the broadcast
                                log.
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-12">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h2 className="h4 mb-3">Schools</h2>
                        <DataTable
                            columns={[
                                { label: 'School', key: 'name' },
                                { label: 'Domain', key: 'domain' },
                                { label: 'Email', key: 'email' },
                                { label: 'Phone', key: 'phone' },
                                { label: 'WhatsApp', key: 'whatsapp_phone' },
                            ]}
                            rows={schools}
                        />
                    </div>
                </div>
            </div>

            <div className="col-12">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h2 className="h4 mb-3">Recent broadcasts</h2>
                        <DataTable
                            columns={[
                                { label: 'Title', key: 'title' },
                                { label: 'Channel', key: 'channel' },
                                { label: 'Scope', key: 'recipient_scope' },
                                {
                                    label: 'Delivery',
                                    key: 'school_count',
                                    render: (row: RecentAnnouncement) =>
                                        `${row.success_count}/${row.school_count} sent`,
                                },
                                { label: 'Status', key: 'status' },
                                { label: 'Created', key: 'created_at' },
                            ]}
                            rows={recent_announcements}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

AdminAnnouncementIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="School Broadcasts">{page}</AdminLayout>
);
