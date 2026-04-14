import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import AdminLayout from '@/Layouts/AdminLayout';
import { Link, router } from '@inertiajs/react';
import { CheckCircle2, Clock3, FileText, Trash2, XCircle } from 'lucide-react';
import React from 'react';

type Option = {
    value: string;
    label: string;
};

type ContentItem = {
    key: string;
    id: number;
    source_type: string;
    source_label: string;
    status: 'approved' | 'pending' | 'rejected';
    class_name: string;
    title_en: string | null;
    title_hi: string | null;
    board_name_en: string | null;
    board_name_hi: string | null;
    subject_name_en: string | null;
    subject_name_hi: string | null;
    lesson_name_en: string | null;
    lesson_name_hi: string | null;
    topic_covered_en: string | null;
    topic_covered_hi: string | null;
    description_en: string | null;
    description_hi: string | null;
    content_type: string;
    language_mode: string;
    published_at: string | null;
    reviewed_at: string | null;
    approved_at: string | null;
    rejection_reason: string | null;
    file_url: string | null;
    file_name: string | null;
    external_url: string | null;
    submitter_name: string | null;
    submitter_email: string | null;
    reviewer_name: string | null;
    stats: {
        likes: number;
        dislikes: number;
        views: number;
        shares: number;
        comments: number;
    };
    approve_url: string | null;
    reject_url: string | null;
    delete_url: string;
};

type Props = {
    filters: {
        class_name: string;
        section_name: string;
        status: string;
        source_type: string;
        subject: string;
        lesson: string;
        topic: string;
        search: string;
    };
    class_options: Option[];
    section_options: Option[];
    status_options: Option[];
    source_options: Option[];
    subject_options: Option[];
    lesson_options: Option[];
    topic_options: Option[];
    contents: ContentItem[];
    summary: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
    };
    routes: {
        index: string;
        create: string;
    };
};

export default function AdminEContentIndex({
    filters,
    class_options,
    section_options,
    status_options,
    source_options,
    subject_options,
    lesson_options,
    topic_options,
    contents,
    summary,
    routes,
}: Props) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const [rejectingId, setRejectingId] = React.useState<number | null>(null);

    const applyFilters = (next: Partial<Props['filters']>) => {
        router.get(
            routes.index,
            {
                class_name: next.class_name ?? filters.class_name,
                section_name: next.section_name ?? filters.section_name,
                status: next.status ?? filters.status,
                source_type: next.source_type ?? filters.source_type,
                subject: next.subject ?? filters.subject,
                lesson: next.lesson ?? filters.lesson,
                topic: next.topic ?? filters.topic,
                search: next.search ?? filters.search,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#1e1b4b_0%,#1d4ed8_48%,#0f766e_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(29,78,216,0.25)] sm:px-6 lg:px-7">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_320px] lg:items-end">
                    <div>
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            Central E-Content
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            One approval queue for all schools
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-[15px]">
                            Super admin uploads go live centrally, school uploads stay in the same central database, and approved content becomes visible to every school.
                        </p>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/62">
                            Review Filters
                        </div>
                        <div className="mt-4 grid gap-3">
                            <input className={heroSelectClassName} value={filters.search} onChange={(event) => applyFilters({ search: event.target.value })} placeholder="Search title, lesson, topic" />
                            <select className={heroSelectClassName} value={filters.class_name} onChange={(event) => applyFilters({ class_name: event.target.value })}>
                                <option value="">All classes</option>
                                {class_options.map((option) => (
                                    <option key={option.value} value={option.value} className="text-slate-900">
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select className={heroSelectClassName} value={filters.section_name} onChange={(event) => applyFilters({ section_name: event.target.value })}>
                                <option value="">All sections</option>
                                {section_options.map((option) => (
                                    <option key={option.value} value={option.value} className="text-slate-900">
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select className={heroSelectClassName} value={filters.status} onChange={(event) => applyFilters({ status: event.target.value })}>
                                <option value="">All statuses</option>
                                {status_options.map((option) => (
                                    <option key={option.value} value={option.value} className="text-slate-900">
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select className={heroSelectClassName} value={filters.source_type} onChange={(event) => applyFilters({ source_type: event.target.value })}>
                                <option value="">All sources</option>
                                {source_options.map((option) => (
                                    <option key={option.value} value={option.value} className="text-slate-900">
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select className={heroSelectClassName} value={filters.subject} onChange={(event) => applyFilters({ subject: event.target.value })}>
                                <option value="">All subjects</option>
                                {subject_options.map((option) => (
                                    <option key={option.value} value={option.value} className="text-slate-900">
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select className={heroSelectClassName} value={filters.lesson} onChange={(event) => applyFilters({ lesson: event.target.value })}>
                                <option value="">All lessons</option>
                                {lesson_options.map((option) => (
                                    <option key={option.value} value={option.value} className="text-slate-900">
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select className={heroSelectClassName} value={filters.topic} onChange={(event) => applyFilters({ topic: event.target.value })}>
                                <option value="">All topics</option>
                                {topic_options.map((option) => (
                                    <option key={option.value} value={option.value} className="text-slate-900">
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard label="Total Items" value={summary.total} helper="All matching records in the central library." accent="bg-gradient-to-br from-sky-500 to-cyan-600" icon={FileText} />
                <MetricCard label="Pending" value={summary.pending} helper="School submissions waiting for review." accent="bg-gradient-to-br from-amber-500 to-orange-600" icon={Clock3} />
                <MetricCard label="Approved" value={summary.approved} helper="Published content available across schools." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={CheckCircle2} />
                <MetricCard label="Rejected" value={summary.rejected} helper="Rejected submissions kept for audit and follow-up." accent="bg-gradient-to-br from-rose-500 to-pink-600" icon={XCircle} />
            </div>

            <DashboardSection
                title="Approval Queue"
                subtitle="Review school submissions and keep one multilingual content library for all schools."
                action={
                    <div className="flex items-center gap-3">
                        <div className="inline-flex overflow-hidden rounded-[14px] border border-[var(--dashboard-line)] bg-white">
                            {[
                                ['en', 'English'],
                                ['hi', 'Hindi'],
                            ].map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    className={`px-4 py-2 text-sm font-semibold ${language === value ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]' : 'text-[var(--dashboard-heading)]'}`}
                                    onClick={() => setLanguage(value as 'en' | 'hi')}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <Link
                            href={routes.create}
                            className="rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline"
                        >
                            Create content
                        </Link>
                    </div>
                }
            >
                <div className="grid gap-4">
                    {contents.length > 0 ? (
                        contents.map((content) => {
                            const actionUrl = content.file_url || content.external_url;
                            const title = language === 'hi' ? content.title_hi || content.title_en : content.title_en || content.title_hi;
                            const board = language === 'hi' ? content.board_name_hi || content.board_name_en : content.board_name_en || content.board_name_hi;
                            const subject = language === 'hi' ? content.subject_name_hi || content.subject_name_en : content.subject_name_en || content.subject_name_hi;
                            const lesson = language === 'hi' ? content.lesson_name_hi || content.lesson_name_en : content.lesson_name_en || content.lesson_name_hi;
                            const topic = language === 'hi' ? content.topic_covered_hi || content.topic_covered_en : content.topic_covered_en || content.topic_covered_hi;
                            const description = language === 'hi' ? content.description_hi || content.description_en : content.description_en || content.description_hi;

                            return (
                                <div key={content.key} className="rounded-[24px] border border-[var(--dashboard-line)] bg-white p-5 shadow-sm">
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap gap-2">
                                                <Badge tone={statusTone[content.status]}>{content.status}</Badge>
                                                <Badge tone="slate">{content.source_label}</Badge>
                                                <Badge tone="sky">{content.content_type}</Badge>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-[var(--dashboard-heading)]">{title || 'Untitled content'}</h3>
                                                <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                                    {content.class_name} • {board || 'Board not added'} • {subject || 'Subject not added'}
                                                </p>
                                            </div>
                                            <p className="text-sm leading-6 text-[var(--dashboard-muted)]">{description || 'No description added.'}</p>
                                            <div className="grid gap-2 text-sm text-[var(--dashboard-muted)] md:grid-cols-2">
                                                <div>Topic covered: {topic || 'Not added'}</div>
                                                <div>Lesson: {lesson || 'Not added'}</div>
                                                <div>Language: {content.language_mode}</div>
                                                <div>Submitted by: {content.submitter_name || 'Unknown'}</div>
                                                <div>Reviewer: {content.reviewer_name || 'Not reviewed yet'}</div>
                                                <div>Published: {content.published_at || 'Not published'}</div>
                                                <div>Last review: {content.reviewed_at || 'Pending'}</div>
                                            </div>
                                            {content.rejection_reason ? (
                                                <div className="rounded-[16px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                                    Rejection note: {content.rejection_reason}
                                                </div>
                                            ) : null}
                                            <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                                                <span>Views {content.stats.views}</span>
                                                <span>Likes {content.stats.likes}</span>
                                                <span>Dislikes {content.stats.dislikes}</span>
                                                <span>Shares {content.stats.shares}</span>
                                                <span>Comments {content.stats.comments}</span>
                                            </div>
                                        </div>

                                        <div className="flex min-w-[220px] flex-col gap-3">
                                            {actionUrl ? (
                                                <a href={actionUrl} target="_blank" rel="noreferrer" className="rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-center text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
                                                    Open content
                                                </a>
                                            ) : null}
                                            {content.approve_url ? (
                                                <button
                                                    type="button"
                                                    className="rounded-[14px] bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
                                                    onClick={() => router.post(content.approve_url as string)}
                                                >
                                                    Approve
                                                </button>
                                            ) : null}
                                            {content.reject_url ? (
                                                <button
                                                    type="button"
                                                    className="rounded-[14px] border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700"
                                                    onClick={() => {
                                                        const note = window.prompt('Optional rejection note', content.rejection_reason || '');

                                                        if (note === null) {
                                                            return;
                                                        }

                                                        setRejectingId(content.id);
                                                        router.post(
                                                            content.reject_url as string,
                                                            { rejection_reason: note },
                                                            {
                                                                preserveScroll: true,
                                                                onFinish: () => setRejectingId(null),
                                                            },
                                                        );
                                                    }}
                                                >
                                                    {rejectingId === content.id ? 'Rejecting...' : 'Reject'}
                                                </button>
                                            ) : null}
                                            <button
                                                type="button"
                                                className="inline-flex items-center justify-center gap-2 rounded-[14px] border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600"
                                                onClick={() => router.delete(content.delete_url)}
                                            >
                                                <Trash2 className="size-4" />
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-sm text-[var(--dashboard-muted)]">No e-content matched the current filters.</p>
                    )}
                </div>
            </DashboardSection>
        </div>
    );
}

const heroSelectClassName =
    'w-full rounded-[16px] border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none';

function Badge({
    children,
    tone,
}: {
    children: React.ReactNode;
    tone: 'emerald' | 'amber' | 'rose' | 'slate' | 'sky';
}) {
    const classes = {
        emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        amber: 'border-amber-200 bg-amber-50 text-amber-700',
        rose: 'border-rose-200 bg-rose-50 text-rose-700',
        slate: 'border-slate-200 bg-slate-50 text-slate-700',
        sky: 'border-sky-200 bg-sky-50 text-sky-700',
    };

    return <span className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] ${classes[tone]}`}>{children}</span>;
}

const statusTone: Record<'approved' | 'pending' | 'rejected', 'emerald' | 'amber' | 'rose'> = {
    approved: 'emerald',
    pending: 'amber',
    rejected: 'rose',
};

AdminEContentIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Central E-Content">{page}</AdminLayout>
);
