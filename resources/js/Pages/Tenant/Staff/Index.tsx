import DataTable from '@/Components/DataTable';
import FormCard from '@/Components/FormCard';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { useForm } from '@inertiajs/react';
import {
    BriefcaseBusiness,
    CalendarClock,
    FileSpreadsheet,
    LibraryBig,
    Users,
} from 'lucide-react';
import React from 'react';

type StaffMember = {
    id: number;
    name: string;
    employee_id: string | null;
    father_name: string | null;
    gender: string | null;
    dob: string | null;
    post: string | null;
    subject: string | null;
    date_of_joining: string | null;
    address: string | null;
    aadhar_no: string | null;
    pan_no: string | null;
    mobile_no: string | null;
    blood_group: string | null;
    email: string | null;
};

type Props = {
    staff: {
        data: StaffMember[];
        total: number;
    };
    stats: {
        total_staff: number;
        recent_joiners: number;
        active_subjects: number;
    };
    routes: {
        store: string;
        import: string;
    };
    expected_headers: string[];
    create_defaults: {
        name: string;
        employee_id: string;
        father_name: string;
        gender: string;
        dob: string;
        post: string;
        subject: string;
        date_of_joining: string;
        address: string;
        aadhar_no: string;
        pan_no: string;
        mobile_no: string;
        blood_group: string;
        email: string;
    };
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function StaffIndex({
    staff,
    stats,
    routes,
    expected_headers,
    create_defaults,
}: Props) {
    const createForm = useForm(create_defaults);
    const importForm = useForm<{
        staff_file: File | null;
    }>({
        staff_file: null,
    });

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Staff Directory"
                subtitle="Add individual staff members from a form, or import the full school register from a spreadsheet. Every tenant stores staff records in its own tenant database table."
            >
                <div className="grid gap-4 md:grid-cols-3">
                    <MetricCard
                        label="Total Staff"
                        value={stats.total_staff}
                        helper="Combined teaching and non-teaching records available for this school."
                        accent="bg-gradient-to-br from-sky-500 to-cyan-500"
                        icon={Users}
                    />
                    <MetricCard
                        label="Joined In 12 Months"
                        value={stats.recent_joiners}
                        helper="Recent hires imported or created with a joining date inside the last year."
                        accent="bg-gradient-to-br from-emerald-500 to-teal-500"
                        icon={CalendarClock}
                    />
                    <MetricCard
                        label="Subjects Covered"
                        value={stats.active_subjects}
                        helper="Distinct subject entries currently linked to staff members."
                        accent="bg-gradient-to-br from-amber-500 to-orange-500"
                        icon={LibraryBig}
                    />
                </div>
            </DashboardSection>

            <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                <FormCard
                    title="Create staff member"
                    description="Use this form for one-by-one entry when a school joins mid-session or a new employee needs to be added quickly."
                >
                    <form
                        className="grid gap-4 md:grid-cols-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            createForm.post(routes.store, {
                                onSuccess: () => createForm.reset(),
                            });
                        }}
                    >
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Name
                            </label>
                            <input
                                className={inputClassName}
                                value={createForm.data.name}
                                onChange={(event) => createForm.setData('name', event.target.value)}
                                placeholder="AMIT PAYAL"
                            />
                            <InputError className="mt-2" message={createForm.errors.name} />
                        </div>

                        <Field
                            label="Employee ID"
                            value={createForm.data.employee_id}
                            onChange={(value) => createForm.setData('employee_id', value)}
                            error={createForm.errors.employee_id}
                            placeholder="JRSR20233404"
                        />
                        <Field
                            label="Father Name"
                            value={createForm.data.father_name}
                            onChange={(value) => createForm.setData('father_name', value)}
                            error={createForm.errors.father_name}
                            placeholder="BHAN SINGH"
                        />

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Gender
                            </label>
                            <select
                                className={inputClassName}
                                value={createForm.data.gender}
                                onChange={(event) => createForm.setData('gender', event.target.value)}
                            >
                                <option value="">Select gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                            <InputError className="mt-2" message={createForm.errors.gender} />
                        </div>

                        <Field
                            label="Date of Birth"
                            type="date"
                            value={createForm.data.dob}
                            onChange={(value) => createForm.setData('dob', value)}
                            error={createForm.errors.dob}
                        />
                        <Field
                            label="Post"
                            value={createForm.data.post}
                            onChange={(value) => createForm.setData('post', value)}
                            error={createForm.errors.post}
                            placeholder="Teacher (III Gr.)"
                        />
                        <Field
                            label="Subject"
                            value={createForm.data.subject}
                            onChange={(value) => createForm.setData('subject', value)}
                            error={createForm.errors.subject}
                            placeholder="English"
                        />
                        <Field
                            label="Date of Joining"
                            type="date"
                            value={createForm.data.date_of_joining}
                            onChange={(value) => createForm.setData('date_of_joining', value)}
                            error={createForm.errors.date_of_joining}
                        />
                        <Field
                            label="Email"
                            type="email"
                            value={createForm.data.email}
                            onChange={(value) => createForm.setData('email', value)}
                            error={createForm.errors.email}
                            placeholder="staff@school.test"
                        />
                        <Field
                            label="Mobile No"
                            value={createForm.data.mobile_no}
                            onChange={(value) => createForm.setData('mobile_no', value)}
                            error={createForm.errors.mobile_no}
                            placeholder="9876543210"
                        />
                        <Field
                            label="Aadhar No"
                            value={createForm.data.aadhar_no}
                            onChange={(value) => createForm.setData('aadhar_no', value)}
                            error={createForm.errors.aadhar_no}
                            placeholder="123412341234"
                        />
                        <Field
                            label="PAN No"
                            value={createForm.data.pan_no}
                            onChange={(value) => createForm.setData('pan_no', value)}
                            error={createForm.errors.pan_no}
                            placeholder="ABCDE1234F"
                        />
                        <Field
                            label="Blood Group"
                            value={createForm.data.blood_group}
                            onChange={(value) => createForm.setData('blood_group', value)}
                            error={createForm.errors.blood_group}
                            placeholder="B+"
                        />

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Address
                            </label>
                            <textarea
                                className={inputClassName}
                                rows={3}
                                value={createForm.data.address}
                                onChange={(event) => createForm.setData('address', event.target.value)}
                                placeholder="Village, post office, district"
                            />
                            <InputError className="mt-2" message={createForm.errors.address} />
                        </div>

                        <div className="md:col-span-2 flex flex-col gap-3 pt-2 sm:flex-row">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={createForm.processing}
                            >
                                <BriefcaseBusiness className="mr-2 size-4" />
                                Save staff record
                            </button>
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                                onClick={() => createForm.reset()}
                            >
                                Reset form
                            </button>
                        </div>
                    </form>
                </FormCard>

                <div className="space-y-6">
                    <FormCard
                        title="Import from Excel"
                        description="Upload a CSV or XLSX file with the staff sheet headers. Existing employee IDs will be updated; new IDs will be created."
                    >
                        <form
                            className="space-y-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                importForm.post(routes.import, {
                                    forceFormData: true,
                                    onSuccess: () => importForm.reset(),
                                });
                            }}
                        >
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Staff spreadsheet
                                </label>
                                <input
                                    className={inputClassName}
                                    type="file"
                                    accept=".xlsx,.csv,text/csv"
                                    onChange={(event) =>
                                        importForm.setData('staff_file', event.target.files?.[0] ?? null)
                                    }
                                />
                                <InputError className="mt-2" message={importForm.errors.staff_file} />
                            </div>

                            <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    <FileSpreadsheet className="size-4" />
                                    Expected headers
                                </div>
                                <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                                    {expected_headers.join(', ')}
                                </p>
                            </div>

                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={importForm.processing}
                            >
                                Import spreadsheet
                            </button>
                        </form>
                    </FormCard>

                    <DashboardSection
                        title="Import Notes"
                        subtitle="A few small guardrails help keep school data clean during bulk uploads."
                    >
                        <div className="grid gap-3 text-sm text-[var(--dashboard-muted)]">
                            <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 px-4 py-3">
                                Keep the first row as column headers that match the school sheet.
                            </div>
                            <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 px-4 py-3">
                                `EmployeeID` is used to update an existing staff record inside the same tenant.
                            </div>
                            <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 px-4 py-3">
                                Blank rows are ignored, and rows with validation issues are skipped with a summary.
                            </div>
                        </div>
                    </DashboardSection>
                </div>
            </div>

            <DashboardSection
                title="Staff Records"
                subtitle={`${staff.total} staff record${staff.total === 1 ? '' : 's'} currently available for this school.`}
            >
                <DataTable
                    columns={[
                        {
                            label: 'Staff',
                            key: 'name',
                            render: (member: StaffMember) => (
                                <div>
                                    <div className="font-semibold text-[var(--dashboard-heading)]">
                                        {member.name}
                                    </div>
                                    <div className="text-xs text-[var(--dashboard-muted)]">
                                        {member.employee_id ?? 'No employee ID'}
                                    </div>
                                </div>
                            ),
                        },
                        { label: 'Post', key: 'post' },
                        { label: 'Subject', key: 'subject' },
                        { label: 'Mobile', key: 'mobile_no' },
                        { label: 'Joined', key: 'date_of_joining' },
                        { label: 'Blood', key: 'blood_group' },
                    ]}
                    rows={staff.data}
                />
            </DashboardSection>
        </div>
    );
}

function Field({
    label,
    value,
    onChange,
    error,
    placeholder,
    type = 'text',
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    placeholder?: string;
    type?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <input
                className={inputClassName}
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
            />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

StaffIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Staff Module">{page}</TenantLayout>
);
