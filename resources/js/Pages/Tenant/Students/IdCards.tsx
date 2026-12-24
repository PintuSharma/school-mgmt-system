import { Link, router, useForm } from '@inertiajs/react';
import { Download, Eye, IdCard, ImagePlus, Lock, Save } from 'lucide-react';
import React from 'react';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';

import { DashboardSection } from '@/Components/DashboardPrimitives';
import InputError from '@/components/input-error';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import TenantLayout from '@/Layouts/TenantLayout';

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
        checkout: string;
    };
    can_manage: boolean;
    payment: {
        is_unlocked: boolean;
        price: string;
        currency: string;
        name: string;
        description: string | null;
        watermark_text: string;
        gateway_configured: boolean;
    };
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
}

function createImage(url: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.addEventListener('load', () => resolve(image));
        image.addEventListener('error', (error) => reject(error));
        image.src = url;
    });
}

async function getCroppedImageFile(
    imageSrc: string,
    crop: Area,
    filename: string,
    mimeType = 'image/jpeg',
) {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (!context) {
        throw new Error('Canvas is not supported in this browser.');
    }

    const width = Math.max(1, Math.round(crop.width));
    const height = Math.max(1, Math.round(crop.height));

    canvas.width = width;
    canvas.height = height;

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(
        image,
        Math.round(crop.x),
        Math.round(crop.y),
        width,
        height,
        0,
        0,
        width,
        height,
    );

    const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, mimeType, 0.95);
    });

    if (!blob) {
        throw new Error('Unable to prepare cropped image.');
    }

    return new File([blob], filename, {
        type: mimeType,
        lastModified: Date.now(),
    });
}

export default function StudentIdCards({
    students,
    settings,
    templates,
    language_modes,
    layout_modes,
    routes,
    can_manage,
    payment,
}: Props) {
    const settingsForm = useForm<SettingsForm>(settings);
    const { setData: setSettingsData } = settingsForm;
    const [selectedIds, setSelectedIds] = React.useState<number[]>([]);
    const [templateKey, setTemplateKey] = React.useState(
        templates[0]?.key ?? 'classic-wave',
    );
    const [languageMode, setLanguageMode] = React.useState(
        language_modes[0]?.key ?? 'english',
    );
    const [layoutMode, setLayoutMode] = React.useState(
        layout_modes[0]?.key ?? 'portrait',
    );
    const [showClass, setShowClass] = React.useState(true);
    const [showSession, setShowSession] = React.useState(true);
    const [showRollNumber, setShowRollNumber] = React.useState(true);
    const [previewStudent, setPreviewStudent] =
        React.useState<StudentRow | null>(null);
    const [previewPdfUrl, setPreviewPdfUrl] = React.useState<string | null>(
        null,
    );
    const [previewError, setPreviewError] = React.useState<string | null>(null);
    const [previewLoadingId, setPreviewLoadingId] = React.useState<
        number | null
    >(null);
    const [currentPage, setCurrentPage] = React.useState(1);
    const [itemsPerPage, setItemsPerPage] = React.useState(100);

    // Sort students by class (1-12) and then by name (A-Z)
    const sortedStudents = React.useMemo(() => {
        return [...students].sort((a, b) => {
            // Extract class number from class_name (e.g., "Class 1" -> 1)
            const classA = a.class_name
                ? parseInt(a.class_name.match(/\d+/)?.[0] ?? '0', 10)
                : 0;
            const classB = b.class_name
                ? parseInt(b.class_name.match(/\d+/)?.[0] ?? '0', 10)
                : 0;

            // Sort by class numerically first
            if (classA !== classB) {
                return classA - classB;
            }

            // If same class, sort by name alphabetically
            return (a.name ?? '').localeCompare(b.name ?? '');
        });
    }, [students]);

    // Pagination logic
    const totalPages = Math.ceil(sortedStudents.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedStudents = sortedStudents.slice(startIndex, endIndex);

    // Reset to page 1 when items per page changes
    React.useEffect(() => {
        setCurrentPage(1);
    }, [itemsPerPage]);

    const allSelected =
        students.length > 0 && selectedIds.length === students.length;
    const previewCardStudent = sortedStudents[0] ?? null;
    const canDownloadPreview = !payment.is_unlocked && selectedIds.length === 1;

    React.useEffect(() => {
        setSettingsData(settings);
    }, [setSettingsData, settings]);

    React.useEffect(() => {
        return () => {
            if (previewPdfUrl) {
                URL.revokeObjectURL(previewPdfUrl);
            }
        };
    }, [previewPdfUrl]);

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

    const handleGenerateAction = () => {
        if (payment.is_unlocked || canDownloadPreview) {
            downloadCards();

            return;
        }

        router.visit(routes.checkout);
    };

    const closePreview = () => {
        if (previewPdfUrl) {
            URL.revokeObjectURL(previewPdfUrl);
        }

        setPreviewStudent(null);
        setPreviewPdfUrl(null);
        setPreviewError(null);
        setPreviewLoadingId(null);
    };

    const openStudentPreview = async (student: StudentRow) => {
        const csrf =
            document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content') ?? '';

        const formData = new FormData();
        formData.append('_token', csrf);
        formData.append('template_key', templateKey);
        formData.append('language_mode', languageMode);
        formData.append('layout_mode', layoutMode);
        formData.append('show_class', showClass ? '1' : '0');
        formData.append('show_session', showSession ? '1' : '0');
        formData.append('show_roll_number', showRollNumber ? '1' : '0');
        formData.append('student_ids[]', String(student.id));

        if (previewPdfUrl) {
            URL.revokeObjectURL(previewPdfUrl);
        }

        setPreviewStudent(student);
        setPreviewPdfUrl(null);
        setPreviewError(null);
        setPreviewLoadingId(student.id);

        try {
            const response = await fetch(routes.download, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrf,
                    'X-Requested-With': 'XMLHttpRequest',
                    Accept: 'application/pdf, application/json',
                },
                body: formData,
            });

            const contentType = response.headers.get('content-type') ?? '';

            if (!response.ok || !contentType.includes('application/pdf')) {
                if (contentType.includes('application/json')) {
                    const payload = (await response.json()) as {
                        message?: string;
                    };

                    throw new Error(
                        payload.message || 'Unable to load ID card preview.',
                    );
                }

                throw new Error('Unable to load ID card preview.');
            }

            const blob = await response.blob();
            setPreviewPdfUrl(URL.createObjectURL(blob));
        } catch (error) {
            console.error(error);
            setPreviewError(
                error instanceof Error
                    ? error.message
                    : 'Unable to load ID card preview.',
            );
        } finally {
            setPreviewLoadingId(null);
        }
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
                        Show a protected sample with watermark for free, then
                        unlock bulk PDF downloads with a one-time payment that
                        stays separate from subscription plans.
                    </p>
                </div>
                <Link
                    href={routes.students_index}
                    className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                >
                    Back to students
                </Link>
            </div>

            <DashboardSection
                title="Paid Module Access"
                subtitle="Schools can preview the design first. Bulk student ID card downloads are unlocked only after payment."
            >
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <PreviewCard
                        student={previewCardStudent}
                        schoolName={settingsForm.data.school_name}
                        schoolContact={settingsForm.data.school_contact}
                        watermarkText={payment.watermark_text}
                    />

                    <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(160deg,rgba(15,23,42,0.98),rgba(21,128,61,0.92))] p-6 text-white shadow-[0_24px_60px_rgba(15,23,42,0.25)]">
                        <div className="text-[11px] font-bold tracking-[0.24em] text-white/70 uppercase">
                            Checkout access
                        </div>
                        <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em]">
                            {payment.name}
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-white/78">
                            {payment.description ||
                                'Unlock all-student ID card downloads with one payment for this school.'}
                        </p>
                        <div className="mt-6 rounded-[22px] border border-white/10 bg-white/10 p-5">
                            <div className="text-sm text-white/70">
                                One-time amount
                            </div>
                            <div className="mt-2 text-4xl font-semibold tracking-[-0.04em]">
                                {payment.currency} {payment.price}
                            </div>
                            <div className="mt-2 text-sm text-white/72">
                                Separate from school plans and reusable with the
                                common payment system.
                            </div>
                        </div>
                        <div className="mt-5 flex flex-wrap gap-2">
                            {[
                                'Debit cards',
                                'Credit cards',
                                'UPI',
                                'Net banking',
                                'UPI apps',
                                'QR',
                            ].map((method) => (
                                <span
                                    key={method}
                                    className="rounded-full border border-white/15 bg-black/10 px-3 py-1 text-xs font-semibold text-white/88"
                                >
                                    {method}
                                </span>
                            ))}
                        </div>
                        <div className="mt-6">
                            {payment.is_unlocked ? (
                                <div className="rounded-[18px] border border-emerald-300/30 bg-emerald-500/15 px-4 py-4 text-sm text-emerald-100">
                                    Payment completed. Your school can download
                                    all selected student ID cards now.
                                </div>
                            ) : (
                                <Link
                                    href={routes.checkout}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-[18px] bg-white px-5 py-4 text-sm font-semibold text-slate-900 no-underline shadow-lg transition hover:opacity-95"
                                >
                                    <Lock className="size-4" />
                                    Unlock Downloads
                                </Link>
                            )}
                            {!payment.gateway_configured ? (
                                <div className="mt-3 rounded-[16px] border border-amber-300/35 bg-amber-400/15 px-4 py-3 text-xs text-amber-100">
                                    Razorpay keys are not configured yet, so
                                    checkout will stay unavailable until the
                                    gateway is connected.
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </DashboardSection>

            {can_manage && routes.save_settings ? (
                <DashboardSection
                    title="Card Branding"
                    subtitle="Set the school identity, principal signature, and session defaults used on every ID card."
                >
                    <form
                        className="grid gap-4 md:grid-cols-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            settingsForm.post(routes.save_settings!, {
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
                                settingsForm.setData('principal_name_hi', value)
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
                            existingUrl={
                                settingsForm.data.existing_school_logo_url
                            }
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
                                settingsForm.setData(
                                    'principal_signature',
                                    file,
                                )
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
                                        : sortedStudents.map(
                                              (student) => student.id,
                                          ),
                                )
                            }
                        >
                            <IdCard className="size-4" />
                            {allSelected ? 'Clear selection' : 'Select all'}
                        </button>

                        <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            disabled={
                                payment.is_unlocked && selectedIds.length === 0
                            }
                            onClick={handleGenerateAction}
                        >
                            {payment.is_unlocked || canDownloadPreview ? (
                                <Download className="size-4" />
                            ) : (
                                <Lock className="size-4" />
                            )}
                            {payment.is_unlocked
                                ? `Download ${selectedIds.length || ''} ID card${selectedIds.length === 1 ? '' : 's'}`
                                : canDownloadPreview
                                  ? 'Download 1-card preview'
                                  : 'Unlock payment to download'}
                        </button>
                    </div>
                    {!payment.is_unlocked ? (
                        <div className="rounded-[18px] border border-amber-300/60 bg-amber-50 px-4 py-4 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-100">
                            Select exactly one student to download a watermarked
                            preview before payment. Bulk PDF export for multiple
                            students unlocks after the module payment is
                            completed.
                        </div>
                    ) : null}

                    <div className="overflow-hidden rounded-[20px] border border-[var(--dashboard-line)]">
                        <table className="min-w-full divide-y divide-[var(--dashboard-line)] text-sm">
                            <thead className="bg-[var(--dashboard-chip)]/70">
                                <tr className="text-left text-[var(--dashboard-muted)]">
                                    <th className="px-4 py-3 font-semibold">
                                        Select
                                    </th>
                                    <th className="px-4 py-3 font-semibold">
                                        #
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
                                    <th className="px-4 py-3 font-semibold">
                                        ID Card
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--dashboard-line)] bg-white/80">
                                {paginatedStudents.map((student, index) => {
                                    const selected = selectedIds.includes(
                                        student.id,
                                    );
                                    const serialNumber =
                                        (currentPage - 1) * itemsPerPage +
                                        index +
                                        1;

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
                                            <td className="px-4 py-3 text-center font-medium text-[var(--dashboard-heading)]">
                                                {serialNumber}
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
                                                {[
                                                    student.class_name,
                                                    student.section,
                                                ]
                                                    .filter(Boolean)
                                                    .join(' - ') ||
                                                    'Unassigned'}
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
                                            <td className="px-4 py-3">
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] p-2 text-[var(--dashboard-heading)] no-underline transition hover:opacity-90"
                                                    title={`View ID card for ${student.name}`}
                                                    aria-label={`View ID card for ${student.name}`}
                                                    onClick={() =>
                                                        openStudentPreview(
                                                            student,
                                                        )
                                                    }
                                                    disabled={
                                                        previewLoadingId ===
                                                        student.id
                                                    }
                                                >
                                                    <Eye className="size-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Controls */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-[var(--dashboard-heading)]">
                                Items per page:
                            </label>
                            <select
                                value={itemsPerPage}
                                onChange={(e) =>
                                    setItemsPerPage(Number(e.target.value))
                                }
                                className="rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-violet-400 dark:bg-white/5"
                            >
                                <option value={100}>100</option>
                                <option value={200}>200</option>
                                <option value={300}>300</option>
                                <option value={400}>400</option>
                                <option value={500}>500</option>
                            </select>
                        </div>

                        <div className="text-sm text-[var(--dashboard-muted)]">
                            Showing {startIndex + 1} to{' '}
                            {Math.min(endIndex, sortedStudents.length)} of{' '}
                            {sortedStudents.length} students
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setCurrentPage((p) => Math.max(1, p - 1))
                                }
                                disabled={currentPage === 1}
                                className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:opacity-90 disabled:opacity-50"
                            >
                                Previous
                            </button>
                            <span className="px-3 py-2 text-sm font-medium text-[var(--dashboard-heading)]">
                                Page {currentPage} of {totalPages || 1}
                            </span>
                            <button
                                type="button"
                                onClick={() =>
                                    setCurrentPage((p) =>
                                        Math.min(totalPages, p + 1),
                                    )
                                }
                                disabled={currentPage === totalPages}
                                className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:opacity-90 disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </DashboardSection>

            <Dialog
                open={Boolean(previewStudent)}
                onOpenChange={(open) => {
                    if (!open) {
                        closePreview();
                    }
                }}
            >
                <DialogContent className="max-w-5xl rounded-[28px] p-0 sm:max-w-5xl [&>button]:top-5 [&>button]:right-5">
                    <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-slate-950 text-white">
                        <DialogHeader className="border-b border-white/10 px-6 py-5 text-left">
                            <DialogTitle className="text-xl font-semibold text-white">
                                {previewStudent?.name || 'Student'} ID Card
                                Preview
                            </DialogTitle>
                            <DialogDescription className="text-sm leading-6 text-slate-300">
                                Showing the same PDF card preview for the
                                current template, language, and layout settings.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="bg-slate-900 px-6 py-6">
                            <div className="flex min-h-[70vh] items-center justify-center overflow-hidden rounded-[24px] border border-white/10 bg-white">
                                {previewLoadingId ? (
                                    <div className="px-6 text-center text-sm text-slate-600">
                                        Loading ID card preview...
                                    </div>
                                ) : previewError ? (
                                    <div className="px-6 text-center text-sm text-rose-600">
                                        {previewError}
                                    </div>
                                ) : previewPdfUrl ? (
                                    <iframe
                                        src={previewPdfUrl}
                                        title={`${previewStudent?.name || 'Student'} ID card preview`}
                                        className="h-[70vh] w-full"
                                    />
                                ) : null}
                            </div>
                        </div>

                        <DialogFooter className="border-t border-white/10 bg-black/20 px-6 py-5 sm:justify-between">
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-[16px] border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                                onClick={closePreview}
                            >
                                Close
                            </button>
                            {previewPdfUrl ? (
                                <a
                                    href={previewPdfUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center justify-center rounded-[16px] bg-white px-5 py-3 text-sm font-semibold text-slate-950 no-underline transition hover:opacity-95"
                                >
                                    Open in new tab
                                </a>
                            ) : (
                                <div />
                            )}
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function PreviewCard({
    student,
    schoolName,
    schoolContact,
    watermarkText,
}: {
    student: StudentRow | null;
    schoolName: string;
    schoolContact: string;
    watermarkText: string;
}) {
    return (
        <div className="relative overflow-hidden rounded-[32px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top,#e0f2fe,transparent_45%),linear-gradient(145deg,#083344_0%,#164e63_45%,#f8fafc_46%,#f8fafc_100%)] p-6 shadow-[0_25px_70px_rgba(8,51,68,0.16)]">
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="rotate-[-24deg] rounded-full border border-rose-400/40 bg-white/70 px-8 py-3 text-2xl font-black tracking-[0.28em] text-rose-500/75 uppercase backdrop-blur">
                    {watermarkText}
                </div>
            </div>
            <div className="grid gap-5 md:grid-cols-[210px_minmax(0,1fr)]">
                <div className="rounded-[28px] bg-[linear-gradient(180deg,#0f766e,#115e59)] p-5 text-white">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-white/72 uppercase">
                        Front preview
                    </div>
                    <div className="mt-4 flex h-52 items-center justify-center overflow-hidden rounded-[24px] border border-white/15 bg-white/10">
                        {student?.photo_url ? (
                            <img
                                src={student.photo_url}
                                alt={student.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="px-6 text-center text-sm text-white/80">
                                Student photo
                            </div>
                        )}
                    </div>
                    <div className="mt-4 text-lg font-semibold">
                        {student?.name || 'Student Name'}
                    </div>
                    <div className="mt-1 text-sm text-white/75">
                        {[student?.class_name, student?.section]
                            .filter(Boolean)
                            .join(' - ') || 'Class / Section'}
                    </div>
                    <div className="mt-5 rounded-[18px] border border-white/12 bg-black/10 px-4 py-3 text-xs text-white/78">
                        Admission: {student?.admission_number || 'ADM-0001'}
                    </div>
                </div>

                <div className="rounded-[28px] border border-slate-200/80 bg-white/95 p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                Front & Back Identity Card Data
                            </div>
                            <div className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-slate-900">
                                {schoolName}
                            </div>
                        </div>
                        <div className="rounded-[16px] bg-slate-900 px-3 py-2 text-xs font-semibold text-white">
                            QR enabled
                        </div>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <InfoTile
                            label="Contact"
                            value={schoolContact || 'School phone'}
                        />
                        <InfoTile
                            label="NIC / APAAR"
                            value={
                                student?.student_nic_code ||
                                student?.apaar_id ||
                                'Auto-generated'
                            }
                        />
                        <InfoTile
                            label="Roll no."
                            value={student?.class_roll_no || 'Optional'}
                        />
                        <InfoTile
                            label="Student phone"
                            value={student?.contact_number || 'Optional'}
                        />
                    </div>
                    <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50 p-4">
                        <div className="text-[11px] font-bold tracking-[0.2em] text-slate-500 uppercase">
                            Back preview · Validity & Terms
                        </div>
                        <ul className="mt-2 space-y-1 text-xs text-slate-700">
                            <li>
                                • Issue &amp; Expiry dates printed with school
                                address &amp; contact
                            </li>
                            <li>
                                • Carry this card during school hours;
                                non-transferable
                            </li>
                            <li>
                                • QR verification badge &amp; Authorised
                                Principal Signature
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InfoTile({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-4">
            <div className="text-[11px] font-bold tracking-[0.2em] text-slate-500 uppercase">
                {label}
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900">
                {value}
            </div>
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
    const [cropSource, setCropSource] = React.useState<string | null>(null);
    const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
    const [crop, setCrop] = React.useState({ x: 0, y: 0 });
    const [zoom, setZoom] = React.useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] =
        React.useState<Area | null>(null);
    const [isCropping, setIsCropping] = React.useState(false);

    React.useEffect(() => {
        setPreviewUrl(student.photo_url);
    }, [student.photo_url]);

    React.useEffect(() => {
        return () => {
            if (cropSource) {
                URL.revokeObjectURL(cropSource);
            }
        };
    }, [cropSource]);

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

    const resetCropper = React.useCallback(() => {
        if (cropSource) {
            URL.revokeObjectURL(cropSource);
        }

        setCropSource(null);
        setSelectedFile(null);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
        setIsCropping(false);
    }, [cropSource]);

    const openCropper = (file: File | null) => {
        if (!file) {
            return;
        }

        if (cropSource) {
            URL.revokeObjectURL(cropSource);
        }

        setSelectedFile(file);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
        setCropSource(URL.createObjectURL(file));
    };

    const confirmCrop = async () => {
        if (!cropSource || !selectedFile || !croppedAreaPixels) {
            return;
        }

        try {
            setIsCropping(true);

            const extension = selectedFile.name.split('.').pop() || 'jpg';
            const normalizedType =
                selectedFile.type && selectedFile.type.startsWith('image/')
                    ? selectedFile.type
                    : 'image/jpeg';
            const outputType =
                normalizedType === 'image/png' ||
                normalizedType === 'image/webp'
                    ? normalizedType
                    : 'image/jpeg';
            const croppedFile = await getCroppedImageFile(
                cropSource,
                croppedAreaPixels,
                `student-photo-cropped.${extension}`,
                outputType,
            );

            uploadPhoto(croppedFile);
            resetCropper();
        } catch (error) {
            console.error(error);
            setIsCropping(false);
        }
    };

    return (
        <>
            <input
                ref={inputRef}
                className="hidden"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(event) => {
                    openCropper(event.target.files?.[0] ?? null);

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

            <Dialog
                open={Boolean(cropSource)}
                onOpenChange={(open) => {
                    if (!open) {
                        resetCropper();
                    }
                }}
            >
                <DialogContent className="max-w-3xl rounded-[28px] p-0 sm:max-w-3xl [&>button]:top-5 [&>button]:right-5">
                    <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-slate-950 text-white">
                        <DialogHeader className="px-6 pt-6 text-left">
                            <DialogTitle className="text-xl font-semibold text-white">
                                Crop Student Photo
                            </DialogTitle>
                            <DialogDescription className="text-sm leading-6 text-slate-300">
                                Position the student portrait inside the frame,
                                then save the cropped image for the ID card.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="px-6 pt-4 pb-6">
                            <div className="relative h-[380px] overflow-hidden rounded-[24px] border border-white/10 bg-slate-900">
                                {cropSource ? (
                                    <Cropper
                                        image={cropSource}
                                        crop={crop}
                                        zoom={zoom}
                                        aspect={3 / 4}
                                        // Keep the source at its natural fit so the zoom control
                                        // controls the actual crop instead of a pre-cropped preview.
                                        objectFit="vertical-cover"
                                        cropShape="rect"
                                        showGrid
                                        onCropChange={setCrop}
                                        onZoomChange={setZoom}
                                        onCropComplete={(_, croppedPixels) =>
                                            setCroppedAreaPixels(croppedPixels)
                                        }
                                    />
                                ) : null}
                            </div>

                            <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_110px] md:items-center">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-white">
                                        Zoom
                                    </label>
                                    <input
                                        type="range"
                                        min="1"
                                        max="4"
                                        step="0.01"
                                        value={zoom}
                                        onChange={(event) =>
                                            setZoom(
                                                clamp(
                                                    Number(event.target.value),
                                                    1,
                                                    4,
                                                ),
                                            )
                                        }
                                        className="w-full accent-emerald-400"
                                    />
                                </div>
                                <div className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 text-center text-sm font-semibold text-slate-200">
                                    {zoom.toFixed(2)}x
                                </div>
                            </div>
                        </div>

                        <DialogFooter className="border-t border-white/10 bg-black/20 px-6 py-5 sm:justify-between">
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-[16px] border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                                onClick={resetCropper}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-[16px] bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-95 disabled:opacity-60"
                                disabled={!croppedAreaPixels || isCropping}
                                onClick={confirmCrop}
                            >
                                {isCropping
                                    ? 'Uploading...'
                                    : 'Crop and upload'}
                            </button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

StudentIdCards.layout = (page: React.ReactNode) => (
    <TenantLayout title="Student ID Cards">{page}</TenantLayout>
);
