import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import StudentLayout from '@/Layouts/StudentLayout';
import TenantLayout from '@/Layouts/TenantLayout';
import { Link, router } from '@inertiajs/react';
import { CheckCircle2, Clock3, FileText, Trash2, Video, XCircle } from 'lucide-react';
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
};

type Props = {
    mode: 'manage' | 'student';
    student: {
        name: string;
        class_name: string | null;
    } | null;
    filters: {
        class_id: string;
        status: string;
        source_type: string;
        content_type: string;
        subject: string;
        lesson: string;
        topic: string;
        search: string;
        per_page: string;
    };
    class_options: Option[];
    status_options: Option[];
    source_options: Option[];
    content_type_options: Option[];
    subject_options: Option[];
    lesson_options: Option[];
    lesson_cards: Option[];
    contents: ContentItem[];
    summary: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
    };
    pagination: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
    routes: {
        index: string;
        create: string | null;
    };
};

export default function TenantEContentIndex({
    mode,
    student,
    filters,
    class_options,
    status_options,
    source_options,
    content_type_options,
    subject_options,
    lesson_options,
    lesson_cards,
    contents,
    summary,
    pagination,
    routes,
}: Props) {
    const isManager = mode === 'manage';
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const [draftFilters, setDraftFilters] = React.useState<Props['filters']>(filters);

    const videoItems = React.useMemo(
        () => contents.filter((item) => item.content_type === 'video'),
        [contents],
    );
    const [selectedVideoId, setSelectedVideoId] = React.useState<number | null>(
        videoItems[0]?.id ?? null,
    );

    React.useEffect(() => {
        setDraftFilters(filters);
    }, [filters]);

    React.useEffect(() => {
        setSelectedVideoId(videoItems[0]?.id ?? null);
    }, [videoItems[0]?.id]);

    const selectedVideo =
        videoItems.find((item) => item.id === selectedVideoId) ?? videoItems[0] ?? null;

    const applyFilters = (next: Partial<Props['filters']>, preservePage = false) => {
        const payload = {
            ...draftFilters,
            ...next,
        };

        router.get(
            routes.index,
            {
                class_id: payload.class_id,
                status: payload.status,
                source_type: payload.source_type,
                content_type: payload.content_type,
                subject: payload.subject,
                lesson: payload.lesson,
                topic: payload.topic,
                search: payload.search,
                per_page: payload.per_page,
                page: preservePage ? pagination.current_page : 1,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const goToPage = (page: number) => {
        router.get(
            routes.index,
            {
                ...filters,
                page,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#1e1b4b_0%,#1d4ed8_48%,#0f766e_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(29,78,216,0.25)] sm:px-6 lg:px-7">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_420px] lg:items-end">
                    <div>
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            School E-Content
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            Video approval and lesson review queue
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-[15px]">
                            {isManager
                                ? 'Use the same review-style workflow as superadmin to browse lessons and review video content.'
                                : `Content feed for ${student?.class_name || 'your class'} with the same filter experience.`}
                        </p>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white p-4 text-slate-800 shadow-sm">
                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-slate-500">
                            Filter Header
                        </div>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <input
                                className={headerFieldClassName}
                                value={draftFilters.search}
                                onChange={(event) =>
                                    setDraftFilters((current) => ({
                                        ...current,
                                        search: event.target.value,
                                    }))
                                }
                                placeholder="Search title, lesson"
                            />
                            {isManager ? (
                                <select
                                    className={headerFieldClassName}
                                    value={draftFilters.class_id}
                                    onChange={(event) =>
                                        setDraftFilters((current) => ({
                                            ...current,
                                            class_id: event.target.value,
                                        }))
                                    }
                                >
                                    <option value="">All classes</option>
                                    {class_options.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <div className="rounded-[12px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                                    {student?.class_name || 'Assigned class'}
                                </div>
                            )}
                            <select
                                className={headerFieldClassName}
                                value={draftFilters.status}
                                onChange={(event) =>
                                    setDraftFilters((current) => ({
                                        ...current,
                                        status: event.target.value,
                                    }))
                                }
                            >
                                {status_options.map((option) => (
                                    <option key={option.value || 'all'} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                className={headerFieldClassName}
                                value={draftFilters.source_type}
                                onChange={(event) =>
                                    setDraftFilters((current) => ({
                                        ...current,
                                        source_type: event.target.value,
                                    }))
                                }
                            >
                                {source_options.map((option) => (
                                    <option key={option.value || 'all'} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                className={headerFieldClassName}
                                value={draftFilters.content_type}
                                onChange={(event) =>
                                    setDraftFilters((current) => ({
                                        ...current,
                                        content_type: event.target.value,
                                    }))
                                }
                            >
                                {content_type_options.map((option) => (
                                    <option key={option.value || 'all'} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                className={headerFieldClassName}
                                value={draftFilters.subject}
                                onChange={(event) =>
                                    setDraftFilters((current) => ({
                                        ...current,
                                        subject: event.target.value,
                                    }))
                                }
                            >
                                <option value="">All subjects</option>
                                {subject_options.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                className={headerFieldClassName}
                                value={draftFilters.lesson}
                                onChange={(event) =>
                                    setDraftFilters((current) => ({
                                        ...current,
                                        lesson: event.target.value,
                                    }))
                                }
                            >
                                <option value="">All lessons</option>
                                {lesson_options.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                className={headerFieldClassName}
                                value={draftFilters.per_page}
                                onChange={(event) =>
                                    setDraftFilters((current) => ({
                                        ...current,
                                        per_page: event.target.value,
                                    }))
                                }
                            >
                                {['6', '12', '24', '36'].map((size) => (
                                    <option key={size} value={size}>
                                        {size} per page
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                className="sm:col-span-2 rounded-[12px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)]"
                                onClick={() => applyFilters({})}
                            >
                                Show Content
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard label="Total Items" value={summary.total} helper="All matching records in this queue." accent="bg-gradient-to-br from-sky-500 to-cyan-600" icon={FileText} />
                <MetricCard label="Pending" value={summary.pending} helper="Waiting for review." accent="bg-gradient-to-br from-amber-500 to-orange-600" icon={Clock3} />
                <MetricCard label="Approved" value={summary.approved} helper="Published items." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={CheckCircle2} />
                <MetricCard label="Rejected" value={summary.rejected} helper="Rejected with audit trail." accent="bg-gradient-to-br from-rose-500 to-pink-600" icon={XCircle} />
            </div>

            {filters.class_id ? (
                <DashboardSection
                    title="Lessons By Class"
                    subtitle="Click a lesson card to load its videos."
                    action={
                        <button
                            type="button"
                            className="rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)]"
                            onClick={() => applyFilters({ lesson: '' })}
                        >
                            Clear lesson
                        </button>
                    }
                >
                    {lesson_cards.length > 0 ? (
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                            {lesson_cards.map((lesson) => {
                                const active = filters.lesson === lesson.value;

                                return (
                                    <button
                                        key={lesson.value}
                                        type="button"
                                        onClick={() => applyFilters({ lesson: lesson.value })}
                                        className={`rounded-[18px] border p-4 text-left transition ${
                                            active
                                                ? 'border-sky-300 bg-sky-50'
                                                : 'border-[var(--dashboard-line)] bg-white hover:border-sky-200'
                                        }`}
                                    >
                                        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                                            <Video className="size-3.5" /> Lesson
                                        </div>
                                        <div className="mt-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {lesson.label}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-sm text-[var(--dashboard-muted)]">
                            No lessons found for this class and filters.
                        </p>
                    )}
                </DashboardSection>
            ) : null}

            {selectedVideo ? (
                <DashboardSection
                    title="Selected Lesson Video"
                    subtitle="Preview the selected lesson video before taking action."
                >
                    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_320px]">
                        <div className="overflow-hidden rounded-[20px] border border-[var(--dashboard-line)] bg-black">
                            {selectedVideo.file_url ? (
                                <video
                                    key={`video-${selectedVideo.id}`}
                                    className="aspect-video w-full"
                                    controls
                                    src={selectedVideo.file_url}
                                />
                            ) : selectedVideo.external_url ? (
                                <iframe
                                    key={`frame-${selectedVideo.id}`}
                                    className="aspect-video w-full"
                                    src={toEmbeddableUrl(selectedVideo.external_url)}
                                    title="Lesson video"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            ) : (
                                <div className="flex aspect-video items-center justify-center text-sm text-slate-300">
                                    No playable video URL available
                                </div>
                            )}
                        </div>
                        <div className="space-y-3 rounded-[20px] border border-[var(--dashboard-line)] bg-white p-4">
                            <h3 className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                {language === 'hi'
                                    ? selectedVideo.title_hi || selectedVideo.title_en || 'Untitled'
                                    : selectedVideo.title_en || selectedVideo.title_hi || 'Untitled'}
                            </h3>
                            <p className="text-sm text-[var(--dashboard-muted)]">
                                {selectedVideo.class_name} • {selectedVideo.source_label}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <Badge tone={statusTone[selectedVideo.status]}>{selectedVideo.status}</Badge>
                                <Badge tone="sky">video</Badge>
                            </div>
                        </div>
                    </div>
                </DashboardSection>
            ) : null}

            <DashboardSection
                title="Approval Queue"
                subtitle="Review and manage your school + shared content in one place."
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
                        {isManager && routes.create ? (
                            <Link
                                href={routes.create}
                                className="rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline"
                            >
                                Create content
                            </Link>
                        ) : null}
                    </div>
                }
            >
                <div className="grid gap-4">
                    {contents.length > 0 ? (
                        contents.map((content) => {
                            const actionUrl = content.file_url || content.external_url;
                            const title =
                                language === 'hi'
                                    ? content.title_hi || content.title_en
                                    : content.title_en || content.title_hi;
                            const board =
                                language === 'hi'
                                    ? content.board_name_hi || content.board_name_en
                                    : content.board_name_en || content.board_name_hi;
                            const subject =
                                language === 'hi'
                                    ? content.subject_name_hi || content.subject_name_en
                                    : content.subject_name_en || content.subject_name_hi;
                            const lesson =
                                language === 'hi'
                                    ? content.lesson_name_hi || content.lesson_name_en
                                    : content.lesson_name_en || content.lesson_name_hi;
                            const topic =
                                language === 'hi'
                                    ? content.topic_covered_hi || content.topic_covered_en
                                    : content.topic_covered_en || content.topic_covered_hi;
                            const description =
                                language === 'hi'
                                    ? content.description_hi || content.description_en
                                    : content.description_en || content.description_hi;

                            return (
                                <div key={content.key} className="rounded-[24px] border border-[var(--dashboard-line)] bg-white p-5 shadow-sm">
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                        <div
                                            className={
                                                content.content_type === 'video'
                                                    ? 'grid flex-1 gap-4 xl:grid-cols-[minmax(0,460px)_minmax(0,1fr)] xl:items-start'
                                                    : 'flex-1'
                                            }
                                        >
                                            {content.content_type === 'video' ? (
                                                <div className="overflow-hidden rounded-[16px] border border-[var(--dashboard-line)] bg-black">
                                                    {content.file_url ? (
                                                        <video
                                                            className="aspect-video w-full"
                                                            controls
                                                            src={content.file_url}
                                                        />
                                                    ) : content.external_url ? (
                                                        <iframe
                                                            className="aspect-video w-full"
                                                            src={toEmbeddableUrl(content.external_url)}
                                                            title={`Video ${content.id}`}
                                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                            allowFullScreen
                                                        />
                                                    ) : (
                                                        <div className="flex aspect-video items-center justify-center text-sm text-slate-300">
                                                            No playable video URL available
                                                        </div>
                                                    )}
                                                </div>
                                            ) : null}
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
                                                    <div>Submitted by: {content.submitted_by || 'Unknown'}</div>
                                                    <div>Published: {content.published_at || 'Not published'}</div>
                                                    <div>Last review: {content.reviewed_at || 'Pending'}</div>
                                                </div>
                                                {content.rejection_reason ? (
                                                    <div className="rounded-[16px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                                        Rejection note: {content.rejection_reason}
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>

                                        <div className="flex min-w-[220px] flex-col gap-3">
                                            {content.content_type === 'video' ? (
                                                <button
                                                    type="button"
                                                    className="rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-center text-sm font-semibold text-[var(--dashboard-heading)]"
                                                    onClick={() => setSelectedVideoId(content.id)}
                                                >
                                                    Show video
                                                </button>
                                            ) : null}
                                            {actionUrl ? (
                                                <a href={actionUrl} target="_blank" rel="noreferrer" className="rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-center text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
                                                    Open content
                                                </a>
                                            ) : null}
                                            {isManager && content.delete_url ? (
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center justify-center gap-2 rounded-[14px] border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600"
                                                    onClick={() => {
                                                        if (window.confirm('Delete this e-content item?')) {
                                                            router.delete(content.delete_url as string);
                                                        }
                                                    }}
                                                >
                                                    <Trash2 className="size-4" />
                                                    Delete
                                                </button>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-sm text-[var(--dashboard-muted)]">No e-content matched the current filters.</p>
                    )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--dashboard-line)] bg-white p-3 text-sm text-[var(--dashboard-muted)]">
                    <div>
                        Showing {pagination.from ?? 0}-{pagination.to ?? 0} of {pagination.total}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={pagination.current_page <= 1}
                            className="rounded-[12px] border border-[var(--dashboard-line)] px-3 py-1.5 font-semibold text-[var(--dashboard-heading)] disabled:opacity-50"
                            onClick={() => goToPage(pagination.current_page - 1)}
                        >
                            Previous
                        </button>
                        <span>
                            Page {pagination.current_page} of {pagination.last_page}
                        </span>
                        <button
                            type="button"
                            disabled={pagination.current_page >= pagination.last_page}
                            className="rounded-[12px] border border-[var(--dashboard-line)] px-3 py-1.5 font-semibold text-[var(--dashboard-heading)] disabled:opacity-50"
                            onClick={() => goToPage(pagination.current_page + 1)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </DashboardSection>
        </div>
    );
}

const headerFieldClassName =
    'w-full rounded-[12px] border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none';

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

function toEmbeddableUrl(url: string): string {
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/i);

    if (youtubeMatch?.[1]) {
        return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    return url;
}

const statusTone: Record<'approved' | 'pending' | 'rejected', 'emerald' | 'amber' | 'rose'> = {
    approved: 'emerald',
    pending: 'amber',
    rejected: 'rose',
};

TenantEContentIndex.layout = (page: React.ReactElement<{ mode?: 'manage' | 'student' }>) => {
    const props = page.props;

    if (props.mode === 'student') {
        return <StudentLayout title="Class E-Content">{page}</StudentLayout>;
    }

    return <TenantLayout title="School E-Content">{page}</TenantLayout>;
};
