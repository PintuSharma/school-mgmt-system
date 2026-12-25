import { Link, router, useForm } from '@inertiajs/react';
import {
    BookCopy,
    Download,
    Eye,
    FilePenLine,
    Pencil,
    Plus,
    Trash2,
} from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import SectionLanguageFields from '@/Components/OfficialLetters/SectionLanguageFields';
import TenantLayout from '@/Layouts/TenantLayout';

type LetterRow = {
    id: number;
    title: string;
    language_mode: string;
    status: string;
    reference_no: string | null;
    issued_on: string | null;
    subject: string | null;
    template_name: string | null;
    show_url: string;
    edit_url: string | null;
    delete_url: string | null;
    pdf_url: string;
};

type TemplateRow = {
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
    edit_url: string;
    delete_url: string;
};

type Props = {
    letters: {
        data: LetterRow[];
        total: number;
    };
    templates: TemplateRow[];
    can_manage: boolean;
    routes: {
        create: string | null;
        templates_store: string | null;
    };
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

function labelize(value: string) {
    return value
        .replaceAll('-', ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function blankTemplate() {
    return {
        id: null,
        name: '',
        language_mode: 'bilingual',
        header_en: '',
        header_hi: '',
        header_hi_kruti: '',
        content_en: '',
        content_hi: '',
        content_hi_kruti: '',
        footer_en: '',
        footer_hi: '',
        footer_hi_kruti: '',
    };
}

export default function OfficialLettersIndex({
    letters,
    templates,
    can_manage,
    routes,
}: Props) {
    const templateForm = useForm<any>(blankTemplate());

    const startEdit = (template: TemplateRow) => {
        templateForm.setData({
            id: template.id,
            name: template.name,
            language_mode: template.language_mode,
            header_en: template.header_en,
            header_hi: template.header_hi,
            header_hi_kruti: template.header_hi_kruti,
            content_en: template.content_en,
            content_hi: template.content_hi,
            content_hi_kruti: template.content_hi_kruti,
            footer_en: template.footer_en,
            footer_hi: template.footer_hi,
            footer_hi_kruti: template.footer_hi_kruti,
        });
    };

    const currentTemplate = templates.find(
        (template) => template.id === templateForm.data.id,
    );

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Official Letter Writing"
                subtitle="Create school office orders, notices, appointments, and circulars with reusable header/content/footer sections in English and Hindi."
                action={
                    can_manage && routes.create ? (
                        <Link
                            href={routes.create}
                            className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg sm:w-auto"
                        >
                            <Plus className="mr-2 size-4" />
                            Create letter
                        </Link>
                    ) : null
                }
            >
                <div className="grid gap-4 md:grid-cols-3">
                    <MetricCard
                        label="Letters"
                        value={letters.total}
                        helper="Saved official letters available for preview, editing, and PDF export."
                        accent="bg-gradient-to-br from-sky-500 to-cyan-500"
                        icon={FilePenLine}
                    />
                    <MetricCard
                        label="Templates"
                        value={templates.length}
                        helper="Reusable section sets for school office header, body, and signature blocks."
                        accent="bg-gradient-to-br from-emerald-500 to-teal-500"
                        icon={BookCopy}
                    />
                    <MetricCard
                        label="Published"
                        value={
                            letters.data.filter(
                                (letter) => letter.status === 'published',
                            ).length
                        }
                        helper="Published letters in the current page of results."
                        accent="bg-gradient-to-br from-amber-500 to-orange-500"
                        icon={Download}
                    />
                </div>
            </DashboardSection>

            <DashboardSection
                title="Letters"
                subtitle={`${letters.total} official letter${letters.total === 1 ? '' : 's'} currently saved for this school.`}
            >
                <DataTable
                    ajaxUrl={window.location.pathname}
                    defaultPageLength={25}
                    columns={[
                        { label: 'Title', key: 'title' },
                        {
                            label: 'Reference',
                            key: 'reference_no',
                            render: (letter: LetterRow) =>
                                letter.reference_no || 'Not set',
                        },
                        {
                            label: 'Language',
                            key: 'language_mode',
                            render: (letter: LetterRow) =>
                                labelize(letter.language_mode),
                        },
                        {
                            label: 'Template',
                            key: 'template_name',
                            orderable: false,
                            render: (letter: LetterRow) =>
                                letter.template_name || 'Custom',
                        },
                        {
                            label: 'Issued',
                            key: 'issued_on',
                            render: (letter: LetterRow) =>
                                letter.issued_on || 'Draft',
                        },
                        {
                            label: 'Actions',
                            key: 'show_url',
                            orderable: false,
                            searchable: false,
                            render: (letter: LetterRow) => (
                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href={letter.show_url}
                                        className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                    >
                                        <Eye className="mr-1 size-3.5" />
                                        Open
                                    </Link>
                                    {letter.edit_url ? (
                                        <Link
                                            href={letter.edit_url}
                                            className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                        >
                                            <Pencil className="mr-1 size-3.5" />
                                            Edit
                                        </Link>
                                    ) : null}
                                    <a
                                        href={letter.pdf_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center rounded-[12px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 no-underline"
                                    >
                                        <Download className="mr-1 size-3.5" />
                                        PDF
                                    </a>
                                    {letter.delete_url ? (
                                        <button
                                            type="button"
                                            className="inline-flex items-center rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                            onClick={() => {
                                                if (
                                                    window.confirm(
                                                        'Delete this official letter?',
                                                    )
                                                ) {
                                                    const deleteUrl =
                                                        letter.delete_url;

                                                    if (deleteUrl) {
                                                        router.delete(
                                                            deleteUrl,
                                                        );
                                                    }
                                                }
                                            }}
                                        >
                                            <Trash2 className="mr-1 size-3.5" />
                                            Delete
                                        </button>
                                    ) : null}
                                </div>
                            ),
                        },
                    ]}
                    rows={letters.data}
                />
            </DashboardSection>

            {can_manage && routes.templates_store ? (
                <DashboardSection
                    title="Reusable Sections"
                    subtitle="Save common official letter header/content/footer blocks so the school office can reuse them across future letters."
                >
                    <div className="space-y-6">
                        <FormCard
                            title={
                                templateForm.data.id
                                    ? 'Edit reusable template'
                                    : 'Create reusable template'
                            }
                            description="Keep recurring office order content ready for quick reuse by teachers, clerks, and admin staff."
                        >
                            <form
                                className="space-y-6"
                                onSubmit={(event) => {
                                    event.preventDefault();

                                    if (
                                        templateForm.data.id &&
                                        currentTemplate?.edit_url
                                    ) {
                                        const editUrl =
                                            currentTemplate.edit_url;

                                        templateForm.transform((data) => ({
                                            ...data,
                                            _method: 'patch',
                                        }));
                                        templateForm.post(editUrl, {
                                            preserveScroll: true,
                                            onSuccess: () =>
                                                templateForm.reset(
                                                    ...Object.keys(
                                                        blankTemplate(),
                                                    ),
                                                ),
                                        });

                                        return;
                                    }

                                    const templatesStoreUrl =
                                        routes.templates_store;

                                    if (!templatesStoreUrl) {
                                        return;
                                    }

                                    templateForm.post(templatesStoreUrl, {
                                        preserveScroll: true,
                                        onSuccess: () =>
                                            templateForm.reset(
                                                ...Object.keys(blankTemplate()),
                                            ),
                                    });
                                }}
                            >
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                            Template name
                                        </label>
                                        <input
                                            className={inputClassName}
                                            value={templateForm.data.name}
                                            onChange={(event) =>
                                                templateForm.setData(
                                                    'name',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={templateForm.errors.name}
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                            Language
                                        </label>
                                        <select
                                            className={inputClassName}
                                            value={
                                                templateForm.data.language_mode
                                            }
                                            onChange={(event) =>
                                                templateForm.setData(
                                                    'language_mode',
                                                    event.target.value,
                                                )
                                            }
                                        >
                                            <option value="bilingual">
                                                Bilingual
                                            </option>
                                            <option value="english">
                                                English
                                            </option>
                                            <option value="hindi">Hindi</option>
                                        </select>
                                        <InputError
                                            className="mt-2"
                                            message={
                                                templateForm.errors
                                                    .language_mode
                                            }
                                        />
                                    </div>
                                </div>

                                <SectionLanguageFields
                                    label="Header"
                                    englishValue={templateForm.data.header_en}
                                    hindiValue={templateForm.data.header_hi}
                                    krutiValue={
                                        templateForm.data.header_hi_kruti
                                    }
                                    englishError={templateForm.errors.header_en}
                                    hindiError={templateForm.errors.header_hi}
                                    krutiError={
                                        templateForm.errors.header_hi_kruti
                                    }
                                    showEnglish={
                                        templateForm.data.language_mode ===
                                            'english' ||
                                        templateForm.data.language_mode ===
                                            'bilingual'
                                    }
                                    showHindi={
                                        templateForm.data.language_mode ===
                                            'hindi' ||
                                        templateForm.data.language_mode ===
                                            'bilingual'
                                    }
                                    onEnglishChange={(value) =>
                                        templateForm.setData('header_en', value)
                                    }
                                    onHindiChange={(value) =>
                                        templateForm.setData('header_hi', value)
                                    }
                                    onKrutiChange={(value) =>
                                        templateForm.setData(
                                            'header_hi_kruti',
                                            value,
                                        )
                                    }
                                />

                                <SectionLanguageFields
                                    label="Content (Optional — leave blank for Header & Footer template)"
                                    englishValue={templateForm.data.content_en}
                                    hindiValue={templateForm.data.content_hi}
                                    krutiValue={
                                        templateForm.data.content_hi_kruti
                                    }
                                    englishError={
                                        templateForm.errors.content_en
                                    }
                                    hindiError={templateForm.errors.content_hi}
                                    krutiError={
                                        templateForm.errors.content_hi_kruti
                                    }
                                    showEnglish={
                                        templateForm.data.language_mode ===
                                            'english' ||
                                        templateForm.data.language_mode ===
                                            'bilingual'
                                    }
                                    showHindi={
                                        templateForm.data.language_mode ===
                                            'hindi' ||
                                        templateForm.data.language_mode ===
                                            'bilingual'
                                    }
                                    onEnglishChange={(value) =>
                                        templateForm.setData(
                                            'content_en',
                                            value,
                                        )
                                    }
                                    onHindiChange={(value) =>
                                        templateForm.setData(
                                            'content_hi',
                                            value,
                                        )
                                    }
                                    onKrutiChange={(value) =>
                                        templateForm.setData(
                                            'content_hi_kruti',
                                            value,
                                        )
                                    }
                                    rows={7}
                                />

                                <SectionLanguageFields
                                    label="Footer"
                                    englishValue={templateForm.data.footer_en}
                                    hindiValue={templateForm.data.footer_hi}
                                    krutiValue={
                                        templateForm.data.footer_hi_kruti
                                    }
                                    englishError={templateForm.errors.footer_en}
                                    hindiError={templateForm.errors.footer_hi}
                                    krutiError={
                                        templateForm.errors.footer_hi_kruti
                                    }
                                    showEnglish={
                                        templateForm.data.language_mode ===
                                            'english' ||
                                        templateForm.data.language_mode ===
                                            'bilingual'
                                    }
                                    showHindi={
                                        templateForm.data.language_mode ===
                                            'hindi' ||
                                        templateForm.data.language_mode ===
                                            'bilingual'
                                    }
                                    onEnglishChange={(value) =>
                                        templateForm.setData('footer_en', value)
                                    }
                                    onHindiChange={(value) =>
                                        templateForm.setData('footer_hi', value)
                                    }
                                    onKrutiChange={(value) =>
                                        templateForm.setData(
                                            'footer_hi_kruti',
                                            value,
                                        )
                                    }
                                />

                                <div className="flex flex-wrap gap-3">
                                    <button
                                        type="submit"
                                        className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                        disabled={templateForm.processing}
                                    >
                                        {templateForm.data.id
                                            ? 'Update template'
                                            : 'Save template'}
                                    </button>
                                    <button
                                        type="button"
                                        className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                                        onClick={() =>
                                            templateForm.setData(
                                                blankTemplate(),
                                            )
                                        }
                                    >
                                        Reset
                                    </button>
                                </div>
                            </form>
                        </FormCard>

                        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                            {templates.map((template) => (
                                <div
                                    key={template.id}
                                    className="rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-5 shadow-[var(--dashboard-shadow)]"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                                {template.name}
                                            </div>
                                            <div className="mt-1 text-xs font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                                {labelize(
                                                    template.language_mode,
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                                                onClick={() =>
                                                    startEdit(template)
                                                }
                                            >
                                                <Pencil className="mr-1 size-3.5" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="inline-flex items-center rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                                onClick={() => {
                                                    if (
                                                        window.confirm(
                                                            'Delete this reusable template?',
                                                        )
                                                    ) {
                                                        router.delete(
                                                            template.delete_url,
                                                        );
                                                    }
                                                }}
                                            >
                                                <Trash2 className="mr-1 size-3.5" />
                                                Delete
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-4 space-y-3 text-sm leading-6 text-[var(--dashboard-muted)]">
                                        <TemplatePreview
                                            title="Header"
                                            value={
                                                template.header_hi ||
                                                template.header_en
                                            }
                                        />
                                        <TemplatePreview
                                            title="Content"
                                            value={
                                                template.content_hi ||
                                                template.content_en
                                            }
                                        />
                                        <TemplatePreview
                                            title="Footer"
                                            value={
                                                template.footer_hi ||
                                                template.footer_en
                                            }
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </DashboardSection>
            ) : null}
        </div>
    );
}

function TemplatePreview({ title, value }: { title: string; value: string }) {
    return (
        <div>
            <div className="text-xs font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                {title}
            </div>
            <div className="mt-1 line-clamp-3 whitespace-pre-line text-[var(--dashboard-heading)]">
                {value || 'No content saved'}
            </div>
        </div>
    );
}

OfficialLettersIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Official Letters">{page}</TenantLayout>
);
