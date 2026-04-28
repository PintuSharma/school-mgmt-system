import FormCard from '@/Components/FormCard';
import SectionLanguageFields from '@/Components/OfficialLetters/SectionLanguageFields';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, useForm } from '@inertiajs/react';
import React from 'react';

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

type Template = {
    id: number;
    name: string;
    language_mode: string;
    header_en: string;
    header_hi: string;
    header_hi_kruti: string;
    content_en: string;
    content_hi: string;
    content_hi_kruti: string;
    footer_en: string;
    footer_hi: string;
    footer_hi_kruti: string;
};

type Props = {
    title: string;
    description: string;
    letter: any;
    templates: Template[];
    submitUrl: string;
    indexUrl: string;
    method?: 'post' | 'patch';
};

function localizedBlock(
    languageMode: string,
    englishValue?: string,
    hindiValue?: string,
) {
    if (languageMode === 'english') {
        return [englishValue].filter(Boolean).join('\n');
    }

    if (languageMode === 'hindi') {
        return [hindiValue || englishValue].filter(Boolean).join('\n');
    }

    return [hindiValue, englishValue].filter(Boolean).join('\n\n');
}

export default function OfficialLetterForm({
    title,
    description,
    letter,
    templates,
    submitUrl,
    indexUrl,
    method = 'post',
}: Props) {
    const form = useForm<any>(letter);

    const applyTemplate = (templateId: string) => {
        const nextTemplate =
            templates.find((template) => template.id === Number(templateId)) ??
            null;

        form.setData({
            ...form.data,
            template_id: nextTemplate?.id ?? null,
            language_mode: nextTemplate?.language_mode ?? form.data.language_mode,
            header_en: nextTemplate?.header_en ?? form.data.header_en,
            header_hi: nextTemplate?.header_hi ?? form.data.header_hi,
            header_hi_kruti:
                nextTemplate?.header_hi_kruti ?? form.data.header_hi_kruti,
            content_en: nextTemplate?.content_en ?? form.data.content_en,
            content_hi: nextTemplate?.content_hi ?? form.data.content_hi,
            content_hi_kruti:
                nextTemplate?.content_hi_kruti ?? form.data.content_hi_kruti,
            footer_en: nextTemplate?.footer_en ?? form.data.footer_en,
            footer_hi: nextTemplate?.footer_hi ?? form.data.footer_hi,
            footer_hi_kruti:
                nextTemplate?.footer_hi_kruti ?? form.data.footer_hi_kruti,
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-3xl">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Official Letters
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        {title}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                        {description}
                    </p>
                </div>
                <Link
                    href={indexUrl}
                    className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                >
                    Back to letters
                </Link>
            </div>

            <form
                className="space-y-6"
                onSubmit={(event) => {
                    event.preventDefault();

                    if (method === 'patch') {
                        form.transform((data) => ({ ...data, _method: 'patch' }));
                        form.post(submitUrl);

                        return;
                    }

                    form.post(submitUrl);
                }}
            >
                <FormCard
                    title="Letter Setup"
                    description="Set the internal title, choose the letter language, and load reusable school-approved section templates."
                >
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Internal title
                            </label>
                            <input
                                className={inputClassName}
                                value={form.data.title}
                                onChange={(event) =>
                                    form.setData('title', event.target.value)
                                }
                            />
                            <InputError className="mt-2" message={form.errors.title} />
                        </div>

                        <SelectField
                            label="Language"
                            value={form.data.language_mode}
                            options={[
                                { value: 'bilingual', label: 'Bilingual' },
                                { value: 'english', label: 'English' },
                                { value: 'hindi', label: 'Hindi' },
                            ]}
                            onChange={(value) =>
                                form.setData('language_mode', value)
                            }
                            error={form.errors.language_mode}
                        />

                        <SelectField
                            label="Status"
                            value={form.data.status}
                            options={[
                                { value: 'draft', label: 'Draft' },
                                { value: 'published', label: 'Published' },
                            ]}
                            onChange={(value) => form.setData('status', value)}
                            error={form.errors.status}
                        />

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Reusable template
                            </label>
                            <select
                                className={inputClassName}
                                value={form.data.template_id ?? ''}
                                onChange={(event) =>
                                    applyTemplate(event.target.value)
                                }
                            >
                                <option value="">Custom letter</option>
                                {templates.map((template) => (
                                    <option
                                        key={template.id}
                                        value={template.id}
                                    >
                                        {template.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </FormCard>

                <FormCard
                    title="Dispatch Details"
                    description="These fields appear in the official letter meta row and subject block."
                >
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <Field
                            label="Reference No."
                            value={form.data.reference_no}
                            onChange={(value) =>
                                form.setData('reference_no', value)
                            }
                            error={form.errors.reference_no}
                        />
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Issue date
                            </label>
                            <input
                                className={inputClassName}
                                type="date"
                                value={form.data.issued_on}
                                onChange={(event) =>
                                    form.setData('issued_on', event.target.value)
                                }
                            />
                            <InputError
                                className="mt-2"
                                message={form.errors.issued_on}
                            />
                        </div>
                        <Field
                            label="Subject (English)"
                            value={form.data.subject_en}
                            onChange={(value) =>
                                form.setData('subject_en', value)
                            }
                            error={form.errors.subject_en}
                        />
                        <Field
                            label="Subject (Hindi)"
                            value={form.data.subject_hi}
                            onChange={(value) =>
                                form.setData('subject_hi', value)
                            }
                            error={form.errors.subject_hi}
                        />
                    </div>
                    <div className="mt-4 grid gap-4 xl:grid-cols-2">
                        <TextAreaField
                            label="Recipient (English)"
                            value={form.data.recipient_en}
                            onChange={(value) =>
                                form.setData('recipient_en', value)
                            }
                            error={form.errors.recipient_en}
                            rows={4}
                        />
                        <TextAreaField
                            label="Recipient (Hindi)"
                            value={form.data.recipient_hi}
                            onChange={(value) =>
                                form.setData('recipient_hi', value)
                            }
                            error={form.errors.recipient_hi}
                            rows={4}
                        />
                    </div>
                </FormCard>

                <FormCard
                    title="Header Section"
                    description="Set the office heading or fixed opening block that should appear above the letter body."
                >
                    <SectionLanguageFields
                        label="Header"
                        englishValue={form.data.header_en}
                        hindiValue={form.data.header_hi}
                        krutiValue={form.data.header_hi_kruti}
                        englishError={form.errors.header_en}
                        hindiError={form.errors.header_hi}
                        krutiError={form.errors.header_hi_kruti}
                        onEnglishChange={(value) =>
                            form.setData('header_en', value)
                        }
                        onHindiChange={(value) =>
                            form.setData('header_hi', value)
                        }
                        onKrutiChange={(value) =>
                            form.setData('header_hi_kruti', value)
                        }
                    />
                </FormCard>

                <FormCard
                    title="Content Section"
                    description="Write the main order, notice, appointment, or circular content here. Line breaks are preserved in preview and PDF."
                >
                    <SectionLanguageFields
                        label="Content"
                        englishValue={form.data.content_en}
                        hindiValue={form.data.content_hi}
                        krutiValue={form.data.content_hi_kruti}
                        englishError={form.errors.content_en}
                        hindiError={form.errors.content_hi}
                        krutiError={form.errors.content_hi_kruti}
                        onEnglishChange={(value) =>
                            form.setData('content_en', value)
                        }
                        onHindiChange={(value) =>
                            form.setData('content_hi', value)
                        }
                        onKrutiChange={(value) =>
                            form.setData('content_hi_kruti', value)
                        }
                        rows={8}
                    />
                </FormCard>

                <FormCard
                    title="Footer Section"
                    description="Use this for signatory details, endorsement, copy-to, and closing blocks."
                >
                    <SectionLanguageFields
                        label="Footer"
                        englishValue={form.data.footer_en}
                        hindiValue={form.data.footer_hi}
                        krutiValue={form.data.footer_hi_kruti}
                        englishError={form.errors.footer_en}
                        hindiError={form.errors.footer_hi}
                        krutiError={form.errors.footer_hi_kruti}
                        onEnglishChange={(value) =>
                            form.setData('footer_en', value)
                        }
                        onHindiChange={(value) =>
                            form.setData('footer_hi', value)
                        }
                        onKrutiChange={(value) =>
                            form.setData('footer_hi_kruti', value)
                        }
                    />
                </FormCard>

                <FormCard
                    title="Live Preview"
                    description="This preview uses the selected language mode and mirrors the official letter layout used in the PDF."
                >
                    <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-white p-6 shadow-sm">
                        <div className="text-center">
                            <div className="text-lg font-bold text-[var(--dashboard-heading)] whitespace-pre-line">
                                {localizedBlock(
                                    form.data.language_mode,
                                    form.data.header_en,
                                    form.data.header_hi,
                                ) || 'Letter header preview'}
                            </div>
                        </div>

                        <div className="mt-6 flex items-start justify-between gap-6 text-sm text-[var(--dashboard-muted)]">
                            <div>Ref: {form.data.reference_no || '...'}</div>
                            <div>Date: {form.data.issued_on || '...'}</div>
                        </div>

                        <div className="mt-5 whitespace-pre-line text-sm leading-7 text-[var(--dashboard-heading)]">
                            {localizedBlock(
                                form.data.language_mode,
                                form.data.recipient_en,
                                form.data.recipient_hi,
                            ) || 'Recipient block'}
                        </div>

                        <div className="mt-4 text-sm font-semibold text-[var(--dashboard-heading)]">
                            Subject:{' '}
                            {localizedBlock(
                                form.data.language_mode,
                                form.data.subject_en,
                                form.data.subject_hi,
                            ) || 'Subject line'}
                        </div>

                        <div className="mt-6 min-h-44 whitespace-pre-line text-sm leading-7 text-[var(--dashboard-heading)]">
                            {localizedBlock(
                                form.data.language_mode,
                                form.data.content_en,
                                form.data.content_hi,
                            ) || 'Letter content preview'}
                        </div>

                        <div className="mt-8 flex justify-end">
                            <div className="max-w-sm whitespace-pre-line text-right text-sm leading-7 text-[var(--dashboard-heading)]">
                                {localizedBlock(
                                    form.data.language_mode,
                                    form.data.footer_en,
                                    form.data.footer_hi,
                                ) || 'Footer/signature preview'}
                            </div>
                        </div>
                    </div>
                </FormCard>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                        type="submit"
                        className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                        disabled={form.processing}
                    >
                        {method === 'patch' ? 'Update letter' : 'Create letter'}
                    </button>
                </div>
            </form>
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
    rows = 5,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    rows?: number;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <textarea
                className={inputClassName}
                rows={rows}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function SelectField({
    label,
    value,
    options,
    onChange,
    error,
}: {
    label: string;
    value: string;
    options: Array<{ value: string; label: string }>;
    onChange: (value: string) => void;
    error?: string;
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
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <InputError className="mt-2" message={error} />
        </div>
    );
}

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
