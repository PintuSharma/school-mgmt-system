import { Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    BookCopy,
    Pencil,
    Plus,
    Trash2,
} from 'lucide-react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import SectionLanguageFields from '@/Components/OfficialLetters/SectionLanguageFields';
import TenantLayout from '@/Layouts/TenantLayout';
import { stripHtml } from '@/lib/official-letter';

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
    templates: TemplateRow[];
    can_manage: boolean;
    routes: {
        letters_index: string;
        create_letter: string;
        templates_store: string;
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
        language_mode: 'hindi',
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

export default function OfficialLetterTemplates({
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
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const currentTemplate = templates.find(
        (template) => template.id === templateForm.data.id,
    );

    const showEnglish =
        templateForm.data.language_mode === 'english' ||
        templateForm.data.language_mode === 'bilingual';
    const showHindi =
        templateForm.data.language_mode === 'hindi' ||
        templateForm.data.language_mode === 'bilingual';

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Official Letter Templates"
                subtitle="Create and manage reusable Header & Footer (or full letter) templates for office orders, notices, and circulars."
                action={
                    <div className="flex flex-wrap gap-3">
                        <Link
                            href={routes.letters_index}
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            <ArrowLeft className="mr-2 size-4" />
                            Back to letters
                        </Link>
                        {can_manage ? (
                            <Link
                                href={routes.create_letter}
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                            >
                                <Plus className="mr-2 size-4" />
                                Create letter
                            </Link>
                        ) : null}
                    </div>
                }
            >
                <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                    {templates.map((template) => {
                        const isHeaderFooterOnly =
                            stripHtml(template.content_en) === '' &&
                            stripHtml(template.content_hi) === '';

                        return (
                            <div
                                key={template.id}
                                className="rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-5 shadow-[var(--dashboard-shadow)]"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                            {template.name}
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-2">
                                            <span className="text-xs font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                                {labelize(
                                                    template.language_mode,
                                                )}
                                            </span>
                                            <span className="inline-flex items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
                                                <BookCopy className="mr-1 size-3" />
                                                {isHeaderFooterOnly
                                                    ? 'Header & Footer'
                                                    : 'Full Template'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                                            onClick={() => startEdit(template)}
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
                                        value={stripHtml(
                                            template.header_hi ||
                                                template.header_en,
                                        )}
                                    />
                                    {!isHeaderFooterOnly ? (
                                        <TemplatePreview
                                            title="Content"
                                            value={stripHtml(
                                                template.content_hi ||
                                                    template.content_en,
                                            )}
                                        />
                                    ) : null}
                                    <TemplatePreview
                                        title="Footer"
                                        value={stripHtml(
                                            template.footer_hi ||
                                                template.footer_en,
                                        )}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </DashboardSection>

            {can_manage ? (
                <FormCard
                    title={
                        templateForm.data.id
                            ? 'Edit reusable template'
                            : 'Create reusable template'
                    }
                    description="Save common office Header & Footer blocks so they can be reused across any number of letters."
                >
                    <form
                        className="space-y-6"
                        onSubmit={(event) => {
                            event.preventDefault();

                            if (
                                templateForm.data.id &&
                                currentTemplate?.edit_url
                            ) {
                                const editUrl = currentTemplate.edit_url;

                                templateForm.transform((data) => ({
                                    ...data,
                                    _method: 'patch',
                                }));
                                templateForm.post(editUrl, {
                                    preserveScroll: true,
                                    onSuccess: () =>
                                        templateForm.setData(blankTemplate()),
                                });

                                return;
                            }

                            templateForm.post(routes.templates_store, {
                                preserveScroll: true,
                                onSuccess: () =>
                                    templateForm.setData(blankTemplate()),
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
                                    value={templateForm.data.language_mode}
                                    onChange={(event) =>
                                        templateForm.setData(
                                            'language_mode',
                                            event.target.value,
                                        )
                                    }
                                >
                                    <option value="hindi">Hindi</option>
                                    <option value="english">English</option>
                                    <option value="bilingual">
                                        Bilingual (English + Hindi)
                                    </option>
                                </select>
                                <InputError
                                    className="mt-2"
                                    message={templateForm.errors.language_mode}
                                />
                            </div>
                        </div>

                        <SectionLanguageFields
                            label="Header"
                            englishValue={templateForm.data.header_en}
                            hindiValue={templateForm.data.header_hi}
                            krutiValue={templateForm.data.header_hi_kruti}
                            englishError={templateForm.errors.header_en}
                            hindiError={templateForm.errors.header_hi}
                            krutiError={templateForm.errors.header_hi_kruti}
                            showEnglish={showEnglish}
                            showHindi={showHindi}
                            onEnglishChange={(value) =>
                                templateForm.setData('header_en', value)
                            }
                            onHindiChange={(value) =>
                                templateForm.setData('header_hi', value)
                            }
                            onKrutiChange={(value) =>
                                templateForm.setData('header_hi_kruti', value)
                            }
                        />

                        <SectionLanguageFields
                            label="Content (Optional — leave blank for Header & Footer template)"
                            englishValue={templateForm.data.content_en}
                            hindiValue={templateForm.data.content_hi}
                            krutiValue={templateForm.data.content_hi_kruti}
                            englishError={templateForm.errors.content_en}
                            hindiError={templateForm.errors.content_hi}
                            krutiError={templateForm.errors.content_hi_kruti}
                            showEnglish={showEnglish}
                            showHindi={showHindi}
                            onEnglishChange={(value) =>
                                templateForm.setData('content_en', value)
                            }
                            onHindiChange={(value) =>
                                templateForm.setData('content_hi', value)
                            }
                            onKrutiChange={(value) =>
                                templateForm.setData('content_hi_kruti', value)
                            }
                            rows={7}
                        />

                        <SectionLanguageFields
                            label="Footer"
                            englishValue={templateForm.data.footer_en}
                            hindiValue={templateForm.data.footer_hi}
                            krutiValue={templateForm.data.footer_hi_kruti}
                            englishError={templateForm.errors.footer_en}
                            hindiError={templateForm.errors.footer_hi}
                            krutiError={templateForm.errors.footer_hi_kruti}
                            showEnglish={showEnglish}
                            showHindi={showHindi}
                            onEnglishChange={(value) =>
                                templateForm.setData('footer_en', value)
                            }
                            onHindiChange={(value) =>
                                templateForm.setData('footer_hi', value)
                            }
                            onKrutiChange={(value) =>
                                templateForm.setData('footer_hi_kruti', value)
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
                                    templateForm.setData(blankTemplate())
                                }
                            >
                                Reset
                            </button>
                        </div>
                    </form>
                </FormCard>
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

OfficialLetterTemplates.layout = (page: React.ReactNode) => (
    <TenantLayout title="Official Letter Templates">{page}</TenantLayout>
);
