import { useForm } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type Option = {
    id: number;
    label: string;
    class_name?: string;
    name?: string;
    section?: string;
};

type RecentAnnouncement = {
    id: number;
    title: string;
    channel: string;
    announcement_type: string;
    audience: string;
    delivery_mode: string;
    target_scope: string;
    recipient_count: number;
    success_count: number;
    failed_count: number;
    status: string;
    absence_days: number | null;
    created_at: string | null;
    created_by: string;
};

type CommunicationSummary = {
    sender_name: string;
    allow_single: boolean;
    allow_bulk: boolean;
    preferred_channel: string;
    channels: {
        email: boolean;
        sms: boolean;
        whatsapp: boolean;
    };
};

type FormData = {
    title: string;
    message: string;
    channel: 'email' | 'sms' | 'whatsapp';
    announcement_type: 'holiday' | 'absence_alert' | 'custom';
    audience: 'students' | 'staff';
    delivery_mode: 'single' | 'bulk';
    target_scope: 'single' | 'all' | 'absence_threshold';
    student_id: string;
    staff_id: string;
    class_id: string;
    absence_days: string;
};

type Props = {
    form_defaults: FormData;
    students: Option[];
    staff: Option[];
    classes: Option[];
    communication: CommunicationSummary;
    recent_announcements: RecentAnnouncement[];
};

export default function AnnouncementIndex({
    form_defaults,
    students,
    staff,
    classes,
    communication,
    recent_announcements,
}: Props) {
    const form = useForm<FormData>(form_defaults);
    const classNames = React.useMemo(
        () => Array.from(new Set(classes.map((item) => item.name))).filter(Boolean),
        [classes],
    );
    const selectedClass = React.useMemo(
        () => classes.find((item) => String(item.id) === form.data.class_id),
        [classes, form.data.class_id],
    );
    const [selectedClassName, setSelectedClassName] = React.useState(
        selectedClass?.name ?? '',
    );
    const [selectedSection, setSelectedSection] = React.useState(
        selectedClass?.section ?? '',
    );

    const singleDisabled = !communication.allow_single;
    const bulkDisabled = !communication.allow_bulk;

    React.useEffect(() => {
        setSelectedClassName(selectedClass?.name ?? '');
        setSelectedSection(selectedClass?.section ?? '');
    }, [selectedClass]);

    const applyAnnouncementType = (value: FormData['announcement_type']) => {
        if (value === 'absence_alert') {
            form.setData({
                ...form.data,
                announcement_type: value,
                audience: 'students',
                delivery_mode: 'bulk',
                target_scope: 'absence_threshold',
            });
            return;
        }

        form.setData('announcement_type', value);
    };

    const recipientPreview =
        form.data.audience === 'staff' ? staff.length : students.length;

    return (
        <div className="row g-4">
            <div className="col-xl-8">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="mb-4">
                            <h1 className="h3 mb-1">Announcements</h1>
                            <p className="mb-0 text-muted">
                                Send school announcements through email, phone
                                SMS, or WhatsApp to one person or in bulk for
                                students and teachers.
                            </p>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post('/announcements');
                            }}
                        >
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Announcement type
                                    </label>
                                    <select
                                        className="form-select"
                                        value={form.data.announcement_type}
                                        onChange={(event) =>
                                            applyAnnouncementType(
                                                event.target
                                                    .value as FormData['announcement_type'],
                                            )
                                        }
                                    >
                                        <option value="holiday">
                                            Holiday notice
                                        </option>
                                        <option value="absence_alert">
                                            Absence alert
                                        </option>
                                        <option value="custom">
                                            Custom message
                                        </option>
                                    </select>
                                </div>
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
                                        <option
                                            value="email"
                                            disabled={
                                                !communication.channels.email
                                            }
                                        >
                                            Email
                                        </option>
                                        <option
                                            value="sms"
                                            disabled={
                                                !communication.channels.sms
                                            }
                                        >
                                            Phone / SMS
                                        </option>
                                        <option
                                            value="whatsapp"
                                            disabled={
                                                !communication.channels.whatsapp
                                            }
                                        >
                                            WhatsApp
                                        </option>
                                    </select>
                                </div>
                                <div className="col-md-8">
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
                                        placeholder="Tomorrow school will remain closed"
                                        required
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">
                                        Audience
                                    </label>
                                    <select
                                        className="form-select"
                                        value={form.data.audience}
                                        onChange={(event) =>
                                            form.setData({
                                                ...form.data,
                                                audience: event.target
                                                    .value as FormData['audience'],
                                                staff_id: '',
                                                student_id: '',
                                            })
                                        }
                                        disabled={
                                            form.data.announcement_type ===
                                            'absence_alert'
                                        }
                                    >
                                        <option value="students">
                                            Students
                                        </option>
                                        <option value="staff">Teachers</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Send mode
                                    </label>
                                    <select
                                        className="form-select"
                                        value={form.data.delivery_mode}
                                        onChange={(event) => {
                                            const value = event.target
                                                .value as FormData['delivery_mode'];

                                            form.setData({
                                                ...form.data,
                                                delivery_mode: value,
                                                target_scope:
                                                    value === 'single'
                                                        ? 'single'
                                                        : form.data
                                                                .announcement_type ===
                                                            'absence_alert'
                                                          ? 'absence_threshold'
                                                          : 'all',
                                            });
                                        }}
                                        disabled={
                                            form.data.announcement_type ===
                                            'absence_alert'
                                        }
                                    >
                                        <option
                                            value="single"
                                            disabled={singleDisabled}
                                        >
                                            One recipient
                                        </option>
                                        <option
                                            value="bulk"
                                            disabled={bulkDisabled}
                                        >
                                            Bulk send
                                        </option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Recipient filter
                                    </label>
                                    <select
                                        className="form-select"
                                        value={form.data.target_scope}
                                        onChange={(event) =>
                                            form.setData(
                                                'target_scope',
                                                event.target
                                                    .value as FormData['target_scope'],
                                            )
                                        }
                                        disabled={
                                            form.data.delivery_mode ===
                                                'single' ||
                                            form.data.audience === 'staff'
                                        }
                                    >
                                        <option value="single">
                                            Single selected recipient
                                        </option>
                                        <option value="all">
                                            All matching records
                                        </option>
                                        <option value="absence_threshold">
                                            Students absent for threshold days
                                        </option>
                                    </select>
                                </div>
                                {form.data.audience === 'students' && (
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Class
                                        </label>
                                        <select
                                            className="form-select"
                                            value={selectedClassName}
                                            onChange={(event) => {
                                                setSelectedClassName(
                                                    event.target.value,
                                                );
                                                setSelectedSection('');
                                                form.setData('class_id', '');
                                            }}
                                        >
                                            <option value="">
                                                All classes
                                            </option>
                                            {classNames.map((name) => (
                                                <option key={name} value={name}>
                                                    {name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                {form.data.audience === 'students' && (
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Section
                                        </label>
                                        <select
                                            className="form-select"
                                            value={selectedSection}
                                            onChange={(event) => {
                                                const nextSection =
                                                    event.target.value;
                                                setSelectedSection(nextSection);
                                                const matchedClass =
                                                    classes.find(
                                                        (schoolClass) =>
                                                            schoolClass.name ===
                                                                selectedClassName &&
                                                            schoolClass.section ===
                                                                nextSection,
                                                    );
                                                form.setData(
                                                    'class_id',
                                                    matchedClass
                                                        ? String(
                                                              matchedClass.id,
                                                          )
                                                        : '',
                                                );
                                            }}
                                            disabled={!selectedClassName}
                                        >
                                            <option value="">
                                                All sections
                                            </option>
                                            {classes
                                                .filter(
                                                    (schoolClass) =>
                                                        schoolClass.name ===
                                                        selectedClassName,
                                                )
                                                .map((schoolClass) => (
                                                    <option
                                                        key={`${schoolClass.name}-${schoolClass.section}-${schoolClass.id}`}
                                                        value={
                                                            schoolClass.section
                                                        }
                                                    >
                                                        {schoolClass.section}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>
                                )}
                                {form.data.delivery_mode === 'single' &&
                                form.data.audience === 'students' ? (
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Student
                                        </label>
                                        <select
                                            className="form-select"
                                            value={form.data.student_id}
                                            onChange={(event) =>
                                                form.setData(
                                                    'student_id',
                                                    event.target.value,
                                                )
                                            }
                                        >
                                            <option value="">
                                                Select student
                                            </option>
                                            {students.map((student) => (
                                                <option
                                                    key={student.id}
                                                    value={student.id}
                                                >
                                                    {student.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                ) : null}
                                {form.data.delivery_mode === 'single' &&
                                form.data.audience === 'staff' ? (
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Teacher / staff
                                        </label>
                                        <select
                                            className="form-select"
                                            value={form.data.staff_id}
                                            onChange={(event) =>
                                                form.setData(
                                                    'staff_id',
                                                    event.target.value,
                                                )
                                            }
                                        >
                                            <option value="">
                                                Select teacher
                                            </option>
                                            {staff.map((member) => (
                                                <option
                                                    key={member.id}
                                                    value={member.id}
                                                >
                                                    {member.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                ) : null}
                                {form.data.target_scope ===
                                    'absence_threshold' && (
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Absent days threshold
                                        </label>
                                        <input
                                            className="form-control"
                                            type="number"
                                            min={1}
                                            max={30}
                                            value={form.data.absence_days}
                                            onChange={(event) =>
                                                form.setData(
                                                    'absence_days',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                        <div className="form-text">
                                            Matches students with at least this
                                            many absent entries in the last 30
                                            days.
                                        </div>
                                    </div>
                                )}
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
                                        placeholder="Dear parents, due to local holiday tomorrow the school campus will remain closed."
                                        required
                                    />
                                </div>
                            </div>

                            <div className="d-flex mt-4 flex-wrap gap-2">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={form.processing}
                                >
                                    Send announcement
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => form.reset()}
                                    disabled={form.processing}
                                >
                                    Reset
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <div className="col-xl-4">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Channel readiness</h2>
                        <div className="d-grid gap-2">
                            <div className="d-flex justify-content-between">
                                <span>Sender</span>
                                <strong>
                                    {communication.sender_name ||
                                        'School Office'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Preferred</span>
                                <strong className="text-capitalize">
                                    {communication.preferred_channel}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Single send</span>
                                <strong>
                                    {communication.allow_single
                                        ? 'Enabled'
                                        : 'Disabled'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Bulk send</span>
                                <strong>
                                    {communication.allow_bulk
                                        ? 'Enabled'
                                        : 'Disabled'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Email</span>
                                <strong>
                                    {communication.channels.email
                                        ? 'Ready'
                                        : 'Not set'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>Phone / SMS</span>
                                <strong>
                                    {communication.channels.sms
                                        ? 'Ready'
                                        : 'Not set'}
                                </strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span>WhatsApp</span>
                                <strong>
                                    {communication.channels.whatsapp
                                        ? 'Ready'
                                        : 'Not set'}
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card mt-4 shadow-sm">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Quick rules</h2>
                        <div className="small d-grid gap-2 text-muted">
                            <div>
                                Holiday notice works for students or teachers in
                                single or bulk mode.
                            </div>
                            <div>
                                Absence alert automatically targets students
                                with absent records above your threshold.
                            </div>
                            <div>
                                Student phone delivery depends on the tenant
                                user phone linked during student import.
                            </div>
                            <div>
                                Recipient preview is based on the currently
                                available records in this tenant.
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card mt-4 shadow-sm">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Recipient preview</h2>
                        <div className="display-6 fw-semibold mb-2">
                            {recipientPreview}
                        </div>
                        <p className="mb-0 text-muted">
                            Current tenant records loaded for selection on this
                            page.
                        </p>
                    </div>
                </div>
            </div>

            <div className="col-12">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h2 className="h4 mb-1">
                                    Recent announcements
                                </h2>
                                <p className="mb-0 text-muted">
                                    Delivery history for school messages sent
                                    from this tenant.
                                </p>
                            </div>
                        </div>

                        <DataTable
                            columns={[
                                { label: 'Title', key: 'title' },
                                {
                                    label: 'Type',
                                    key: 'announcement_type',
                                    render: (row: RecentAnnouncement) =>
                                        row.announcement_type.replace('_', ' '),
                                },
                                { label: 'Channel', key: 'channel' },
                                { label: 'Audience', key: 'audience' },
                                { label: 'Status', key: 'status' },
                                {
                                    label: 'Delivery',
                                    key: 'recipient_count',
                                    render: (row: RecentAnnouncement) =>
                                        `${row.success_count}/${row.recipient_count} sent`,
                                },
                                {
                                    label: 'Created',
                                    key: 'created_at',
                                    render: (row: RecentAnnouncement) =>
                                        row.created_at || '-',
                                },
                            ]}
                            rows={recent_announcements}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

AnnouncementIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Announcements">{page}</TenantLayout>
);
