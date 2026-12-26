import { Link } from '@inertiajs/react';
import {
    BookOpenCheck,
    CheckCircle2,
    FilePlus2,
    FileText,
    Pencil,
    ScrollText,
    Sparkles,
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
            <section className="relative overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#24104f_0%,#4f46e5_48%,#7c3aed_100%)] px-6 py-7 text-white shadow-[0_28px_70px_rgba(76,29,149,0.28)]">
                <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl" />
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.22em] text-white/80 uppercase">
                            <Sparkles className="size-3.5" />
                            Central Paper Bank
                        </div>
                        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                            Previous year paper library
                        </h1>
                        <p className="mt-2.5 max-w-2xl text-sm leading-6 text-white/80">
                            Upload board-wise question papers and publish them
                            to tenant websites with optional AI-powered student
                            answer generation.
                        </p>
                    </div>
                    <Link
                        href={routes.create}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 no-underline shadow-lg transition hover:bg-slate-50"
                    >
                        <FilePlus2 className="size-4 text-violet-600" />
                        Upload new paper
                    </Link>
                </div>
            </section>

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
                    <FilterTabs
                        items={['All', 'Published', 'Draft']}
                        active={statusFilter}
                        onChange={setStatusFilter}
                    />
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
