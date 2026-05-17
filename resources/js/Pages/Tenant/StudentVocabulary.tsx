import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AudioLines,
    BookCheck,
    BrainCircuit,
    CheckCircle2,
    Crown,
    Flame,
    Languages,
    Search,
    Target,
    XCircle,
} from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import StudentLayout from '@/Layouts/StudentLayout';

type Props = {
    student: {
        name: string;
        first_name: string;
        class_name: string | null;
    };
    vocabulary: {
        daily_word: {
            id: number;
            word: string;
            pronunciation: string | null;
            part_of_speech: string | null;
            meaning_en: string;
            meaning_hi: string | null;
            synonyms: string[];
            antonyms: string[];
            example_sentences: Array<{
                en: string;
                hi: string | null;
            }>;
            quiz_question: string;
            quiz_options: string[];
            difficulty_level: number;
            source: string;
        } | null;
        daily_challenge: {
            date: string;
            attempted: boolean;
            result: {
                selected_option: string;
                is_correct: boolean;
                points: number;
                answered_at: string | null;
            } | null;
        };
        summary: {
            streak: number;
            total_points: number;
            words_mastered: number;
            pending_reviews: number;
            leaderboard_rank: number | null;
        };
        review_queue: Array<{
            word: string | null;
            meaning_hi: string | null;
            meaning_en: string | null;
            mastery_score: number;
            next_review_on: string | null;
            review_interval_days: number;
        }>;
        leaderboard: {
            top_students: Array<{
                rank: number;
                name: string;
                points: number;
                is_current_student: boolean;
            }>;
            current_student_rank: number | null;
        };
        recent_attempts: Array<{
            word: string | null;
            challenge_date: string | null;
            is_correct: boolean;
            points: number;
            selected_option: string;
        }>;
    };
    search: {
        term: string;
        results: Array<{
            id: number;
            word: string;
            pronunciation: string | null;
            part_of_speech: string | null;
            meaning_en: string;
            meaning_hi: string | null;
            synonyms: string[];
            antonyms: string[];
            example_sentences: Array<{
                en: string;
                hi: string | null;
            }>;
            quiz_question: string;
            quiz_options: string[];
            difficulty_level: number;
            source: string;
        }>;
    };
    routes: {
        dashboard: string;
        index: string;
        submit: string;
    };
};

type PageProps = {
    flash?: {
        success?: string;
        error?: string;
        info?: string;
    };
};

export default function StudentVocabulary({
    vocabulary,
    search,
    routes,
}: Props) {
    const page = usePage<PageProps>();
    const flash = page.props.flash ?? {};
    const { data, setData, post, processing, errors } = useForm({
        selected_option: vocabulary.daily_challenge.result?.selected_option ?? '',
    });
    const [searchTerm, setSearchTerm] = React.useState(search.term);

    const dailyWord = vocabulary.daily_word;
    const firstSearchResult = search.results[0] ?? null;

    const bannerMessage = flash.success || flash.error || flash.info;
    const bannerTone = flash.error ? 'rose' : flash.info ? 'amber' : 'emerald';

    return (
        <>
            <Head title="Vocabulary Builder" />

            <div className="space-y-6 lg:space-y-7">
                {bannerMessage ? (
                    <div className={`rounded-[20px] border px-4 py-4 text-sm leading-6 ${
                        bannerTone === 'rose'
                            ? 'border-rose-200 bg-rose-50 text-rose-800'
                            : bannerTone === 'amber'
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    }`}>
                        {bannerMessage}
                    </div>
                ) : null}

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <MetricCard label="Streak" value={`${vocabulary.summary.streak} days`} helper="Solve the daily challenge consistently to keep the streak alive." accent="bg-gradient-to-br from-amber-500 to-orange-600" icon={Flame} />
                    <MetricCard label="Words Mastered" value={vocabulary.summary.words_mastered} helper="Words with strong spaced-review mastery scores." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={BookCheck} />
                    <MetricCard label="Reviews Due" value={vocabulary.summary.pending_reviews} helper="Revision reminders surfaced by the review scheduler." accent="bg-gradient-to-br from-sky-500 to-cyan-600" icon={BrainCircuit} />
                    <MetricCard label="Rank" value={vocabulary.summary.leaderboard_rank ? `#${vocabulary.summary.leaderboard_rank}` : 'Unranked'} helper="Leaderboard updates from total challenge points earned." accent="bg-gradient-to-br from-fuchsia-500 to-pink-600" icon={Crown} />
                </div>

                <DashboardSection
                    title="Word Search"
                    subtitle="Type an English word to quickly see its pronunciation, meaning, Hindi translation, and examples."
                >
                    <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
                        <form
                            className="space-y-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                router.get(routes.index, { search: searchTerm }, { preserveScroll: true, preserveState: true, replace: true });
                            }}
                        >
                            <label className="flex items-center gap-3 rounded-[18px] border border-[var(--dashboard-line)] bg-white px-4 py-4">
                                <Search className="size-4 text-[var(--dashboard-muted)]" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(event) => setSearchTerm(event.target.value)}
                                    placeholder="Search English word like curious, resilient, harmony"
                                    className="w-full bg-transparent text-sm outline-none"
                                />
                            </label>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="submit"
                                    className="inline-flex items-center rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)]"
                                >
                                    Search word
                                </button>
                                {search.term !== '' ? (
                                    <Link
                                        href={routes.index}
                                        className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                                    >
                                        Clear
                                    </Link>
                                ) : null}
                            </div>

                            <div className="space-y-3">
                                {search.results.length > 0 ? (
                                    search.results.map((result) => (
                                        <div key={result.id} className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-4">
                                            <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {result.word}
                                            </div>
                                            <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                                {result.pronunciation || 'Pronunciation available'}{result.part_of_speech ? ` • ${result.part_of_speech}` : ''}
                                            </div>
                                            <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                {result.meaning_en}
                                            </p>
                                        </div>
                                    ))
                                ) : search.term !== '' ? (
                                    <div className="rounded-[18px] border border-amber-200 bg-amber-50 px-4 py-4 text-sm leading-6 text-amber-800">
                                        No vocabulary word matched "{search.term}" yet.
                                    </div>
                                ) : (
                                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-4 text-sm leading-6 text-[var(--dashboard-muted)]">
                                        Search any stored vocabulary word to open its meaning quickly.
                                    </div>
                                )}
                            </div>
                        </form>

                        <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-white p-5">
                            <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                                Search Result
                            </div>
                            {firstSearchResult ? (
                                <div className="mt-4 space-y-4">
                                    <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#082f49_0%,#0f766e_54%,#14532d_100%)] p-5 text-white">
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div>
                                                <div className="text-3xl font-semibold tracking-[-0.04em]">
                                                    {firstSearchResult.word}
                                                </div>
                                                <div className="mt-2 flex flex-wrap gap-2 text-sm text-white/78">
                                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-1">
                                                        <AudioLines className="size-4" />
                                                        {firstSearchResult.pronunciation || 'Pronunciation available'}
                                                    </span>
                                                    {firstSearchResult.part_of_speech ? (
                                                        <span className="inline-flex rounded-full border border-white/12 bg-white/10 px-3 py-1">
                                                            {firstSearchResult.part_of_speech}
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </div>
                                            <div className="rounded-[18px] border border-white/12 bg-white/10 px-4 py-3 text-sm">
                                                <div className="text-white/65">Hindi meaning</div>
                                                <div className="mt-1 font-semibold text-white">{firstSearchResult.meaning_hi || 'Not added yet'}</div>
                                            </div>
                                        </div>
                                        <p className="mt-4 text-sm leading-7 text-white/84">
                                            {firstSearchResult.meaning_en}
                                        </p>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <WordList title="Synonyms" items={firstSearchResult.synonyms} icon={Languages} tone="emerald" />
                                        <WordList title="Antonyms" items={firstSearchResult.antonyms} icon={Target} tone="rose" />
                                    </div>

                                    <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-4">
                                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                                            Example Sentences
                                        </div>
                                        <div className="mt-3 space-y-3">
                                            {firstSearchResult.example_sentences.map((sentence, index) => (
                                                <div key={`${firstSearchResult.id}-search-example-${index}`} className="rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-4">
                                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                        {sentence.en}
                                                    </div>
                                                    <div className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                        {sentence.hi || 'Hindi translation is not available from the current dictionary source.'}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-4 rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-4 text-sm leading-6 text-[var(--dashboard-muted)]">
                                    Search results will appear here with meaning, Hindi translation, pronunciation, and examples.
                                </div>
                            )}
                        </div>
                    </div>
                </DashboardSection>

                <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                    <DashboardSection
                        title="Daily Word"
                        subtitle="Every day focuses on one high-utility word with bilingual support and a quick recall check."
                    >
                        {dailyWord ? (
                            <div className="space-y-5">
                                <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#082f49_0%,#0f766e_55%,#14532d_100%)] p-5 text-white">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <div className="text-[11px] font-bold tracking-[0.24em] uppercase text-white/68">
                                                Daily word
                                            </div>
                                            <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">
                                                {dailyWord.word}
                                            </h2>
                                            <div className="mt-2 flex flex-wrap gap-2 text-sm text-white/75">
                                                <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-1">
                                                    <AudioLines className="size-4" />
                                                    {dailyWord.pronunciation || 'Pronunciation available'}
                                                </span>
                                                {dailyWord.part_of_speech ? (
                                                    <span className="inline-flex rounded-full border border-white/12 bg-white/10 px-3 py-1">
                                                        {dailyWord.part_of_speech}
                                                    </span>
                                                ) : null}
                                                <span className="inline-flex rounded-full border border-white/12 bg-white/10 px-3 py-1">
                                                    Level {dailyWord.difficulty_level}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="rounded-[18px] border border-white/12 bg-white/10 px-4 py-3 text-sm">
                                            <div className="text-white/65">Hindi meaning</div>
                                            <div className="mt-1 font-semibold text-white">{dailyWord.meaning_hi || 'Coming soon'}</div>
                                        </div>
                                    </div>
                                    <p className="mt-5 max-w-3xl text-sm leading-7 text-white/84">
                                        {dailyWord.meaning_en}
                                    </p>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <WordList title="Synonyms" items={dailyWord.synonyms} icon={Languages} tone="emerald" />
                                    <WordList title="Antonyms" items={dailyWord.antonyms} icon={Target} tone="rose" />
                                </div>

                                <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-white p-5">
                                    <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                                        Sentence Usage
                                    </div>
                                    <div className="mt-4 grid gap-3">
                                        {dailyWord.example_sentences.map((sentence, index) => (
                                            <div key={`${dailyWord.word}-example-${index}`} className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-4">
                                                <p className="text-sm font-semibold leading-6 text-[var(--dashboard-heading)]">
                                                    {sentence.en}
                                                </p>
                                                <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                    {sentence.hi || 'Hindi translation is not available from the current dictionary source.'}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-[var(--dashboard-muted)]">
                                No active vocabulary words are available right now.
                            </p>
                        )}
                    </DashboardSection>

                    <DashboardSection
                        title="Daily Challenge"
                        subtitle="One quick quiz keeps the word fresh and feeds your spaced repetition review cycle."
                    >
                        {dailyWord ? (
                            <form
                                className="space-y-4"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    post(routes.submit);
                                }}
                            >
                                <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-4">
                                    <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                                        Question
                                    </div>
                                    <p className="mt-3 text-base font-semibold leading-7 text-[var(--dashboard-heading)]">
                                        {dailyWord.quiz_question}
                                    </p>
                                </div>

                                <div className="grid gap-3">
                                    {dailyWord.quiz_options.map((option) => {
                                        const checked = data.selected_option === option;
                                        const isChosenAnswer = vocabulary.daily_challenge.result?.selected_option === option;

                                        return (
                                            <label
                                                key={option}
                                                className={`flex cursor-pointer items-start gap-3 rounded-[18px] border px-4 py-4 transition ${
                                                    checked
                                                        ? 'border-sky-300 bg-sky-50'
                                                        : 'border-[var(--dashboard-line)] bg-white hover:border-sky-200 hover:bg-sky-50/50'
                                                } ${vocabulary.daily_challenge.attempted ? 'cursor-default' : ''}`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="selected_option"
                                                    value={option}
                                                    checked={checked}
                                                    disabled={vocabulary.daily_challenge.attempted}
                                                    onChange={(event) => setData('selected_option', event.target.value)}
                                                    className="mt-1"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                        {option}
                                                    </div>
                                                    {vocabulary.daily_challenge.attempted && isChosenAnswer ? (
                                                        <div className="mt-2 text-xs font-semibold text-[var(--dashboard-muted)]">
                                                            Your answer
                                                        </div>
                                                    ) : null}
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>

                                {errors.selected_option ? (
                                    <div className="text-sm text-rose-600">{errors.selected_option}</div>
                                ) : null}

                                {vocabulary.daily_challenge.result ? (
                                    <div className={`rounded-[20px] border px-4 py-4 ${
                                        vocabulary.daily_challenge.result.is_correct
                                            ? 'border-emerald-200 bg-emerald-50'
                                            : 'border-amber-200 bg-amber-50'
                                    }`}>
                                        <div className="flex items-start gap-3">
                                            <div className={`flex size-10 items-center justify-center rounded-[14px] ${
                                                vocabulary.daily_challenge.result.is_correct ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'
                                            }`}>
                                                {vocabulary.daily_challenge.result.is_correct ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
                                            </div>
                                            <div>
                                                <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {vocabulary.daily_challenge.result.is_correct ? 'Correct answer' : 'Answer saved'}
                                                </div>
                                                <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                    You chose "{vocabulary.daily_challenge.result.selected_option}" and earned {vocabulary.daily_challenge.result.points} point{vocabulary.daily_challenge.result.points === 1 ? '' : 's'}.
                                                </p>
                                                {vocabulary.daily_challenge.result.answered_at ? (
                                                    <p className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                        Answered on {vocabulary.daily_challenge.result.answered_at}
                                                    </p>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>
                                ) : null}

                                <button
                                    type="submit"
                                    disabled={processing || vocabulary.daily_challenge.attempted}
                                    className="inline-flex items-center rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {vocabulary.daily_challenge.attempted ? 'Completed for today' : processing ? 'Submitting...' : 'Submit answer'}
                                </button>
                            </form>
                        ) : (
                            <p className="text-sm text-[var(--dashboard-muted)]">
                                The challenge will unlock once a daily word is available.
                            </p>
                        )}
                    </DashboardSection>
                </div>

                <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
                    <DashboardSection
                        title="Spaced Reviews"
                        subtitle="Words return when they need reinforcement, so revision time stays focused."
                    >
                        <div className="space-y-3">
                            {vocabulary.review_queue.length > 0 ? (
                                vocabulary.review_queue.map((item) => (
                                    <div key={`${item.word}-${item.next_review_on}`} className="rounded-[20px] border border-[var(--dashboard-line)] bg-white px-4 py-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {item.word || 'Vocabulary word'}
                                                </div>
                                                <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                    {item.meaning_hi || item.meaning_en || 'Meaning will appear here.'}
                                                </p>
                                            </div>
                                            <div className="rounded-full bg-[var(--dashboard-chip)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-heading)]">
                                                {item.mastery_score}% mastery
                                            </div>
                                        </div>
                                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-[var(--dashboard-muted)]">
                                            <span>Review due: {item.next_review_on || 'Today'}</span>
                                            <span>Cycle: {item.review_interval_days} day{item.review_interval_days === 1 ? '' : 's'}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-[20px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-6 text-emerald-800">
                                    No review is due right now. Keep up the daily challenge to build your next revision queue.
                                </div>
                            )}
                        </div>
                    </DashboardSection>

                    <DashboardSection
                        title="Leaderboard"
                        subtitle="A light competition layer that rewards consistency, accuracy, and repeat practice."
                        action={
                            <Link href={routes.dashboard} className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
                                Back to dashboard
                            </Link>
                        }
                    >
                        <div className="grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
                            <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-4">
                                <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                                    Top students
                                </div>
                                <div className="mt-4 space-y-3">
                                    {vocabulary.leaderboard.top_students.length > 0 ? (
                                        vocabulary.leaderboard.top_students.map((entry) => (
                                            <div key={`${entry.rank}-${entry.name}`} className={`flex items-center justify-between rounded-[18px] border px-4 py-3 ${
                                                entry.is_current_student
                                                    ? 'border-sky-300 bg-sky-50'
                                                    : 'border-[var(--dashboard-line)] bg-white'
                                            }`}>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 items-center justify-center rounded-[14px] bg-[var(--dashboard-chip)] font-semibold text-[var(--dashboard-heading)]">
                                                        {entry.rank}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                            {entry.name}
                                                        </div>
                                                        <div className="text-xs text-[var(--dashboard-muted)]">
                                                            {entry.is_current_student ? 'You' : 'Learner'}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {entry.points} pts
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-[var(--dashboard-muted)]">
                                            The leaderboard will appear after students start answering challenges.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-white p-4">
                                <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                                    Recent activity
                                </div>
                                <div className="mt-4 space-y-3">
                                    {vocabulary.recent_attempts.length > 0 ? (
                                        vocabulary.recent_attempts.map((attempt) => (
                                            <div key={`${attempt.word}-${attempt.challenge_date}`} className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-4">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                            {attempt.word || 'Vocabulary word'}
                                                        </div>
                                                        <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                                            {attempt.challenge_date || 'Recent challenge'} • Answer: {attempt.selected_option}
                                                        </p>
                                                    </div>
                                                    <div className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                        attempt.is_correct
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-amber-100 text-amber-700'
                                                    }`}>
                                                        {attempt.is_correct ? `+${attempt.points} pts` : `${attempt.points} pt`}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-[var(--dashboard-muted)]">
                                            Your solved challenges will appear here.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </DashboardSection>
                </div>
            </div>
        </>
    );
}

function WordList({
    title,
    items,
    icon: Icon,
    tone,
}: {
    title: string;
    items: string[];
    icon: React.ComponentType<{ className?: string }>;
    tone: 'emerald' | 'rose';
}) {
    return (
        <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-white p-5">
            <div className="flex items-center gap-3">
                <div className={`flex size-10 items-center justify-center rounded-[14px] ${
                    tone === 'emerald' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                }`}>
                    <Icon className="size-4" />
                </div>
                <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                    {title}
                </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
                {items.length > 0 ? (
                    items.map((item) => (
                        <span key={`${title}-${item}`} className="inline-flex rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-3 py-1.5 text-sm font-semibold text-[var(--dashboard-heading)]">
                            {item}
                        </span>
                    ))
                ) : (
                    <span className="text-sm text-[var(--dashboard-muted)]">No entries yet.</span>
                )}
            </div>
        </div>
    );
}

StudentVocabulary.layout = (page: React.ReactNode) => (
    <StudentLayout title="Vocabulary Builder">{page}</StudentLayout>
);
