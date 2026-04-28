import { Link } from '@inertiajs/react';
import { toKrutiDevCompatibility } from '@/lib/hindi-input';
import {
    localizedBlock,
    previewHtml,
    resolveOfficialLetterPlaceholders,
} from '@/lib/official-letter';
import { ArrowLeft, Download, Pencil, Printer } from 'lucide-react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';

type Props = {
    letter: any;
    index_url: string;
    pdf_url: string;
    edit_url: string | null;
    supports_kruti_font?: boolean;
};

function LanguageBlock({
    mode,
    englishValue,
    hindiValue,
    className = '',
    useKruti = false,
    context,
}: {
    mode: string;
    englishValue?: string | null;
    hindiValue?: string | null;
    className?: string;
    useKruti?: boolean;
    context: any;
}) {
    const translatedHindi = useKruti
        ? toKrutiDevCompatibility(hindiValue || '')
        : hindiValue;

    if (mode === 'english') {
        return (
            <div
                className={className}
                dangerouslySetInnerHTML={{
                    __html:
                        previewHtml(
                            resolveOfficialLetterPlaceholders(
                                englishValue || translatedHindi || '',
                                context,
                            ),
                        ) || '',
                }}
            />
        );
    }

    if (mode === 'hindi') {
        return (
            <div
                className={className}
                dangerouslySetInnerHTML={{
                    __html:
                        previewHtml(
                            resolveOfficialLetterPlaceholders(
                                translatedHindi || englishValue || '',
                                context,
                            ),
                        ) || '',
                }}
            />
        );
    }

    return (
        <div className={`space-y-3 ${className}`}>
            {hindiValue ? (
                <div
                    dangerouslySetInnerHTML={{
                        __html:
                            previewHtml(
                                resolveOfficialLetterPlaceholders(
                                    translatedHindi,
                                    context,
                                ),
                            ) || '',
                    }}
                />
            ) : null}
            {englishValue ? (
                <div
                    className="text-[var(--dashboard-muted)]"
                    dangerouslySetInnerHTML={{
                        __html:
                            previewHtml(
                                resolveOfficialLetterPlaceholders(
                                    englishValue,
                                    context,
                                ),
                            ) || '',
                    }}
                />
            ) : null}
        </div>
    );
}

export default function OfficialLettersShow({
    letter,
    index_url,
    pdf_url,
    edit_url,
    supports_kruti_font = false,
}: Props) {
    const [previewMode, setPreviewMode] = React.useState<'unicode' | 'kruti'>(
        'unicode',
    );
    const useKruti = previewMode === 'kruti';

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Official Letter Preview
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        {letter.title}
                    </h1>
                    <p className="mt-2 text-sm text-[var(--dashboard-muted)]">
                        {letter.template_name
                            ? `Using reusable template: ${letter.template_name}`
                            : 'Custom official letter'}
                    </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <Link
                        href={index_url}
                        className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        Back
                    </Link>
                    {edit_url ? (
                        <Link
                            href={edit_url}
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            <Pencil className="mr-2 size-4" />
                            Edit
                        </Link>
                    ) : null}
                    <a
                        href={pdf_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                    >
                        <Download className="mr-2 size-4" />
                        Download PDF
                    </a>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="official-letter-print-hidden inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                    >
                        <Printer className="mr-2 size-4" />
                        Print
                    </button>
                </div>
            </div>

            <div className="official-letter-print-hidden flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3">
                <div className="flex gap-2">
                    <button
                        type="button"
                        className={`rounded-[14px] px-4 py-2 text-sm font-semibold ${
                            !useKruti
                                ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]'
                                : 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]'
                        }`}
                        onClick={() => setPreviewMode('unicode')}
                    >
                        Unicode Preview
                    </button>
                    <button
                        type="button"
                        className={`rounded-[14px] px-4 py-2 text-sm font-semibold ${
                            useKruti
                                ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]'
                                : 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]'
                        }`}
                        onClick={() => setPreviewMode('kruti')}
                    >
                        Kruti Preview
                    </button>
                </div>
                <div className="text-xs text-[var(--dashboard-muted)]">
                    {supports_kruti_font
                        ? 'Kruti font asset detected for export.'
                        : 'Kruti-encoded preview is available. Add a Kruti Dev font file for exact glyph rendering in browser/PDF.'}
                </div>
            </div>

            <div className="official-letter-print-shell letter-rich rounded-[32px] border border-[var(--dashboard-line)] bg-white p-6 shadow-[var(--dashboard-shadow)] sm:p-10">
                <div className="text-center">
                    {letter.school_logo_url ? (
                        <img
                            src={letter.school_logo_url}
                            alt={letter.school_name}
                            className="mx-auto mb-4 h-20 w-20 object-contain"
                        />
                    ) : null}
                    <div
                        className={`text-2xl font-bold leading-tight text-[var(--dashboard-heading)] ${
                            useKruti ? 'official-letter-kruti' : ''
                        }`}
                    >
                        <LanguageBlock
                            mode={letter.language_mode}
                            englishValue={letter.header_en || letter.school_name}
                            hindiValue={letter.header_hi_kruti || letter.header_hi}
                            useKruti={useKruti}
                            context={letter}
                        />
                    </div>
                </div>

                <div className="mt-8 flex items-start justify-between gap-6 border-b border-[var(--dashboard-line)] pb-4 text-sm">
                    <div className="text-[var(--dashboard-heading)]">
                        <span className="font-semibold">Ref:</span>{' '}
                        {letter.reference_no || 'NA'}
                    </div>
                    <div className="text-[var(--dashboard-heading)]">
                        <span className="font-semibold">Date:</span>{' '}
                        {letter.issued_on || 'NA'}
                    </div>
                </div>

                <div className="mt-6">
                    <LanguageBlock
                        mode={letter.language_mode}
                        englishValue={letter.recipient_en}
                        hindiValue={letter.recipient_hi}
                        className={`text-sm leading-7 text-[var(--dashboard-heading)] ${
                            useKruti ? 'official-letter-kruti' : ''
                        }`}
                        useKruti={useKruti}
                        context={letter}
                    />
                </div>

                <div className="mt-5 text-sm font-semibold text-[var(--dashboard-heading)]">
                    Subject:
                    <div className="mt-2">
                        <LanguageBlock
                            mode={letter.language_mode}
                            englishValue={letter.subject_en}
                            hindiValue={letter.subject_hi}
                            useKruti={useKruti}
                            context={letter}
                        />
                    </div>
                </div>

                <div
                    className={`mt-8 text-sm leading-8 text-[var(--dashboard-heading)] ${
                        useKruti ? 'official-letter-kruti' : ''
                    }`}
                >
                    <LanguageBlock
                        mode={letter.language_mode}
                        englishValue={letter.content_en}
                        hindiValue={letter.content_hi_kruti || letter.content_hi}
                        useKruti={useKruti}
                        context={letter}
                    />
                </div>

                <div className="mt-10 flex justify-end">
                    <div
                        className={`max-w-md text-right text-sm leading-8 text-[var(--dashboard-heading)] ${
                            useKruti ? 'official-letter-kruti' : ''
                        }`}
                    >
                        <LanguageBlock
                            mode={letter.language_mode}
                            englishValue={letter.footer_en}
                            hindiValue={letter.footer_hi_kruti || letter.footer_hi}
                            useKruti={useKruti}
                            context={letter}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

OfficialLettersShow.layout = (page: React.ReactNode) => (
    <TenantLayout title="Official Letter Preview">{page}</TenantLayout>
);
