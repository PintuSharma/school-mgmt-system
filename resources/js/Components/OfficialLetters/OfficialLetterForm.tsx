import FormCard from '@/Components/FormCard';
import RichTextEditor from '@/Components/OfficialLetters/RichTextEditor';
import SectionLanguageFields from '@/Components/OfficialLetters/SectionLanguageFields';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { toKrutiDevCompatibility } from '@/lib/hindi-input';
import {
    localizedBlock,
    previewHtml,
    resolveOfficialLetterPlaceholders,
} from '@/lib/official-letter';
import { Link, useForm } from '@inertiajs/react';
import { Printer, RotateCcw, Save } from 'lucide-react';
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
    supportsKrutiFont?: boolean;
};

const placeholderTokens = [
    { label: 'Date', value: '{{date}}' },
    { label: 'Subject', value: '{{subject}}' },
    { label: 'Recipient Name', value: '{{recipient_name}}' },
];

type SectionKey = 'header' | 'content' | 'footer';

function previewSectionHtml({
    section,
    languageMode,
    englishValue,
    hindiValue,
    hindiKrutiValue,
    previewMode,
    context,
}: {
    section: SectionKey;
    languageMode: string;
    englishValue?: string;
    hindiValue?: string;
    hindiKrutiValue?: string;
    previewMode: 'unicode' | 'kruti';
    context: any;
}) {
    const useKruti = previewMode === 'kruti';
    const resolved = localizedBlock(
        languageMode,
        englishValue,
        useKruti ? hindiKrutiValue || hindiValue : hindiValue,
    );

    return previewHtml(resolveOfficialLetterPlaceholders(resolved, context));
}

export default function OfficialLetterForm({
    title,
    description,
    letter,
    templates,
    submitUrl,
    indexUrl,
    method = 'post',
    supportsKrutiFont = false,
}: Props) {
    const form = useForm<any>(letter);
    const [previewMode, setPreviewMode] = React.useState<'unicode' | 'kruti'>(
        'unicode',
    );
    const isLanguageChosen =
        method === 'patch'
        || ['english', 'hindi', 'bilingual'].includes(form.data.language_mode);
    const isHindiMode = form.data.language_mode === 'hindi';
    const isEnglishMode = form.data.language_mode === 'english';
    const isBilingualMode = form.data.language_mode === 'bilingual';
    const showEnglishFields = isEnglishMode || isBilingualMode;
    const showHindiFields = isHindiMode || isBilingualMode;
    const draftStorageKey = React.useMemo(
        () =>
            `official-letter-draft:${method}:${form.data.id ?? 'new'}:${
                typeof window === 'undefined' ? 'server' : window.location.pathname
            }`,
        [form.data.id, method],
    );

    React.useEffect(() => {
        if (typeof window === 'undefined' || method !== 'post') {
            return;
        }

        const savedDraft = window.localStorage.getItem(draftStorageKey);

        if (!savedDraft) {
            return;
        }

        try {
            const parsedDraft = JSON.parse(savedDraft);
            form.setData({
                ...form.data,
                ...parsedDraft,
            });
        } catch {
            window.localStorage.removeItem(draftStorageKey);
        }
    }, [draftStorageKey, form, method]);

    React.useEffect(() => {
        if (typeof window === 'undefined' || !isLanguageChosen) {
            return;
        }

        const timeout = window.setTimeout(() => {
            window.localStorage.setItem(
                draftStorageKey,
                JSON.stringify(form.data),
            );
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [draftStorageKey, form.data, isLanguageChosen]);

    const applyTemplate = (templateId: string) => {
        const nextTemplate =
            templates.find((template) => template.id === Number(templateId)) ??
            null;

        form.setData({
            ...form.data,
            template_id: nextTemplate?.id ?? null,
            language_mode:
                nextTemplate?.language_mode === 'bilingual'
                    ? form.data.language_mode
                    : (nextTemplate?.language_mode ?? form.data.language_mode),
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

    const applyTemplateSection = (section: SectionKey, templateId: string) => {
        const template = templates.find(
            (item) => item.id === Number(templateId),
        );

        if (!template) {
            return;
        }

        form.setData({
            ...form.data,
            [`${section}_en`]: template[`${section}_en` as keyof Template],
            [`${section}_hi`]: template[`${section}_hi` as keyof Template],
            [`${section}_hi_kruti`]:
                template[`${section}_hi_kruti` as keyof Template],
        });
    };

    const clearSavedDraft = () => {
        if (typeof window !== 'undefined') {
            window.localStorage.removeItem(draftStorageKey);
        }
    };

    const sharedSectionProps = {
        placeholders: placeholderTokens,
        placeholderContext: form.data,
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

                    const submitOptions = {
                        onSuccess: () => clearSavedDraft(),
                    };

                    if (method === 'patch') {
                        form.transform((data) => ({ ...data, _method: 'patch' }));
                        form.post(submitUrl, submitOptions);

                        return;
                    }

                    form.post(submitUrl, submitOptions);
                }}
            >
                {!isLanguageChosen ? (
                    <FormCard
                        title="Choose Language First"
                        description="Pick the language for this letter before opening the editor."
                    >
                        <div className="grid gap-4 md:grid-cols-3">
                            <LanguageChoiceCard
                                title="English"
                                body="Open the letter form with English subject, recipient, header, content, and footer editors."
                                badge="Language"
                                onClick={() =>
                                    form.setData('language_mode', 'english')
                                }
                            />
                            <LanguageChoiceCard
                                title="Hindi"
                                body="Open the letter form with Hindi-focused editors, Hinglish typing, and Kruti conversion preview."
                                badge="भाषा"
                                onClick={() => form.setData('language_mode', 'hindi')}
                            />
                            <LanguageChoiceCard
                                title="English + Hindi"
                                body="Create one official letter with both language blocks and reusable section templates."
                                badge="Both"
                                onClick={() =>
                                    form.setData('language_mode', 'bilingual')
                                }
                            />
                        </div>
                    </FormCard>
                ) : null}

                {isLanguageChosen ? (
                    <>
                        <FormCard
                            title="Letter Setup"
                            description="Set the internal title, selected language, status, and reusable format."
                        >
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                <Field
                                    label="Internal title"
                                    value={form.data.title}
                                    onChange={(value) => form.setData('title', value)}
                                    error={form.errors.title}
                                />

                                <SelectField
                                    label="Language"
                                    value={form.data.language_mode}
                                    options={[
                                        { value: 'english', label: 'English' },
                                        { value: 'hindi', label: 'Hindi' },
                                        {
                                            value: 'bilingual',
                                            label: 'English + Hindi',
                                        },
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
                                        Official format template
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
                            <div className="mt-4 flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    className="inline-flex items-center justify-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-heading)]"
                                    onClick={clearSavedDraft}
                                >
                                    <RotateCcw className="mr-2 size-4" />
                                    Clear auto-saved draft
                                </button>
                                <div className="inline-flex items-center rounded-[14px] border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
                                    <Save className="mr-2 size-4" />
                                    Draft auto-save is active in this browser
                                </div>
                            </div>
                        </FormCard>

                        <FormCard
                            title="Dispatch Details"
                            description="These fields appear in the official letter meta row and subject block."
                        >
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
                                {showEnglishFields ? (
                                    <Field
                                        label={
                                            isBilingualMode
                                                ? 'Subject (English)'
                                                : 'Subject'
                                        }
                                        value={form.data.subject_en}
                                        onChange={(value) =>
                                            form.setData('subject_en', value)
                                        }
                                        error={form.errors.subject_en}
                                    />
                                ) : null}
                                {showHindiFields ? (
                                    <Field
                                        label={
                                            isBilingualMode
                                                ? 'विषय (Hindi)'
                                                : 'विषय'
                                        }
                                        value={form.data.subject_hi}
                                        onChange={(value) =>
                                            form.setData('subject_hi', value)
                                        }
                                        error={form.errors.subject_hi}
                                    />
                                ) : null}
                            </div>
                            <div className="mt-4">
                                {showEnglishFields ? (
                                    <SectionEditorOnly
                                        label={
                                            isBilingualMode
                                                ? 'Recipient (English)'
                                                : 'Recipient'
                                        }
                                        value={form.data.recipient_en}
                                        onChange={(value) =>
                                            form.setData('recipient_en', value)
                                        }
                                        error={form.errors.recipient_en}
                                    />
                                ) : null}
                                {showHindiFields ? (
                                    <SectionEditorOnly
                                        label={
                                            isBilingualMode
                                                ? 'प्राप्तकर्ता (Hindi)'
                                                : 'प्राप्तकर्ता'
                                        }
                                        value={form.data.recipient_hi}
                                        onChange={(value) =>
                                            form.setData('recipient_hi', value)
                                        }
                                        error={form.errors.recipient_hi}
                                        language="hindi"
                                    />
                                ) : null}
                            </div>
                        </FormCard>

                        <FormCard
                            title="Header Section"
                            description="Set the office heading or fixed opening block that should appear above the letter body."
                        >
                            <SectionTemplatePicker
                                templates={templates}
                                section="header"
                                onApply={applyTemplateSection}
                            />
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
                                rows={8}
                                showEnglish={showEnglishFields}
                                showHindi={showHindiFields}
                                {...sharedSectionProps}
                            />
                        </FormCard>

                        <FormCard
                            title="Content Section"
                            description="Write the main order, notice, appointment, or circular content here."
                        >
                            <SectionTemplatePicker
                                templates={templates}
                                section="content"
                                onApply={applyTemplateSection}
                            />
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
                                rows={10}
                                showEnglish={showEnglishFields}
                                showHindi={showHindiFields}
                                {...sharedSectionProps}
                            />
                        </FormCard>

                        <FormCard
                            title="Footer Section"
                            description="Use this for signatory details, endorsement, copy-to, and closing blocks."
                        >
                            <SectionTemplatePicker
                                templates={templates}
                                section="footer"
                                onApply={applyTemplateSection}
                            />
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
                                rows={8}
                                showEnglish={showEnglishFields}
                                showHindi={showHindiFields}
                                {...sharedSectionProps}
                            />
                        </FormCard>

                        <FormCard
                            title="Live Preview"
                            description="Switch between Unicode and Kruti Dev preview while drafting. Print uses this same layout."
                        >
                            <div className="official-letter-print-hidden mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex gap-2">
                                    <PreviewToggle
                                        active={previewMode === 'unicode'}
                                        onClick={() => setPreviewMode('unicode')}
                                        label="Unicode Preview"
                                    />
                                    <PreviewToggle
                                        active={previewMode === 'kruti'}
                                        onClick={() => setPreviewMode('kruti')}
                                        label="Kruti Preview"
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        className="inline-flex items-center justify-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-heading)]"
                                        onClick={() => window.print()}
                                    >
                                        <Printer className="mr-2 size-4" />
                                        Print preview
                                    </button>
                                    <div className="text-xs text-[var(--dashboard-muted)]">
                                        {supportsKrutiFont
                                            ? 'Kruti font asset detected for exact preview/export.'
                                            : 'Kruti encoding preview is ready. Add a Kruti Dev font file to enable exact browser/PDF glyph rendering.'}
                                    </div>
                                </div>
                            </div>

                            <div className="official-letter-print-shell letter-rich rounded-[24px] border border-[var(--dashboard-line)] bg-white p-6 shadow-sm">
                                <div className="text-center">
                                    <div
                                        className={`text-lg font-bold text-[var(--dashboard-heading)] ${
                                            previewMode === 'kruti'
                                                ? 'official-letter-kruti'
                                                : ''
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                previewSectionHtml({
                                                    section: 'header',
                                                    languageMode:
                                                        form.data.language_mode,
                                                    englishValue: form.data.header_en,
                                                    hindiValue: form.data.header_hi,
                                                    hindiKrutiValue:
                                                        form.data.header_hi_kruti,
                                                    previewMode,
                                                    context: form.data,
                                                }) || 'Letter header preview',
                                        }}
                                    />
                                </div>

                                <div className="mt-6 flex items-start justify-between gap-6 text-sm text-[var(--dashboard-muted)]">
                                    <div>Ref: {form.data.reference_no || '...'}</div>
                                    <div>Date: {form.data.issued_on || '...'}</div>
                                </div>

                                <div
                                    className={`mt-5 text-sm leading-7 text-[var(--dashboard-heading)] ${
                                        previewMode === 'kruti'
                                            ? 'official-letter-kruti'
                                            : ''
                                    }`}
                                    dangerouslySetInnerHTML={{
                                        __html:
                                            previewHtml(
                                                resolveOfficialLetterPlaceholders(
                                                    localizedBlock(
                                                        form.data.language_mode,
                                                        form.data.recipient_en,
                                                        previewMode === 'kruti'
                                                            ? toKrutiDevCompatibility(
                                                                  form.data.recipient_hi,
                                                              )
                                                            : form.data.recipient_hi,
                                                    ),
                                                    form.data,
                                                ),
                                            ) || 'Recipient block',
                                    }}
                                />

                                <div className="mt-4 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Subject:
                                    <div
                                        className={`mt-2 ${
                                            previewMode === 'kruti'
                                                ? 'official-letter-kruti'
                                                : ''
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                previewHtml(
                                                    resolveOfficialLetterPlaceholders(
                                                        localizedBlock(
                                                            form.data.language_mode,
                                                            form.data.subject_en,
                                                            previewMode === 'kruti'
                                                                ? toKrutiDevCompatibility(
                                                                      form.data.subject_hi,
                                                                  )
                                                                : form.data.subject_hi,
                                                        ),
                                                        form.data,
                                                    ),
                                                ) || 'Subject line',
                                        }}
                                    />
                                </div>

                                <div
                                    className={`mt-6 min-h-44 text-sm leading-7 text-[var(--dashboard-heading)] ${
                                        previewMode === 'kruti'
                                            ? 'official-letter-kruti'
                                            : ''
                                    }`}
                                    dangerouslySetInnerHTML={{
                                        __html:
                                            previewSectionHtml({
                                                section: 'content',
                                                languageMode:
                                                    form.data.language_mode,
                                                englishValue: form.data.content_en,
                                                hindiValue: form.data.content_hi,
                                                hindiKrutiValue:
                                                    form.data.content_hi_kruti,
                                                previewMode,
                                                context: form.data,
                                            }) || 'Letter content preview',
                                    }}
                                />

                                <div className="mt-8 flex justify-end">
                                    <div
                                        className={`max-w-sm text-right text-sm leading-7 text-[var(--dashboard-heading)] ${
                                            previewMode === 'kruti'
                                                ? 'official-letter-kruti'
                                                : ''
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                previewSectionHtml({
                                                    section: 'footer',
                                                    languageMode:
                                                        form.data.language_mode,
                                                    englishValue: form.data.footer_en,
                                                    hindiValue: form.data.footer_hi,
                                                    hindiKrutiValue:
                                                        form.data.footer_hi_kruti,
                                                    previewMode,
                                                    context: form.data,
                                                }) || 'Footer/signature preview',
                                        }}
                                    />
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
                    </>
                ) : null}
            </form>
        </div>
    );
}

function LanguageChoiceCard({
    title,
    body,
    badge,
    onClick,
}: {
    title: string;
    body: string;
    badge: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            className="rounded-[22px] border border-[var(--dashboard-line)] bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5"
            onClick={onClick}
        >
            <div className="text-xs font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                {badge}
            </div>
            <div className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                {title}
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                {body}
            </p>
        </button>
    );
}

function SectionTemplatePicker({
    templates,
    section,
    onApply,
}: {
    templates: Template[];
    section: SectionKey;
    onApply: (section: SectionKey, templateId: string) => void;
}) {
    return (
        <div className="mb-5">
            <label className="mb-2 block text-xs font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                Apply {section} from saved template
            </label>
            <select
                className={`${inputClassName} max-w-md`}
                defaultValue=""
                onChange={(event) => {
                    if (event.target.value) {
                        onApply(section, event.target.value);
                        event.target.value = '';
                    }
                }}
            >
                <option value="">Select template</option>
                {templates.map((template) => (
                    <option key={`${section}-${template.id}`} value={template.id}>
                        {template.name}
                    </option>
                ))}
            </select>
        </div>
    );
}

function SectionEditorOnly({
    label,
    value,
    onChange,
    error,
    language = 'english',
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    language?: 'english' | 'hindi';
}) {
    return (
        <RichTextEditor
            label={label}
            value={value}
            onChange={onChange}
            error={error}
            minHeightClassName="min-h-[140px]"
            language={language}
            placeholders={placeholderTokens}
        />
    );
}

function PreviewToggle({
    active,
    onClick,
    label,
}: {
    active: boolean;
    onClick: () => void;
    label: string;
}) {
    return (
        <button
            type="button"
            className={`rounded-[14px] px-4 py-2.5 text-sm font-semibold ${
                active
                    ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]'
                    : 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]'
            }`}
            onClick={onClick}
        >
            {label}
        </button>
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
