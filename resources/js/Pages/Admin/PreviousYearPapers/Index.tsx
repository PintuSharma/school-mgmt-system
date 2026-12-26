import { Link } from '@inertiajs/react';
import {
    BookOpenCheck,
    CheckCircle2,
    FilePlus2,
    FileText,
    Pencil,
    ScrollText,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    FilterTabs,
    MetricCard,
} from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import type { DataTableColumn } from '@/Components/DataTable';
import AdminLayout from '@/Layouts/AdminLayout';

type Paper = {
    id: number;
    title: string;
    slug: string;
    board: string;
    exam_year: number;
    exam_session: string;
    language: string;
    class_name: string | null;
    subject_name: string | null;
    description: string | null;
    paper_text: string;
    pdf_url: string | null;
    is_published: boolean;
    sort_order: number | null;
    uploaded_by: string | null;
    edit_url: string;
};

type Props = {
    stats: {
        total_papers: number;
        published_papers: number;
        draft_papers: number;
        pdf_attached: number;
    };
    routes: {
        create: string;
    };
};

export default function PreviousYearPapersIndex({ stats, routes }: Props) {
    const [statusFilter, setStatusFilter] = React.useState('All');

    const columns: DataTableColumn<Paper>[] = [
        {
            label: 'Paper',
            key: 'title',
            render: (paper) => (
                <div>
                    <div className="font-semibold text-[var(--dashboard-heading)]">
                        {paper.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                        {paper.subject_name || 'General'}
                        {paper.class_name ? ` • ${paper.class_name}` : ''}
                    </div>
                </div>
            ),
        },
        {
            label: 'Board / Term',
            key: 'board',
            render: (paper) => (
                <div>
                    <div className="font-semibold text-[var(--dashboard-heading)]">
                        {paper.board}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--dashboard-muted)] capitalize">
                        {paper.exam_year} •{' '}
                        {paper.exam_session.replaceAll('_', ' ')}
                    </div>
                </div>
            ),
        },
        {
            label: 'Language',
            key: 'language',
            filterType: 'select',
            filterOptions: ['english', 'hindi', 'bilingual'],
            render: (paper) => (
                <span className="inline-flex rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-0.5 text-xs font-semibold text-[var(--dashboard-heading)] capitalize">
                    {paper.language}
                </span>
            ),
        },
        {
            label: 'Status',
            key: 'is_published',
            filterType: 'select',
            filterOptions: ['1', '0'],
            render: (paper) => (
                <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        paper.is_published
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                    }`}
                >
                    {paper.is_published ? 'Published' : 'Draft'}
                </span>
            ),
        },
        {
            label: 'Actions',
            key: 'actions',
            orderable: false,
            searchable: false,
            render: (paper) => (
                <div className="flex flex-wrap gap-2">
                    <Link
                        href={paper.edit_url}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--dashboard-heading)] no-underline transition hover:border-violet-400 dark:bg-white/5"
                    >
                        <Pencil className="size-3.5" />
                        Edit
                    </Link>
                    {paper.pdf_url ? (
                        <a
                            href={paper.pdf_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 no-underline transition hover:bg-violet-100 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300"
                        >
                            <FileText className="size-3.5" />
                            PDF
                        </a>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6 lg:space-y-7">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Total Papers"
                    value={stats.total_papers}
                    helper="Uploaded across all boards & years"
                    accent="from-violet-600 to-indigo-600"
                    icon={ScrollText}
                />
                <MetricCard
                    label="Published"
                    value={stats.published_papers}
                    helper="Visible on tenant school websites"
                    accent="from-emerald-500 to-teal-600"
                    icon={CheckCircle2}
                />
                <MetricCard
                    label="Drafts"
                    value={stats.draft_papers}
                    helper="Pending review or publishing"
                    accent="from-amber-500 to-orange-600"
                    icon={BookOpenCheck}
                />
                <MetricCard
                    label="PDF Attached"
                    value={stats.pdf_attached}
                    helper="Papers with downloadable PDF files"
                    accent="from-sky-500 to-blue-600"
                    icon={FileText}
                />
            </div>

            <DashboardSection
                title="Uploaded Papers"
                subtitle="Search, sort, and filter all previous year question papers."
                action={
                    <div className="flex flex-wrap items-center gap-3">
                        <FilterTabs
                            items={['All', 'Published', 'Draft']}
                            active={statusFilter}
                            onChange={setStatusFilter}
                        />
                        <Link
                            href={routes.create}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--dashboard-button)] px-4 py-2 text-xs font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-sm transition hover:opacity-95"
                        >
                            <FilePlus2 className="size-3.5" />
                            Upload new paper
                        </Link>
                    </div>
                }
            >
                <DataTable
                    columns={columns}
                    ajaxUrl={
                        typeof window !== 'undefined'
                            ? window.location.pathname
                            : '/admin/previous-year-papers'
                    }
                    ajaxParams={{ status_filter: statusFilter }}
                    defaultOrder={{ key: 'exam_year', dir: 'desc' }}
                    defaultPageLength={10}
                />
            </DashboardSection>
        </div>
    );
}

PreviousYearPapersIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Previous Year Papers">{page}</AdminLayout>
);
