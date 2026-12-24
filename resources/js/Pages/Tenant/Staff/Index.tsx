import { Link, router, useForm } from '@inertiajs/react';
import {
    CalendarClock,
    FileSpreadsheet,
    LibraryBig,
    Pencil,
    Plus,
    Trash2,
    Upload,
    Users,
} from 'lucide-react';
import React from 'react';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import InputError from '@/components/input-error';
import Select2MultiSelect from '@/Components/Select2MultiSelect';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import TenantLayout from '@/Layouts/TenantLayout';

type StaffMember = {
    id: number;
    name: string;
    photo_url: string | null;
    employee_id: string | null;
    post: string | null;
    subject: string | null;
    mobile_no: string | null;
    date_of_joining: string | null;
    email: string | null;
    login_email: string | null;
    has_login: boolean;
    class_teacher_class_ids: string[];
    class_teacher_labels: string[];
    edit_url: string;
    delete_url: string;
    assign_classes_url: string;
    update_post_url: string;
    photo_update_url: string;
};

type ClassOption = {
    value: string;
    label: string;
};

type Props = {
    staff: {
        data: StaffMember[];
        total: number;
        from: number | null;
        to: number | null;
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    stats: {
        total_staff: number;
        recent_joiners: number;
        active_subjects: number;
    };
    routes: {
        create: string;
        import: string;
    };
    class_options: ClassOption[];
    expected_headers: string[];
    posts: string[];
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

async function cropImage(source: string, area: Area): Promise<File> {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const value = new Image();
        value.onload = () => resolve(value);
        value.onerror = reject;
        value.src = source;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(area.width);
    canvas.height = Math.round(area.height);
    const context = canvas.getContext('2d');

    if (!context) {
        throw new Error('Canvas is not supported.');
    }

    context.drawImage(
        image,
        area.x,
        area.y,
        area.width,
        area.height,
        0,
        0,
        area.width,
        area.height,
    );
    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.92),
    );

    if (!blob) {
        throw new Error('Unable to crop image.');
    }

    return new File([blob], 'staff-photo.jpg', { type: 'image/jpeg' });
}

export default function StaffIndex({
    staff,
    stats,
    routes,
    class_options,
    expected_headers,
    posts,
}: Props) {
    const importForm = useForm<{ staff_file: File | null }>({
        staff_file: null,
    });
    const [cropSource, setCropSource] = React.useState<string | null>(null);
    const [cropMember, setCropMember] = React.useState<StaffMember | null>(
        null,
    );
    const [crop, setCrop] = React.useState({ x: 0, y: 0 });
    const [zoom, setZoom] = React.useState(1);
    const [cropArea, setCropArea] = React.useState<Area | null>(null);
    const [savingPhoto, setSavingPhoto] = React.useState(false);

    const closeCropper = () => {
        if (cropSource) {
            URL.revokeObjectURL(cropSource);
        }

        setCropSource(null);
        setCropMember(null);
        setCropArea(null);
    };

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Staff Directory"
                subtitle="Review the school staff roster, import spreadsheets, and manage linked login accounts for individual staff members."
                action={
                    <Link
                        href={routes.create}
                        className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg sm:w-auto"
                    >
                        <Plus className="mr-2 size-4" />
                        Create staff
                    </Link>
                }
            >
                <div className="grid gap-4 md:grid-cols-3">
                    <MetricCard
                        label="Total Staff"
                        value={stats.total_staff}
                        helper="All staff profiles for this school tenant."
                        accent="bg-gradient-to-br from-sky-500 to-cyan-500"
                        icon={Users}
                    />
                    <MetricCard
                        label="Joined In 12 Months"
                        value={stats.recent_joiners}
                        helper="Recent staff additions with joining dates in the last year."
                        accent="bg-gradient-to-br from-emerald-500 to-teal-500"
                        icon={CalendarClock}
                    />
                    <MetricCard
                        label="Subjects Covered"
                        value={stats.active_subjects}
                        helper="Distinct teaching subjects currently mapped across staff."
                        accent="bg-gradient-to-br from-amber-500 to-orange-500"
                        icon={LibraryBig}
                    />
                </div>
            </DashboardSection>

            <DashboardSection
                title="Import Staff"
                subtitle="Upload a CSV or XLSX file to create or update staff records. Imported rows now create or update linked login accounts when an email is provided; passwords can come from a Password column or fall back to employee ID, then mobile number."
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
                                importForm.setData(
                                    'staff_file',
                                    event.target.files?.[0] ?? null,
                                )
                            }
                        />
                        <InputError
                            className="mt-2"
                            message={importForm.errors.staff_file}
                        />
                    </div>

                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-4 text-sm text-[var(--dashboard-muted)]">
                        <div className="flex items-center gap-2 font-semibold text-[var(--dashboard-heading)]">
                            <FileSpreadsheet className="size-4" />
                            Expected headers
                        </div>
                        <p className="mt-2 leading-6">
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
            </DashboardSection>

            <DashboardSection
                title="Staff Records"
                subtitle={`${staff.total} staff record${staff.total === 1 ? '' : 's'} currently available for this school.`}
            >
                <div className="space-y-4">
                    <DataTable
                        ajaxUrl={window.location.pathname}
                        defaultPageLength={25}
                        columns={[
                            {
                                label: 'Staff',
                                key: 'name',
                                name: 'staff.name',
                                render: (member: StaffMember) => (
                                    <div className="flex items-center gap-3">
                                        <label
                                            className="group relative flex h-12 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[var(--dashboard-chip)] text-xs font-semibold text-[var(--dashboard-heading)]"
                                            title="Upload staff photo"
                                        >
                                            {member.photo_url ? (
                                                <img
                                                    src={member.photo_url}
                                                    alt={member.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                initialsOf(member.name)
                                            )}
                                            <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition group-hover:opacity-100">
                                                <Upload className="size-4" />
                                            </span>
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                className="hidden"
                                                onChange={(event) => {
                                                    const file =
                                                        event.target.files?.[0];

                                                    if (!file) {
                                                        return;
                                                    }

                                                    setCropMember(member);
                                                    setCropSource(
                                                        URL.createObjectURL(
                                                            file,
                                                        ),
                                                    );
                                                    setCrop({ x: 0, y: 0 });
                                                    setZoom(1);
                                                    event.target.value = '';
                                                }}
                                            />
                                        </label>
                                        <div>
                                            <div className="font-semibold text-[var(--dashboard-heading)]">
                                                {member.name}
                                            </div>
                                            <div className="text-xs text-[var(--dashboard-muted)]">
                                                {member.employee_id ??
                                                    'No employee ID'}
                                            </div>
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                label: 'Post',
                                key: 'post',
                                name: 'staff.post',
                                filterType: 'select',
                                filterOptions: posts,
                                render: (member: StaffMember) => (
                                    <select
                                        className={inputClassName}
                                        value={member.post ?? ''}
                                        onChange={(event) =>
                                            router.patch(
                                                member.update_post_url,
                                                { post: event.target.value },
                                                {
                                                    preserveScroll: true,
                                                    preserveState: true,
                                                },
                                            )
                                        }
                                    >
                                        <option value="">Select post</option>
                                        {posts.map((post) => (
                                            <option key={post} value={post}>
                                                {post}
                                            </option>
                                        ))}
                                    </select>
                                ),
                            },
                            {
                                label: 'Subject',
                                key: 'subject',
                                name: 'staff.subject',
                            },
                            {
                                label: 'Mobile',
                                key: 'mobile_no',
                                name: 'staff.mobile_no',
                            },
                            {
                                label: 'Class Teacher',
                                key: 'class_teacher_labels',
                                orderable: false,
                                searchable: false,
                                render: (member: StaffMember) => (
                                    <ClassTeacherAssignmentForm
                                        member={member}
                                        classOptions={class_options}
                                    />
                                ),
                            },
                            {
                                label: 'Login',
                                key: 'has_login',
                                orderable: false,
                                filterType: 'select',
                                filterOptions: ['Linked', 'No login'],
                                render: (member: StaffMember) =>
                                    member.has_login
                                        ? (member.login_email ?? 'Linked')
                                        : 'No login',
                            },
                            {
                                label: 'Joined',
                                key: 'date_of_joining',
                                name: 'staff.date_of_joining',
                                render: (member: StaffMember) =>
                                    member.date_of_joining ?? 'NA',
                            },
                            {
                                label: 'Actions',
                                key: 'edit_url',
                                orderable: false,
                                searchable: false,
                                render: (member: StaffMember) => (
                                    <div className="flex gap-2">
                                        <Link
                                            href={member.edit_url}
                                            className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                        >
                                            <Pencil className="mr-1 size-3.5" />
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            className="inline-flex items-center rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                            onClick={() => {
                                                if (
                                                    window.confirm(
                                                        `Delete ${member.name}?`,
                                                    )
                                                ) {
                                                    router.delete(
                                                        member.delete_url,
                                                    );
                                                }
                                            }}
                                        >
                                            <Trash2 className="mr-1 size-3.5" />
                                            Delete
                                        </button>
                                    </div>
                                ),
                            },
                        ]}
                        rows={staff.data}
                    />

                    {staff.last_page > 1 ? (
                        <div className="flex flex-col gap-3 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-[var(--dashboard-muted)]">
                                Showing {staff.from ?? 0} to {staff.to ?? 0} of{' '}
                                {staff.total} staff records
                            </p>

                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href={staff.prev_page_url || '#'}
                                    preserveScroll
                                    className={`inline-flex items-center justify-center rounded-[12px] px-4 py-2 text-sm font-semibold no-underline ${
                                        staff.prev_page_url
                                            ? 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]'
                                            : 'pointer-events-none cursor-not-allowed border border-[var(--dashboard-line)]/60 bg-[var(--dashboard-chip)]/40 text-[var(--dashboard-muted)]'
                                    }`}
                                >
                                    Previous
                                </Link>

                                <div className="rounded-[12px] border border-[var(--dashboard-line)] bg-white/70 px-4 py-2 text-center text-sm font-semibold text-[var(--dashboard-heading)] dark:bg-white/5">
                                    Page {staff.current_page} of{' '}
                                    {staff.last_page}
                                </div>

                                <Link
                                    href={staff.next_page_url || '#'}
                                    preserveScroll
                                    className={`inline-flex items-center justify-center rounded-[12px] px-4 py-2 text-sm font-semibold no-underline ${
                                        staff.next_page_url
                                            ? 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]'
                                            : 'pointer-events-none cursor-not-allowed border border-[var(--dashboard-line)]/60 bg-[var(--dashboard-chip)]/40 text-[var(--dashboard-muted)]'
                                    }`}
                                >
                                    Next
                                </Link>
                            </div>
                        </div>
                    ) : null}
                </div>
            </DashboardSection>

            <Dialog
                open={Boolean(cropSource)}
                onOpenChange={(open) => !open && closeCropper()}
            >
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Edit and crop profile photo</DialogTitle>
                        <DialogDescription>
                            Drag the image and adjust zoom before saving.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="relative h-80 overflow-hidden rounded-xl bg-black">
                        {cropSource ? (
                            <Cropper
                                image={cropSource}
                                crop={crop}
                                zoom={zoom}
                                aspect={4 / 5}
                                cropShape="rect"
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onCropComplete={(_, area) => setCropArea(area)}
                            />
                        ) : null}
                    </div>
                    <input
                        type="range"
                        min={1}
                        max={3}
                        step={0.1}
                        value={zoom}
                        onChange={(event) =>
                            setZoom(Number(event.target.value))
                        }
                        className="w-full"
                    />
                    <DialogFooter>
                        <button
                            type="button"
                            className="rounded-[12px] border px-4 py-2 text-sm"
                            onClick={closeCropper}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="rounded-[12px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] disabled:opacity-60"
                            disabled={savingPhoto || !cropArea}
                            onClick={async () => {
                                if (!cropSource || !cropArea || !cropMember) {
                                    return;
                                }

                                setSavingPhoto(true);

                                try {
                                    const file = await cropImage(
                                        cropSource,
                                        cropArea,
                                    );
                                    router.post(
                                        cropMember.photo_update_url,
                                        { photo: file },
                                        {
                                            forceFormData: true,
                                            preserveScroll: true,
                                            onFinish: () => {
                                                setSavingPhoto(false);
                                                closeCropper();
                                            },
                                        },
                                    );
                                } catch {
                                    setSavingPhoto(false);
                                }
                            }}
                        >
                            {savingPhoto ? 'Saving...' : 'Save photo'}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function initialsOf(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

function ClassTeacherAssignmentForm({
    member,
    classOptions,
}: {
    member: StaffMember;
    classOptions: ClassOption[];
}) {
    const form = useForm<{ class_ids: string[] }>({
        class_ids: member.class_teacher_class_ids ?? [],
    });

    React.useEffect(() => {
        form.setData('class_ids', member.class_teacher_class_ids ?? []);
    }, [member.class_teacher_class_ids]);

    return (
        <form
            className="space-y-2"
            onSubmit={(event) => {
                event.preventDefault();
                form.post(member.assign_classes_url, {
                    preserveScroll: true,
                });
            }}
        >
            <Select2MultiSelect
                className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/85 text-xs text-[var(--dashboard-heading)]"
                options={classOptions}
                placeholder="Search and select classes"
                value={form.data.class_ids}
                onChange={(value) => form.setData('class_ids', value)}
            />

            {member.class_teacher_labels.length > 0 ? (
                <p className="text-xs text-[var(--dashboard-muted)]">
                    Assigned: {member.class_teacher_labels.join(', ')}
                </p>
            ) : (
                <p className="text-xs text-[var(--dashboard-muted)]">
                    No class teacher assignment. One teacher can hold multiple
                    classes such as Class 1 and Class 2.
                </p>
            )}

            <InputError className="mt-1" message={form.errors.class_ids} />

            <button
                type="submit"
                className="inline-flex items-center rounded-[12px] bg-[var(--dashboard-button)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:opacity-60"
                disabled={form.processing}
            >
                {form.processing ? 'Saving...' : 'Save classes'}
            </button>
        </form>
    );
}

StaffIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Staff">{page}</TenantLayout>
);
