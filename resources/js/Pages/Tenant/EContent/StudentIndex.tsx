import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import StudentLayout from '@/Layouts/StudentLayout';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { Link, router } from '@inertiajs/react';
import clsx from 'clsx';
import {
    BookOpen,
    ChevronRight,
    Clock3,
    ExternalLink,
    FileText,
    FolderOpen,
    GraduationCap,
    Languages,
    MessageSquareQuote,
    MonitorPlay,
    PlayCircle,
    Search,
    Sparkles,
    Video,
    X,
} from 'lucide-react';
import React from 'react';

type CheckpointOption = {
    id: string;
    label_en: string;
    label_hi: string;
    is_correct: boolean;
    feedback_en: string;
    feedback_hi: string;
};

type Checkpoint = {
    id: string;
    type: 'quiz' | 'question_answer';
    time_seconds: number;
    title_en: string;
    title_hi: string;
    prompt_en: string;
    prompt_hi: string;
    answer_en?: string;
    answer_hi?: string;
    options?: CheckpointOption[];
};

type ContentItem = {
    id: number;
    key: string;
    source_type: string;
    source_label: string;
    class_name: string | null;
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
    published_at: string | null;
    file_url: string | null;
    file_name: string | null;
    external_url: string | null;
    duration_seconds: number | null;
    interactive_payload?: {
        duration_seconds?: number;
        subtitle_en?: string;
        subtitle_hi?: string;
        checkpoints?: Checkpoint[];
    } | null;
};

type LessonNode = {
    id: string;
    name_en: string | null;
    name_hi: string | null;
    video_count: number;
    resource_count: number;
    videos: ContentItem[];
    resources: ContentItem[];
};

type SubjectNode = {
    id: string;
    name_en: string | null;
    name_hi: string | null;
    lesson_count: number;
    video_count: number;
    resource_count: number;
    lessons: LessonNode[];
};

type Props = {
    student: {
        name: string;
        first_name: string;
        class_name: string | null;
    };
    library: {
        subject_count: number;
        lesson_count: number;
        video_count: number;
        resource_count: number;
        total_count: number;
    };
    subjects: SubjectNode[];
    selected: {
        subject_id: string | null;
        lesson_id: string | null;
    };
    routes: {
        dashboard: string;
        index: string;
    };
};

export default function StudentEContentIndex({
    student,
    library,
    subjects,
    selected,
    routes,
}: Props) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const [search, setSearch] = React.useState('');
    const [playerOpen, setPlayerOpen] = React.useState(false);
    const deferredSearch = React.useDeferredValue(search);

    const selectedSubject =
        subjects.find((subject) => subject.id === selected.subject_id) ?? null;
    const selectedLesson =
        selectedSubject?.lessons.find((lesson) => lesson.id === selected.lesson_id) ?? null;

    const visibleSubjects = React.useMemo(
        () => filterSubjects(subjects, deferredSearch),
        [deferredSearch, subjects],
    );
    const visibleLessons = React.useMemo(
        () => filterLessons(selectedSubject?.lessons ?? [], deferredSearch),
        [deferredSearch, selectedSubject?.lessons],
    );
    const visibleVideos = React.useMemo(
        () => filterContents(selectedLesson?.videos ?? [], deferredSearch),
        [deferredSearch, selectedLesson?.videos],
    );
    const visibleResources = React.useMemo(
        () => filterContents(selectedLesson?.resources ?? [], deferredSearch),
        [deferredSearch, selectedLesson?.resources],
    );

    const [selectedVideoId, setSelectedVideoId] = React.useState<number | null>(
        selectedLesson?.videos[0]?.id ?? null,
    );

    React.useEffect(() => {
        setSelectedVideoId(selectedLesson?.videos[0]?.id ?? null);
    }, [selectedLesson?.id]);

    const selectedVideo =
        visibleVideos.find((item) => item.id === selectedVideoId) ??
        selectedLesson?.videos.find((item) => item.id === selectedVideoId) ??
        visibleVideos[0] ??
        selectedLesson?.videos[0] ??
        null;

    const checkpointCount = selectedVideo?.interactive_payload?.checkpoints?.length ?? 0;

    const visitStep = (params: Record<string, string>) => {
        router.get(routes.index, params, {
            preserveScroll: false,
            preserveState: false,
        });
    };

    const pageTitle = selectedLesson
        ? translate(language, selectedLesson.name_en, selectedLesson.name_hi, 'Lesson Videos')
        : selectedSubject
          ? translate(language, selectedSubject.name_en, selectedSubject.name_hi, 'Lessons')
          : 'Subjects';

    const pageSubtitle = selectedLesson
        ? 'Open a video to preview it here or launch the fullscreen player with timed quiz checkpoints.'
        : selectedSubject
          ? 'Click one lesson to open its full video list on the next page.'
          : 'Choose a subject folder to open all lessons for that subject in the whole window.';

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.24),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.18),transparent_30%),linear-gradient(135deg,#0f172a_0%,#1d4ed8_48%,#164e63_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(15,23,42,0.32)] sm:px-6 lg:px-7">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_340px] lg:items-end">
                    <div>
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            Student E-Content
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            {pageTitle}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-[15px]">
                            {pageSubtitle}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white/78">
                            <HeroPill icon={GraduationCap} label={student.class_name || 'Class not assigned'} />
                            <HeroPill icon={BookOpen} label={`${library.subject_count} subjects`} />
                            <HeroPill icon={FolderOpen} label={`${library.lesson_count} lessons`} />
                            <HeroPill icon={Video} label={`${library.video_count} videos`} />
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
                            <span>E-Content</span>
                            {selectedSubject ? (
                                <>
                                    <ChevronRight className="size-3.5" />
                                    <span>
                                        {translate(
                                            language,
                                            selectedSubject.name_en,
                                            selectedSubject.name_hi,
                                            'Subject',
                                        )}
                                    </span>
                                </>
                            ) : null}
                            {selectedLesson ? (
                                <>
                                    <ChevronRight className="size-3.5" />
                                    <span>
                                        {translate(
                                            language,
                                            selectedLesson.name_en,
                                            selectedLesson.name_hi,
                                            'Lesson',
                                        )}
                                    </span>
                                </>
                            ) : null}
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/62">
                            Navigation
                        </div>
                        <div className="mt-4 space-y-3">
                            <ExplorerStat label="Current page" value={pageTitle} />
                            <ExplorerStat
                                label="Visible items"
                                value={
                                    selectedLesson
                                        ? visibleVideos.length + visibleResources.length
                                        : selectedSubject
                                          ? visibleLessons.length
                                          : visibleSubjects.length
                                }
                            />
                            <ExplorerStat label="Reading mode" value={language === 'hi' ? 'Hindi' : 'English'} />
                        </div>

                        <div className="mt-5 flex flex-wrap gap-3">
                            <Link
                                href={routes.dashboard}
                                className="inline-flex items-center rounded-[14px] border border-white/18 px-4 py-2 text-sm font-semibold text-white no-underline transition hover:bg-white/10"
                            >
                                Back to dashboard
                            </Link>
                            {selectedSubject ? (
                                <button
                                    type="button"
                                    className="inline-flex items-center rounded-[14px] border border-white/18 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                                    onClick={() => visitStep({})}
                                >
                                    Subjects
                                </button>
                            ) : null}
                            {selectedLesson && selectedSubject ? (
                                <button
                                    type="button"
                                    className="inline-flex items-center rounded-[14px] border border-white/18 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                                    onClick={() => visitStep({ subject: selectedSubject.id })}
                                >
                                    Lessons
                                </button>
                            ) : null}
                            {selectedVideo ? (
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-2 rounded-[14px] bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                                    onClick={() => setPlayerOpen(true)}
                                >
                                    <PlayCircle className="size-4" />
                                    Play video
                                </button>
                            ) : null}
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label={selectedLesson ? 'Lesson Videos' : selectedSubject ? 'Subject Lessons' : 'Subjects'}
                    value={
                        selectedLesson
                            ? selectedLesson.video_count
                            : selectedSubject
                              ? selectedSubject.lesson_count
                              : library.subject_count
                    }
                    helper={
                        selectedLesson
                            ? 'Videos available in the selected lesson.'
                            : selectedSubject
                              ? 'Lessons inside the selected subject.'
                              : 'Main subject folders for your class.'
                    }
                    accent="bg-gradient-to-br from-sky-500 to-cyan-600"
                    icon={selectedLesson ? Video : BookOpen}
                />
                <MetricCard
                    label={selectedLesson ? 'Resources' : selectedSubject ? 'Subject Videos' : 'Lessons'}
                    value={
                        selectedLesson
                            ? selectedLesson.resource_count
                            : selectedSubject
                              ? selectedSubject.video_count
                              : library.lesson_count
                    }
                    helper={
                        selectedLesson
                            ? 'Notes, worksheets, and extra study files.'
                            : selectedSubject
                              ? 'Total videos available in this subject.'
                              : 'Lesson folders available across all subjects.'
                    }
                    accent="bg-gradient-to-br from-emerald-500 to-teal-600"
                    icon={selectedLesson ? FileText : FolderOpen}
                />
                <MetricCard
                    label={selectedLesson ? 'Interactive' : 'Visible'}
                    value={
                        selectedLesson
                            ? checkpointCount
                            : selectedSubject
                              ? visibleLessons.length
                              : visibleSubjects.length
                    }
                    helper={
                        selectedLesson
                            ? 'Quiz and question-answer checkpoints in the selected video.'
                            : 'Cards currently visible after search.'
                    }
                    accent="bg-gradient-to-br from-amber-500 to-orange-600"
                    icon={selectedLesson ? Sparkles : Search}
                />
                <MetricCard
                    label="Language"
                    value={language === 'hi' ? 'Hindi' : 'English'}
                    helper="Switch labels and descriptions while you browse."
                    accent="bg-gradient-to-br from-indigo-500 to-sky-600"
                    icon={Languages}
                />
            </div>

            <DashboardSection
                title={selectedLesson ? 'Lesson Videos' : selectedSubject ? 'Subject Lessons' : 'Class Subjects'}
                subtitle={pageSubtitle}
                action={
                    <div className="flex flex-col gap-3 md:flex-row">
                        <label className="flex min-w-[250px] items-center gap-3 rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3">
                            <Search className="size-4 text-[var(--dashboard-muted)]" />
                            <input
                                className="w-full bg-transparent text-sm outline-none"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder={
                                    selectedLesson
                                        ? 'Search videos or resources'
                                        : selectedSubject
                                          ? 'Search lessons'
                                          : 'Search subjects'
                                }
                            />
                        </label>
                        <div className="inline-flex overflow-hidden rounded-[14px] border border-[var(--dashboard-line)] bg-white">
                            {[
                                ['en', 'English'],
                                ['hi', 'Hindi'],
                            ].map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    className={clsx(
                                        'px-4 py-2 text-sm font-semibold',
                                        language === value
                                            ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]'
                                            : 'text-[var(--dashboard-heading)]',
                                    )}
                                    onClick={() => setLanguage(value as 'en' | 'hi')}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                }
            >
                {!selectedSubject ? (
                    visibleSubjects.length > 0 ? (
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {visibleSubjects.map((subject) => (
                                <button
                                    key={subject.id}
                                    type="button"
                                    className="rounded-[26px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,#ffffff,#f8fafc)] p-6 text-left shadow-[0_18px_45px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-[0_24px_55px_rgba(14,165,233,0.12)]"
                                    onClick={() => visitStep({ subject: subject.id })}
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex size-14 items-center justify-center rounded-[18px] bg-amber-100 text-amber-700">
                                            <FolderOpen className="size-7" />
                                        </div>
                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-600">
                                            Subject
                                        </span>
                                    </div>
                                    <div className="mt-5 text-xl font-semibold tracking-[-0.03em] text-[var(--dashboard-heading)]">
                                        {translate(language, subject.name_en, subject.name_hi, 'Untitled subject')}
                                    </div>
                                    <div className="mt-4 grid gap-2 text-sm text-[var(--dashboard-muted)]">
                                        <div>{subject.lesson_count} lessons</div>
                                        <div>{subject.video_count} videos</div>
                                        <div>{subject.resource_count} resources</div>
                                    </div>
                                    <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-700">
                                        Open lessons <ChevronRight className="size-4" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            title="No subjects found"
                            description="Try a shorter search term to bring your subject folders back."
                        />
                    )
                ) : !selectedLesson ? (
                    visibleLessons.length > 0 ? (
                        <div className="space-y-5">
                            <div className="rounded-[26px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#eff6ff_0%,#f8fafc_100%)] p-6">
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                    <div>
                                        <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dashboard-muted)]">
                                            Selected Subject
                                        </div>
                                        <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[var(--dashboard-heading)]">
                                            {translate(
                                                language,
                                                selectedSubject.name_en,
                                                selectedSubject.name_hi,
                                                'Subject',
                                            )}
                                        </h3>
                                        <p className="mt-2 text-sm leading-7 text-[var(--dashboard-muted)]">
                                            Click one lesson below to open its full video page in the whole window.
                                        </p>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-3">
                                        <MiniStat label="Lessons" value={selectedSubject.lesson_count} />
                                        <MiniStat label="Videos" value={selectedSubject.video_count} />
                                        <MiniStat label="Resources" value={selectedSubject.resource_count} />
                                    </div>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {visibleLessons.map((lesson) => (
                                    <button
                                        key={lesson.id}
                                        type="button"
                                        className="rounded-[24px] border border-[var(--dashboard-line)] bg-white p-5 text-left shadow-[0_16px_40px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:border-sky-200 hover:bg-sky-50/40"
                                        onClick={() =>
                                            visitStep({
                                                subject: selectedSubject.id,
                                                lesson: lesson.id,
                                            })
                                        }
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex size-12 items-center justify-center rounded-[16px] bg-sky-100 text-sky-700">
                                                <BookOpen className="size-6" />
                                            </div>
                                            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-600">
                                                Lesson
                                            </span>
                                        </div>
                                        <div className="mt-5 text-lg font-semibold text-[var(--dashboard-heading)]">
                                            {translate(language, lesson.name_en, lesson.name_hi, 'Untitled lesson')}
                                        </div>
                                        <div className="mt-4 grid gap-2 text-sm text-[var(--dashboard-muted)]">
                                            <div>{lesson.video_count} videos ready</div>
                                            <div>{lesson.resource_count} extra resources</div>
                                        </div>
                                        <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-700">
                                            Open lesson page <ChevronRight className="size-4" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <EmptyState
                            title="No lessons found"
                            description="Try a different search or go back to the subjects page."
                        />
                    )
                ) : (
                    <div className="space-y-6">
                        <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#eff6ff_0%,#ecfeff_42%,#f0fdf4_100%)] p-6 shadow-[0_20px_50px_rgba(14,165,233,0.08)]">
                            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_320px] xl:items-start">
                                <div>
                                    <div className="flex flex-wrap gap-2">
                                        <PageChip>
                                            {translate(
                                                language,
                                                selectedSubject.name_en,
                                                selectedSubject.name_hi,
                                                'Subject',
                                            )}
                                        </PageChip>
                                        <PageChip>{student.class_name || 'Class'}</PageChip>
                                        <PageChip>{selectedLesson.video_count} videos</PageChip>
                                    </div>
                                    <h3 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-slate-900">
                                        {translate(
                                            language,
                                            selectedLesson.name_en,
                                            selectedLesson.name_hi,
                                            'Lesson',
                                        )}
                                    </h3>
                                    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                                        Choose any video below. When you click play, the lesson opens in a fullscreen modal with video playback and quiz or question-answer checkpoints while it runs.
                                    </p>

                                    {selectedVideo ? (
                                        <div className="mt-5 rounded-[22px] border border-slate-200 bg-slate-950 p-5 text-white shadow-[0_24px_60px_rgba(15,23,42,0.24)]">
                                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                                <div className="min-w-0 flex-1">
                                                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
                                                        Selected Video
                                                    </div>
                                                    <div className="mt-3 text-xl font-semibold tracking-[-0.03em]">
                                                        {translate(
                                                            language,
                                                            selectedVideo.title_en,
                                                            selectedVideo.title_hi,
                                                            'Untitled video',
                                                        )}
                                                    </div>
                                                    <p className="mt-3 text-sm leading-7 text-slate-300">
                                                        {translate(
                                                            language,
                                                            selectedVideo.description_en,
                                                            selectedVideo.description_hi,
                                                            'Open the fullscreen player to start this lesson.',
                                                        )}
                                                    </p>
                                                </div>
                                                <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[240px] lg:grid-cols-1">
                                                    <MiniStat
                                                        label="Duration"
                                                        value={formatTime(
                                                            selectedVideo.duration_seconds ??
                                                                selectedVideo.interactive_payload
                                                                    ?.duration_seconds ??
                                                                0,
                                                        )}
                                                        dark
                                                    />
                                                    <MiniStat
                                                        label="Interactive"
                                                        value={checkpointCount}
                                                        dark
                                                    />
                                                </div>
                                            </div>

                                            <div className="mt-5 flex flex-wrap gap-3">
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center gap-2 rounded-[16px] bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                                                    onClick={() => setPlayerOpen(true)}
                                                >
                                                    <MonitorPlay className="size-4" />
                                                    Play fullscreen
                                                </button>
                                                {buildContentUrl(selectedVideo) ? (
                                                    <a
                                                        href={buildContentUrl(selectedVideo) as string}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-2 rounded-[16px] border border-white/12 px-4 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-white/8"
                                                    >
                                                        <ExternalLink className="size-4" />
                                                        Open source
                                                    </a>
                                                ) : null}
                                            </div>
                                        </div>
                                    ) : null}
                                </div>

                                <div className="rounded-[22px] border border-white/60 bg-white/75 p-4 backdrop-blur">
                                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">
                                        Lesson Summary
                                    </div>
                                    <div className="mt-4 space-y-3">
                                        <SummaryRow label="Videos" value={selectedLesson.video_count} />
                                        <SummaryRow label="Resources" value={selectedLesson.resource_count} />
                                        <SummaryRow label="Language" value={language === 'hi' ? 'Hindi' : 'English'} />
                                        <SummaryRow label="Search mode" value={search.trim() === '' ? 'All items' : 'Filtered'} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <SectionHeader
                                title="Videos"
                                subtitle="Each click stays on this lesson page and updates the selected video."
                            />
                            {visibleVideos.length > 0 ? (
                                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                    {visibleVideos.map((videoItem) => {
                                        const active = selectedVideo?.id === videoItem.id;

                                        return (
                                            <button
                                                key={videoItem.key}
                                                type="button"
                                                className={clsx(
                                                    'rounded-[24px] border p-5 text-left transition',
                                                    active
                                                        ? 'border-sky-300 bg-sky-50 shadow-[0_18px_40px_rgba(14,165,233,0.12)]'
                                                        : 'border-[var(--dashboard-line)] bg-white hover:border-sky-200 hover:bg-sky-50/40',
                                                )}
                                                onClick={() => setSelectedVideoId(videoItem.id)}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                                                            {videoItem.source_label}
                                                        </div>
                                                        <div className="mt-2 text-lg font-semibold text-[var(--dashboard-heading)]">
                                                            {translate(
                                                                language,
                                                                videoItem.title_en,
                                                                videoItem.title_hi,
                                                                'Untitled video',
                                                            )}
                                                        </div>
                                                    </div>
                                                    <Video className="size-5 text-sky-600" />
                                                </div>

                                                <div className="mt-4 grid gap-2 text-sm text-[var(--dashboard-muted)]">
                                                    <div>
                                                        Topic:{' '}
                                                        {translate(
                                                            language,
                                                            videoItem.topic_covered_en,
                                                            videoItem.topic_covered_hi,
                                                            'Not added',
                                                        )}
                                                    </div>
                                                    <div>
                                                        Duration:{' '}
                                                        {formatTime(
                                                            videoItem.duration_seconds ??
                                                                videoItem.interactive_payload
                                                                    ?.duration_seconds ??
                                                                0,
                                                        )}
                                                    </div>
                                                    <div>
                                                        Interactive cues:{' '}
                                                        {videoItem.interactive_payload?.checkpoints
                                                            ?.length ?? 0}
                                                    </div>
                                                </div>

                                                <div className="mt-5 flex flex-wrap gap-3">
                                                    <button
                                                        type="button"
                                                        className="inline-flex items-center gap-2 rounded-[14px] bg-[var(--dashboard-button)] px-3 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)]"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            setSelectedVideoId(videoItem.id);
                                                            setPlayerOpen(true);
                                                        }}
                                                    >
                                                        <PlayCircle className="size-4" />
                                                        Play
                                                    </button>
                                                    {buildContentUrl(videoItem) ? (
                                                        <a
                                                            href={buildContentUrl(videoItem) as string}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-2 rounded-[14px] border border-[var(--dashboard-line)] px-3 py-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                                                            onClick={(event) => event.stopPropagation()}
                                                        >
                                                            <ExternalLink className="size-4" />
                                                            Open
                                                        </a>
                                                    ) : null}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : (
                                <EmptyState
                                    title="No videos found"
                                    description="Try clearing the search to see the full lesson video list."
                                />
                            )}
                        </div>

                        <div className="space-y-4">
                            <SectionHeader
                                title="Resources"
                                subtitle="Notes, worksheets, and other lesson material open in a new tab."
                            />
                            {visibleResources.length > 0 ? (
                                <div className="grid gap-3">
                                    {visibleResources.map((resource) => (
                                        <a
                                            key={resource.key}
                                            href={buildContentUrl(resource) as string}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex flex-col gap-3 rounded-[22px] border border-[var(--dashboard-line)] bg-white p-5 text-left no-underline transition hover:border-sky-200 hover:bg-sky-50/30 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="min-w-0">
                                                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                                                    {resource.content_type}
                                                </div>
                                                <div className="mt-2 text-base font-semibold text-[var(--dashboard-heading)]">
                                                    {translate(
                                                        language,
                                                        resource.title_en,
                                                        resource.title_hi,
                                                        'Untitled resource',
                                                    )}
                                                </div>
                                                <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                                    {translate(
                                                        language,
                                                        resource.description_en,
                                                        resource.description_hi,
                                                        'Open this resource in a new tab.',
                                                    )}
                                                </div>
                                            </div>
                                            <div className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700">
                                                <ExternalLink className="size-4" />
                                                Open resource
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <EmptyState
                                    title="No resources found"
                                    description="This lesson may only contain videos right now."
                                />
                            )}
                        </div>
                    </div>
                )}
            </DashboardSection>

            <LessonPlayerDialog
                open={playerOpen}
                onOpenChange={setPlayerOpen}
                lesson={selectedLesson}
                language={language}
                selectedVideoId={selectedVideoId}
                onSelectVideo={setSelectedVideoId}
            />
        </div>
    );
}

function HeroPill({
    icon: Icon,
    label,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
}) {
    return (
        <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-3 py-1.5">
            <Icon className="size-4 text-white/80" />
            <span>{label}</span>
        </div>
    );
}

function ExplorerStat({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between rounded-[16px] border border-white/10 bg-black/10 px-4 py-3">
            <span className="text-sm text-white/72">{label}</span>
            <span className="text-sm font-semibold text-white">{value}</span>
        </div>
    );
}

function MiniStat({
    label,
    value,
    dark = false,
}: {
    label: string;
    value: React.ReactNode;
    dark?: boolean;
}) {
    return (
        <div
            className={clsx(
                'rounded-[18px] border px-4 py-3',
                dark
                    ? 'border-white/10 bg-white/[0.04] text-white'
                    : 'border-white/60 bg-white/80 text-slate-900',
            )}
        >
            <div
                className={clsx(
                    'text-[11px] font-bold uppercase tracking-[0.18em]',
                    dark ? 'text-slate-400' : 'text-slate-500',
                )}
            >
                {label}
            </div>
            <div className="mt-2 text-sm font-semibold">{value}</div>
        </div>
    );
}

function PageChip({ children }: { children: React.ReactNode }) {
    return (
        <span className="inline-flex rounded-full border border-white/60 bg-white/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-700">
            {children}
        </span>
    );
}

function SummaryRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-[16px] border border-slate-200 bg-white px-4 py-3">
            <div className="text-sm text-slate-500">{label}</div>
            <div className="text-sm font-semibold text-slate-900">{value}</div>
        </div>
    );
}

function SectionHeader({
    title,
    subtitle,
}: {
    title: string;
    subtitle: string;
}) {
    return (
        <div>
            <div className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--dashboard-muted)]">
                {title}
            </div>
            <p className="mt-1 text-sm text-[var(--dashboard-muted)]">{subtitle}</p>
        </div>
    );
}

function EmptyState({
    title,
    description,
    dark = false,
}: {
    title: string;
    description: string;
    dark?: boolean;
}) {
    return (
        <div
            className={clsx(
                'rounded-[24px] border px-5 py-8 text-center',
                dark
                    ? 'border-white/10 bg-white/[0.04] text-white'
                    : 'border-[var(--dashboard-line)] bg-slate-50 text-[var(--dashboard-heading)]',
            )}
        >
            <div className={clsx('text-sm font-semibold', dark ? 'text-white' : 'text-[var(--dashboard-heading)]')}>
                {title}
            </div>
            <p className={clsx('mt-2 text-sm leading-6', dark ? 'text-slate-300' : 'text-[var(--dashboard-muted)]')}>
                {description}
            </p>
        </div>
    );
}

function LessonPlayerDialog({
    open,
    onOpenChange,
    lesson,
    language,
    selectedVideoId,
    onSelectVideo,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    lesson: LessonNode | null;
    language: 'en' | 'hi';
    selectedVideoId: number | null;
    onSelectVideo: (videoId: number | null) => void;
}) {
    const videoRef = React.useRef<HTMLVideoElement | null>(null);
    const activeVideo =
        lesson?.videos.find((video) => video.id === selectedVideoId) ?? lesson?.videos[0] ?? null;
    const playback = React.useMemo(() => buildPlayback(activeVideo), [activeVideo]);
    const [currentTime, setCurrentTime] = React.useState(0);
    const [dismissedIds, setDismissedIds] = React.useState<string[]>([]);
    const [selectedAnswers, setSelectedAnswers] = React.useState<Record<string, string | undefined>>(
        {},
    );

    React.useEffect(() => {
        setCurrentTime(0);
        setDismissedIds([]);
        setSelectedAnswers({});

        if (videoRef.current) {
            videoRef.current.currentTime = 0;
        }
    }, [activeVideo?.id]);

    React.useEffect(() => {
        if (!open && videoRef.current) {
            videoRef.current.pause();
        }
    }, [open]);

    const activeCheckpoint = React.useMemo(() => {
        if (playback.source_kind !== 'video') {
            return null;
        }

        return playback.checkpoints.find(
            (checkpoint) =>
                currentTime >= checkpoint.time_seconds &&
                currentTime <= checkpoint.time_seconds + 14 &&
                !dismissedIds.includes(checkpoint.id),
        );
    }, [currentTime, dismissedIds, playback.checkpoints, playback.source_kind]);

    const jumpToCheckpoint = (checkpoint: Checkpoint) => {
        if (!videoRef.current) {
            return;
        }

        videoRef.current.currentTime = checkpoint.time_seconds;
        videoRef.current.play().catch(() => {
            // Ignore autoplay failures after manual seeking.
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="h-[calc(100vh-1rem)] w-[calc(100vw-1rem)] max-w-none overflow-hidden rounded-[30px] border border-slate-800 bg-slate-950 p-0 text-white shadow-[0_30px_90px_rgba(15,23,42,0.56)] sm:h-[calc(100vh-2rem)] sm:w-[calc(100vw-2rem)] [&>button]:hidden">
                <DialogTitle className="sr-only">
                    {translate(
                        language,
                        activeVideo?.title_en,
                        activeVideo?.title_hi,
                        'Lesson player',
                    )}
                </DialogTitle>
                <DialogDescription className="sr-only">
                    Fullscreen video player with timed quiz and question-answer prompts.
                </DialogDescription>

                <div className="flex h-full flex-col">
                    <div className="border-b border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.94),rgba(15,23,42,0.72))] px-5 py-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
                                    Fullscreen learning player
                                </div>
                                <div className="mt-2 text-lg font-semibold text-white">
                                    {translate(
                                        language,
                                        activeVideo?.title_en,
                                        activeVideo?.title_hi,
                                        'Choose a lesson video',
                                    )}
                                </div>
                            </div>
                            <button
                                type="button"
                                className="inline-flex items-center gap-2 rounded-[14px] border border-white/12 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/8"
                                onClick={() => onOpenChange(false)}
                            >
                                <X className="size-4" />
                                Close
                            </button>
                        </div>
                    </div>

                    <div className="grid min-h-0 flex-1 gap-px bg-white/10 xl:grid-cols-[minmax(0,1fr)_380px]">
                        <div className="min-h-0 overflow-y-auto bg-[linear-gradient(180deg,#020617,#0f172a)] p-4 sm:p-5">
                            {activeVideo ? (
                                <div className="space-y-4">
                                    <div className="overflow-hidden rounded-[24px] border border-white/10 bg-black shadow-[0_24px_60px_rgba(15,23,42,0.45)]">
                                        <div className="relative">
                                            {playback.source_kind === 'video' ? (
                                                <video
                                                    ref={videoRef}
                                                    key={`player-${activeVideo.id}`}
                                                    className="aspect-video w-full bg-black object-contain"
                                                    controls
                                                    autoPlay
                                                    preload="metadata"
                                                    onTimeUpdate={(event) =>
                                                        setCurrentTime(event.currentTarget.currentTime)
                                                    }
                                                >
                                                    <source src={playback.source_url} />
                                                </video>
                                            ) : playback.source_kind === 'iframe' ? (
                                                <iframe
                                                    key={`frame-${activeVideo.id}`}
                                                    className="aspect-video w-full bg-black"
                                                    src={playback.source_url}
                                                    title="Lesson video"
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                    allowFullScreen
                                                />
                                            ) : (
                                                <div className="flex aspect-video items-center justify-center p-8 text-center text-sm text-slate-300">
                                                    This video does not have a playable URL yet.
                                                </div>
                                            )}

                                            {activeCheckpoint ? (
                                                <CheckpointOverlay
                                                    checkpoint={activeCheckpoint}
                                                    language={language}
                                                    selectedAnswerId={selectedAnswers[activeCheckpoint.id]}
                                                    onSelectAnswer={(optionId) =>
                                                        setSelectedAnswers((current) => ({
                                                            ...current,
                                                            [activeCheckpoint.id]: optionId,
                                                        }))
                                                    }
                                                    onDismiss={() =>
                                                        setDismissedIds((current) => [
                                                            ...current,
                                                            activeCheckpoint.id,
                                                        ])
                                                    }
                                                />
                                            ) : null}
                                        </div>

                                        <div className="grid gap-4 border-t border-white/10 px-5 py-5 sm:grid-cols-[minmax(0,1fr)_230px]">
                                            <div>
                                                <div className="flex flex-wrap gap-2">
                                                    <ModalTag>{activeVideo.source_label}</ModalTag>
                                                    <ModalTag>{activeVideo.class_name || 'Class'}</ModalTag>
                                                    <ModalTag>
                                                        {translate(
                                                            language,
                                                            lesson?.name_en,
                                                            lesson?.name_hi,
                                                            'Lesson',
                                                        )}
                                                    </ModalTag>
                                                </div>
                                                <p className="mt-4 text-sm leading-7 text-slate-300">
                                                    {translate(
                                                        language,
                                                        activeVideo.description_en,
                                                        activeVideo.description_hi,
                                                        playback.subtitle,
                                                    )}
                                                </p>
                                            </div>

                                            <div className="grid gap-3">
                                                <ModalMetric
                                                    icon={Clock3}
                                                    label="Duration"
                                                    value={formatTime(playback.duration_seconds)}
                                                />
                                                <ModalMetric
                                                    icon={Sparkles}
                                                    label="Quiz Moments"
                                                    value={
                                                        playback.checkpoints.filter(
                                                            (item) => item.type === 'quiz',
                                                        ).length
                                                    }
                                                />
                                                <ModalMetric
                                                    icon={MessageSquareQuote}
                                                    label="Q&A Prompts"
                                                    value={
                                                        playback.checkpoints.filter(
                                                            (item) =>
                                                                item.type === 'question_answer',
                                                        ).length
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {playback.source_kind !== 'video' &&
                                    playback.checkpoints.length > 0 ? (
                                        <div className="rounded-[20px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
                                            Timed quiz overlays work best on uploaded or direct video
                                            files. This external video still shows its full checkpoint
                                            list in the right panel.
                                        </div>
                                    ) : null}
                                </div>
                            ) : (
                                <EmptyState
                                    title="No video selected"
                                    description="Choose a video from the lesson playlist to open the player."
                                    dark
                                />
                            )}
                        </div>

                        <div className="min-h-0 overflow-y-auto bg-[linear-gradient(180deg,#111827,#0f172a)] p-4 sm:p-5">
                            <div className="space-y-5">
                                <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
                                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
                                        Playlist
                                    </div>
                                    <div className="mt-4 space-y-3">
                                        {lesson?.videos.length ? (
                                            lesson.videos.map((videoItem) => {
                                                const active = activeVideo?.id === videoItem.id;

                                                return (
                                                    <button
                                                        key={videoItem.key}
                                                        type="button"
                                                        className={clsx(
                                                            'block w-full rounded-[18px] border p-4 text-left transition',
                                                            active
                                                                ? 'border-sky-300 bg-sky-400/12'
                                                                : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]',
                                                        )}
                                                        onClick={() => onSelectVideo(videoItem.id)}
                                                    >
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div className="min-w-0">
                                                                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                                                                    {videoItem.source_label}
                                                                </div>
                                                                <div className="mt-2 text-sm font-semibold text-white">
                                                                    {translate(
                                                                        language,
                                                                        videoItem.title_en,
                                                                        videoItem.title_hi,
                                                                        'Untitled video',
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <Video className="mt-0.5 size-4 shrink-0 text-cyan-300" />
                                                        </div>
                                                        <div className="mt-3 text-xs text-slate-300">
                                                            {formatTime(
                                                                videoItem.duration_seconds ??
                                                                    videoItem.interactive_payload
                                                                        ?.duration_seconds ??
                                                                    0,
                                                            )}{' '}
                                                            •{' '}
                                                            {videoItem.interactive_payload?.checkpoints
                                                                ?.length ?? 0}{' '}
                                                            cues
                                                        </div>
                                                    </button>
                                                );
                                            })
                                        ) : (
                                            <EmptyState
                                                title="No lesson videos"
                                                description="This lesson does not have a playable video yet."
                                                dark
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
                                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
                                        Interactive Timeline
                                    </div>
                                    <div className="mt-4 space-y-3">
                                        {playback.checkpoints.length > 0 ? (
                                            playback.checkpoints.map((checkpoint) => {
                                                const selectedOption = checkpoint.options?.find(
                                                    (option) =>
                                                        option.id === selectedAnswers[checkpoint.id],
                                                );
                                                const live = activeCheckpoint?.id === checkpoint.id;

                                                return (
                                                    <div
                                                        key={checkpoint.id}
                                                        className={clsx(
                                                            'rounded-[18px] border p-4',
                                                            live
                                                                ? 'border-sky-300 bg-sky-400/12'
                                                                : 'border-white/10 bg-white/[0.03]',
                                                        )}
                                                    >
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div>
                                                                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                                                                    {checkpoint.type === 'quiz'
                                                                        ? 'Quiz'
                                                                        : 'Question answer'}
                                                                </div>
                                                                <div className="mt-1 text-sm font-semibold text-white">
                                                                    {translate(
                                                                        language,
                                                                        checkpoint.title_en,
                                                                        checkpoint.title_hi,
                                                                        checkpoint.type === 'quiz'
                                                                            ? 'Quiz'
                                                                            : 'Question',
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                className={clsx(
                                                                    'rounded-full border px-3 py-1 text-xs font-semibold',
                                                                    playback.source_kind === 'video'
                                                                        ? 'border-white/12 text-white hover:bg-white/8'
                                                                        : 'border-white/8 text-slate-500',
                                                                )}
                                                                onClick={() =>
                                                                    playback.source_kind === 'video'
                                                                        ? jumpToCheckpoint(checkpoint)
                                                                        : undefined
                                                                }
                                                                disabled={
                                                                    playback.source_kind !== 'video'
                                                                }
                                                            >
                                                                {formatTime(checkpoint.time_seconds)}
                                                            </button>
                                                        </div>

                                                        <p className="mt-3 text-sm leading-6 text-slate-300">
                                                            {translate(
                                                                language,
                                                                checkpoint.prompt_en,
                                                                checkpoint.prompt_hi,
                                                                'Checkpoint prompt',
                                                            )}
                                                        </p>

                                                        {checkpoint.type === 'quiz' ? (
                                                            <div className="mt-3 space-y-2">
                                                                {checkpoint.options?.map((option) => (
                                                                    <button
                                                                        key={option.id}
                                                                        type="button"
                                                                        className={clsx(
                                                                            'block w-full rounded-[14px] border px-3 py-2 text-left text-sm transition',
                                                                            selectedAnswers[
                                                                                checkpoint.id
                                                                            ] === option.id
                                                                                ? 'border-emerald-300 bg-emerald-400/18 text-white'
                                                                                : 'border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.07]',
                                                                        )}
                                                                        onClick={() =>
                                                                            setSelectedAnswers((current) => ({
                                                                                ...current,
                                                                                [checkpoint.id]:
                                                                                    option.id,
                                                                            }))
                                                                        }
                                                                    >
                                                                        {translate(
                                                                            language,
                                                                            option.label_en,
                                                                            option.label_hi,
                                                                            'Option',
                                                                        )}
                                                                    </button>
                                                                ))}
                                                                {selectedOption ? (
                                                                    <div className="rounded-[14px] bg-white/[0.06] px-3 py-2 text-sm text-slate-200">
                                                                        {translate(
                                                                            language,
                                                                            selectedOption.feedback_en,
                                                                            selectedOption.feedback_hi,
                                                                            'Feedback',
                                                                        )}
                                                                    </div>
                                                                ) : null}
                                                            </div>
                                                        ) : (
                                                            <div className="mt-3 rounded-[14px] bg-white/[0.05] px-3 py-3 text-sm leading-6 text-slate-200">
                                                                {translate(
                                                                    language,
                                                                    checkpoint.answer_en,
                                                                    checkpoint.answer_hi,
                                                                    'Answer not added.',
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <EmptyState
                                                title="No checkpoints added"
                                                description="This lesson video plays without timed quiz prompts."
                                                dark
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function CheckpointOverlay({
    checkpoint,
    language,
    selectedAnswerId,
    onSelectAnswer,
    onDismiss,
}: {
    checkpoint: Checkpoint;
    language: 'en' | 'hi';
    selectedAnswerId?: string;
    onSelectAnswer: (optionId: string) => void;
    onDismiss: () => void;
}) {
    const selectedOption = checkpoint.options?.find((option) => option.id === selectedAnswerId);

    return (
        <div className="absolute inset-x-4 bottom-4 rounded-[24px] border border-white/20 bg-[linear-gradient(180deg,rgba(15,23,42,0.94),rgba(8,47,73,0.92))] p-4 text-white shadow-[0_24px_60px_rgba(15,23,42,0.48)] backdrop-blur sm:inset-x-6 sm:p-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-200/75">
                        {translate(
                            language,
                            checkpoint.title_en,
                            checkpoint.title_hi,
                            checkpoint.type === 'quiz' ? 'Quiz' : 'Question',
                        )}
                    </div>
                    <div className="mt-2 text-sm font-semibold leading-6 sm:text-base">
                        {translate(
                            language,
                            checkpoint.prompt_en,
                            checkpoint.prompt_hi,
                            'Checkpoint prompt',
                        )}
                    </div>
                </div>
                <button
                    type="button"
                    className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-white/80"
                    onClick={onDismiss}
                >
                    Close
                </button>
            </div>

            {checkpoint.type === 'quiz' ? (
                <div className="mt-4 space-y-2">
                    {checkpoint.options?.map((option) => (
                        <button
                            key={option.id}
                            type="button"
                            className={clsx(
                                'block w-full rounded-[16px] border px-4 py-3 text-left text-sm transition',
                                selectedAnswerId === option.id
                                    ? 'border-emerald-300 bg-emerald-400/20'
                                    : 'border-white/15 bg-white/[0.06] hover:bg-white/10',
                            )}
                            onClick={() => onSelectAnswer(option.id)}
                        >
                            {translate(language, option.label_en, option.label_hi, 'Option')}
                        </button>
                    ))}
                    {selectedOption ? (
                        <div className="rounded-[16px] bg-white/10 px-4 py-3 text-sm text-white/90">
                            {translate(
                                language,
                                selectedOption.feedback_en,
                                selectedOption.feedback_hi,
                                'Feedback',
                            )}
                        </div>
                    ) : null}
                </div>
            ) : (
                <div className="mt-4 rounded-[16px] bg-white/10 px-4 py-3 text-sm leading-6 text-white/90">
                    {translate(
                        language,
                        checkpoint.answer_en,
                        checkpoint.answer_hi,
                        'Answer not added.',
                    )}
                </div>
            )}
        </div>
    );
}

function ModalTag({ children }: { children: React.ReactNode }) {
    return (
        <span className="inline-flex rounded-full border border-white/12 bg-white/[0.08] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">
            {children}
        </span>
    );
}

function ModalMetric({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div className="rounded-[18px] border border-white/10 bg-white/[0.05] px-4 py-3">
            <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-[14px] bg-white/10">
                    <Icon className="size-4 text-white" />
                </div>
                <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
                        {label}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">{value}</div>
                </div>
            </div>
        </div>
    );
}

function filterSubjects(subjects: SubjectNode[], search: string) {
    const query = normalizeSearch(search);

    if (query === '') {
        return subjects;
    }

    return subjects.filter((subject) => {
        if (matchesSearch(query, [subject.name_en, subject.name_hi])) {
            return true;
        }

        return subject.lessons.some((lesson) =>
            matchesSearch(query, [
                lesson.name_en,
                lesson.name_hi,
                ...lesson.videos.flatMap(contentSearchableFields),
                ...lesson.resources.flatMap(contentSearchableFields),
            ]),
        );
    });
}

function filterLessons(lessons: LessonNode[], search: string) {
    const query = normalizeSearch(search);

    if (query === '') {
        return lessons;
    }

    return lessons.filter((lesson) => {
        if (matchesSearch(query, [lesson.name_en, lesson.name_hi])) {
            return true;
        }

        return [...lesson.videos, ...lesson.resources].some((item) =>
            matchesSearch(query, contentSearchableFields(item)),
        );
    });
}

function filterContents(items: ContentItem[], search: string) {
    const query = normalizeSearch(search);

    if (query === '') {
        return items;
    }

    return items.filter((item) => matchesSearch(query, contentSearchableFields(item)));
}

function contentSearchableFields(item: ContentItem): Array<string | null | undefined> {
    return [
        item.title_en,
        item.title_hi,
        item.subject_name_en,
        item.subject_name_hi,
        item.lesson_name_en,
        item.lesson_name_hi,
        item.topic_covered_en,
        item.topic_covered_hi,
        item.description_en,
        item.description_hi,
        item.board_name_en,
        item.board_name_hi,
    ];
}

function matchesSearch(query: string, values: Array<string | null | undefined>) {
    return values
        .filter((value): value is string => typeof value === 'string' && value.trim() !== '')
        .some((value) => normalizeSearch(value).includes(query));
}

function normalizeSearch(value: string) {
    return value.trim().toLowerCase();
}

function translate(
    language: 'en' | 'hi',
    english?: string | null,
    hindi?: string | null,
    fallback = '',
) {
    const value = language === 'hi' ? hindi || english : english || hindi;

    return value && value.trim() !== '' ? value : fallback;
}

function formatTime(totalSeconds: number) {
    if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
        return '0:00';
    }

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function buildContentUrl(item: ContentItem): string | null {
    return item.file_url || item.external_url || null;
}

function buildPlayback(content: ContentItem | null) {
    const sourceUrl = content ? buildContentUrl(content) : null;
    const duration =
        content?.duration_seconds ?? content?.interactive_payload?.duration_seconds ?? 0;
    const checkpoints = content?.interactive_payload?.checkpoints ?? [];

    if (!sourceUrl) {
        return {
            source_kind: 'empty' as const,
            source_url: '',
            duration_seconds: duration,
            checkpoints,
            subtitle: 'Add a playable file or external video link to start the lesson.',
        };
    }

    const directVideo =
        !!content?.file_url || /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(sourceUrl);

    if (directVideo) {
        return {
            source_kind: 'video' as const,
            source_url: sourceUrl,
            duration_seconds: duration,
            checkpoints,
            subtitle: 'Interactive prompts will appear while the lesson plays.',
        };
    }

    return {
        source_kind: 'iframe' as const,
        source_url: toEmbeddableUrl(sourceUrl),
        duration_seconds: duration,
        checkpoints,
        subtitle: 'External videos open inside the fullscreen player.',
    };
}

function toEmbeddableUrl(url: string): string {
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/i);

    if (youtubeMatch?.[1]) {
        return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    return url;
}

StudentEContentIndex.layout = (page: React.ReactNode) => (
    <StudentLayout title="E-Content Explorer">{page}</StudentLayout>
);
