import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import StudentLayout from '@/Layouts/StudentLayout';
import TenantLayout from '@/Layouts/TenantLayout';
import { Link, router } from '@inertiajs/react';
import {
    BookOpen,
    Brain,
    Clock3,
    ExternalLink,
    Languages,
    MessageSquareQuote,
    PlayCircle,
    Trash2,
    Trophy,
    Video,
} from 'lucide-react';
import React from 'react';

type ContentItem = {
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
    lesson_name_en?: string | null;
    lesson_name_hi?: string | null;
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
    interactive_payload?: {
        duration_seconds?: number;
        subtitle_en?: string;
        subtitle_hi?: string;
        checkpoints?: Checkpoint[];
        resources?: Array<{
            label_en: string;
            label_hi: string;
            type: string;
        }>;
    } | null;
    stats: {
        likes: number;
        dislikes: number;
        views: number;
        shares: number;
        comments: number;
    };
    delete_url: string | null;
};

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

type PlayerDemo = {
    lesson_id: string;
    content_id: number | null;
    title_en: string;
    title_hi: string;
    subtitle_en: string;
    subtitle_hi: string;
    class_name: string;
    board_name_en: string;
    board_name_hi: string;
    subject_name_en: string;
    subject_name_hi: string;
    topic_covered_en: string;
    topic_covered_hi: string;
    description_en: string;
    description_hi: string;
    language_mode: string;
    source_url: string;
    source_kind: 'video' | 'external';
    duration_seconds: number;
    checkpoints: Checkpoint[];
    resources: Array<{
        label_en: string;
        label_hi: string;
        type: string;
    }>;
};

type Props = {
    mode: 'manage' | 'student';
    student: {
        name: string;
        class_name: string | null;
    } | null;
    filters: {
        class_id: string;
        subject: string;
        lesson: string;
        topic: string;
        search: string;
    };
    class_options: Array<{
        value: string;
        label: string | null;
    }>;
    subject_options: Array<{ value: string; label: string }>;
    lesson_options: Array<{ value: string; label: string }>;
    topic_options: Array<{ value: string; label: string }>;
    contents: ContentItem[];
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
    subject_options,
    lesson_options,
    topic_options,
    contents,
    routes,
}: Props) {
    const isManager = mode === 'manage';
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const initialContent = React.useMemo(
        () => contents.find((item) => item.content_type === 'video') ?? contents[0] ?? null,
        [contents],
    );
    const [selectedContentId, setSelectedContentId] = React.useState<number | null>(
        initialContent?.id ?? null,
    );
    const [currentTime, setCurrentTime] = React.useState(0);
    const [dismissedIds, setDismissedIds] = React.useState<string[]>([]);
    const [selectedAnswers, setSelectedAnswers] = React.useState<
        Record<string, string | undefined>
    >({});
    const videoRef = React.useRef<HTMLVideoElement | null>(null);

    const applyFilters = (next: Partial<Props['filters']>) => {
        router.get(
            routes.index,
            {
                class_id: next.class_id ?? filters.class_id,
                subject: next.subject ?? filters.subject,
                lesson: next.lesson ?? filters.lesson,
                topic: next.topic ?? filters.topic,
                search: next.search ?? filters.search,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const selectedLibraryItem =
        contents.find((item) => item.id === selectedContentId) ?? initialContent;

    const playerDemo = React.useMemo(
        () => buildPlayerDemoFromContent(selectedLibraryItem),
        [selectedLibraryItem],
    );

    const totals = React.useMemo(
        () => ({
            videos: contents.filter((item) => item.content_type === 'video').length,
            quizMoments: playerDemo.checkpoints.filter((item) => item.type === 'quiz')
                .length,
            resources: playerDemo.resources.length,
        }),
        [contents, playerDemo],
    );

    const activeCheckpoint = React.useMemo(() => {
        return playerDemo.checkpoints.find(
            (checkpoint) =>
                currentTime >= checkpoint.time_seconds &&
                currentTime <= checkpoint.time_seconds + 14 &&
                !dismissedIds.includes(checkpoint.id),
        );
    }, [currentTime, dismissedIds, playerDemo.checkpoints]);

    React.useEffect(() => {
        setSelectedContentId(initialContent?.id ?? null);
        setCurrentTime(0);
        setDismissedIds([]);
        setSelectedAnswers({});
    }, [initialContent?.id]);

    const featuredTitle = translate(language, playerDemo.title_en, playerDemo.title_hi);
    const featuredSubtitle = translate(
        language,
        playerDemo.subtitle_en,
        playerDemo.subtitle_hi,
    );
    const featuredDescription = translate(
        language,
        playerDemo.description_en,
        playerDemo.description_hi,
    );

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[32px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_left,rgba(254,240,138,0.38),transparent_26%),linear-gradient(135deg,#172554_0%,#0f766e_42%,#14532d_100%)] px-5 py-6 text-white shadow-[0_30px_80px_rgba(15,23,42,0.32)] sm:px-6 lg:px-7">
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_380px] xl:items-end">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            <PlayCircle className="size-3.5" />
                            Smart Media Lesson
                        </div>
                        <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            {language === 'hi'
                                ? 'वीडियो के साथ चलने वाला द्विभाषी ई-कंटेंट प्लेयर'
                                : 'Bilingual e-content player with in-video quiz and Q&A'}
                        </h1>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/80 sm:text-[15px]">
                            {isManager
                                ? language === 'hi'
                                    ? 'यह डेमो दिखाता है कि स्कूल वीडियो पाठ के साथ क्विज, प्रश्नोत्तर और अभ्यास सामग्री कैसे जोड़ सकता है।'
                                    : 'This demo shows how a school can attach quizzes, question-answers, and practice resources directly to a lesson video.'
                                : language === 'hi'
                                  ? `आपकी कक्षा ${student?.class_name || ''} के लिए प्रकाशित कंटेंट यहां इंटरेक्टिव मोड में दिखाया गया है।`
                                  : `Published content for ${student?.class_name || 'your class'} is presented here in an interactive lesson mode.`}
                        </p>
                    </div>

                    <div className="grid gap-3 rounded-[26px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/60">
                                    {language === 'hi' ? 'फीचर्ड पाठ' : 'Featured lesson'}
                                </div>
                                <div className="mt-2 text-lg font-semibold text-white">
                                    {featuredTitle}
                                </div>
                            </div>
                            <div>
                                <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/60">
                                    {language === 'hi' ? 'कक्षा' : 'Class'}
                                </div>
                                <div className="mt-2 text-lg font-semibold text-white">
                                    {playerDemo.class_name}
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <MiniStat
                                label={language === 'hi' ? 'वीडियो' : 'Videos'}
                                value={totals.videos}
                            />
                            <MiniStat
                                label={language === 'hi' ? 'क्विज पॉइंट' : 'Quiz moments'}
                                value={totals.quizMoments}
                            />
                            <MiniStat
                                label={language === 'hi' ? 'संसाधन' : 'Resources'}
                                value={totals.resources}
                            />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-white">
                                    {isManager
                                        ? language === 'hi'
                                            ? 'कक्षा फ़िल्टर'
                                            : 'Class filter'
                                        : language === 'hi'
                                          ? 'आपकी कक्षा'
                                          : 'Your class'}
                                </label>
                                {isManager ? (
                                    <select
                                        className={heroSelectClassName}
                                        value={filters.class_id}
                                        onChange={(event) =>
                                            applyFilters({ class_id: event.target.value })
                                        }
                                    >
                                        <option value="">
                                            {language === 'hi'
                                                ? 'सभी कक्षाएँ'
                                                : 'All classes'}
                                        </option>
                                        {class_options.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                                className="text-slate-900"
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="rounded-[16px] border border-white/10 bg-black/10 px-4 py-3 text-sm text-white">
                                        {student?.class_name || 'Not assigned'}
                                    </div>
                                )}
                            </div>

                            <div className="inline-flex overflow-hidden rounded-[16px] border border-white/15 bg-white/10">
                                {[
                                    ['en', 'English'],
                                    ['hi', 'Hindi'],
                                ].map(([value, label]) => (
                                    <button
                                        key={value}
                                        type="button"
                                        className={`px-4 py-2 text-sm font-semibold ${
                                            language === value
                                                ? 'bg-white text-slate-900'
                                                : 'text-white'
                                        }`}
                                        onClick={() => setLanguage(value as 'en' | 'hi')}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <input
                                className={heroSelectClassName}
                                value={filters.search}
                                onChange={(event) => applyFilters({ search: event.target.value })}
                                placeholder={language === 'hi' ? 'वीडियो, पाठ, विषय खोजें' : 'Search video, lesson, topic'}
                            />
                            <select
                                className={heroSelectClassName}
                                value={filters.subject}
                                onChange={(event) => applyFilters({ subject: event.target.value })}
                            >
                                <option value="">{language === 'hi' ? 'सभी विषय' : 'All subjects'}</option>
                                {subject_options.map((option) => (
                                    <option key={option.value} value={option.value} className="text-slate-900">
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                className={heroSelectClassName}
                                value={filters.lesson}
                                onChange={(event) => applyFilters({ lesson: event.target.value })}
                            >
                                <option value="">{language === 'hi' ? 'सभी पाठ' : 'All lessons'}</option>
                                {lesson_options.map((option) => (
                                    <option key={option.value} value={option.value} className="text-slate-900">
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                className={heroSelectClassName}
                                value={filters.topic}
                                onChange={(event) => applyFilters({ topic: event.target.value })}
                            >
                                <option value="">{language === 'hi' ? 'सभी टॉपिक' : 'All topics'}</option>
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

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_380px]">
                <DashboardSection
                    title={
                        language === 'hi'
                            ? 'इंटरेक्टिव वीडियो प्लेयर'
                            : 'Interactive media player'
                    }
                    subtitle={featuredSubtitle}
                    className="overflow-visible"
                >
                    <div className="space-y-5">
                        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-[linear-gradient(180deg,#0f172a,#111827)] shadow-[0_24px_60px_rgba(15,23,42,0.24)]">
                            <div className="relative">
                                {playerDemo.source_kind === 'video' ? (
                                    <video
                                        ref={videoRef}
                                        className="aspect-video w-full bg-black object-cover"
                                        controls
                                        preload="metadata"
                                        poster=""
                                        onTimeUpdate={(event) =>
                                            setCurrentTime(event.currentTarget.currentTime)
                                        }
                                    >
                                        <source src={playerDemo.source_url} />
                                    </video>
                                ) : (
                                    <div className="flex aspect-video items-center justify-center p-8">
                                        <a
                                            href={playerDemo.source_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 rounded-[16px] bg-white px-5 py-3 text-sm font-semibold text-slate-900 no-underline"
                                        >
                                            <ExternalLink className="size-4" />
                                            {language === 'hi'
                                                ? 'बाहरी वीडियो खोलें'
                                                : 'Open external video'}
                                        </a>
                                    </div>
                                )}

                                {activeCheckpoint ? (
                                    <LessonOverlay
                                        checkpoint={activeCheckpoint}
                                        language={language}
                                        selectedAnswerId={
                                            selectedAnswers[activeCheckpoint.id]
                                        }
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

                            <div className="grid gap-4 border-t border-white/10 px-5 py-5 text-white sm:grid-cols-[minmax(0,1fr)_220px] sm:px-6">
                                <div>
                                    <div className="flex flex-wrap gap-2">
                                        <StatusChip>
                                            {translate(
                                                language,
                                                playerDemo.board_name_en,
                                                playerDemo.board_name_hi,
                                            )}
                                        </StatusChip>
                                        <StatusChip>
                                            {translate(
                                                language,
                                                playerDemo.subject_name_en,
                                                playerDemo.subject_name_hi,
                                            )}
                                        </StatusChip>
                                        <StatusChip>{playerDemo.class_name}</StatusChip>
                                    </div>
                                    <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em]">
                                        {featuredTitle}
                                    </h2>
                                    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
                                        {featuredDescription}
                                    </p>
                                    <div className="mt-4 text-sm text-slate-300">
                                        <span className="font-semibold text-white">
                                            {language === 'hi'
                                                ? 'विषय: '
                                                : 'Topic: '}
                                        </span>
                                        {translate(
                                            language,
                                            playerDemo.topic_covered_en,
                                            playerDemo.topic_covered_hi,
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-3">
                                    <MetricTile
                                        icon={Clock3}
                                        label={
                                            language === 'hi'
                                                ? 'कुल समय'
                                                : 'Total duration'
                                        }
                                        value={formatTime(
                                            playerDemo.duration_seconds,
                                        )}
                                    />
                                    <MetricTile
                                        icon={Languages}
                                        label={
                                            language === 'hi'
                                                ? 'भाषा मोड'
                                                : 'Language mode'
                                        }
                                        value={languageLabel(
                                            playerDemo.language_mode,
                                            language,
                                        )}
                                    />
                                    <MetricTile
                                        icon={Brain}
                                        label={
                                            language === 'hi'
                                                ? 'इंटरेक्शन'
                                                : 'Interactions'
                                        }
                                        value={playerDemo.checkpoints.length}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            <MetricCard
                                label={language === 'hi' ? 'वीडियो पाठ' : 'Video lessons'}
                                value={totals.videos}
                                helper={
                                    language === 'hi'
                                        ? 'वीडियो-आधारित कंटेंट को इंटरेक्टिव पाठ के रूप में प्रस्तुत करें।'
                                        : 'Present video-based content as an interactive lesson flow.'
                                }
                                accent="bg-gradient-to-br from-cyan-500 to-sky-600"
                                icon={Video}
                            />
                            <MetricCard
                                label={language === 'hi' ? 'क्विज चेक' : 'Quiz checks'}
                                value={totals.quizMoments}
                                helper={
                                    language === 'hi'
                                        ? 'वीडियो देखते समय छोटे-छोटे कॉन्सेप्ट चेक दिखते हैं।'
                                        : 'Short concept checks appear during playback.'
                                }
                                accent="bg-gradient-to-br from-amber-500 to-orange-600"
                                icon={Trophy}
                            />
                            <MetricCard
                                label={language === 'hi' ? 'प्रश्नोत्तर' : 'Question answers'}
                                value={
                                    playerDemo.checkpoints.filter(
                                        (item) => item.type === 'question_answer',
                                    ).length
                                }
                                helper={
                                    language === 'hi'
                                        ? 'शिक्षक द्वारा तैयार प्रश्न और सीधे उत्तर।'
                                        : 'Teacher-prepared prompts with direct explanations.'
                                }
                                accent="bg-gradient-to-br from-emerald-500 to-teal-600"
                                icon={MessageSquareQuote}
                            />
                        </div>
                    </div>
                </DashboardSection>

                <div className="space-y-6">
                    <DashboardSection
                        title={language === 'hi' ? 'पाठ समयरेखा' : 'Lesson timeline'}
                        subtitle={
                            language === 'hi'
                                ? 'वीडियो चलते समय ये क्विज और प्रश्नोत्तर दिखाई देते हैं।'
                                : 'These quiz and question-answer moments appear while the video plays.'
                        }
                    >
                        <div className="space-y-3">
                            {playerDemo.checkpoints.map((checkpoint) => (
                                <button
                                    key={checkpoint.id}
                                    type="button"
                                    className={`w-full rounded-[20px] border px-4 py-4 text-left transition ${
                                        activeCheckpoint?.id === checkpoint.id
                                            ? 'border-emerald-300 bg-emerald-50'
                                            : 'border-[var(--dashboard-line)] bg-white hover:border-sky-300 hover:bg-sky-50/60'
                                    }`}
                                    onClick={() => {
                                        const nextTime = checkpoint.time_seconds;
                                        setCurrentTime(nextTime);
                                        setDismissedIds((current) =>
                                            current.filter((item) => item !== checkpoint.id),
                                        );
                                        if (videoRef.current) {
                                            videoRef.current.currentTime = nextTime;
                                            void videoRef.current.play().catch(() => null);
                                        }
                                    }}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="text-xs font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                                {checkpoint.type === 'quiz'
                                                    ? language === 'hi'
                                                        ? 'क्विज'
                                                        : 'Quiz'
                                                    : language === 'hi'
                                                      ? 'प्रश्नोत्तर'
                                                      : 'Q&A'}
                                            </div>
                                            <div className="mt-1 text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {translate(
                                                    language,
                                                    checkpoint.prompt_en,
                                                    checkpoint.prompt_hi,
                                                )}
                                            </div>
                                        </div>
                                        <div className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                                            {formatTime(checkpoint.time_seconds)}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </DashboardSection>

                    <DashboardSection
                        title={language === 'hi' ? 'संलग्न संसाधन' : 'Attached resources'}
                        subtitle={
                            language === 'hi'
                                ? 'वीडियो के साथ वर्कशीट, नोट्स और अभ्यास सामग्री भी जोड़ी जा सकती है।'
                                : 'Worksheets, notes, and practice material can travel with the same lesson.'
                        }
                        action={
                            isManager && routes.create ? (
                                <Link
                                    href={routes.create}
                                    className="rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline"
                                >
                                    {language === 'hi'
                                        ? 'नया कंटेंट'
                                        : 'Create content'}
                                </Link>
                            ) : undefined
                        }
                    >
                        <div className="space-y-3">
                            {playerDemo.resources.map((resource) => (
                                <div
                                    key={`${resource.type}-${resource.label_en}`}
                                    className="rounded-[18px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,250,255,0.94))] px-4 py-4"
                                >
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        {translate(
                                            language,
                                            resource.label_en,
                                            resource.label_hi,
                                        )}
                                    </div>
                                    <div className="mt-1 text-xs font-bold tracking-[0.16em] text-[var(--dashboard-muted)] uppercase">
                                        {resource.type}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </DashboardSection>
                </div>
            </div>

            <DashboardSection
                title={language === 'hi' ? 'डेमो लाइब्रेरी' : 'Demo content library'}
                subtitle={
                    isManager
                        ? language === 'hi'
                            ? 'आपकी स्कूल सबमिशन और अनुमोदित साझा कंटेंट एक साथ दिखाई दे रहे हैं।'
                            : 'Your school submissions and approved shared content appear together here.'
                        : language === 'hi'
                          ? 'आपकी कक्षा के लिए उपलब्ध अनुमोदित कंटेंट।'
                          : 'Approved content available for your class.'
                }
            >
                <div className="grid gap-4 xl:grid-cols-2">
                    {contents.length > 0 ? (
                        contents.map((content) => {
                            const title = translate(
                                language,
                                content.title_en,
                                content.title_hi,
                            );
                            const subject = translate(
                                language,
                                content.subject_name_en,
                                content.subject_name_hi,
                            );
                            const lesson = translate(
                                language,
                                content.lesson_name_en,
                                content.lesson_name_hi,
                            );
                            const topic = translate(
                                language,
                                content.topic_covered_en,
                                content.topic_covered_hi,
                            );
                            const description = translate(
                                language,
                                content.description_en,
                                content.description_hi,
                            );
                            const isActive = selectedLibraryItem?.id === content.id;

                            return (
                                <div
                                    key={content.key}
                                    className={`rounded-[24px] border p-5 transition ${
                                        isActive
                                            ? 'border-sky-300 bg-[linear-gradient(180deg,rgba(240,249,255,1),rgba(224,242,254,0.72))] shadow-[0_18px_40px_rgba(14,165,233,0.14)]'
                                            : 'border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.94))]'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="flex flex-wrap gap-2">
                                                <Badge tone={statusTone[content.status]}>
                                                    {content.status}
                                                </Badge>
                                                <Badge tone="sky">
                                                    {content.content_type}
                                                </Badge>
                                            </div>
                                            <h3 className="mt-3 text-lg font-semibold text-[var(--dashboard-heading)]">
                                                {title || 'Untitled content'}
                                            </h3>
                                            <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                                {content.class_name || 'N/A'} •{' '}
                                                {subject || 'Subject not added'}
                                            </p>
                                        </div>
                                        {content.content_type === 'video' ? (
                                            <Video className="size-5 text-sky-600" />
                                        ) : (
                                            <BookOpen className="size-5 text-emerald-600" />
                                        )}
                                    </div>

                                    <p className="mt-3 text-sm leading-6 text-[var(--dashboard-muted)]">
                                        {description || 'No description added.'}
                                    </p>

                                    <div className="mt-4 grid gap-2 text-sm text-[var(--dashboard-muted)]">
                                        <div>
                                            {language === 'hi' ? 'पाठ' : 'Lesson'}:{' '}
                                            {lesson || 'Not added'}
                                        </div>
                                        <div>
                                            {language === 'hi' ? 'विषय' : 'Topic'}:{' '}
                                            {topic || 'Not added'}
                                        </div>
                                        <div>
                                            {language === 'hi' ? 'स्रोत' : 'Source'}:{' '}
                                            {content.source_label}
                                        </div>
                                        <div>
                                            {language === 'hi'
                                                ? 'प्रकाशित'
                                                : 'Published'}
                                            : {content.published_at || 'Not published yet'}
                                        </div>
                                    </div>

                                    {content.rejection_reason ? (
                                        <div className="mt-4 rounded-[16px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                            {language === 'hi'
                                                ? 'अस्वीकृति टिप्पणी: '
                                                : 'Rejection note: '}
                                            {content.rejection_reason}
                                        </div>
                                    ) : null}

                                    <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--dashboard-muted)]">
                                        <span>Views {content.stats.views}</span>
                                        <span>Likes {content.stats.likes}</span>
                                        <span>Comments {content.stats.comments}</span>
                                    </div>

                                    <div className="mt-5 flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            className="inline-flex items-center rounded-[14px] bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                                            onClick={() => {
                                                setSelectedContentId(content.id);
                                                setDismissedIds([]);
                                                setCurrentTime(0);
                                                if (videoRef.current) {
                                                    videoRef.current.currentTime = 0;
                                                }
                                            }}
                                        >
                                            {language === 'hi'
                                                ? 'प्लेयर में देखें'
                                                : 'Open in player'}
                                        </button>

                                        {content.file_url || content.external_url ? (
                                            <a
                                                href={content.file_url || content.external_url || '#'}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                                            >
                                                {language === 'hi'
                                                    ? 'कंटेंट खोलें'
                                                    : 'Open content'}
                                            </a>
                                        ) : null}

                                        {isManager && content.delete_url ? (
                                            <button
                                                type="button"
                                                className="inline-flex items-center gap-2 rounded-[14px] border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600"
                                                onClick={() =>
                                                    router.delete(content.delete_url as string)
                                                }
                                            >
                                                <Trash2 className="size-4" />
                                                {language === 'hi' ? 'हटाएँ' : 'Delete'}
                                            </button>
                                        ) : null}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-sm text-[var(--dashboard-muted)]">
                            No e-content is available in this view yet.
                        </p>
                    )}
                </div>
            </DashboardSection>
        </div>
    );
}

const heroSelectClassName =
    'w-full rounded-[16px] border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none';

function LessonOverlay({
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
    const selectedOption = checkpoint.options?.find(
        (option) => option.id === selectedAnswerId,
    );

    return (
        <div className="absolute inset-x-4 bottom-4 rounded-[24px] border border-white/20 bg-[linear-gradient(180deg,rgba(15,23,42,0.92),rgba(15,118,110,0.88))] p-4 text-white shadow-[0_24px_60px_rgba(15,23,42,0.4)] backdrop-blur sm:inset-x-6 sm:p-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/65">
                        {translate(language, checkpoint.title_en, checkpoint.title_hi)}
                    </div>
                    <div className="mt-2 text-sm font-semibold leading-6 sm:text-base">
                        {translate(language, checkpoint.prompt_en, checkpoint.prompt_hi)}
                    </div>
                </div>
                <button
                    type="button"
                    className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-white/80"
                    onClick={onDismiss}
                >
                    {language === 'hi' ? 'बंद' : 'Close'}
                </button>
            </div>

            {checkpoint.type === 'quiz' ? (
                <div className="mt-4 space-y-2">
                    {checkpoint.options?.map((option) => {
                        const isSelected = selectedAnswerId === option.id;
                        const isCorrect = isSelected && option.is_correct;

                        return (
                            <button
                                key={option.id}
                                type="button"
                                className={`block w-full rounded-[16px] border px-4 py-3 text-left text-sm transition ${
                                    isSelected
                                        ? isCorrect
                                            ? 'border-emerald-300 bg-emerald-400/20'
                                            : 'border-amber-300 bg-amber-400/20'
                                        : 'border-white/15 bg-white/[0.06] hover:bg-white/10'
                                }`}
                                onClick={() => onSelectAnswer(option.id)}
                            >
                                {translate(language, option.label_en, option.label_hi)}
                            </button>
                        );
                    })}
                    {selectedOption ? (
                        <div className="rounded-[16px] bg-white/10 px-4 py-3 text-sm text-white/90">
                            {translate(
                                language,
                                selectedOption.feedback_en,
                                selectedOption.feedback_hi,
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
                    )}
                </div>
            )}
        </div>
    );
}

function MiniStat({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="rounded-[18px] border border-white/12 bg-black/10 px-4 py-3">
            <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-white/60">
                {label}
            </div>
            <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
        </div>
    );
}

function MetricTile({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div className="rounded-[18px] border border-white/10 bg-white/5 px-4 py-3">
            <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-[14px] bg-white/10">
                    <Icon className="size-4 text-white" />
                </div>
                <div>
                    <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-slate-300">
                        {label}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">{value}</div>
                </div>
            </div>
        </div>
    );
}

function StatusChip({ children }: { children: React.ReactNode }) {
    return (
        <span className="inline-flex rounded-full border border-white/12 bg-white/[0.08] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">
            {children}
        </span>
    );
}

function buildPlayerDemoFromContent(content: ContentItem | null): PlayerDemo {
    const payload = content?.interactive_payload;
    const sourceUrl =
        content?.file_url ||
        content?.external_url ||
        'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

    return {
        lesson_id: `lesson-${content?.id ?? 'demo'}`,
        content_id: content?.id ?? null,
        title_en: content?.title_en || content?.title_hi || 'Interactive media lesson',
        title_hi: content?.title_hi || content?.title_en || 'इंटरएक्टिव मीडिया पाठ',
        subtitle_en:
            payload?.subtitle_en ||
            'Interactive bilingual e-content player with timed quiz and question-answer prompts.',
        subtitle_hi:
            payload?.subtitle_hi ||
            'समय आधारित क्विज और प्रश्नोत्तर संकेतों वाला द्विभाषी ई-कंटेंट प्लेयर।',
        class_name: content?.class_name || 'Class 10 - A',
        board_name_en: content?.board_name_en || content?.board_name_hi || 'RBSE',
        board_name_hi: content?.board_name_hi || content?.board_name_en || 'आरबीएसई',
        subject_name_en:
            content?.subject_name_en || content?.subject_name_hi || 'Science',
        subject_name_hi:
            content?.subject_name_hi || content?.subject_name_en || 'विज्ञान',
        topic_covered_en:
            content?.topic_covered_en ||
            content?.topic_covered_hi ||
            'Topic coverage not added',
        topic_covered_hi:
            content?.topic_covered_hi ||
            content?.topic_covered_en ||
            'विषय विवरण उपलब्ध नहीं है',
        description_en:
            content?.description_en ||
            content?.description_hi ||
            'Interactive bilingual lesson demo.',
        description_hi:
            content?.description_hi ||
            content?.description_en ||
            'इंटरएक्टिव द्विभाषी पाठ डेमो।',
        language_mode: content?.language_mode || 'bilingual',
        source_url: sourceUrl,
        source_kind:
            sourceUrl.includes('.mp4') || sourceUrl.includes('.webm')
                ? 'video'
                : 'external',
        duration_seconds: payload?.duration_seconds || 132,
        checkpoints: payload?.checkpoints || [],
        resources: payload?.resources || [],
    };
}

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

    return (
        <span
            className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] ${classes[tone]}`}
        >
            {children}
        </span>
    );
}

function translate(
    language: 'en' | 'hi',
    english?: string | null,
    hindi?: string | null,
) {
    if (language === 'hi') {
        return hindi || english || '';
    }

    return english || hindi || '';
}

function formatTime(totalSeconds: number) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function languageLabel(mode: string, language: 'en' | 'hi') {
    const labels = {
        english: { en: 'English', hi: 'अंग्रेज़ी' },
        hindi: { en: 'Hindi', hi: 'हिंदी' },
        bilingual: { en: 'Hindi + English', hi: 'हिंदी + अंग्रेज़ी' },
    };

    return labels[mode as keyof typeof labels]?.[language] || mode;
}

const statusTone: Record<'approved' | 'pending' | 'rejected', 'emerald' | 'amber' | 'rose'> =
    {
        approved: 'emerald',
        pending: 'amber',
        rejected: 'rose',
    };

EContentIndex.layout = (page: React.ReactNode) => {
    if (
        React.isValidElement<{ mode?: 'manage' | 'student' }>(page) &&
        page.props.mode === 'student'
    ) {
        return <StudentLayout title="Class E-Content">{page}</StudentLayout>;
    }

    return <TenantLayout title="School E-Content">{page}</TenantLayout>;
};
