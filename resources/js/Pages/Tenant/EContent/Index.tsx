import { DashboardSection } from '@/Components/DashboardPrimitives';
import StudentLayout from '@/Layouts/StudentLayout';
import TenantLayout from '@/Layouts/TenantLayout';
import { Link, router } from '@inertiajs/react';
import { BookOpen, Clock3, Trash2 } from 'lucide-react';
import React from 'react';

type Props = {
    mode: 'manage' | 'student';
    student: {
        name: string;
        class_name: string | null;
    } | null;
    filters: {
        class_id: string;
    };
    class_options: Array<{
        value: string;
        label: string | null;
    }>;
    contents: Array<{
        id: number;
        key: string;
        status: 'approved' | 'pending' | 'rejected';
        source_type: string;
        source_label: string;
        class_name: string | null;
        title_en: string | null;
        title_hi: string | null;
        board_name_en: string | null;
        board_name_hi: string | null;
        subject_name_en: string | null;
        subject_name_hi: string | null;
        topic_covered_en: string | null;
        topic_covered_hi: string | null;
        description_en: string | null;
        description_hi: string | null;
        content_type: string;
        language_mode: string;
        published_at: string | null;
        reviewed_at: string | null;
        rejection_reason: string | null;
        file_url: string | null;
        file_name: string | null;
        external_url: string | null;
        submitted_by: string | null;
        stats: {
            likes: number;
            dislikes: number;
            views: number;
            shares: number;
            comments: number;
        };
        delete_url: string | null;
    }>;
    routes: {
        index: string;
        create: string | null;
    };
};

export default function EContentIndex({
    mode,
    student,
    filters,
    class_options,
    contents,
    routes,
}: Props) {
    const isManager = mode === 'manage';
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');

    const applyClassFilter = (classId: string) => {
        router.get(
            routes.index,
            { class_id: classId },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#082f49_0%,#0369a1_48%,#15803d_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(3,105,161,0.28)] sm:px-6 lg:px-7">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_320px] lg:items-end">
                    <div>
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            Central Content Hub
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            {isManager ? 'Submit school content for approval' : 'Published content for your class'}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-[15px]">
                            {isManager
                                ? 'School uploads are stored in the central database and move through super admin approval before they become available to every school.'
                                : `Browse approved bilingual content for ${student?.class_name || 'your class'}.`}
                        </p>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/62">
                            Library Snapshot
                        </div>
                        <div className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-white">
                            {contents.length}
                        </div>
                        <div className="mt-2 text-sm text-white/75">
                            {isManager ? 'records for this view' : 'approved items available'}
                        </div>
                        <div className="mt-6">
                            <label className="mb-2 block text-sm font-semibold text-white">
                                {isManager ? 'Filter by class' : 'Your class'}
                            </label>
                            {isManager ? (
                                <select className={heroSelectClassName} value={filters.class_id} onChange={(event) => applyClassFilter(event.target.value)}>
                                    <option value="">All classes</option>
                                    {class_options.map((option) => (
                                        <option key={option.value} value={option.value} className="text-slate-900">
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <div className="rounded-[16px] border border-white/10 bg-black/10 px-4 py-3 text-sm text-white">
                                    {student?.class_name || 'Not assigned'}
                                </div>
                            )}
                            <div className="mt-4 inline-flex overflow-hidden rounded-[14px] border border-white/15 bg-white/10">
                                {[
                                    ['en', 'English'],
                                    ['hi', 'Hindi'],
                                ].map(([value, label]) => (
                                    <button
                                        key={value}
                                        type="button"
                                        className={`px-4 py-2 text-sm font-semibold ${language === value ? 'bg-white text-slate-900' : 'text-white'}`}
                                        onClick={() => setLanguage(value as 'en' | 'hi')}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <DashboardSection
                title={isManager ? 'School Queue + Approved Library' : 'Approved Content'}
                subtitle={
                    isManager
                        ? 'Your pending and rejected school submissions appear together with the approved shared library.'
                        : 'Students only see approved material for their current class.'
                }
                action={
                    isManager && routes.create ? (
                        <Link
                            href={routes.create}
                            className="rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline"
                        >
                            Create content
                        </Link>
                    ) : undefined
                }
            >
                <div className="grid gap-4 lg:grid-cols-2">
                    {contents.length > 0 ? (
                        contents.map((content) => {
                            const actionUrl = content.file_url || content.external_url;
                            const title = language === 'hi' ? content.title_hi || content.title_en : content.title_en || content.title_hi;
                            const board = language === 'hi' ? content.board_name_hi || content.board_name_en : content.board_name_en || content.board_name_hi;
                            const subject = language === 'hi' ? content.subject_name_hi || content.subject_name_en : content.subject_name_en || content.subject_name_hi;
                            const topic = language === 'hi' ? content.topic_covered_hi || content.topic_covered_en : content.topic_covered_en || content.topic_covered_hi;
                            const description = language === 'hi' ? content.description_hi || content.description_en : content.description_en || content.description_hi;

                            return (
                                <div key={content.key} className="rounded-[22px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(240,249,255,0.94))] p-5">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="flex flex-wrap gap-2">
                                                <Badge tone={statusTone[content.status]}>{content.status}</Badge>
                                                <Badge tone="sky">{content.source_label}</Badge>
                                            </div>
                                            <h3 className="mt-3 text-lg font-semibold text-[var(--dashboard-heading)]">{title || 'Untitled content'}</h3>
                                            <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                                {content.class_name || 'N/A'} • {board || 'Board not added'} • {subject || 'Subject not added'}
                                            </p>
                                        </div>
                                        {isManager && content.status === 'pending' ? <Clock3 className="size-5 text-amber-600" /> : <BookOpen className="size-5 text-sky-600" />}
                                    </div>
                                    <p className="mt-3 text-sm leading-6 text-[var(--dashboard-muted)]">{description || 'No description added.'}</p>
                                    <div className="mt-4 space-y-2 text-sm text-[var(--dashboard-muted)]">
                                        <div>Topic covered: {topic || 'Not added'}</div>
                                        <div>Source: {content.source_label}</div>
                                        <div>Status updated: {content.reviewed_at || 'Awaiting review'}</div>
                                        <div>Published: {content.published_at || 'Not published yet'}</div>
                                        <div>Submitted by: {content.submitted_by || 'Unknown'}</div>
                                    </div>
                                    {content.rejection_reason ? (
                                        <div className="mt-4 rounded-[16px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                            Rejection note: {content.rejection_reason}
                                        </div>
                                    ) : null}
                                    <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                                        <span>Views {content.stats.views}</span>
                                        <span>Likes {content.stats.likes}</span>
                                        <span>Dislikes {content.stats.dislikes}</span>
                                        <span>Shares {content.stats.shares}</span>
                                        <span>Comments {content.stats.comments}</span>
                                    </div>
                                    <div className="mt-4 flex flex-wrap gap-3">
                                        {actionUrl ? (
                                            <a href={actionUrl} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
                                                Open content
                                            </a>
                                        ) : null}
                                        {isManager && content.delete_url ? (
                                            <button type="button" className="inline-flex items-center gap-2 rounded-[14px] border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600" onClick={() => router.delete(content.delete_url as string)}>
                                                <Trash2 className="size-4" />
                                                Delete
                                            </button>
                                        ) : null}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-sm text-[var(--dashboard-muted)]">No e-content is available in this view yet.</p>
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
    tone: 'emerald' | 'amber' | 'rose' | 'sky';
}) {
    const classes = {
        emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        amber: 'border-amber-200 bg-amber-50 text-amber-700',
        rose: 'border-rose-200 bg-rose-50 text-rose-700',
        sky: 'border-sky-200 bg-sky-50 text-sky-700',
    };

    return <span className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] ${classes[tone]}`}>{children}</span>;
}

const statusTone: Record<'approved' | 'pending' | 'rejected', 'emerald' | 'amber' | 'rose'> = {
    approved: 'emerald',
    pending: 'amber',
    rejected: 'rose',
};

EContentIndex.layout = (page: React.ReactNode) => {
    if (React.isValidElement<{ mode?: 'manage' | 'student' }>(page) && page.props.mode === 'student') {
        return <StudentLayout title="Class E-Content">{page}</StudentLayout>;
    }

    return <TenantLayout title="School E-Content">{page}</TenantLayout>;
};
