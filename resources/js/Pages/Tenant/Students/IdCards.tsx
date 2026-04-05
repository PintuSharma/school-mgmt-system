import { DashboardSection } from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, router, useForm } from '@inertiajs/react';
import { Download, IdCard, ImagePlus, Save } from 'lucide-react';
import React from 'react';

type StudentRow = {
    id: number;
    name: string;
    admission_number: string | null;
    contact_number: string | null;
    student_nic_code: string | null;
    apaar_id: string | null;
    class_name: string | null;
    section: string | null;
    class_roll_no: string | null;
    photo_url: string | null;
    photo_upload_url: string | null;
};

type SettingsForm = {
    school_name: string;
    school_name_hi: string | null;
    school_address: string;
    school_address_hi: string | null;
    school_contact: string;
    academic_session: string;
    principal_name: string;
    principal_name_hi: string | null;
    existing_school_logo_url: string | null;
    existing_principal_signature_url: string | null;
    school_logo: File | null;
    principal_signature: File | null;
};

type Props = {
    students: StudentRow[];
    settings: SettingsForm;
    templates: Array<{ key: string; name: string }>;
    language_modes: Array<{ key: string; name: string }>;
    layout_modes: Array<{ key: string; name: string }>;
    routes: {
        students_index: string;
        save_settings: string | null;
        download: string;
    };
    can_manage: boolean;
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function StudentIdCards({
    students,
    settings,
    templates,
    language_modes,
    layout_modes,
    routes,
    can_manage,
}: Props) {
    const settingsForm = useForm<SettingsForm>(settings);
    const [selectedIds, setSelectedIds] = React.useState<number[]>([]);
    const [templateKey, setTemplateKey] = React.useState(templates[0]?.key ?? 'classic-wave');
    const [languageMode, setLanguageMode] = React.useState(language_modes[0]?.key ?? 'english');
    const [layoutMode, setLayoutMode] = React.useState(layout_modes[0]?.key ?? 'portrait');
    const [showClass, setShowClass] = React.useState(true);
    const [showSession, setShowSession] = React.useState(true);
    const [showRollNumber, setShowRollNumber] = React.useState(true);

    const allSelected = students.length > 0 && selectedIds.length === students.length;

    const toggleStudent = (studentId: number) => {
        setSelectedIds((current) =>
            current.includes(studentId)
                ? current.filter((id) => id !== studentId)
                : [...current, studentId],
        );
    };

    const downloadCards = () => {
        if (selectedIds.length === 0) {
            return;
        }

        const csrf =
            document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content') ?? '';

        const form = document.createElement('form');
        form.method = 'POST';
        form.action = routes.download;
        form.target = '_blank';

        const appendField = (name: string, value: string) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = name;
            input.value = value;
            form.appendChild(input);
        };

        appendField('_token', csrf);
        appendField('template_key', templateKey);
        appendField('language_mode', languageMode);
        appendField('layout_mode', layoutMode);
        appendField('show_class', showClass ? '1' : '0');
        appendField('show_session', showSession ? '1' : '0');
        appendField('show_roll_number', showRollNumber ? '1' : '0');
        selectedIds.forEach((id) => appendField('student_ids[]', String(id)));

        document.body.appendChild(form);
        form.submit();
        form.remove();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-3xl">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Student Module
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        Student ID Cards
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                        Generate printable student identity cards with QR-based
                        detail lookup, school branding, bilingual template
                        support, and PVC-card-friendly portrait or landscape
                        output.
                    </p>
                </div>
                <Link
                    href={routes.students_index}
                    className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                >
                    Back to students
                </Link>
            </div>

            {can_manage && routes.save_settings ? (
                <DashboardSection
                    title="Card Branding"
                    subtitle="Set the school identity, principal signature, and session defaults used on every ID card."
                >
                    <form
                        className="grid gap-4 md:grid-cols-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            settingsForm.post(routes.save_settings, {
                                forceFormData: true,
                            });
                        }}
                    >
                        <Field
                            label="School name"
                            value={settingsForm.data.school_name}
                            onChange={(value) =>
                                settingsForm.setData('school_name', value)
                            }
                            error={settingsForm.errors.school_name}
                        />
                        <Field
                            label="School name (Hindi)"
                            value={settingsForm.data.school_name_hi ?? ''}
                            onChange={(value) =>
                                settingsForm.setData('school_name_hi', value)
                            }
                            error={settingsForm.errors.school_name_hi}
                        />
                        <Field
                            label="School contact"
                            value={settingsForm.data.school_contact}
                            onChange={(value) =>
                                settingsForm.setData('school_contact', value)
                            }
                            error={settingsForm.errors.school_contact}
                        />
                        <Field
                            label="Academic session"
                            value={settingsForm.data.academic_session}
                            onChange={(value) =>
                                settingsForm.setData('academic_session', value)
                            }
                            error={settingsForm.errors.academic_session}
                        />
                        <Field
                            label="Principal name"
                            value={settingsForm.data.principal_name}
                            onChange={(value) =>
                                settingsForm.setData('principal_name', value)
                            }
                            error={settingsForm.errors.principal_name}
                        />
                        <Field
                            label="Principal name (Hindi)"
                            value={settingsForm.data.principal_name_hi ?? ''}
                            onChange={(value) =>
                                settingsForm.setData(
                                    'principal_name_hi',
                                    value,
                                )
                            }
                            error={settingsForm.errors.principal_name_hi}
                        />
                        <TextAreaField
                            label="School address"
                            value={settingsForm.data.school_address}
                            onChange={(value) =>
                                settingsForm.setData('school_address', value)
                            }
                            error={settingsForm.errors.school_address}
                        />
                        <TextAreaField
                            label="School address (Hindi)"
                            value={settingsForm.data.school_address_hi ?? ''}
                            onChange={(value) =>
                                settingsForm.setData('school_address_hi', value)
                            }
                            error={settingsForm.errors.school_address_hi}
                        />

                        <FileField
                            label="School logo"
                            existingUrl={settingsForm.data.existing_school_logo_url}
                            onChange={(file) =>
                                settingsForm.setData('school_logo', file)
                            }
                            onRemove={() => {
                                settingsForm.setData(
                                    'existing_school_logo_url',
                                    null,
                                );
                                settingsForm.setData('school_logo', null);
                            }}
                            error={settingsForm.errors.school_logo}
                        />
                        <FileField
                            label="Principal signature"
                            existingUrl={
                                settingsForm.data
                                    .existing_principal_signature_url
                            }
                            onChange={(file) =>
                                settingsForm.setData('principal_signature', file)
                            }
                            onRemove={() => {
                                settingsForm.setData(
                                    'existing_principal_signature_url',
                                    null,
                                );
                                settingsForm.setData(
                                    'principal_signature',
                                    null,
                                );
                            }}
                            error={settingsForm.errors.principal_signature}
                        />

                        <div className="md:col-span-2">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={settingsForm.processing}
                            >
                                <Save className="size-4" />
                                Save ID card settings
                            </button>
                        </div>
                    </form>
                </DashboardSection>
            ) : null}

            <DashboardSection
                title="Generate Cards"
                subtitle="Choose the template, language, and optional fields, then select students for download."
            >
                <div className="space-y-5">
                    <div className="grid gap-4 lg:grid-cols-5">
                        <SelectField
                            label="Template"
                            value={templateKey}
                            onChange={setTemplateKey}
                            options={templates}
                        />
                        <SelectField
                            label="Language"
                            value={languageMode}
                            onChange={setLanguageMode}
                            options={language_modes}
                        />
                        <SelectField
                            label="Layout"
                            value={layoutMode}
                            onChange={setLayoutMode}
                            options={layout_modes}
                        />
                        <ToggleField
                            label="Show class"
                            checked={showClass}
                            onChange={setShowClass}
                        />
                        <ToggleField
                            label="Show session"
                            checked={showSession}
                            onChange={setShowSession}
                        />
                    </div>

                    <ToggleField
                        label="Show roll number"
                        checked={showRollNumber}
                        onChange={setShowRollNumber}
                    />

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                            onClick={() =>
                                setSelectedIds(
                                    allSelected
                                        ? []
                                        : students.map((student) => student.id),
                                )
                            }
                        >
                            <IdCard className="size-4" />
                            {allSelected ? 'Clear selection' : 'Select all'}
                        </button>

                        <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            disabled={selectedIds.length === 0}
                            onClick={downloadCards}
                        >
                            <Download className="size-4" />
                            Download {selectedIds.length || ''} ID card
                            {selectedIds.length === 1 ? '' : 's'}
                        </button>
                    </div>

                    <div className="overflow-hidden rounded-[20px] border border-[var(--dashboard-line)]">
                        <table className="min-w-full divide-y divide-[var(--dashboard-line)] text-sm">
                            <thead className="bg-[var(--dashboard-chip)]/70">
                                <tr className="text-left text-[var(--dashboard-muted)]">
                                    <th className="px-4 py-3 font-semibold">
                                        Select
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Student
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Class
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        Admission
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        NIC / APAAR
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--dashboard-line)] bg-white/80">
                                {students.map((student) => {
                                    const selected = selectedIds.includes(
                                        student.id,
                                    );

                                    return (
                                        <tr key={student.id}>
                                            <td className="px-4 py-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selected}
                                                    onChange={() =>
                                                        toggleStudent(
                                                            student.id,
                                                        )
                                                    }
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-14 w-12 items-center justify-center overflow-hidden rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60">
                                                        <StudentPhotoUploader
                                                            student={student}
                                                            canManage={
                                                                can_manage
                                                            }
                                                        />
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-[var(--dashboard-heading)]">
                                                            {student.name}
                                                        </div>
                                                        <div className="text-xs text-[var(--dashboard-muted)]">
                                                            {student.contact_number ||
                                                                'No contact number'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-[var(--dashboard-heading)]">
                                                {[student.class_name, student.section]
                                                    .filter(Boolean)
                                                    .join(' - ') || 'Unassigned'}
                                            </td>
                                            <td className="px-4 py-3 text-[var(--dashboard-heading)]">
                                                {student.admission_number ||
                                                    'NA'}
                                            </td>
                                            <td className="px-4 py-3 text-[var(--dashboard-heading)]">
                                                <div>
                                                    {student.student_nic_code ||
                                                        'NIC auto-generated'}
                                                </div>
                                                <div className="text-xs text-[var(--dashboard-muted)]">
                                                    {student.apaar_id ||
                                                        'No APAAR ID'}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </DashboardSection>
        </div>
    );
}

function Field({
    label,
    value,
    onChange,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <input
                className={inputClassName}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function TextAreaField({
    label,
    value,
    onChange,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <textarea
                className={inputClassName}
                rows={3}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function FileField({
    label,
    existingUrl,
    onChange,
    onRemove,
    error,
}: {
    label: string;
    existingUrl: string | null;
    onChange: (file: File | null) => void;
    onRemove: () => void;
    error?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <input
                className={inputClassName}
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(event) => onChange(event.target.files?.[0] ?? null)}
            />
            {existingUrl ? (
                <div className="mt-3 flex items-center gap-3 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-3 py-3">
                    <img
                        src={existingUrl}
                        alt={label}
                        className="h-16 w-24 rounded-[12px] object-contain"
                    />
                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                        onClick={onRemove}
                    >
                        Remove image
                    </button>
                </div>
            ) : null}
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function SelectField({
    label,
    value,
    onChange,
    options,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: Array<{ key: string; name: string }>;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <select
                className={inputClassName}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                {options.map((option) => (
                    <option key={option.key} value={option.key}>
                        {option.name}
                    </option>
                ))}
            </select>
        </div>
    );
}

function ToggleField({
    label,
    checked,
    onChange,
}: {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <label className="flex items-center gap-3 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
            />
            {label}
        </label>
    );
}

function StudentPhotoUploader({
    student,
    canManage,
}: {
    student: StudentRow;
    canManage: boolean;
}) {
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(
        student.photo_url,
    );

    React.useEffect(() => {
        setPreviewUrl(student.photo_url);
    }, [student.photo_url]);

    const uploadPhoto = (file: File | null) => {
        if (!file || !student.photo_upload_url) {
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);

        router.post(
            student.photo_upload_url,
            { photo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onError: () => setPreviewUrl(student.photo_url),
                onFinish: () => URL.revokeObjectURL(objectUrl),
            },
        );
    };

    return (
        <>
            <input
                ref={inputRef}
                className="hidden"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(event) => {
                    uploadPhoto(event.target.files?.[0] ?? null);

                    if (inputRef.current) {
                        inputRef.current.value = '';
                    }
                }}
            />
            <button
                type="button"
                className="flex h-full w-full items-center justify-center"
                onClick={() => canManage && inputRef.current?.click()}
                title={canManage ? 'Click to upload student photo' : undefined}
            >
                {previewUrl ? (
                    <img
                        src={previewUrl}
                        alt={student.name}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <ImagePlus className="size-4 text-[var(--dashboard-muted)]" />
                )}
            </button>
        </>
    );
}

StudentIdCards.layout = (page: React.ReactNode) => (
    <TenantLayout title="Student ID Cards">{page}</TenantLayout>
);
