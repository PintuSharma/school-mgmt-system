import { Link } from '@inertiajs/react';
import {
    BookCheck,
    CheckCircle2,
    Clipboard,
    ExternalLink,
    FileQuestion,
    Languages,
    Printer,
    Search,
    Share2,
    Sparkles,
    StickyNote,
    Target,
} from 'lucide-react';
import React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import { WebsiteLanguageProvider } from '@/components/school/website-language';
import { useWebsiteLanguage } from '@/components/school/website-language';
import { useClipboard } from '@/hooks/use-clipboard';
import StudentLayout from '@/Layouts/StudentLayout';
import type { PreviousYearPaperCard, SchoolWebsiteProps } from '@/types/school';

type Props = SchoolWebsiteProps & {
    paper: PreviousYearPaperCard & {
        description: string | null;
        paper_text: string;
        pdf_url: string | null;
    };
    portal_mode?: 'public' | 'student';
    student_ai: {
        can_use_ai: boolean;
        is_logged_in: boolean;
        is_student: boolean;
        free_answers_allowed: number;
        free_answers_used: number;
        remaining_free_answers: number;
        is_paid_unlocked: boolean;
        preferred_answer_language: string | null;
        default_answer_language: string;
        generate_url: string;
        payment_url: string;
    };
};

type ParsedQuestion = {
    id: string;
    number: string;
    text: string;
    section: string | null;
};

export default function PreviousYearPaperShow(props: Props) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage =
        props.portal_mode !== 'student'
            ? theme.pages?.PreviousYearPaperShow
            : undefined;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <PreviousYearPaperShowContent {...props} />
            )}
        </WebsiteLanguageProvider>
    );
}

function PreviousYearPaperShowContent(props: Props) {
    const [answerLanguage, setAnswerLanguage] = React.useState('paper');
    const { language } = useWebsiteLanguage();
    const [loading, setLoading] = React.useState(false);
    const [answer, setAnswer] = React.useState('');
    const [message, setMessage] = React.useState('');
    const [studyNotes, setStudyNotes] = React.useState('');
    const [completedQuestionIds, setCompletedQuestionIds] = React.useState<
        string[]
    >([]);
    const [questionSearch, setQuestionSearch] = React.useState('');
    const [showOnlyPending, setShowOnlyPending] = React.useState(false);
    const [copiedText, copyToClipboard] = useClipboard();

    const paperInsights = React.useMemo(
        () => derivePaperInsights(props.paper.paper_text),
        [props.paper.paper_text],
    );
    const noteStorageKey = `previous-year-paper-notes:${props.paper.id}`;
    const progressStorageKey = `previous-year-paper-progress:${props.paper.id}`;

    React.useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        const savedNotes = window.localStorage.getItem(noteStorageKey);
        const savedProgress = window.localStorage.getItem(progressStorageKey);

        if (savedNotes !== null) {
            setStudyNotes(savedNotes);
        }

        if (savedProgress !== null) {
            try {
                const parsed = JSON.parse(savedProgress);

                if (Array.isArray(parsed)) {
                    setCompletedQuestionIds(
                        parsed.filter((value) => typeof value === 'string'),
                    );
                }
            } catch {
                window.localStorage.removeItem(progressStorageKey);
            }
        }
    }, [noteStorageKey, progressStorageKey]);

    React.useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        window.localStorage.setItem(noteStorageKey, studyNotes);
    }, [noteStorageKey, studyNotes]);

    React.useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        window.localStorage.setItem(
            progressStorageKey,
            JSON.stringify(completedQuestionIds),
        );
    }, [completedQuestionIds, progressStorageKey]);

    const completedCount = completedQuestionIds.length;
    const completionPercent =
        paperInsights.questions.length > 0
            ? Math.round(
                  (completedCount / paperInsights.questions.length) * 100,
              )
            : 0;
    const pendingQuestions = paperInsights.questions.filter(
        (question) => !completedQuestionIds.includes(question.id),
    );
    const visibleQuestions = paperInsights.questions.filter((question) => {
        const matchesSearch =
            questionSearch.trim() === '' ||
            `${question.number} ${question.section ?? ''} ${question.text}`
                .toLowerCase()
                .includes(questionSearch.trim().toLowerCase());

        const matchesPending =
            !showOnlyPending || !completedQuestionIds.includes(question.id);

        return matchesSearch && matchesPending;
    });
    const practicePlan = React.useMemo(
        () => buildPracticePlan(paperInsights.questions, completedQuestionIds),
        [completedQuestionIds, paperInsights.questions],
    );

    const toggleQuestionComplete = (questionId: string) => {
        setCompletedQuestionIds((current) =>
            current.includes(questionId)
                ? current.filter((value) => value !== questionId)
                : [...current, questionId],
        );
    };

    const generateAnswer = async () => {
        setLoading(true);
        setMessage('');

        try {
            const response = await fetch(props.student_ai.generate_url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': (
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') ?? ''
                    ).toString(),
                },
                body: JSON.stringify({
                    answer_language: answerLanguage,
                }),
            });

            const payload = await response.json();

            if (!response.ok) {
                setMessage(
                    payload.message ||
                        'Unable to generate AI answer right now.',
                );

                if (payload.payment_url) {
                    window.location.href = payload.payment_url;
                }

                return;
            }

            setAnswer(payload.answer || '');
            setMessage(
                payload.is_paid_unlocked
                    ? 'AI answer generated with paid access.'
                    : `AI answer generated. Remaining free tries: ${payload.remaining_free_answers}`,
            );
        } catch {
            setMessage('Unable to generate AI answer right now.');
        } finally {
            setLoading(false);
        }
    };

    const copyPaperText = async () => {
        const copied = await copyToClipboard(props.paper.paper_text);
        setMessage(
            copied
                ? 'Paper text copied for revision.'
                : 'Copy failed on this device.',
        );
    };

    const copyAnswerText = async () => {
        if (!answer) {
            return;
        }

        const copied = await copyToClipboard(answer);
        setMessage(
            copied ? 'AI answer copied.' : 'Copy failed on this device.',
        );
    };

    const sharePaper = async () => {
        if (typeof window === 'undefined') {
            return;
        }

        if (navigator.share) {
            await navigator
                .share({
                    title: props.paper.title,
                    text: `${props.paper.title} for practice`,
                    url: window.location.href,
                })
                .catch(() => undefined);

            return;
        }

        const copied = await copyToClipboard(window.location.href);
        setMessage(
            copied ? 'Paper link copied.' : 'Share is not available here.',
        );
    };

    const content = (
        <>
            <div className="space-y-6">
                <section className="rounded-[30px] border border-[#decdb7] bg-[linear-gradient(135deg,#fff9f1_0%,#f9eedb_54%,#f5ddbf_100%)] p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="max-w-4xl">
                            <div className="flex flex-wrap gap-2 text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                                <span className="rounded-full bg-white/80 px-3 py-1">
                                    {props.paper.board}
                                </span>
                                <span className="rounded-full bg-white/80 px-3 py-1">
                                    {props.paper.exam_year}
                                </span>
                                <span className="rounded-full bg-white/80 px-3 py-1">
                                    {formatSession(props.paper.exam_session)}
                                </span>
                            </div>

                            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-[#132a5a]">
                                Practice this paper like a guided study session
                            </h2>

                            <div className="mt-4 grid gap-3 text-sm text-slate-700 sm:grid-cols-2 xl:grid-cols-4">
                                <MetaBox
                                    label="Class"
                                    value={
                                        props.paper.class_name ||
                                        'Not specified'
                                    }
                                />
                                <MetaBox
                                    label="Subject"
                                    value={
                                        props.paper.subject_name ||
                                        'Not specified'
                                    }
                                />
                                <MetaBox
                                    label="Questions"
                                    value={String(
                                        paperInsights.questions.length,
                                    )}
                                />
                                <MetaBox
                                    label="Sections"
                                    value={String(paperInsights.sectionCount)}
                                />
                            </div>

                            {props.paper.description ? (
                                <p className="mt-5 max-w-4xl text-sm leading-7 text-slate-700">
                                    {props.paper.description}
                                </p>
                            ) : null}
                        </div>

                        <div className="grid gap-3 sm:min-w-[260px]">
                            <QuickAction
                                icon={Printer}
                                label="Print paper"
                                onClick={() => window.print()}
                            />
                            <QuickAction
                                icon={Clipboard}
                                label="Copy paper text"
                                onClick={copyPaperText}
                            />
                            <QuickAction
                                icon={Share2}
                                label="Share paper"
                                onClick={sharePaper}
                            />
                            {props.paper.pdf_url ? (
                                <a
                                    href={props.paper.pdf_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d7c3ac] bg-white px-5 py-3 text-sm font-semibold text-[#132a5a] no-underline transition hover:border-[#c20f12] hover:text-[#c20f12]"
                                >
                                    <ExternalLink className="size-4" />
                                    Open uploaded PDF
                                </a>
                            ) : null}
                        </div>
                    </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_420px]">
                    <div className="space-y-6">
                        <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <div className="text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                                        Study Progress
                                    </div>
                                    <h3 className="mt-2 text-2xl font-semibold text-[#132a5a]">
                                        Keep track of what you have already
                                        practiced
                                    </h3>
                                </div>
                                <div className="rounded-full bg-[#f8efe2] px-4 py-2 text-sm font-semibold text-[#7a4d1b]">
                                    {completedCount}/
                                    {paperInsights.questions.length || 0} done
                                </div>
                            </div>

                            <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#f1e4d4]">
                                <div
                                    className="h-full rounded-full bg-[linear-gradient(90deg,#c20f12_0%,#f09b4e_100%)] transition-all"
                                    style={{ width: `${completionPercent}%` }}
                                />
                            </div>

                            <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                                <span>{completionPercent}% completed</span>
                                <span>
                                    {paperInsights.readTimeLabel} reading load
                                </span>
                                <span>{props.paper.language} paper</span>
                                <span>{pendingQuestions.length} pending</span>
                            </div>
                        </section>

                        <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                                        <Target className="size-4" />
                                        Practice Plan
                                    </div>
                                    <h3 className="mt-2 text-2xl font-semibold text-[#132a5a]">
                                        Know what to finish next
                                    </h3>
                                </div>
                                <div className="rounded-full bg-[#f8efe2] px-4 py-2 text-sm font-semibold text-[#7a4d1b]">
                                    {practicePlan.nextStep}
                                </div>
                            </div>

                            <div className="mt-5 grid gap-4 md:grid-cols-3">
                                {practicePlan.cards.map((card) => (
                                    <div
                                        key={card.title}
                                        className="rounded-[22px] border border-[#eadbc8] bg-[#fffaf3] px-4 py-4"
                                    >
                                        <div className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                                            {card.title}
                                        </div>
                                        <div className="mt-2 text-2xl font-semibold text-[#132a5a]">
                                            {card.value}
                                        </div>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">
                                            {card.detail}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {practicePlan.revisionTip ? (
                                <div className="mt-4 rounded-[22px] bg-[#f9f1e4] px-4 py-4 text-sm leading-7 text-slate-700">
                                    {practicePlan.revisionTip}
                                </div>
                            ) : null}
                        </section>

                        <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <div className="text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                                        Extracted Questions
                                    </div>
                                    <h3 className="mt-2 text-2xl font-semibold text-[#132a5a]">
                                        Practice question by question
                                    </h3>
                                </div>
                                <div className="rounded-full bg-[#f8efe2] px-4 py-2 text-sm font-semibold text-[#7a4d1b]">
                                    {visibleQuestions.length}/
                                    {paperInsights.questions.length} visible
                                </div>
                            </div>

                            {paperInsights.questions.length > 0 ? (
                                <div className="mt-5 space-y-4">
                                    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
                                        <label className="flex items-center gap-3 rounded-[16px] border border-[#e5d7c7] bg-[#fffaf3] px-4 py-3">
                                            <Search className="size-4 text-slate-500" />
                                            <input
                                                value={questionSearch}
                                                onChange={(event) =>
                                                    setQuestionSearch(
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="Search by question text or number"
                                                className="w-full bg-transparent text-sm text-slate-700 outline-none"
                                            />
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowOnlyPending(
                                                    (current) => !current,
                                                )
                                            }
                                            className={`rounded-[16px] px-4 py-3 text-sm font-semibold transition ${
                                                showOnlyPending
                                                    ? 'bg-[#c20f12] text-white'
                                                    : 'border border-[#d7c3ac] bg-white text-[#132a5a]'
                                            }`}
                                        >
                                            {showOnlyPending
                                                ? 'Showing pending only'
                                                : 'Show pending only'}
                                        </button>
                                    </div>

                                    <div className="grid gap-4">
                                        {visibleQuestions.length > 0 ? (
                                            visibleQuestions.map((question) => {
                                                const isDone =
                                                    completedQuestionIds.includes(
                                                        question.id,
                                                    );

                                                return (
                                                    <div
                                                        key={question.id}
                                                        className={`rounded-[24px] border p-4 transition ${
                                                            isDone
                                                                ? 'border-[#bfe3c5] bg-[#f1faf2]'
                                                                : 'border-[#eadbc8] bg-[#fffaf3]'
                                                        }`}
                                                    >
                                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                                            <div className="max-w-3xl">
                                                                <div className="flex flex-wrap gap-2 text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                                                                    {question.section ? (
                                                                        <span className="rounded-full bg-white px-3 py-1">
                                                                            {
                                                                                question.section
                                                                            }
                                                                        </span>
                                                                    ) : null}
                                                                    <span className="rounded-full bg-white px-3 py-1">
                                                                        Question{' '}
                                                                        {
                                                                            question.number
                                                                        }
                                                                    </span>
                                                                </div>
                                                                <p className="mt-3 text-sm leading-7 text-slate-700">
                                                                    {
                                                                        question.text
                                                                    }
                                                                </p>
                                                            </div>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toggleQuestionComplete(
                                                                        question.id,
                                                                    )
                                                                }
                                                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                                                                    isDone
                                                                        ? 'bg-[#2f8f46] text-white'
                                                                        : 'border border-[#d7c3ac] bg-white text-[#132a5a] hover:border-[#c20f12] hover:text-[#c20f12]'
                                                                }`}
                                                            >
                                                                <CheckCircle2 className="size-4" />
                                                                {isDone
                                                                    ? 'Practiced'
                                                                    : 'Mark done'}
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="rounded-[22px] bg-[#fff8ef] px-4 py-4 text-sm leading-7 text-slate-600">
                                                No questions matched the current
                                                search or pending filter. Clear
                                                the filter to see the full
                                                extracted list again.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-5 rounded-[24px] bg-[#fff8ef] p-5 text-sm leading-7 text-slate-600">
                                    This paper is shown as a full text block, so
                                    individual questions could not be separated
                                    automatically. Students can still read,
                                    print, copy, and use AI answers below.
                                </div>
                            )}
                        </section>

                        <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                            <div className="text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                                Paper Text
                            </div>
                            <pre className="mt-4 rounded-[24px] bg-[#f9f1e4] p-5 font-sans text-sm leading-7 whitespace-pre-wrap text-slate-700">
                                {props.paper.paper_text}
                            </pre>
                        </section>
                    </div>

                    <aside className="space-y-6">
                        <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                                <Sparkles className="size-4" />
                                AI Answers
                            </div>
                            <h2 className="mt-3 text-2xl font-semibold text-[#132a5a]">
                                Generate answer sheet
                            </h2>
                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                Free tries left:{' '}
                                {props.student_ai.remaining_free_answers} /{' '}
                                {props.student_ai.free_answers_allowed}
                            </p>

                            <div className="mt-5 grid gap-3">
                                <label className="text-sm font-semibold text-[#132a5a]">
                                    Answer language
                                </label>
                                <select
                                    className="h-13 w-full rounded-2xl border border-[#e5d7c7] bg-[#f9f1e4] px-4 text-sm font-medium text-slate-800 outline-none"
                                    value={answerLanguage}
                                    onChange={(event) =>
                                        setAnswerLanguage(event.target.value)
                                    }
                                >
                                    <option value="paper">
                                        Paper language
                                    </option>
                                    <option value="english">English</option>
                                    <option value="hindi">Hindi</option>
                                </select>
                            </div>

                            <div className="mt-4 grid gap-3 rounded-[24px] bg-[#fff8ef] p-4 text-sm text-slate-600">
                                <InfoRow
                                    icon={Languages}
                                    label="Last preferred language"
                                    value={
                                        props.student_ai
                                            .preferred_answer_language ||
                                        'Not set'
                                    }
                                />
                                <InfoRow
                                    icon={BookCheck}
                                    label="Access"
                                    value={
                                        props.student_ai.is_paid_unlocked
                                            ? 'Paid AI unlocked'
                                            : 'Free + paid upgrade available'
                                    }
                                />
                                <InfoRow
                                    icon={FileQuestion}
                                    label="Best use"
                                    value="Check answers after trying the paper yourself"
                                />
                            </div>

                            {!props.student_ai.is_logged_in ? (
                                <div className="mt-6 rounded-[20px] bg-[#fff5f5] p-4 text-sm text-rose-700">
                                    Login as a student to use AI answers.
                                </div>
                            ) : null}

                            {props.student_ai.is_logged_in &&
                            !props.student_ai.is_student ? (
                                <div className="mt-6 rounded-[20px] bg-[#fff5f5] p-4 text-sm text-rose-700">
                                    AI answer access is available only for
                                    student accounts.
                                </div>
                            ) : null}

                            <div className="mt-6 flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={generateAnswer}
                                    disabled={
                                        loading || !props.student_ai.can_use_ai
                                    }
                                    className="rounded-full bg-[#c20f12] px-5 py-3 text-sm font-semibold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {loading
                                        ? 'Generating...'
                                        : 'Get answer from AI'}
                                </button>
                                <Link
                                    href={props.student_ai.payment_url}
                                    className="rounded-full border border-[#e5d7c7] px-5 py-3 text-sm font-semibold text-[#132a5a] no-underline"
                                >
                                    Unlock paid AI
                                </Link>
                            </div>

                            {message ? (
                                <div className="mt-5 rounded-[20px] bg-[#f9f1e4] p-4 text-sm text-slate-700">
                                    {message}
                                </div>
                            ) : null}

                            {copiedText ? (
                                <div className="mt-4 text-xs font-medium text-slate-500">
                                    Copied successfully.
                                </div>
                            ) : null}
                        </section>

                        <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                                <StickyNote className="size-4" />
                                Revision Notes
                            </div>
                            <h3 className="mt-3 text-2xl font-semibold text-[#132a5a]">
                                Save your own quick notes
                            </h3>
                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                Notes are saved in this browser automatically,
                                so students can return later and continue
                                revision.
                            </p>
                            <textarea
                                rows={8}
                                value={studyNotes}
                                onChange={(event) =>
                                    setStudyNotes(event.target.value)
                                }
                                placeholder="Write formulas, tricky questions, revision reminders, or topics to revisit..."
                                className="mt-5 w-full rounded-[24px] border border-[#e5d7c7] bg-[#fffaf3] px-4 py-4 text-sm leading-7 text-slate-700 outline-none"
                            />
                        </section>

                        {answer ? (
                            <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <div className="text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                                            Answer Output
                                        </div>
                                        <h3 className="mt-2 text-2xl font-semibold text-[#132a5a]">
                                            AI-generated answer sheet
                                        </h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={copyAnswerText}
                                        className="rounded-full border border-[#e5d7c7] px-4 py-2 text-sm font-semibold text-[#132a5a] transition hover:border-[#c20f12] hover:text-[#c20f12]"
                                    >
                                        Copy answer
                                    </button>
                                </div>
                                <pre className="mt-4 font-sans text-sm leading-7 whitespace-pre-wrap text-slate-700">
                                    {answer}
                                </pre>
                            </section>
                        ) : null}
                    </aside>
                </div>
            </div>
        </>
    );

    if (props.portal_mode === 'student') {
        return (
            <StudentLayout title={props.paper.title}>{content}</StudentLayout>
        );
    }

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(
                language,
                'Previous Year Paper',
                'पिछला प्रश्नपत्र',
            )}
            title={props.paper.title}
            intro={translateWebsiteText(
                language,
                'Read the paper, track your practice progress, save revision notes, and use AI answers when you need guided help.',
                'प्रश्नपत्र पढ़ें, अपनी अभ्यास प्रगति ट्रैक करें, पुनरावृत्ति नोट्स सहेजें और जरूरत होने पर AI उत्तर सहायता लें।',
            )}
        >
            {content}
        </TenantWebsiteLayout>
    );
}

function derivePaperInsights(paperText: string) {
    const lines = paperText.split('\n');
    const questions: ParsedQuestion[] = [];
    const questionPattern = /^([0-9०-९]+)[.)]\s*(.+)$/u;
    let currentQuestion: ParsedQuestion | null = null;
    let currentSection: string | null = null;

    lines.forEach((rawLine, index) => {
        const line = rawLine.trim();

        if (!line) {
            return;
        }

        if (/^(section|खंड)\b/iu.test(line)) {
            currentSection = line;

            return;
        }

        const match = line.match(questionPattern);

        if (match) {
            if (currentQuestion) {
                questions.push(currentQuestion);
            }

            currentQuestion = {
                id: `${match[1]}-${index}`,
                number: match[1],
                text: match[2].trim(),
                section: currentSection,
            };

            return;
        }

        if (currentQuestion) {
            currentQuestion.text = `${currentQuestion.text} ${line}`.trim();
        }
    });

    if (currentQuestion) {
        questions.push(currentQuestion);
    }

    const sectionCount = lines.filter((line) =>
        /^(section|खंड)\b/iu.test(line.trim()),
    ).length;
    const wordCount = paperText.trim().split(/\s+/).filter(Boolean).length;
    const readTime = Math.max(1, Math.ceil(wordCount / 180));

    return {
        questions,
        sectionCount: sectionCount || 1,
        readTimeLabel: `${readTime} min read`,
    };
}

function formatSession(value: string) {
    return value.replaceAll('_', ' ');
}

function buildPracticePlan(
    questions: ParsedQuestion[],
    completedQuestionIds: string[],
) {
    const pendingCount = questions.filter(
        (question) => !completedQuestionIds.includes(question.id),
    ).length;
    const completedCount = completedQuestionIds.length;
    const sectionNames = Array.from(
        new Set(
            questions
                .map((question) => question.section)
                .filter((value): value is string => Boolean(value)),
        ),
    );
    const nextPendingQuestion = questions.find(
        (question) => !completedQuestionIds.includes(question.id),
    );

    return {
        nextStep: nextPendingQuestion
            ? `Next: Q${nextPendingQuestion.number}`
            : 'Paper completed',
        revisionTip: nextPendingQuestion
            ? `Continue with Question ${nextPendingQuestion.number}${nextPendingQuestion.section ? ` from ${nextPendingQuestion.section}` : ''}. Finish pending questions before generating the full AI answer sheet for best practice.`
            : 'You have marked every extracted question as practiced. Re-read your weak answers and compare them with AI output for final revision.',
        cards: [
            {
                title: 'Pending',
                value: String(pendingCount),
                detail: 'Questions still left for self-practice.',
            },
            {
                title: 'Completed',
                value: String(completedCount),
                detail: 'Questions already marked as practiced.',
            },
            {
                title: 'Sections',
                value: String(sectionNames.length || 1),
                detail: 'Distinct paper sections detected from the text.',
            },
        ],
    };
}

function MetaBox({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[20px] bg-white/80 px-4 py-4">
            <div className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                {label}
            </div>
            <div className="mt-1 text-sm font-semibold text-[#132a5a]">
                {value}
            </div>
        </div>
    );
}

function QuickAction({
    icon: Icon,
    label,
    onClick,
}: {
    icon: typeof Clipboard;
    label: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d7c3ac] bg-white px-5 py-3 text-sm font-semibold text-[#132a5a] transition hover:border-[#c20f12] hover:text-[#c20f12]"
        >
            <Icon className="size-4" />
            {label}
        </button>
    );
}

function InfoRow({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof Languages;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="rounded-2xl bg-white p-2 text-[#7a4d1b]">
                <Icon className="size-4" />
            </div>
            <div>
                <div className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                    {label}
                </div>
                <div className="mt-1 text-sm font-semibold text-[#132a5a]">
                    {value}
                </div>
            </div>
        </div>
    );
}
