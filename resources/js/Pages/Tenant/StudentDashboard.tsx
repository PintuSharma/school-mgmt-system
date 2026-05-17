import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    BookOpen,
    CalendarCheck2,
    FileQuestion,
    GraduationCap,
    Languages,
    MessageSquareQuote,
    PlayCircle,
    Search,
    Trophy,
    Video,
} from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import StudentLayout from '@/Layouts/StudentLayout';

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

type EContentItem = {
    key: string;
    id: number;
    title_en: string | null;
    title_hi: string | null;
    description_en: string | null;
    description_hi: string | null;
    subject_name_en: string | null;
    subject_name_hi: string | null;
    lesson_name_en: string | null;
    lesson_name_hi: string | null;
    topic_covered_en: string | null;
    topic_covered_hi: string | null;
    content_type: string;
    class_name: string | null;
    file_url: string | null;
    file_name: string | null;
    external_url: string | null;
    published_at: string | null;
    uploaded_by: string | null;
    source_label: string;
    duration_seconds: number | null;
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
};

type Props = {
    student: {
        name: string;
        first_name: string;
        email: string;
        admission_number: string | null;
        class_name: string | null;
        class_teacher: string | null;
    };
    attendance: {
        working_days: number;
        present_days: number;
        absent_days: number;
        attendance_rate: number;
        recent: Array<{
            date: string | null;
            status: string;
            notes: string | null;
        }>;
    };
    e_contents: EContentItem[];
    summary: {
        pending_fees: number;
        available_content: number;
        session_name: string;
    };
    vocabulary: {
        daily_word: {
            word: string;
            pronunciation: string | null;
            meaning_hi: string | null;
        } | null;
        streak: number;
        leaderboard_rank: number | null;
        total_points: number;
        pending_reviews: number;
        completed_today: boolean;
    };
    study_support: {
        goals: Array<{
            id: string;
            title: string;
            description: string;
            progress: number;
            target: number;
            current_label: string;
            target_label: string;
        }>;
        attention_items: Array<{
            title: string;
            detail: string;
            tone: 'warning' | 'alert' | 'muted';
        }>;
        subject_buckets: Array<{
            subject: string;
            total: number;
            videos: number;
        }>;
        recommended_paper: {
            title: string;
            board: string;
            exam_year: number;
            exam_session: string;
            subject_name: string | null;
            show_url: string;
        } | null;
    };
    routes: {
        dashboard: string;
        e_content: string;
        fees: string;
        previous_papers: string;
        ai_study_assistant: string;
        vocabulary: string;
        chat: string;
        blogs: string;
        gallery: string;
        board_results: string;
        exams: string | null;
        marks: string | null;
    };
};

const statusTone: Record<string, string> = {
    present: 'bg-emerald-100 text-emerald-700',
    late: 'bg-amber-100 text-amber-700',
    absent: 'bg-rose-100 text-rose-700',
    leave: 'bg-sky-100 text-sky-700',
};

export default function StudentDashboard({
    student,
    attendance,
    e_contents,
    summary,
    vocabulary,
    study_support,
    routes,
}: Props) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const [search, setSearch] = React.useState('');
    const [subject, setSubject] = React.useState('');
    const [lesson, setLesson] = React.useState('');
    const [topic, setTopic] = React.useState('');
    const [selectedContentId, setSelectedContentId] = React.useState<number | null>(
        e_contents.find((item) => item.content_type === 'video')?.id ?? e_contents[0]?.id ?? null,
    );
    const [currentTime, setCurrentTime] = React.useState(0);
    const [dismissedIds, setDismissedIds] = React.useState<string[]>([]);
    const [selectedAnswers, setSelectedAnswers] = React.useState<Record<string, string | undefined>>({});
    const videoRef = React.useRef<HTMLVideoElement | null>(null);

    const subjectOptions = uniqueOptions(e_contents, ['subject_name_en', 'subject_name_hi']);
    const lessonOptions = uniqueOptions(e_contents, ['lesson_name_en', 'lesson_name_hi']);
    const topicOptions = uniqueOptions(e_contents, ['topic_covered_en', 'topic_covered_hi']);

    const filteredContents = React.useMemo(() => {
        return e_contents.filter((item) => {
            const matchesSearch =
                search.trim() === '' ||
                [
                    item.title_en,
                    item.title_hi,
                    item.subject_name_en,
                    item.subject_name_hi,
                    item.lesson_name_en,
                    item.lesson_name_hi,
                    item.topic_covered_en,
                    item.topic_covered_hi,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase()
                    .includes(search.trim().toLowerCase());

            const matchesSubject =
                subject === '' ||
                [item.subject_name_en, item.subject_name_hi].includes(subject);
            const matchesLesson =
                lesson === '' ||
                [item.lesson_name_en, item.lesson_name_hi].includes(lesson);
            const matchesTopic =
                topic === '' ||
                [item.topic_covered_en, item.topic_covered_hi].includes(topic);

            return matchesSearch && matchesSubject && matchesLesson && matchesTopic;
        });
    }, [e_contents, lesson, search, subject, topic]);

    const selectedItem =
        filteredContents.find((item) => item.id === selectedContentId) ??
        filteredContents.find((item) => item.content_type === 'video') ??
        filteredContents[0] ??
        null;

    React.useEffect(() => {
        setSelectedContentId(selectedItem?.id ?? null);
        setCurrentTime(0);
        setDismissedIds([]);
        setSelectedAnswers({});
    }, [selectedItem?.id]);

    const playerDemo = React.useMemo(() => buildPlayerDemoFromContent(selectedItem), [selectedItem]);

    const activeCheckpoint = React.useMemo(() => {
        return playerDemo.checkpoints.find(
            (checkpoint) =>
                currentTime >= checkpoint.time_seconds &&
                currentTime <= checkpoint.time_seconds + 14 &&
                !dismissedIds.includes(checkpoint.id),
        );
    }, [currentTime, dismissedIds, playerDemo.checkpoints]);

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_left,rgba(250,204,21,0.26),transparent_28%),linear-gradient(135deg,#082f49_0%,#0f766e_42%,#166534_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(8,145,178,0.28)] sm:px-6 lg:px-7">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_320px] lg:items-end">
                    <div>
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            Student Panel
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            Welcome back, {student.first_name}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-[15px]">
                            Watch interactive lessons, solve timed quiz checks, and keep learning from one easy class video shelf.
                        </p>
                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                            <QuickFact label="Class" value={student.class_name || 'Not assigned'} />
                            <QuickFact label="Session" value={summary.session_name} />
                            <QuickFact label="Teacher" value={student.class_teacher || 'Not assigned'} />
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/62">
                            Learning Snapshot
                        </div>
                        <div className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-white">
                            {filteredContents.length}
                        </div>
                        <div className="mt-2 text-sm text-white/75">
                            lessons available after filters
                        </div>
                        <div className="mt-6 space-y-3">
                            {[
                                ['Attendance', `${attendance.attendance_rate}%`],
                                ['Present days', `${attendance.present_days}`],
                                ['Class videos', `${e_contents.filter((item) => item.content_type === 'video').length}`],
                            ].map(([label, value]) => (
                                <div key={label} className="flex items-center justify-between rounded-[16px] border border-white/10 bg-black/10 px-4 py-3">
                                    <span className="text-sm text-white/72">{label}</span>
                                    <span className="text-sm font-semibold text-white">{value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid gap-4 md:grid-cols-2">
                <MetricCard label="Attendance" value={`${attendance.attendance_rate}%`} helper="Your current recorded attendance percentage." accent="bg-gradient-to-br from-sky-500 to-cyan-600" icon={CalendarCheck2} />
                <MetricCard label="Present Days" value={attendance.present_days} helper="Days marked present or late in the active session." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={GraduationCap} />
            </div>

            <DashboardSection
                title="Vocabulary Builder"
                subtitle="Grow English-Hindi word power with a rotating daily word, one challenge per day, spaced reviews, and leaderboard energy."
                action={
                    <Link href={routes.vocabulary} className="inline-flex items-center rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline">
                        Open vocabulary
                    </Link>
                }
            >
                <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
                    <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#082f49_0%,#0f766e_52%,#14532d_100%)] p-5 text-white shadow-[0_24px_60px_rgba(8,47,73,0.22)]">
                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/65">
                            Daily Word
                        </div>
                        {vocabulary.daily_word ? (
                            <>
                                <h3 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                                    {vocabulary.daily_word.word}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-white/78">
                                    {vocabulary.daily_word.pronunciation || 'Pronunciation ready'} | {vocabulary.daily_word.meaning_hi || 'Hindi meaning available in the practice page'}
                                </p>
                                <div className="mt-5 inline-flex rounded-full border border-white/12 bg-white/10 px-3 py-1 text-xs font-semibold">
                                    {vocabulary.completed_today ? 'Challenge completed today' : 'Challenge waiting today'}
                                </div>
                            </>
                        ) : (
                            <p className="mt-3 text-sm leading-6 text-white/78">
                                Vocabulary words will appear here when the module has active entries.
                            </p>
                        )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <MetricCard label="Streak" value={`${vocabulary.streak} days`} helper="Daily completion keeps your learning streak alive." accent="bg-gradient-to-br from-amber-500 to-orange-600" icon={Trophy} />
                        <MetricCard label="Points" value={vocabulary.total_points} helper="Correct answers and streak bonuses add to your score." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={BookOpen} />
                        <MetricCard label="Rank" value={vocabulary.leaderboard_rank ? `#${vocabulary.leaderboard_rank}` : 'Unranked'} helper="See where you stand on the student vocabulary board." accent="bg-gradient-to-br from-sky-500 to-cyan-600" icon={Languages} />
                        <MetricCard label="Reviews Due" value={vocabulary.pending_reviews} helper="Spaced repetition brings back words that need another look." accent="bg-gradient-to-br from-fuchsia-500 to-pink-600" icon={MessageSquareQuote} />
                    </div>
                </div>
            </DashboardSection>

            <div id="study-support">
                <DashboardSection
                    title="Study Support"
                    subtitle="A quick overview of what deserves attention and what to revise next."
                >
                    <div className="space-y-4">
                        {study_support.attention_items.length > 0 ? (
                            study_support.attention_items.map((item) => (
                                <div
                                    key={item.title}
                                    className={`rounded-[20px] border px-4 py-4 ${
                                        item.tone === 'alert'
                                            ? 'border-rose-200 bg-rose-50'
                                            : item.tone === 'warning'
                                              ? 'border-amber-200 bg-amber-50'
                                              : 'border-slate-200 bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex size-10 items-center justify-center rounded-[14px] bg-white">
                                            <AlertTriangle className="size-4 text-amber-600" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {item.title}
                                            </div>
                                            <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                {item.detail}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="rounded-[20px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-6 text-emerald-800">
                                Your dashboard looks healthy right now. Keep using lessons and papers consistently.
                            </div>
                        )}

                        {study_support.recommended_paper ? (
                            <div className="rounded-[22px] border border-sky-200 bg-sky-50 px-4 py-4">
                                <div className="flex items-start gap-3">
                                    <div className="flex size-11 items-center justify-center rounded-[16px] bg-sky-600 text-white">
                                        <FileQuestion className="size-4" />
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700">
                                            Recommended paper
                                        </div>
                                        <div className="mt-2 text-base font-semibold text-[var(--dashboard-heading)]">
                                            {study_support.recommended_paper.title}
                                        </div>
                                        <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                            {study_support.recommended_paper.subject_name || 'General subject'} | {study_support.recommended_paper.board} | {study_support.recommended_paper.exam_year}
                                        </p>
                                        <Link
                                            href={study_support.recommended_paper.show_url}
                                            className="mt-3 inline-flex text-sm font-semibold text-sky-700 no-underline"
                                        >
                                            Start practicing
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ) : null}

                        <div className="grid gap-3">
                            {study_support.goals.map((goal) => (
                                <div key={goal.id} className="rounded-[20px] border border-[var(--dashboard-line)] bg-white px-4 py-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {goal.title}
                                            </div>
                                            <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                {goal.description}
                                            </p>
                                        </div>
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {goal.progress}%
                                        </div>
                                    </div>
                                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--dashboard-chip)]">
                                        <div
                                            className="h-full rounded-full bg-[linear-gradient(90deg,#38bdf8_0%,#34d399_100%)]"
                                            style={{ width: `${goal.progress}%` }}
                                        />
                                    </div>
                                    <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-[var(--dashboard-muted)]">
                                        <span>{goal.current_label}</span>
                                        <span>{goal.target_label}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </DashboardSection>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
                <DashboardSection
                    title="Interactive E-Content"
                    subtitle="Search by subject, lesson, and topic, then watch the selected video with quiz and question-answer cues."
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
                            <Link href={routes.e_content} className="inline-flex items-center rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline">
                                View library
                            </Link>
                        </div>
                    }
                >
                    <div className="space-y-5">
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                            <FilterInput value={search} onChange={setSearch} placeholder="Search lesson" icon={Search} />
                            <FilterSelect value={subject} onChange={setSubject} placeholder="All subjects" options={subjectOptions} />
                            <FilterSelect value={lesson} onChange={setLesson} placeholder="All lessons" options={lessonOptions} />
                            <FilterSelect value={topic} onChange={setTopic} placeholder="All topics" options={topicOptions} />
                        </div>

                        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-[linear-gradient(180deg,#0f172a,#111827)] shadow-[0_24px_60px_rgba(15,23,42,0.24)]">
                            <div className="relative">
                                {playerDemo.source_kind === 'video' ? (
                                    <video
                                        ref={videoRef}
                                        className="aspect-video w-full bg-black object-cover"
                                        controls
                                        preload="metadata"
                                        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                                    >
                                        <source src={playerDemo.source_url} />
                                    </video>
                                ) : (
                                    <div className="flex aspect-video items-center justify-center p-8 text-white">
                                        No video selected
                                    </div>
                                )}

                                {activeCheckpoint ? (
                                    <LessonOverlay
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
                                            setDismissedIds((current) => [...current, activeCheckpoint.id])
                                        }
                                    />
                                ) : null}
                            </div>

                            <div className="grid gap-4 border-t border-white/10 px-5 py-5 text-white sm:grid-cols-[minmax(0,1fr)_220px] sm:px-6">
                                <div>
                                    <div className="flex flex-wrap gap-2">
                                        <StatusChip>{translate(language, playerDemo.subject_name_en, playerDemo.subject_name_hi)}</StatusChip>
                                        <StatusChip>{translate(language, playerDemo.lesson_name_en, playerDemo.lesson_name_hi)}</StatusChip>
                                        <StatusChip>{playerDemo.class_name}</StatusChip>
                                    </div>
                                    <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em]">
                                        {translate(language, playerDemo.title_en, playerDemo.title_hi)}
                                    </h2>
                                    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
                                        {translate(language, playerDemo.description_en, playerDemo.description_hi)}
                                    </p>
                                </div>

                                <div className="grid gap-3">
                                    <MetricTile icon={Video} label="Duration" value={formatTime(playerDemo.duration_seconds)} />
                                    <MetricTile icon={Trophy} label="Quiz Moments" value={playerDemo.checkpoints.filter((item) => item.type === 'quiz').length} />
                                    <MetricTile icon={MessageSquareQuote} label="Q&A" value={playerDemo.checkpoints.filter((item) => item.type === 'question_answer').length} />
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            <MetricCard label="Lessons" value={filteredContents.length} helper="Filtered lessons ready to watch." accent="bg-gradient-to-br from-cyan-500 to-sky-600" icon={PlayCircle} />
                            <MetricCard label="Language" value={language === 'hi' ? 'Hindi' : 'English'} helper="Switch the reading support instantly." accent="bg-gradient-to-br from-amber-500 to-orange-600" icon={Languages} />
                            <MetricCard label="Interactive" value={playerDemo.checkpoints.length} helper="Timed learning moments inside the current lesson." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={BookOpen} />
                        </div>
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Lesson Shelf"
                    subtitle="Designed for large class libraries so students can quickly narrow down hundreds of videos."
                >
                    <div className="space-y-3 max-h-[980px] overflow-y-auto pr-1">
                        {filteredContents.length > 0 ? (
                            filteredContents.map((content) => {
                                const isActive = selectedContentId === content.id;
                                const title = translate(language, content.title_en, content.title_hi);
                                const lessonLabel = translate(language, content.lesson_name_en, content.lesson_name_hi);
                                const topicLabel = translate(language, content.topic_covered_en, content.topic_covered_hi);

                                return (
                                    <button
                                        key={content.key}
                                        type="button"
                                        className={`block w-full rounded-[22px] border p-4 text-left transition ${isActive ? 'border-sky-300 bg-sky-50 shadow-[0_18px_40px_rgba(14,165,233,0.12)]' : 'border-[var(--dashboard-line)] bg-white hover:border-sky-300 hover:bg-sky-50/60'}`}
                                        onClick={() => {
                                            setSelectedContentId(content.id);
                                            setCurrentTime(0);
                                            setDismissedIds([]);

                                            if (videoRef.current) {
                                                videoRef.current.currentTime = 0;
                                            }
                                        }}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                                                    {content.content_type}
                                                </div>
                                                <div className="mt-2 text-base font-semibold text-[var(--dashboard-heading)]">
                                                    {title || 'Untitled lesson'}
                                                </div>
                                            </div>
                                            <Video className="size-4 text-sky-600" />
                                        </div>
                                        <div className="mt-3 grid gap-1 text-sm text-[var(--dashboard-muted)]">
                                            <div>Subject: {translate(language, content.subject_name_en, content.subject_name_hi) || 'N/A'}</div>
                                            <div>Lesson: {lessonLabel || 'N/A'}</div>
                                            <div>Topic: {topicLabel || 'N/A'}</div>
                                            <div>Published: {content.published_at || 'Recently added'}</div>
                                        </div>
                                    </button>
                                );
                            })
                        ) : (
                            <p className="text-sm text-[var(--dashboard-muted)]">
                                No e-content matched the current filters.
                            </p>
                        )}
                    </div>
                </DashboardSection>
            </div>

            <div id="recent-attendance">
                <DashboardSection
                    title="Recent Attendance"
                    subtitle="Your latest attendance records from the current academic session."
                >
                <div className="space-y-3">
                    {attendance.recent.length > 0 ? (
                        attendance.recent.map((row, index) => (
                            <div key={`${row.date}-${index}`} className="flex flex-col gap-2 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        {row.date || 'N/A'}
                                    </div>
                                    <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                        {row.notes || 'No notes added for this day.'}
                                    </div>
                                </div>
                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusTone[row.status] || 'bg-slate-100 text-slate-700'}`}>
                                    {row.status}
                                </span>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-[var(--dashboard-muted)]">
                            Attendance records will appear here once the school starts marking your class.
                        </p>
                    )}
                </div>
                </DashboardSection>
            </div>
        </div>
    );
}

function QuickFact({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[18px] border border-white/12 bg-black/10 px-4 py-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/58">{label}</div>
            <div className="mt-2 text-sm font-semibold text-white">{value}</div>
        </div>
    );
}

function FilterInput({
    value,
    onChange,
    placeholder,
    icon: Icon,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    icon: React.ComponentType<{ className?: string }>;
}) {
    return (
        <label className="flex items-center gap-3 rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3">
            <Icon className="size-4 text-[var(--dashboard-muted)]" />
            <input className="w-full bg-transparent text-sm outline-none" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
        </label>
    );
}

function FilterSelect({
    value,
    onChange,
    placeholder,
    options,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    options: string[];
}) {
    return (
        <select className="w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm outline-none" value={value} onChange={(event) => onChange(event.target.value)}>
            <option value="">{placeholder}</option>
            {options.map((option) => (
                <option key={option} value={option}>
                    {option}
                </option>
            ))}
        </select>
    );
}

function StatusChip({ children }: { children: React.ReactNode }) {
    return <span className="inline-flex rounded-full border border-white/12 bg-white/[0.08] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">{children}</span>;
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
                    <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-slate-300">{label}</div>
                    <div className="mt-1 text-sm font-semibold text-white">{value}</div>
                </div>
            </div>
        </div>
    );
}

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
    const selectedOption = checkpoint.options?.find((option) => option.id === selectedAnswerId);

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
                <button type="button" className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-white/80" onClick={onDismiss}>
                    Close
                </button>
            </div>

            {checkpoint.type === 'quiz' ? (
                <div className="mt-4 space-y-2">
                    {checkpoint.options?.map((option) => (
                        <button
                            key={option.id}
                            type="button"
                            className={`block w-full rounded-[16px] border px-4 py-3 text-left text-sm transition ${selectedAnswerId === option.id ? 'border-emerald-300 bg-emerald-400/20' : 'border-white/15 bg-white/[0.06] hover:bg-white/10'}`}
                            onClick={() => onSelectAnswer(option.id)}
                        >
                            {translate(language, option.label_en, option.label_hi)}
                        </button>
                    ))}
                    {selectedOption ? <div className="rounded-[16px] bg-white/10 px-4 py-3 text-sm text-white/90">{translate(language, selectedOption.feedback_en, selectedOption.feedback_hi)}</div> : null}
                </div>
            ) : (
                <div className="mt-4 rounded-[16px] bg-white/10 px-4 py-3 text-sm leading-6 text-white/90">
                    {translate(language, checkpoint.answer_en, checkpoint.answer_hi)}
                </div>
            )}
        </div>
    );
}

function uniqueOptions(items: EContentItem[], keys: Array<keyof EContentItem>) {
    return Array.from(
        new Set(
            items
                .flatMap((item) => keys.map((key) => item[key]))
                .filter((value): value is string => typeof value === 'string' && value.trim() !== ''),
        ),
    ).sort();
}

function translate(language: 'en' | 'hi', english?: string | null, hindi?: string | null) {
    return language === 'hi' ? hindi || english || '' : english || hindi || '';
}

function formatTime(totalSeconds: number) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function buildPlayerDemoFromContent(content: EContentItem | null) {
    const payload = content?.interactive_payload;
    const sourceUrl =
        content?.file_url ||
        content?.external_url ||
        'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

    return {
        title_en: content?.title_en || 'Interactive lesson',
        title_hi: content?.title_hi || 'इंटरएक्टिव पाठ',
        description_en: content?.description_en || payload?.subtitle_en || 'Interactive class lesson.',
        description_hi: content?.description_hi || payload?.subtitle_hi || 'इंटरएक्टिव कक्षा पाठ।',
        class_name: content?.class_name || 'Class',
        subject_name_en: content?.subject_name_en || 'Subject',
        subject_name_hi: content?.subject_name_hi || 'विषय',
        lesson_name_en: content?.lesson_name_en || 'Lesson',
        lesson_name_hi: content?.lesson_name_hi || 'पाठ',
        source_url: sourceUrl,
        source_kind: sourceUrl.includes('.mp4') || sourceUrl.includes('.webm') ? 'video' : 'external',
        duration_seconds: payload?.duration_seconds || content?.duration_seconds || 0,
        checkpoints: payload?.checkpoints || [],
    };
}

StudentDashboard.layout = (page: React.ReactNode) => (
    <StudentLayout title="Student Dashboard">{page}</StudentLayout>
);
