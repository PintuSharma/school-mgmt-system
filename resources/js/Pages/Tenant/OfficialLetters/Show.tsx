import { Link } from '@inertiajs/react';
import { ArrowLeft, Download, Pencil, Printer } from 'lucide-react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';
import { toKrutiDevCompatibility } from '@/lib/hindi-input';
import {
    previewHtml,
    resolveOfficialLetterPlaceholders,
    stripHtml,
} from '@/lib/official-letter';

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
    hindiKrutiValue,
    className = '',
    useKruti = false,
    context,
}: {
    mode: string;
    englishValue?: string | null;
    hindiValue?: string | null;
    hindiKrutiValue?: string | null;
    className?: string;
    useKruti?: boolean;
    context: any;
}) {
    const translatedHindi = useKruti
        ? hindiKrutiValue || toKrutiDevCompatibility(hindiValue || '')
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
            {hindiValue || hindiKrutiValue ? (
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
        supports_kruti_font &&
            (letter?.language_mode === 'hindi' ||
                letter?.language_mode === 'bilingual')
            ? 'kruti'
            : 'unicode',
    );
    const useKruti = previewMode === 'kruti';
    const isHindiMode = letter.language_mode === 'hindi';
    const isEnglishMode = letter.language_mode === 'english';
    const hasRecipient =
        stripHtml(letter.recipient_en) !== '' ||
        stripHtml(letter.recipient_hi) !== '';
    const hasSubject =
        stripHtml(letter.subject_en) !== '' ||
        stripHtml(letter.subject_hi) !== '';

    const refLabel = isHindiMode
        ? useKruti
            ? toKrutiDevCompatibility('क्रमांक.')
            : 'क्रमांक.'
        : isEnglishMode
          ? 'Ref:'
          : 'क्रमांक. / Ref:';
    const dateLabel = isHindiMode
        ? useKruti
            ? toKrutiDevCompatibility('दिनांक')
            : 'दिनांक'
        : isEnglishMode
          ? 'Date:'
          : 'दिनांक / Date:';
    const subjectLabel = isHindiMode
        ? useKruti
            ? toKrutiDevCompatibility('विषय :')
            : 'विषय :'
        : isEnglishMode
          ? 'Subject:'
          : 'विषय / Subject:';

    return (
        <div className="space-y-6">
            <div className="official-letter-print-hidden flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                        className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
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
                        ? 'Kruti Dev 010 font loaded for exact browser/PDF rendering.'
                        : 'Kruti-encoded preview is available. Add KrutiDev010.ttf to public/fonts for exact glyph rendering.'}
                </div>
            </div>

            <div className="official-letter-print-shell letter-rich rounded-[24px] border border-slate-300 bg-white p-6 text-slate-900 shadow-[var(--dashboard-shadow)] sm:p-10">
                <div className="text-center">
                    {letter.school_logo_url ? (
                        <img
                            src={letter.school_logo_url}
                            alt={letter.school_name}
                            className="mx-auto mb-3 h-16 w-16 object-contain"
                        />
                    ) : null}
                    <div
                        className={`text-lg leading-snug text-slate-900 ${
                            useKruti ? 'official-letter-kruti' : ''
                        }`}
                    >
                        <LanguageBlock
                            mode={letter.language_mode}
                            englishValue={letter.header_en || letter.school_name}
                            hindiValue={letter.header_hi}
                            hindiKrutiValue={letter.header_hi_kruti}
                            useKruti={useKruti}
                            context={letter}
                        />
                    </div>
                </div>

                <div
                    className={`official-letter-divider mt-5 flex items-start justify-between gap-6 pb-2.5 text-sm text-slate-900 ${
                        useKruti && isHindiMode ? 'official-letter-kruti' : ''
                    }`}
                >
                    <div>
                        {refLabel}{' '}
                        {useKruti && isHindiMode
                            ? toKrutiDevCompatibility(
                                  letter.reference_no || 'NA',
                              )
                            : letter.reference_no || 'NA'}
                    </div>
                    <div className="text-right">
                        {dateLabel}{' '}
                        {useKruti && isHindiMode
                            ? toKrutiDevCompatibility(letter.issued_on || 'NA')
                            : letter.issued_on || 'NA'}
                    </div>
                </div>
                <div className="official-letter-dash-dot mb-2" />

                {hasRecipient ? (
                    <div className="mt-5">
                        <LanguageBlock
                            mode={letter.language_mode}
                            englishValue={letter.recipient_en}
                            hindiValue={letter.recipient_hi}
                            className={`text-sm leading-7 text-slate-900 ${
                                useKruti ? 'official-letter-kruti' : ''
                            }`}
                            useKruti={useKruti}
                            context={letter}
                        />
                    </div>
                ) : null}

                {hasSubject ? (
                    <div
                        className={`mt-4 text-sm font-semibold text-slate-900 ${
                            useKruti ? 'official-letter-kruti' : ''
                        }`}
                    >
                        <span>{subjectLabel}</span>
                        <div className="mt-1">
                            <LanguageBlock
                                mode={letter.language_mode}
                                englishValue={letter.subject_en}
                                hindiValue={letter.subject_hi}
                                useKruti={useKruti}
                                context={letter}
                            />
                        </div>
                    </div>
                ) : null}

                <div
                    className={`mt-5 text-sm leading-7 text-slate-900 ${
                        useKruti ? 'official-letter-kruti' : ''
                    }`}
                >
                    <LanguageBlock
                        mode={letter.language_mode}
                        englishValue={letter.content_en}
                        hindiValue={letter.content_hi}
                        hindiKrutiValue={letter.content_hi_kruti}
                        useKruti={useKruti}
                        context={letter}
                    />
                </div>

                <div className="mt-8 w-full">
                    <div
                        className={`w-full text-sm leading-7 text-slate-900 ${
                            useKruti ? 'official-letter-kruti' : ''
                        }`}
                    >
                        <LanguageBlock
                            mode={letter.language_mode}
                            englishValue={letter.footer_en}
                            hindiValue={letter.footer_hi}
                            hindiKrutiValue={letter.footer_hi_kruti}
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
