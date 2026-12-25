import { Link, router } from '@inertiajs/react';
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

type Props = {
    letters: {
        data: LetterRow[];
        total: number;
    };
    templates_count: number;
    can_manage: boolean;
    routes: {
        create: string | null;
        templates_index: string | null;
    };
};

function labelize(value: string) {
    return value
        .replaceAll('-', ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function OfficialLettersIndex({
    letters,
    templates_count,
    can_manage,
    routes,
}: Props) {
    return (
        <div className="space-y-6">
            <DashboardSection
                title="Official Letters"
                subtitle="Create school office orders, notices, appointments, and circulars in Hindi (Kruti Dev) or English."
                action={
                    <div className="flex flex-wrap gap-3">
                        {can_manage && routes.templates_index ? (
                            <Link
                                href={routes.templates_index}
                                className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                            >
                                <BookCopy className="mr-2 size-4" />
                                Templates ({templates_count})
                            </Link>
                        ) : null}
                        {can_manage && routes.create ? (
                            <Link
                                href={routes.create}
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                            >
                                <Plus className="mr-2 size-4" />
                                Create letter
                            </Link>
                        ) : null}
                    </div>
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
                        value={templates_count}
                        helper="Reusable header/footer and letter format templates."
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
        </div>
    );
}

OfficialLettersIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Official Letters">{page}</TenantLayout>
);
