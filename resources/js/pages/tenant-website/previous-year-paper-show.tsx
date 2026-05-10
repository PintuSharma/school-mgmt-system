import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { PreviousYearPaperCard, SchoolWebsiteProps } from '@/types/school';
import { Link } from '@inertiajs/react';
import React from 'react';

type Props = SchoolWebsiteProps & {
    paper: PreviousYearPaperCard & {
        description: string | null;
        paper_text: string;
        pdf_url: string | null;
    };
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

export default function PreviousYearPaperShow(props: Props) {
    const [answerLanguage, setAnswerLanguage] = React.useState(
        props.student_ai.default_answer_language === 'hindi'
            ? 'paper'
            : 'paper',
    );
    const [loading, setLoading] = React.useState(false);
    const [answer, setAnswer] = React.useState('');
    const [message, setMessage] = React.useState('');

    const generateAnswer = async () => {
        setLoading(true);
        setMessage('');

        try {
            const response = await fetch(props.student_ai.generate_url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN':
                        (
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
        } catch (error) {
            setMessage('Unable to generate AI answer right now.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="Previous Year Paper"
            title={props.paper.title}
            intro="Read the paper, open the PDF if available, and generate AI answers in the paper language or your chosen language."
            hidePageHero
        >
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_420px]">
                <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                    <div className="flex flex-wrap gap-2 text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                        <span className="rounded-full bg-[#f1dfc4] px-3 py-1">
                            {props.paper.board}
                        </span>
                        <span className="rounded-full bg-[#f1dfc4] px-3 py-1">
                            {props.paper.exam_year}
                        </span>
                        <span className="rounded-full bg-[#f1dfc4] px-3 py-1">
                            {props.paper.exam_session.replaceAll('_', ' ')}
                        </span>
                    </div>

                    <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                        <div>Class: {props.paper.class_name || 'Not specified'}</div>
                        <div>
                            Subject: {props.paper.subject_name || 'Not specified'}
                        </div>
                        <div>Language: {props.paper.language}</div>
                        {props.paper.pdf_url ? (
                            <div>
                                <a
                                    href={props.paper.pdf_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-semibold text-[#c20f12] no-underline"
                                >
                                    Open uploaded PDF
                                </a>
                            </div>
                        ) : null}
                    </div>

                    {props.paper.description ? (
                        <p className="mt-5 text-sm leading-7 text-slate-600">
                            {props.paper.description}
                        </p>
                    ) : null}

                    <div className="mt-6 rounded-[24px] bg-[#f9f1e4] p-5">
                        <div className="text-sm font-semibold text-[#132a5a]">
                            Paper text
                        </div>
                        <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-7 text-slate-700">
                            {props.paper.paper_text}
                        </pre>
                    </div>
                </section>

                <aside className="space-y-6">
                    <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                        <div className="text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                            AI Answers
                        </div>
                        <h2 className="mt-3 text-2xl font-semibold text-[#132a5a]">
                            Generate answer sheet
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-slate-600">
                            Free tries: {props.student_ai.remaining_free_answers}{' '}
                            / {props.student_ai.free_answers_allowed}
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
                                <option value="paper">Paper language</option>
                                <option value="english">English</option>
                                <option value="hindi">Hindi</option>
                            </select>
                        </div>

                        {!props.student_ai.is_logged_in ? (
                            <div className="mt-6 rounded-[20px] bg-[#fff5f5] p-4 text-sm text-rose-700">
                                Login as a student to use AI answers.
                            </div>
                        ) : null}

                        {props.student_ai.is_logged_in &&
                        !props.student_ai.is_student ? (
                            <div className="mt-6 rounded-[20px] bg-[#fff5f5] p-4 text-sm text-rose-700">
                                AI answer access is available only for student
                                accounts.
                            </div>
                        ) : null}

                        <div className="mt-6 flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={generateAnswer}
                                disabled={
                                    loading ||
                                    !props.student_ai.can_use_ai
                                }
                                className="rounded-full bg-[#c20f12] px-5 py-3 text-sm font-semibold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? 'Generating...' : 'Get answer from AI'}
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
                    </section>

                    {answer ? (
                        <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                            <div className="text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                                Answer Output
                            </div>
                            <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-7 text-slate-700">
                                {answer}
                            </pre>
                        </section>
                    ) : null}
                </aside>
            </div>
        </TenantWebsiteLayout>
    );
}
