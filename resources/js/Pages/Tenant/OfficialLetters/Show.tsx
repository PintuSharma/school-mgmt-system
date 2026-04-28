import { Link } from '@inertiajs/react';
import { ArrowLeft, Download, Pencil } from 'lucide-react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';

type Props = {
    letter: any;
    index_url: string;
    pdf_url: string;
    edit_url: string | null;
};

function LanguageBlock({
    mode,
    englishValue,
    hindiValue,
    className = '',
}: {
    mode: string;
    englishValue?: string | null;
    hindiValue?: string | null;
    className?: string;
}) {
    if (mode === 'english') {
        return (
            <div className={`whitespace-pre-line ${className}`}>
                {englishValue || hindiValue || ''}
            </div>
        );
    }

    if (mode === 'hindi') {
        return (
            <div className={`whitespace-pre-line ${className}`}>
                {hindiValue || englishValue || ''}
            </div>
        );
    }

    return (
        <div className={`space-y-3 ${className}`}>
            {hindiValue ? <div className="whitespace-pre-line">{hindiValue}</div> : null}
            {englishValue ? (
                <div className="whitespace-pre-line text-[var(--dashboard-muted)]">
                    {englishValue}
                </div>
            ) : null}
        </div>
    );
}

export default function OfficialLettersShow({
    letter,
    index_url,
    pdf_url,
    edit_url,
}: Props) {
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
                </div>
            </div>

            <div className="rounded-[32px] border border-[var(--dashboard-line)] bg-white p-6 shadow-[var(--dashboard-shadow)] sm:p-10">
                <div className="text-center">
                    {letter.school_logo_url ? (
                        <img
                            src={letter.school_logo_url}
                            alt={letter.school_name}
                            className="mx-auto mb-4 h-20 w-20 object-contain"
                        />
                    ) : null}
                    <div className="text-2xl font-bold leading-tight text-[var(--dashboard-heading)]">
                        <LanguageBlock
                            mode={letter.language_mode}
                            englishValue={letter.header_en || letter.school_name}
                            hindiValue={letter.header_hi}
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
                        className="text-sm leading-7 text-[var(--dashboard-heading)]"
                    />
                </div>

                <div className="mt-5 text-sm font-semibold text-[var(--dashboard-heading)]">
                    Subject:
                    <div className="mt-2">
                        <LanguageBlock
                            mode={letter.language_mode}
                            englishValue={letter.subject_en}
                            hindiValue={letter.subject_hi}
                        />
                    </div>
                </div>

                <div className="mt-8 text-sm leading-8 text-[var(--dashboard-heading)]">
                    <LanguageBlock
                        mode={letter.language_mode}
                        englishValue={letter.content_en}
                        hindiValue={letter.content_hi}
                    />
                </div>

                <div className="mt-10 flex justify-end">
                    <div className="max-w-md text-right text-sm leading-8 text-[var(--dashboard-heading)]">
                        <LanguageBlock
                            mode={letter.language_mode}
                            englishValue={letter.footer_en}
                            hindiValue={letter.footer_hi}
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
