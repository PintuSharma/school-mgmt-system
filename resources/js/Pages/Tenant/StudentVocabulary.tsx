import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowRightLeft,
    AudioLines,
    BookOpenText,
    Check,
    CheckCircle2,
    ChevronRight,
    Copy,
    Heart,
    Quote,
    Search,
    Share2,
    Sparkles,
    Trophy,
    Volume2,
    X,
    XCircle,
} from 'lucide-react';
import React from 'react';
import StudentLayout from '@/Layouts/StudentLayout';

type VocabularyWord = {
    id: number;
    word: string;
    slug: string;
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
    is_favorite: boolean;
};

type Props = {
    student: {
        name: string;
        first_name: string;
        class_name: string | null;
    };
    vocabulary: {
        daily_word: VocabularyWord | null;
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
        favorites: Array<{
            word: string;
            slug: string;
            meaning_en: string | null;
            meaning_hi: string | null;
        }>;
    };
    search: {
        term: string;
        direction: 'en_to_hi' | 'hi_to_en';
        results: VocabularyWord[];
    };
    routes: {
        dashboard: string;
        index: string;
        submit: string;
        favorite: string;
    };
};

export default function StudentVocabulary({
    vocabulary,
    search,
    routes,
}: Props) {
    const { data, setData, post, processing, errors } = useForm({
        selected_option: vocabulary.daily_challenge.result?.selected_option ?? '',
    });
    const [searchTerm, setSearchTerm] = React.useState(search.term);
    const [isSearching, setIsSearching] = React.useState(false);
    const [direction, setDirection] = React.useState<'en_to_hi' | 'hi_to_en'>(search.direction);
    const deferredSearchTerm = React.useDeferredValue(searchTerm);
    const hasActiveSearch = search.term.trim() !== '';

    const dailyWord = vocabulary.daily_word;
    const displayWord = hasActiveSearch ? (search.results[0] ?? null) : dailyWord;
    const isHindiToEnglish = direction === 'hi_to_en';
    const sourceLabel = isHindiToEnglish ? 'हिंदी अर्थ' : 'English Meaning';
    const targetLabel = isHindiToEnglish ? 'English Meaning' : 'हिंदी अर्थ';
    const sourceText = isHindiToEnglish
        ? (displayWord?.meaning_hi || 'Hindi meaning will appear here.')
        : (displayWord?.meaning_en || 'English meaning will appear here.');
    const targetText = isHindiToEnglish
        ? (displayWord?.meaning_en || 'English meaning will appear here.')
        : (displayWord?.meaning_hi || 'Hindi meaning will appear here.');
    const popularWords = React.useMemo(() => {
        const seeds = [
            displayWord?.word,
            ...search.results.slice(1, 4).map((item) => item.word),
            ...vocabulary.recent_attempts.slice(0, 4).map((item) => item.word),
            ...((dailyWord?.synonyms ?? []).slice(0, 4)),
            'Knowledge',
            'Success',
            'Happy',
            'Freedom',
            'Believe',
        ];

        return seeds
            .filter((value): value is string => Boolean(value))
            .filter((value, index, array) => array.findIndex((item) => item.toLowerCase() === value.toLowerCase()) === index)
            .slice(0, 5);
    }, [dailyWord, displayWord?.word, search.results, vocabulary.recent_attempts]);

    const recentWords = React.useMemo(() => {
        return vocabulary.recent_attempts
            .filter((attempt): attempt is typeof attempt & { word: string } => Boolean(attempt.word))
            .filter((attempt, index, array) => array.findIndex((item) => item.word === attempt.word) === index)
            .slice(0, 5);
    }, [vocabulary.recent_attempts]);

    const featureCards = React.useMemo(() => {
        const dynamicWord = dailyWord?.word ?? displayWord?.word ?? 'Vocabulary';
        const grammarReference = displayWord?.part_of_speech
            ? `${displayWord.part_of_speech} usage`
            : displayWord?.example_sentences[0]?.en
                ? 'Sentence pattern'
                : 'Word structure';

        return [
            {
                icon: BookOpenText,
                title: 'Word of the Day',
                description: dailyWord
                    ? `${dailyWord.word} is ready with ${dailyWord.meaning_hi || 'Hindi meaning'} and today's challenge.`
                    : 'The next daily vocabulary word will appear here as soon as it is available.',
                action: dailyWord ? `Explore ${dailyWord.word}` : 'Waiting',
                tone: 'blue' as const,
            },
            {
                icon: Sparkles,
                title: 'Grammar Tips',
                description: displayWord
                    ? `Learn ${grammarReference} through ${dynamicWord} and build stronger sentence sense.`
                    : 'Search a word to unlock grammar clues, examples, and part-of-speech guidance.',
                action: displayWord ? 'See Tip' : 'Search Word',
                tone: 'green' as const,
            },
            {
                icon: CheckCircle2,
                title: 'Practice Quiz',
                description: vocabulary.daily_challenge.attempted
                    ? `Today's quiz is done. You earned ${vocabulary.daily_challenge.result?.points ?? 0} point${(vocabulary.daily_challenge.result?.points ?? 0) === 1 ? '' : 's'}.`
                    : dailyWord
                        ? `Today's question for ${dailyWord.word} is waiting. Current streak: ${vocabulary.summary.streak} day${vocabulary.summary.streak === 1 ? '' : 's'}.`
                        : 'The quiz unlocks as soon as a daily word is ready.',
                action: vocabulary.daily_challenge.attempted ? 'Completed' : 'Start Quiz',
                tone: 'violet' as const,
            },
            {
                icon: Heart,
                title: 'My Favorites',
                description: vocabulary.favorites.length > 0
                    ? `${vocabulary.favorites.length} saved favorite word${vocabulary.favorites.length === 1 ? '' : 's'} ready to revisit, led by ${vocabulary.favorites[0]?.word}.`
                    : 'Tap the heart on any word to build your personal favorite list.',
                action: vocabulary.favorites.length > 0 ? 'Review Words' : 'Save Word',
                tone: 'orange' as const,
            },
        ];
    }, [dailyWord, displayWord, vocabulary.daily_challenge.attempted, vocabulary.daily_challenge.result?.points, vocabulary.favorites, vocabulary.summary.streak]);

    const performSearch = React.useCallback((term: string, nextDirection = direction) => {
        const normalizedTerm = term.trim();
        const activeSearchTerm = search.term.trim();
        const activeDirection = search.direction;

        if (normalizedTerm === activeSearchTerm && nextDirection === activeDirection) {
            setIsSearching(false);
            return;
        }

        setIsSearching(true);
        router.get(
            routes.index,
            {
                ...(normalizedTerm === '' ? {} : { search: normalizedTerm }),
                direction: nextDirection,
            },
            {
                only: ['search'],
                preserveScroll: true,
                preserveState: true,
                replace: true,
                onFinish: () => setIsSearching(false),
            },
        );
    }, [direction, routes.index, search.direction, search.term]);

    React.useEffect(() => {
        setSearchTerm(search.term);
        setDirection(search.direction);
    }, [search.direction, search.term]);

    React.useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            performSearch(deferredSearchTerm, direction);
        }, 350);

        return () => window.clearTimeout(timeoutId);
    }, [deferredSearchTerm, direction, performSearch]);

    const toggleFavorite = React.useCallback((slug: string) => {
        router.post(
            routes.favorite,
            { slug },
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
                only: ['vocabulary', 'search', 'flash'],
            },
        );
    }, [routes.favorite]);

    return (
        <>
            <Head title="Vocabulary Builder" />

            <div className="space-y-6">
                <div className="rounded-[34px] border border-[#e7ebff] bg-[radial-gradient(circle_at_top_left,rgba(98,84,255,0.09),transparent_32%),linear-gradient(180deg,#fffefc_0%,#ffffff_100%)] p-4 shadow-[0_22px_60px_rgba(38,57,117,0.08)] sm:p-5 lg:p-6">
                    <div className="grid gap-5 xl:grid-cols-[1.8fr_0.95fr]">
                        <div className="space-y-4">
                            <section className="rounded-[28px] border border-[#e7ebff] bg-white/95 p-4 shadow-[0_20px_50px_rgba(79,70,229,0.08)] sm:p-5">
                                <h1 className="text-[26px] font-semibold tracking-[-0.04em] text-[#1e2b63] sm:text-[34px]">
                                    {isHindiToEnglish ? (
                                        <>
                                            हिंदी to <span className="text-[#4747ff]">English</span> Translation
                                        </>
                                    ) : (
                                        <>
                                            English to <span className="text-[#4747ff]">हिंदी</span> Translation
                                        </>
                                    )}
                                </h1>

                                <form
                                    className="mt-5 flex flex-col gap-3 lg:flex-row"
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        performSearch(searchTerm);
                                    }}
                                >
                                    <div className="relative flex-1">
                                        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#8f98c2]" />
                                        <input
                                            type="text"
                                            value={searchTerm}
                                            onChange={(event) => setSearchTerm(event.target.value)}
                                            placeholder={isHindiToEnglish ? 'Search Hindi meaning...' : 'Search English word...'}
                                            className="h-14 w-full rounded-[16px] border border-[#e4e8fb] bg-white pl-11 pr-12 text-[15px] text-[#243162] shadow-[0_12px_32px_rgba(23,33,84,0.07)] outline-none transition placeholder:text-[#9aa2ca] focus:border-[#6b63ff]"
                                        />
                                        {searchTerm !== '' ? (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSearchTerm('');
                                                    performSearch('');
                                                }}
                                                className="absolute right-4 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-[#8f98c2] text-white"
                                                aria-label="Clear search"
                                            >
                                                <X className="size-3.5" />
                                            </button>
                                        ) : null}
                                    </div>

                                    <button
                                        type="submit"
                                        className="h-14 rounded-[16px] bg-[linear-gradient(135deg,#5661ff_0%,#4639ee_100%)] px-8 text-[15px] font-semibold text-white shadow-[0_16px_40px_rgba(82,73,243,0.34)]"
                                    >
                                        {isSearching ? 'Searching...' : 'Search'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            const nextDirection = isHindiToEnglish ? 'en_to_hi' : 'hi_to_en';
                                            setDirection(nextDirection);
                                            performSearch(searchTerm, nextDirection);
                                        }}
                                        className="flex h-14 w-14 items-center justify-center rounded-[16px] border border-[#e4e8fb] bg-white text-[#4f46e5] shadow-[0_12px_32px_rgba(23,33,84,0.07)]"
                                        aria-label="Switch languages"
                                    >
                                        <ArrowRightLeft className="size-5" />
                                    </button>
                                </form>

                                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                                    <span className="text-sm font-semibold text-[#1e2b63]">Popular:</span>
                                    {popularWords.map((word) => (
                                        <button
                                            key={word}
                                            type="button"
                                            onClick={() => {
                                                setSearchTerm(word);
                                                performSearch(word);
                                            }}
                                            className="rounded-full border border-[#edf0ff] bg-[#f7f8ff] px-4 py-1.5 text-sm text-[#55618f] transition hover:border-[#cfd6ff] hover:text-[#3f48d6]"
                                        >
                                            {word}
                                        </button>
                                    ))}
                                    {isSearching ? (
                                        <span className="text-xs font-medium text-[#7d86b6]">
                                            Fetching translation...
                                        </span>
                                    ) : null}
                                </div>
                            </section>

                            <section className="rounded-[28px] border border-[#e7ebff] bg-white p-5 shadow-[0_20px_50px_rgba(79,70,229,0.08)]">
                                {displayWord ? (
                                    <>
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h2 className="text-[30px] font-semibold tracking-[-0.04em] text-[#142353]">
                                                    {displayWord.word}
                                                </h2>
                                                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#6d78a7]">
                                                    <span>{displayWord.pronunciation || '/pronunciation/'}</span>
                                                    <button
                                                        type="button"
                                                        className="inline-flex items-center justify-center text-[#4f46e5]"
                                                        aria-label="Play pronunciation"
                                                    >
                                                        <AudioLines className="size-4" />
                                                    </button>
                                                    {displayWord.part_of_speech ? (
                                                        <span className="rounded-full bg-[#f4f6ff] px-2.5 py-1 text-xs font-medium text-[#4f5b8a]">
                                                            {displayWord.part_of_speech}
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => displayWord?.slug ? toggleFavorite(displayWord.slug) : undefined}
                                                className="inline-flex size-10 items-center justify-center rounded-full border border-[#e8ebff] text-[#7781b0]"
                                                aria-label={displayWord?.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                                            >
                                                <Heart className={`size-5 ${displayWord?.is_favorite ? 'fill-[#ef4444] text-[#ef4444]' : ''}`} />
                                            </button>
                                        </div>

                                        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_auto_1fr]">
                                            <div>
                                                <div className="text-sm font-semibold text-[#4a59ff]">{sourceLabel}</div>
                                                <p className="mt-4 text-[17px] leading-8 text-[#1d2a58]">
                                                    {sourceText}
                                                </p>
                                            </div>

                                            <div className="flex items-center justify-center">
                                                <div className="flex size-12 items-center justify-center rounded-full bg-[#f3f4ff] text-[#4f46e5] shadow-[0_10px_24px_rgba(79,70,229,0.12)]">
                                                    <ArrowRightLeft className="size-5" />
                                                </div>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 text-sm font-semibold text-[#4a59ff]">
                                                    {targetLabel}
                                                    {!isHindiToEnglish ? <Volume2 className="size-4" /> : null}
                                                </div>
                                                {!isHindiToEnglish ? (
                                                    <div className="mt-2 text-[16px] text-[#6d78a7]">
                                                        ({toHindiPronunciation(displayWord.meaning_hi)})
                                                    </div>
                                                ) : null}
                                                <p className="mt-2 text-[17px] font-semibold leading-8 text-[#17275b]">
                                                    {targetText}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-7 border-t border-[#eef1ff] pt-6">
                                            <div className="grid gap-4 lg:grid-cols-[1fr_1fr_auto]">
                                                <div>
                                                    <div className="text-sm font-semibold text-[#4a59ff]">Examples / उदाहरण</div>
                                                    <ul className="mt-3 space-y-2 text-[15px] leading-7 text-[#1f2b59]">
                                                        {(displayWord.example_sentences.length > 0
                                                            ? displayWord.example_sentences
                                                            : [{ en: 'Example sentence will appear here.', hi: null }]
                                                        ).slice(0, 2).map((sentence, index) => (
                                                            <li key={`${displayWord.id}-en-${index}`} className="flex gap-2">
                                                                <span className="mt-2 size-1.5 rounded-full bg-[#4f46e5]" />
                                                                <span>{sentence.en}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div>
                                                    <div className="text-sm font-semibold text-[#4a59ff] opacity-0 lg:opacity-100">
                                                        Translation
                                                    </div>
                                                    <ul className="mt-3 space-y-2 text-[15px] leading-7 text-[#1f2b59]">
                                                        {(displayWord.example_sentences.length > 0
                                                            ? displayWord.example_sentences
                                                            : [{ en: 'Example sentence will appear here.', hi: 'Hindi translation will appear here.' }]
                                                        ).slice(0, 2).map((sentence, index) => (
                                                            <li key={`${displayWord.id}-hi-${index}`} className="flex gap-2">
                                                                <span className="mt-2 size-1.5 rounded-full bg-[#4f46e5]" />
                                                                <span>{sentence.hi || 'Hindi translation is not available from the current dictionary source.'}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div className="flex items-end gap-2">
                                                    <IconButton icon={Copy} label="Copy" />
                                                    <IconButton icon={Share2} label="Share" />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="rounded-[22px] border border-dashed border-[#d7ddff] bg-[#fafbff] px-5 py-8 text-center text-[15px] leading-7 text-[#6d78a7]">
                                        {hasActiveSearch
                                            ? (isHindiToEnglish
                                                ? 'No matching Hindi meaning was found. Try a simpler Hindi word or switch back to English to Hindi.'
                                                : 'No matching English word was found. Try a simpler word or another spelling.')
                                            : 'Search any saved vocabulary word to view its English meaning, Hindi meaning, and examples here.'}
                                    </div>
                                )}
                            </section>

                            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {featureCards.map((card) => (
                                    <FeatureCard
                                        key={card.title}
                                        icon={card.icon}
                                        title={card.title}
                                        description={card.description}
                                        action={card.action}
                                        tone={card.tone}
                                    />
                                ))}
                            </section>

                            <section className="rounded-[24px] border border-[#e7ebff] bg-white p-4 shadow-[0_20px_50px_rgba(79,70,229,0.08)] sm:p-5">
                                <div className="flex items-center justify-between gap-4">
                                    <h3 className="text-[26px] font-semibold tracking-[-0.04em] text-[#1c2854]">
                                        My Favorites
                                    </h3>
                                    <span className="rounded-full bg-[#fff3f1] px-3 py-1 text-xs font-semibold text-[#e85d3f]">
                                        {vocabulary.favorites.length} saved
                                    </span>
                                </div>

                                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {vocabulary.favorites.length > 0 ? (
                                        vocabulary.favorites.map((favorite) => (
                                            <button
                                                key={favorite.slug}
                                                type="button"
                                                onClick={() => {
                                                    setSearchTerm(favorite.word);
                                                    setDirection('en_to_hi');
                                                    performSearch(favorite.word, 'en_to_hi');
                                                }}
                                                className="rounded-[18px] border border-[#ffe2da] bg-[#fff7f4] px-4 py-4 text-left transition hover:border-[#ffcabd]"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="text-[15px] font-semibold text-[#1d2a58]">
                                                            {favorite.word}
                                                        </div>
                                                        <div className="mt-1 text-[13px] text-[#b25b42]">
                                                            {favorite.meaning_hi || favorite.meaning_en || 'Saved vocabulary word'}
                                                        </div>
                                                    </div>
                                                    <Heart className="size-4 fill-[#ef4444] text-[#ef4444]" />
                                                </div>
                                            </button>
                                        ))
                                    ) : (
                                        <div className="sm:col-span-2 lg:col-span-3 xl:col-span-4 rounded-[18px] border border-dashed border-[#ffd6cb] bg-[#fffaf8] px-4 py-6 text-sm text-[#9a6a5a]">
                                            Tap the heart button on any vocabulary word to save it here.
                                        </div>
                                    )}
                                </div>
                            </section>

                            <section className="rounded-[24px] border border-[#e7ebff] bg-white p-4 shadow-[0_20px_50px_rgba(79,70,229,0.08)] sm:p-5">
                                <div className="flex items-center justify-between gap-4">
                                    <h3 className="text-[26px] font-semibold tracking-[-0.04em] text-[#1c2854]">
                                        Recent Words
                                    </h3>
                                    <Link
                                        href={routes.dashboard}
                                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#4f46e5] no-underline"
                                    >
                                        View All <ArrowRight className="size-4" />
                                    </Link>
                                </div>

                                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                                    {recentWords.length > 0 ? (
                                        recentWords.map((attempt) => (
                                            <div key={`${attempt.word}-${attempt.challenge_date}`} className="rounded-[18px] border border-[#e7ebff] bg-[#f9faff] px-4 py-3">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <div className="text-[15px] font-semibold text-[#1d2a58]">
                                                            {attempt.word}
                                                        </div>
                                                        <div className="mt-1 text-[13px] text-[#6d78a7]">
                                                            {attempt.selected_option}
                                                        </div>
                                                    </div>
                                                    <Volume2 className="mt-0.5 size-4 text-[#4f46e5]" />
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="sm:col-span-2 lg:col-span-3 xl:col-span-5 rounded-[18px] border border-dashed border-[#d7ddff] bg-[#fafbff] px-4 py-6 text-sm text-[#6d78a7]">
                                            Recent solved vocabulary words will appear here after you attempt the daily challenge.
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>

                        <aside className="space-y-4">
                            <section className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#1e2aa0_0%,#2f38b7_32%,#4b3dbf_64%,#5a48ca_100%)] p-5 text-white shadow-[0_24px_60px_rgba(38,34,120,0.28)]">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="inline-flex items-center gap-2 text-[13px] font-semibold">
                                        <span className="flex size-8 items-center justify-center rounded-[10px] bg-white/12">
                                            <BookOpenText className="size-4" />
                                        </span>
                                        Daily Word
                                    </div>
                                    <div className="rounded-full bg-white/14 px-4 py-2 text-[13px] font-semibold">
                                        {formatBadgeDate(vocabulary.daily_challenge.date)}
                                    </div>
                                </div>

                                {dailyWord ? (
                                    <>
                                        <div className="relative z-10 mt-6 max-w-[220px]">
                                            <h3 className="text-[28px] font-semibold tracking-[-0.04em]">
                                                {dailyWord.word}
                                            </h3>
                                            <div className="mt-2 flex items-center gap-2 text-sm text-white/85">
                                                <span>{dailyWord.pronunciation || '/word/'}</span>
                                                <AudioLines className="size-4" />
                                            </div>
                                            <div className="mt-4 text-[18px] font-semibold">
                                                {dailyWord.meaning_hi || 'Hindi meaning ready'}
                                            </div>
                                            <p className="mt-3 text-sm leading-7 text-white/88">
                                                {dailyWord.meaning_en}
                                            </p>
                                            <button
                                                type="button"
                                                className="mt-5 inline-flex items-center rounded-[12px] bg-white px-5 py-3 text-sm font-semibold text-[#3140c8] shadow-[0_12px_24px_rgba(9,13,60,0.18)]"
                                            >
                                                View Details
                                            </button>
                                        </div>

                                        <MountainArtwork />
                                    </>
                                ) : (
                                    <p className="mt-6 relative z-10 max-w-[240px] text-sm leading-7 text-white/88">
                                        The daily word card will appear here once a vocabulary word is available for today.
                                    </p>
                                )}
                            </section>

                            <section className="rounded-[26px] border border-[#ffe9c9] bg-[linear-gradient(180deg,#fffaf1_0%,#fff6e7_100%)] p-5 shadow-[0_18px_45px_rgba(255,176,79,0.16)]">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#6f4812]">
                                        <Trophy className="size-4 text-[#f59e0b]" />
                                        Daily Challenge
                                    </div>
                                    <div className="rounded-full bg-[#fff0d9] px-4 py-2 text-[13px] font-semibold text-[#ff8a00]">
                                        Score: {vocabulary.summary.total_points}
                                    </div>
                                </div>

                                {dailyWord ? (
                                    <form
                                        className="mt-4"
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            post(routes.submit);
                                        }}
                                    >
                                        <p className="text-sm text-[#7b6240]">
                                            {dailyWord.quiz_question || 'What is the Hindi meaning of the word?'}
                                        </p>
                                        <div className="mt-3 flex items-center gap-2">
                                            <h4 className="text-[26px] font-semibold tracking-[-0.04em] text-[#2b2417]">
                                                {dailyWord.word}
                                            </h4>
                                            <Volume2 className="size-4 text-[#4f46e5]" />
                                        </div>

                                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                            {dailyWord.quiz_options.map((option) => {
                                                const checked = data.selected_option === option;
                                                const attempted = vocabulary.daily_challenge.attempted;
                                                const isChosenAnswer = vocabulary.daily_challenge.result?.selected_option === option;

                                                return (
                                                    <label
                                                        key={option}
                                                        className={`relative flex min-h-[52px] cursor-pointer items-center justify-center rounded-[14px] border px-4 py-3 text-center text-sm font-semibold transition ${
                                                            checked
                                                                ? 'border-[#4db98a] bg-[#e9fff5] text-[#166b47]'
                                                                : 'border-[#ffd1bf] bg-white text-[#9a5429] hover:border-[#ffb18e]'
                                                        } ${attempted ? 'cursor-default' : ''}`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="selected_option"
                                                            value={option}
                                                            checked={checked}
                                                            disabled={attempted}
                                                            onChange={(event) => setData('selected_option', event.target.value)}
                                                            className="sr-only"
                                                        />
                                                        <span>{option}</span>
                                                        {attempted && isChosenAnswer ? (
                                                            <span className="absolute right-3 top-3 inline-flex size-5 items-center justify-center rounded-full bg-[#4db98a] text-white">
                                                                <Check className="size-3" />
                                                            </span>
                                                        ) : null}
                                                    </label>
                                                );
                                            })}
                                        </div>

                                        {errors.selected_option ? (
                                            <div className="mt-3 text-sm text-rose-600">{errors.selected_option}</div>
                                        ) : null}

                                        <button
                                            type="submit"
                                            disabled={processing || vocabulary.daily_challenge.attempted}
                                            className="mt-4 inline-flex w-full items-center justify-center rounded-[14px] bg-[linear-gradient(180deg,#ff9800_0%,#ff7b00_100%)] px-4 py-3.5 text-sm font-semibold text-white shadow-[0_16px_28px_rgba(255,136,0,0.26)] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {vocabulary.daily_challenge.attempted ? 'Completed for today' : processing ? 'Submitting...' : 'Submit Answer'}
                                        </button>

                                        {vocabulary.daily_challenge.result ? (
                                            <div className={`mt-4 rounded-[18px] border px-4 py-4 text-sm leading-6 ${
                                                vocabulary.daily_challenge.result.is_correct
                                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                                    : 'border-amber-200 bg-amber-50 text-amber-800'
                                            }`}>
                                                <div className="flex items-start gap-3">
                                                    {vocabulary.daily_challenge.result.is_correct ? (
                                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                                                    ) : (
                                                        <XCircle className="mt-0.5 size-4 shrink-0" />
                                                    )}
                                                    <div>
                                                        You chose "{vocabulary.daily_challenge.result.selected_option}" and earned {vocabulary.daily_challenge.result.points} point{vocabulary.daily_challenge.result.points === 1 ? '' : 's'}.
                                                        {vocabulary.daily_challenge.result.answered_at ? ` Answered on ${vocabulary.daily_challenge.result.answered_at}.` : ''}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : null}
                                    </form>
                                ) : (
                                    <p className="mt-4 text-sm leading-7 text-[#7b6240]">
                                        The challenge will unlock once a daily word is available.
                                    </p>
                                )}
                            </section>

                            <section className="rounded-[24px] border border-[#e0f0e7] bg-[linear-gradient(180deg,#f8fffb_0%,#eef9f2_100%)] p-5 shadow-[0_18px_45px_rgba(79,161,120,0.12)]">
                                <div className="flex items-start gap-3">
                                    <Quote className="mt-1 size-5 text-[#42a36f]" />
                                    <div>
                                        <p className="text-[22px] leading-10 text-[#1d2a58]">
                                            The beautiful thing about learning is that no one can take it away from you.
                                        </p>
                                        <p className="mt-4 text-[18px] font-semibold text-[#296f4a]">
                                            - B.B. King
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 flex justify-end">
                                    <PlantArtwork />
                                </div>
                            </section>
                        </aside>
                    </div>
                </div>
            </div>
        </>
    );
}

function FeatureCard({
    icon: Icon,
    title,
    description,
    action,
    tone,
}: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    description: string;
    action: string;
    tone: 'blue' | 'green' | 'violet' | 'orange';
}) {
    const palette = {
        blue: 'from-[#f5f6ff] to-[#f7f3ff] text-[#4f46e5] shadow-[0_14px_30px_rgba(79,70,229,0.10)]',
        green: 'from-[#f1fff7] to-[#effbf4] text-[#1f8a57] shadow-[0_14px_30px_rgba(31,138,87,0.10)]',
        violet: 'from-[#fbf3ff] to-[#fff5fb] text-[#9333ea] shadow-[0_14px_30px_rgba(147,51,234,0.10)]',
        orange: 'from-[#fff7f1] to-[#fff8f4] text-[#ea580c] shadow-[0_14px_30px_rgba(234,88,12,0.10)]',
    }[tone];

    return (
        <div className={`rounded-[22px] border border-[#e7ebff] bg-gradient-to-br p-4 ${palette}`}>
            <div className="flex size-11 items-center justify-center rounded-[14px] bg-white shadow-sm">
                <Icon className="size-5" />
            </div>
            <div className="mt-4 text-[18px] font-semibold text-[#1c2854]">{title}</div>
            <p className="mt-2 text-sm leading-6 text-[#5c6896]">{description}</p>
            <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">
                {action} <ChevronRight className="size-4" />
            </div>
        </div>
    );
}

function IconButton({
    icon: Icon,
    label,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
}) {
    return (
        <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-[12px] border border-[#e6eaff] bg-white text-[#6f79ab] transition hover:border-[#ccd3ff] hover:text-[#4854dc]"
            aria-label={label}
        >
            <Icon className="size-4" />
        </button>
    );
}

function MountainArtwork() {
    return (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[220px]">
            <div className="absolute right-12 top-5 size-14 rounded-full bg-[#ff7d4d] shadow-[0_0_0_6px_rgba(255,255,255,0.08)]" />
            <div className="absolute right-16 top-14 h-14 w-0.5 bg-[#ffca48]" />
            <div className="absolute right-[58px] top-[92px]">
                <div className="h-0 w-0 border-b-[18px] border-l-[15px] border-r-[15px] border-b-[#ff4658] border-l-transparent border-r-transparent" />
            </div>
            <div className="absolute right-5 top-10 h-3 w-16 rounded-full bg-white/18 blur-[1px]" />
            <div className="absolute left-10 top-16 h-2.5 w-10 rounded-full bg-white/18 blur-[1px]" />
            <div className="absolute left-14 top-9 h-1.5 w-1.5 rounded-full bg-white/60" />
            <div className="absolute left-24 top-13 h-1.5 w-1.5 rounded-full bg-white/60" />
            <div className="absolute left-40 top-8 h-1.5 w-1.5 rounded-full bg-white/60" />
            <div className="absolute left-56 top-18 h-1.5 w-1.5 rounded-full bg-white/60" />
            <div className="absolute bottom-0 right-0 h-[150px] w-[82%] rounded-tl-[120px] bg-[#46389d]" />
            <div className="absolute bottom-0 right-14 h-[170px] w-[58%] rounded-tl-[120px] bg-[#5f54c0]" />
            <div className="absolute bottom-0 right-24 h-[185px] w-[42%] [clip-path:polygon(50%_0%,100%_100%,0%_100%)] bg-[#8e7df0]" />
            <div className="absolute bottom-[120px] right-[115px] h-[58px] w-[58px] [clip-path:polygon(50%_0%,100%_100%,0%_100%)] bg-white" />
            <div className="absolute bottom-0 left-0 h-16 w-40 rounded-tr-[80px] bg-[#3d327f]/90" />
            <div className="absolute bottom-0 left-20 h-12 w-28 rounded-tr-[60px] bg-[#5747ad]/95" />
        </div>
    );
}

function PlantArtwork() {
    return (
        <div className="relative h-20 w-24">
            <div className="absolute bottom-0 left-7 h-7 w-10 rounded-t-[8px] rounded-b-[12px] bg-[linear-gradient(180deg,#ffc857_0%,#f59e0b_100%)]" />
            <div className="absolute bottom-7 left-[45px] h-8 w-0.5 bg-[#3ea56f]" />
            <div className="absolute bottom-11 left-8 h-8 w-5 rotate-[-35deg] rounded-[100%_0_100%_0] bg-[#8dd7a7]" />
            <div className="absolute bottom-12 left-[46px] h-9 w-5 rotate-[25deg] rounded-[0_100%_0_100%] bg-[#76c992]" />
            <div className="absolute bottom-17 left-[30px] h-6 w-4 rotate-[-15deg] rounded-[100%_0_100%_0] bg-[#9ee2b5]" />
            <div className="absolute bottom-16 left-[53px] h-7 w-4 rotate-[20deg] rounded-[0_100%_0_100%] bg-[#8dd7a7]" />
        </div>
    );
}

function toHindiPronunciation(value: string | null): string {
    if (!value) {
        return 'hindi';
    }

    return value
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .replace(/\s+/g, '-');
}

function formatBadgeDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

StudentVocabulary.layout = (page: React.ReactNode) => (
    <StudentLayout title="Vocabulary Builder">{page}</StudentLayout>
);
