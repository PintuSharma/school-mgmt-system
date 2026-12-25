import { Link, router, useForm } from '@inertiajs/react';
import { BookmarkPlus, ImagePlus, Printer, RotateCcw, Save, X } from 'lucide-react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import RichTextEditor from '@/Components/OfficialLetters/RichTextEditor';
import SectionLanguageFields from '@/Components/OfficialLetters/SectionLanguageFields';
import TenantLayout from '@/Layouts/TenantLayout';
import {
    toKrutiDevCompatibility,
    transliterateHindiPhonetic,
} from '@/lib/hindi-input';
import {
    localizedBlock,
    previewHtml,
    resolveOfficialLetterPlaceholders,
    SAMPLE_OFFICE_ORDER_HINDI,
    stripHtml,
} from '@/lib/official-letter';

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
    templatesStoreUrl?: string;
    method?: 'post' | 'patch';
    supportsKrutiFont?: boolean;
};

const placeholderTokens = [
    { label: 'Date', value: '{{date}}' },
    { label: 'Subject', value: '{{subject}}' },
    { label: 'Recipient Name', value: '{{recipient_name}}' },
];

function formatDisplayDate(value?: string | null) {
    if (!value) {
        return '...';
    }

    const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (isoMatch) {
        return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }

    return value;
}

function previewSectionHtml({
    languageMode,
    englishValue,
    hindiValue,
    hindiKrutiValue,
    previewMode,
    context,
}: {
    languageMode: string;
    englishValue?: string;
    hindiValue?: string;
    hindiKrutiValue?: string;
    previewMode: 'unicode' | 'kruti';
    context: any;
}) {
    const useKruti = previewMode === 'kruti';
    const resolvedHindi = useKruti
        ? hindiKrutiValue || toKrutiDevCompatibility(hindiValue || '')
        : hindiValue;
    const resolved = localizedBlock(languageMode, englishValue, resolvedHindi);

    return previewHtml(resolveOfficialLetterPlaceholders(resolved, context));
}

export default function OfficialLetterForm({
    title,
    description,
    letter,
    templates,
    submitUrl,
    indexUrl,
    templatesStoreUrl,
    method = 'post',
    supportsKrutiFont = false,
}: Props) {
    const form = useForm<any>(letter);
    const hasLoadedDraftRef = React.useRef(false);
    const [previewMode, setPreviewMode] = React.useState<'unicode' | 'kruti'>(
        supportsKrutiFont &&
            (letter?.language_mode === 'hindi' ||
                letter?.language_mode === 'bilingual')
            ? 'kruti'
            : 'unicode',
    );
    const [showSaveTemplateBox, setShowSaveTemplateBox] = React.useState(false);
    const [newTemplateName, setNewTemplateName] = React.useState('');
    const [savingTemplate, setSavingTemplate] = React.useState(false);
    const isLanguageChosen =
        method === 'patch' ||
        ['english', 'hindi', 'bilingual'].includes(form.data.language_mode);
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
        if (
            typeof window === 'undefined' ||
            method !== 'post' ||
            hasLoadedDraftRef.current
        ) {
            return;
        }

        const savedDraft = window.localStorage.getItem(draftStorageKey);
        hasLoadedDraftRef.current = true;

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

    const applyTemplate = (
        templateId: string,
        applyMode: 'auto' | 'header_footer' | 'full' = 'auto',
    ) => {
        const nextTemplate =
            templates.find((template) => template.id === Number(templateId)) ??
            null;

        form.setData('template_id', nextTemplate?.id ?? null);

        if (!nextTemplate) {
            return;
        }

        if (
            nextTemplate.language_mode &&
            nextTemplate.language_mode !== 'bilingual'
        ) {
            form.setData('language_mode', nextTemplate.language_mode);
        }

        form.setData('header_en', nextTemplate.header_en ?? '');
        form.setData('header_hi', nextTemplate.header_hi ?? '');
        form.setData(
            'header_hi_kruti',
            nextTemplate.header_hi_kruti ||
                toKrutiDevCompatibility(nextTemplate.header_hi ?? ''),
        );
        form.setData('footer_en', nextTemplate.footer_en ?? '');
        form.setData('footer_hi', nextTemplate.footer_hi ?? '');
        form.setData(
            'footer_hi_kruti',
            nextTemplate.footer_hi_kruti ||
                toKrutiDevCompatibility(nextTemplate.footer_hi ?? ''),
        );

        const hasTemplateContent =
            stripHtml(nextTemplate.content_en) !== '' ||
            stripHtml(nextTemplate.content_hi) !== '';

        if (
            applyMode === 'full' ||
            (applyMode === 'auto' && hasTemplateContent)
        ) {
            form.setData('content_en', nextTemplate.content_en ?? '');
            form.setData('content_hi', nextTemplate.content_hi ?? '');
            form.setData(
                'content_hi_kruti',
                nextTemplate.content_hi_kruti ||
                    toKrutiDevCompatibility(nextTemplate.content_hi ?? ''),
            );
        }
    };

    const saveHeaderFooterTemplate = () => {
        const trimmedName = newTemplateName.trim();

        if (!trimmedName || !templatesStoreUrl) {
            return;
        }

        setSavingTemplate(true);
        router.post(
            templatesStoreUrl,
            {
                name: trimmedName,
                language_mode: form.data.language_mode || 'hindi',
                header_en: form.data.header_en || '',
                header_hi: form.data.header_hi || '',
                header_hi_kruti:
                    form.data.header_hi_kruti ||
                    toKrutiDevCompatibility(form.data.header_hi || ''),
                content_en: '',
                content_hi: '',
                content_hi_kruti: '',
                footer_en: form.data.footer_en || '',
                footer_hi: form.data.footer_hi || '',
                footer_hi_kruti:
                    form.data.footer_hi_kruti ||
                    toKrutiDevCompatibility(form.data.footer_hi || ''),
                stay_on_page: true,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setNewTemplateName('');
                    setShowSaveTemplateBox(false);
                },
                onFinish: () => setSavingTemplate(false),
            },
        );
    };

    const clearSavedDraft = () => {
        if (typeof window !== 'undefined') {
            window.localStorage.removeItem(draftStorageKey);
        }
    };

    const loadImageSample = () => {
        form.setData({
            ...form.data,
            ...SAMPLE_OFFICE_ORDER_HINDI,
            school_logo_url: null,
            logo_file: null,
            remove_logo: true,
            header_hi_kruti: toKrutiDevCompatibility(
                SAMPLE_OFFICE_ORDER_HINDI.header_hi,
            ),
            content_hi_kruti: toKrutiDevCompatibility(
                SAMPLE_OFFICE_ORDER_HINDI.content_hi,
            ),
            footer_hi_kruti: toKrutiDevCompatibility(
                SAMPLE_OFFICE_ORDER_HINDI.footer_hi,
            ),
        });

        if (supportsKrutiFont) {
            setPreviewMode('kruti');
        }
    };

    const [uploadedLogoPreview, setUploadedLogoPreview] = React.useState<
        string | null
    >(null);

    React.useEffect(() => {
        if (!(form.data.logo_file instanceof File)) {
            setUploadedLogoPreview(null);

            return;
        }

        const objectUrl = URL.createObjectURL(form.data.logo_file);
        setUploadedLogoPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [form.data.logo_file]);

    const logoPreviewUrl = form.data.remove_logo
        ? null
        : uploadedLogoPreview || form.data.school_logo_url || null;

    const sharedSectionProps = {
        placeholders: placeholderTokens,
        placeholderContext: form.data,
    };

    const hasRecipient =
        (showEnglishFields && stripHtml(form.data.recipient_en) !== '') ||
        (showHindiFields && stripHtml(form.data.recipient_hi) !== '');
    const hasSubject =
        (showEnglishFields && stripHtml(form.data.subject_en) !== '') ||
        (showHindiFields && stripHtml(form.data.subject_hi) !== '');
    const useKrutiPreview = previewMode === 'kruti';
    const refLabel = isHindiMode
        ? useKrutiPreview
            ? toKrutiDevCompatibility('क्रमांक.')
            : 'क्रमांक.'
        : isEnglishMode
          ? 'Ref:'
          : 'क्रमांक. / Ref:';
    const dateLabel = isHindiMode
        ? useKrutiPreview
            ? toKrutiDevCompatibility('दिनांक')
            : 'दिनांक'
        : isEnglishMode
          ? 'Date:'
          : 'दिनांक / Date:';
    const subjectLabel = isHindiMode
        ? useKrutiPreview
            ? toKrutiDevCompatibility('विषय :')
            : 'विषय :'
        : isEnglishMode
          ? 'Subject:'
          : 'विषय / Subject:';

    return (
        <div className="space-y-6">
            <div className="official-letter-print-hidden flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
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
                        forceFormData: true,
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
                                onClick={() => {
                                    setPreviewMode('unicode');
                                    form.setData('language_mode', 'english');
                                }}
                            />
                            <LanguageChoiceCard
                                title="Hindi"
                                body="Type in Google Hindi Input or Hinglish with automatic Kruti Dev 010 conversion and live preview."
                                badge="भाषा"
                                onClick={() => {
                                    if (supportsKrutiFont) {
                                        setPreviewMode('kruti');
                                    }

                                    form.setData('language_mode', 'hindi');
                                }}
                            />
                            <LanguageChoiceCard
                                title="English + Hindi"
                                body="Create one official letter with both language blocks and reusable header/footer templates."
                                badge="Both"
                                onClick={() =>
                                    form.setData('language_mode', 'bilingual')
                                }
                            />
                        </div>
                    </FormCard>
                ) : null}

                {isLanguageChosen ? (
                    <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
                        <div className="official-letter-print-hidden space-y-6 xl:col-span-7">
                            <FormCard
                                title="Letter Setup & Header/Footer Template"
                                description="Set the title, language, status, or apply a reusable Header & Footer template."
                            >
                                <div className="grid gap-4 md:grid-cols-2">
                                    <Field
                                        label="Internal title"
                                        value={form.data.title}
                                        onChange={(value) =>
                                            form.setData('title', value)
                                        }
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
                                            {
                                                value: 'published',
                                                label: 'Published',
                                            },
                                        ]}
                                        onChange={(value) =>
                                            form.setData('status', value)
                                        }
                                        error={form.errors.status}
                                    />

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                            Header / Footer / Format Template
                                        </label>
                                        <select
                                            className={inputClassName}
                                            value={form.data.template_id ?? ''}
                                            onChange={(event) =>
                                                applyTemplate(
                                                    event.target.value,
                                                    'auto',
                                                )
                                            }
                                        >
                                            <option value="">
                                                Custom letter
                                            </option>
                                            {templates.map((template) => {
                                                const isHeaderFooterOnly =
                                                    stripHtml(
                                                        template.content_en,
                                                    ) === '' &&
                                                    stripHtml(
                                                        template.content_hi,
                                                    ) === '';

                                                return (
                                                    <option
                                                        key={template.id}
                                                        value={template.id}
                                                    >
                                                        {template.name}
                                                        {isHeaderFooterOnly
                                                            ? ' (Header & Footer)'
                                                            : ''}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-4 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-3.5">
                                    {logoPreviewUrl ? (
                                        <img
                                            src={logoPreviewUrl}
                                            alt="Letter logo"
                                            className="h-12 w-12 rounded-lg border border-[var(--dashboard-line)] bg-white object-contain p-1"
                                        />
                                    ) : (
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-[var(--dashboard-line)] bg-white text-[10px] font-semibold text-[var(--dashboard-muted)]">
                                            No Logo
                                        </div>
                                    )}
                                    <div className="flex flex-1 flex-wrap items-center gap-2">
                                        <label className="inline-flex cursor-pointer items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] shadow-sm hover:bg-slate-50">
                                            <ImagePlus className="mr-1.5 size-3.5" />
                                            Upload Logo
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(event) => {
                                                    const file =
                                                        event.target.files?.[0] ??
                                                        null;

                                                    if (file) {
                                                        form.setData(
                                                            'logo_file',
                                                            file,
                                                        );
                                                        form.setData(
                                                            'remove_logo',
                                                            false,
                                                        );
                                                    }
                                                }}
                                            />
                                        </label>
                                        {logoPreviewUrl ? (
                                            <button
                                                type="button"
                                                className="inline-flex items-center justify-center rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                                onClick={() => {
                                                    form.setData(
                                                        'logo_file',
                                                        null,
                                                    );
                                                    form.setData(
                                                        'school_logo_url',
                                                        null,
                                                    );
                                                    form.setData(
                                                        'remove_logo',
                                                        true,
                                                    );
                                                }}
                                            >
                                                <X className="mr-1 size-3.5" />
                                                Remove Logo
                                            </button>
                                        ) : null}
                                    </div>
                                    <InputError
                                        message={form.errors.logo_file}
                                    />
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-3">
                                    {form.data.template_id ? (
                                        <button
                                            type="button"
                                            className="inline-flex items-center justify-center rounded-[14px] border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-800"
                                            onClick={() =>
                                                applyTemplate(
                                                    String(form.data.template_id),
                                                    'header_footer',
                                                )
                                            }
                                        >
                                            Re-apply Header &amp; Footer Only
                                        </button>
                                    ) : null}

                                    <button
                                        type="button"
                                        className="inline-flex items-center justify-center rounded-[14px] border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800"
                                        onClick={loadImageSample}
                                    >
                                        Load Image Format Sample
                                    </button>

                                    {templatesStoreUrl ? (
                                        <button
                                            type="button"
                                            className="inline-flex items-center justify-center rounded-[14px] border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-800"
                                            onClick={() =>
                                                setShowSaveTemplateBox(
                                                    (current) => !current,
                                                )
                                            }
                                        >
                                            <BookmarkPlus className="mr-2 size-4" />
                                            Save Header &amp; Footer as Template
                                        </button>
                                    ) : null}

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
                                        Draft auto-save active
                                    </div>
                                </div>

                                {showSaveTemplateBox && templatesStoreUrl ? (
                                    <div className="mt-4 flex flex-col gap-3 rounded-[16px] border border-violet-200 bg-violet-50/60 p-4 sm:flex-row sm:items-end">
                                        <div className="flex-1">
                                            <label className="mb-1.5 block text-xs font-semibold text-violet-900">
                                                New Header &amp; Footer Template Name
                                            </label>
                                            <input
                                                className={inputClassName}
                                                placeholder="e.g. Nagar Palika Mandar Letterhead"
                                                value={newTemplateName}
                                                onChange={(event) =>
                                                    setNewTemplateName(
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            disabled={
                                                savingTemplate ||
                                                !newTemplateName.trim()
                                            }
                                            className="inline-flex items-center justify-center rounded-[14px] bg-violet-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                                            onClick={saveHeaderFooterTemplate}
                                        >
                                            {savingTemplate
                                                ? 'Saving...'
                                                : 'Save Template'}
                                        </button>
                                    </div>
                                ) : null}
                            </FormCard>

                            <FormCard
                                title="Dispatch Details"
                                description="Reference No. (क्रमांक), Issue date (दिनांक), and optional Subject / Recipient."
                            >
                                <div className="grid gap-4 md:grid-cols-2">
                                    <Field
                                        label={
                                            isHindiMode
                                                ? 'क्रमांक / Reference No.'
                                                : 'Reference No.'
                                        }
                                        value={form.data.reference_no}
                                        onChange={(value) =>
                                            form.setData('reference_no', value)
                                        }
                                        error={form.errors.reference_no}
                                    />
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {isHindiMode
                                                ? 'दिनांक / Issue date'
                                                : 'Issue date'}
                                        </label>
                                        <input
                                            className={inputClassName}
                                            type="date"
                                            value={form.data.issued_on}
                                            onChange={(event) =>
                                                form.setData(
                                                    'issued_on',
                                                    event.target.value,
                                                )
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
                                                    ? 'Subject (English - optional)'
                                                    : 'Subject (optional)'
                                            }
                                            value={form.data.subject_en}
                                            onChange={(value) =>
                                                form.setData(
                                                    'subject_en',
                                                    value,
                                                )
                                            }
                                            error={form.errors.subject_en}
                                        />
                                    ) : null}
                                    {showHindiFields ? (
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {isBilingualMode
                                                    ? 'विषय (Hindi - optional)'
                                                    : 'विषय (optional)'}
                                            </label>
                                            <input
                                                className={inputClassName}
                                                placeholder="Type in Google Hindi or Hinglish + Space"
                                                value={form.data.subject_hi}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'subject_hi',
                                                        event.target.value,
                                                    )
                                                }
                                                onKeyDown={(event) => {
                                                    if (
                                                        event.key === ' ' &&
                                                        /[A-Za-z]+$/.test(
                                                            form.data
                                                                .subject_hi ||
                                                                '',
                                                        )
                                                    ) {
                                                        const updated = (
                                                            form.data
                                                                .subject_hi ||
                                                            ''
                                                        ).replace(
                                                            /([A-Za-z]+)$/,
                                                            (word: string) =>
                                                                transliterateHindiPhonetic(
                                                                    word,
                                                                ),
                                                        );
                                                        form.setData(
                                                            'subject_hi',
                                                            updated,
                                                        );
                                                    }
                                                }}
                                            />
                                            <InputError
                                                className="mt-2"
                                                message={form.errors.subject_hi}
                                            />
                                        </div>
                                    ) : null}
                                </div>
                                <div className="mt-4 space-y-4">
                                    {showEnglishFields ? (
                                        <SectionEditorOnly
                                            label={
                                                isBilingualMode
                                                    ? 'Recipient (English - optional)'
                                                    : 'Recipient (optional)'
                                            }
                                            value={form.data.recipient_en}
                                            onChange={(value) =>
                                                form.setData(
                                                    'recipient_en',
                                                    value,
                                                )
                                            }
                                            error={form.errors.recipient_en}
                                        />
                                    ) : null}
                                    {showHindiFields ? (
                                        <SectionEditorOnly
                                            label={
                                                isBilingualMode
                                                    ? 'प्राप्तकर्ता (Hindi - optional)'
                                                    : 'प्राप्तकर्ता (optional)'
                                            }
                                            value={form.data.recipient_hi}
                                            onChange={(value) =>
                                                form.setData(
                                                    'recipient_hi',
                                                    value,
                                                )
                                            }
                                            error={form.errors.recipient_hi}
                                            language="hindi"
                                        />
                                    ) : null}
                                </div>
                            </FormCard>

                            <FormCard
                                title="Header Section"
                                description="Set the office heading, email line, and address that appear at the top of the letter."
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
                                    rows={6}
                                    showEnglish={showEnglishFields}
                                    showHindi={showHindiFields}
                                    {...sharedSectionProps}
                                />
                            </FormCard>

                            <FormCard
                                title="Content Section"
                                description="Write the main order (e.g. ।।कार्यालय आदेश।।), notice, table, or circular content."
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
                                    rows={10}
                                    showEnglish={showEnglishFields}
                                    showHindi={showHindiFields}
                                    {...sharedSectionProps}
                                />
                            </FormCard>

                            <FormCard
                                title="Footer Section"
                                description="Signatory block, प्रतिलिपि (copy-to) list, and closing signature blocks."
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
                                    rows={8}
                                    showEnglish={showEnglishFields}
                                    showHindi={showHindiFields}
                                    {...sharedSectionProps}
                                />
                            </FormCard>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <button
                                    type="submit"
                                    className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                    disabled={form.processing}
                                >
                                    {method === 'patch'
                                        ? 'Update letter'
                                        : 'Create letter'}
                                </button>
                            </div>
                        </div>

                        <div className="xl:col-span-5 xl:sticky xl:top-4">
                            <FormCard
                                title="Live Letter Preview"
                                description="Updates automatically while you type."
                            >
                                <div className="official-letter-print-hidden mb-4 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex gap-2">
                                        <PreviewToggle
                                            active={previewMode === 'unicode'}
                                            onClick={() =>
                                                setPreviewMode('unicode')
                                            }
                                            label="Unicode"
                                        />
                                        <PreviewToggle
                                            active={previewMode === 'kruti'}
                                            onClick={() =>
                                                setPreviewMode('kruti')
                                            }
                                            label="Kruti Dev"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                                        onClick={() => window.print()}
                                    >
                                        <Printer className="mr-1.5 size-3.5" />
                                        Print
                                    </button>
                                </div>

                                <div className="official-letter-print-shell letter-rich rounded-[16px] border border-slate-300 bg-white p-6 text-slate-900 shadow-sm">
                                    {logoPreviewUrl ? (
                                        <div className="mb-2 text-center">
                                            <img
                                                src={logoPreviewUrl}
                                                alt="Logo"
                                                className="mx-auto h-14 w-14 object-contain"
                                            />
                                        </div>
                                    ) : null}
                                    <div
                                        className={`text-center text-base leading-snug text-slate-900 ${
                                            useKrutiPreview
                                                ? 'official-letter-kruti'
                                                : ''
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                previewSectionHtml({
                                                    languageMode:
                                                        form.data.language_mode,
                                                    englishValue:
                                                        form.data.header_en,
                                                    hindiValue:
                                                        form.data.header_hi,
                                                    hindiKrutiValue:
                                                        form.data
                                                            .header_hi_kruti,
                                                    previewMode,
                                                    context: form.data,
                                                }) || 'Letter header preview',
                                        }}
                                    />

                                    <div
                                        className={`official-letter-divider mt-4 flex items-start justify-between gap-4 pb-2 text-xs text-slate-900 ${
                                            useKrutiPreview && isHindiMode
                                                ? 'official-letter-kruti'
                                                : ''
                                        }`}
                                    >
                                        <div>
                                            {refLabel}{' '}
                                            {useKrutiPreview && isHindiMode
                                                ? toKrutiDevCompatibility(
                                                      form.data.reference_no ||
                                                          '...',
                                                  )
                                                : form.data.reference_no ||
                                                  '...'}
                                        </div>
                                        <div className="text-right">
                                            {dateLabel}{' '}
                                            {useKrutiPreview && isHindiMode
                                                ? toKrutiDevCompatibility(
                                                      formatDisplayDate(
                                                          form.data.issued_on,
                                                      ),
                                                  )
                                                : formatDisplayDate(
                                                      form.data.issued_on,
                                                  )}
                                        </div>
                                    </div>

                                    {hasRecipient ? (
                                        <div
                                            className={`mt-4 text-xs leading-6 text-slate-900 ${
                                                useKrutiPreview
                                                    ? 'official-letter-kruti'
                                                    : ''
                                            }`}
                                            dangerouslySetInnerHTML={{
                                                __html: previewHtml(
                                                    resolveOfficialLetterPlaceholders(
                                                        localizedBlock(
                                                            form.data
                                                                .language_mode,
                                                            form.data
                                                                .recipient_en,
                                                            useKrutiPreview
                                                                ? toKrutiDevCompatibility(
                                                                      form.data
                                                                          .recipient_hi ||
                                                                          '',
                                                                  )
                                                                : form.data
                                                                      .recipient_hi,
                                                        ),
                                                        form.data,
                                                    ),
                                                ),
                                            }}
                                        />
                                    ) : null}

                                    {hasSubject ? (
                                        <div
                                            className={`mt-3 text-xs font-semibold text-slate-900 ${
                                                useKrutiPreview
                                                    ? 'official-letter-kruti'
                                                    : ''
                                            }`}
                                        >
                                            <span>{subjectLabel} </span>
                                            <span
                                                dangerouslySetInnerHTML={{
                                                    __html: previewHtml(
                                                        resolveOfficialLetterPlaceholders(
                                                            localizedBlock(
                                                                form.data
                                                                    .language_mode,
                                                                form.data
                                                                    .subject_en,
                                                                useKrutiPreview
                                                                    ? toKrutiDevCompatibility(
                                                                          form
                                                                              .data
                                                                              .subject_hi ||
                                                                              '',
                                                                      )
                                                                    : form.data
                                                                          .subject_hi,
                                                            ),
                                                            form.data,
                                                        ),
                                                    ),
                                                }}
                                            />
                                        </div>
                                    ) : null}

                                    <div
                                        className={`mt-4 min-h-36 text-xs leading-6 text-slate-900 ${
                                            useKrutiPreview
                                                ? 'official-letter-kruti'
                                                : ''
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                previewSectionHtml({
                                                    languageMode:
                                                        form.data.language_mode,
                                                    englishValue:
                                                        form.data.content_en,
                                                    hindiValue:
                                                        form.data.content_hi,
                                                    hindiKrutiValue:
                                                        form.data
                                                            .content_hi_kruti,
                                                    previewMode,
                                                    context: form.data,
                                                }) || 'Letter content preview',
                                        }}
                                    />

                                    <div
                                        className={`mt-6 w-full text-xs leading-6 text-slate-900 ${
                                            useKrutiPreview
                                                ? 'official-letter-kruti'
                                                : ''
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                previewSectionHtml({
                                                    languageMode:
                                                        form.data.language_mode,
                                                    englishValue:
                                                        form.data.footer_en,
                                                    hindiValue:
                                                        form.data.footer_hi,
                                                    hindiKrutiValue:
                                                        form.data
                                                            .footer_hi_kruti,
                                                    previewMode,
                                                    context: form.data,
                                                }) || 'Footer/signature preview',
                                        }}
                                    />
                                </div>

                                <div className="official-letter-print-hidden mt-3 text-[11px] text-[var(--dashboard-muted)]">
                                    {supportsKrutiFont
                                        ? 'Kruti Dev 010 font loaded for live preview & PDF export.'
                                        : 'Add KrutiDev010.ttf to public/fonts for exact browser/PDF glyph rendering.'}
                                </div>
                            </FormCard>
                        </div>
                    </div>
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
