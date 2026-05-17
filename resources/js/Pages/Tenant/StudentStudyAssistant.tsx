import { Link, useForm } from '@inertiajs/react';
import {
    Bot,
    CalendarDays,
    Check,
    Flame,
    HelpCircle,
    ImagePlus,
    Languages,
    Lightbulb,
    MoreHorizontal,
    MessageCircle,
    NotebookText,
    Paperclip,
    PencilLine,
    Plane,
    Quote,
    Sparkles,
    SquarePen,
    Star,
    Trash2,
    X,
} from 'lucide-react';
import React from 'react';
import StudentLayout from '@/Layouts/StudentLayout';

type Props = {
    student: {
        name: string;
        first_name: string;
        class_name: string;
        class_teacher: string | null;
    };
    assistant: {
        class_level: number | null;
        class_band: string;
        headline: string;
        focus: string;
        study_modes: Array<{
            title: string;
            detail: string;
            badge: string | number;
        }>;
        weekly_plan: Array<{
            day: string;
            detail: string;
        }>;
        prompts: string[];
    };
    ai_access: {
        free_answers_allowed: number;
        free_answers_used: number;
        remaining_free_answers: number;
        is_paid_unlocked: boolean;
        last_answered_at: string | null;
        preferred_answer_language: string | null;
    };
    library: {
        available_content: number;
        subject_buckets: Array<{
            subject: string;
            total: number;
            videos: number;
        }>;
        paper_count: number;
        recommended_paper: {
            title: string;
            subject_name: string | null;
            exam_year: number;
            show_url: string;
        } | null;
    };
    activity: {
        recent_chats: Array<{
            title: string;
            time: string;
        }>;
        study_streak: {
            count: number;
            message: string;
            days: Array<{
                label: string;
                active: boolean;
                date: string;
            }>;
        };
        quote: {
            title: string;
            body: string;
            author: string;
        };
    };
    routes: {
        dashboard: string;
        e_content: string;
        previous_papers: string;
        recommended_paper: string;
        payment: string;
        chat: string;
        exams: string | null;
        marks: string | null;
    };
};

export default function StudentStudyAssistant({
    student,
    assistant,
    ai_access,
    library,
    activity,
    routes,
}: Props) {
    const initialPrompt = assistant.prompts[0] ?? `Help me revise for ${student.class_name || 'my class'}.`;
    const [currentPrompt, setCurrentPrompt] = React.useState(initialPrompt);
    const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
    const form = useForm({
        body: initialPrompt,
    });

    const quickTools = [
        {
            title: 'Doubt Solver',
            subtitle: ai_access.is_paid_unlocked ? 'Unlimited answer support' : `${ai_access.remaining_free_answers} free tries left`,
            icon: HelpCircle,
            iconClassName: 'text-violet-600',
            bgClassName: 'bg-violet-100',
            action: () => {
                const nextPrompt = assistant.prompts[0] ?? initialPrompt;
                setCurrentPrompt(nextPrompt);
                form.setData('body', nextPrompt);
                setStatusMessage(null);
            },
        },
        {
            title: 'AI Explain',
            subtitle: assistant.headline,
            icon: Lightbulb,
            iconClassName: 'text-amber-500',
            bgClassName: 'bg-amber-100',
            action: () => {
                const nextPrompt = assistant.prompts[1] ?? assistant.prompts[0] ?? initialPrompt;
                setCurrentPrompt(nextPrompt);
                form.setData('body', nextPrompt);
                setStatusMessage(null);
            },
        },
        {
            title: 'Math Solver',
            subtitle: library.recommended_paper ? library.recommended_paper.title : 'Solve step by step',
            icon: SquarePen,
            iconClassName: 'text-blue-600',
            bgClassName: 'bg-blue-100',
            action: () => {
                const nextPrompt = `Solve one ${student.class_name || 'class'} math problem step by step.`;
                setCurrentPrompt(nextPrompt);
                form.setData('body', nextPrompt);
                setStatusMessage(null);
            },
        },
        {
            title: 'Translator',
            subtitle: ai_access.preferred_answer_language ? `Last used: ${ai_access.preferred_answer_language}` : 'English ↔ हिन्दी',
            icon: Languages,
            iconClassName: 'text-indigo-600',
            bgClassName: 'bg-indigo-100',
            action: () => {
                const nextPrompt = 'Translate this answer in simple English and Hindi.';
                setCurrentPrompt(nextPrompt);
                form.setData('body', nextPrompt);
                setStatusMessage(null);
            },
        },
        {
            title: 'More',
            subtitle: `${library.available_content} learning items available`,
            icon: MoreHorizontal,
            iconClassName: 'text-sky-600',
            bgClassName: 'bg-sky-100',
            action: () => {
                setCurrentPrompt(assistant.focus);
                form.setData('body', assistant.focus);
                setStatusMessage(null);
            },
        },
    ];

    const sideTools = [
        {
            title: 'Notes Maker',
            subtitle: assistant.weekly_plan[0]?.day ?? 'Create revision notes',
            icon: NotebookText,
            tone: 'text-sky-600',
            bg: 'bg-sky-100',
            href: routes.e_content,
        },
        {
            title: 'Mind Map',
            subtitle: library.subject_buckets[0]?.subject ?? assistant.class_band,
            icon: Sparkles,
            tone: 'text-amber-500',
            bg: 'bg-amber-100',
            href: routes.e_content,
        },
        {
            title: 'Summarizer',
            subtitle: assistant.study_modes[0]?.title ?? 'Summarize text',
            icon: PencilLine,
            tone: 'text-pink-600',
            bg: 'bg-pink-100',
            href: routes.recommended_paper,
        },
        {
            title: 'Quiz Generator',
            subtitle: `${library.paper_count} papers ready`,
            icon: Star,
            tone: 'text-violet-600',
            bg: 'bg-violet-100',
            href: routes.previous_papers,
        },
    ];

    const recentChats = activity.recent_chats.length > 0
        ? activity.recent_chats
        : assistant.prompts.slice(0, 4).map((prompt, index) => ({
              title: prompt.length > 34 ? `${prompt.slice(0, 34)}...` : prompt,
              time: index === 0 ? 'Just now' : `${index} Day${index > 1 ? 's' : ''} Ago`,
          }));

    const aiResponsePoints = [
        assistant.headline,
        `Best focus: ${assistant.focus}`,
        assistant.study_modes[0]?.detail,
    ].filter(Boolean);

    const handleClearChat = () => {
        setCurrentPrompt('');
        form.setData('body', '');
        form.clearErrors();
        setStatusMessage(null);
    };

    const handleSubmitDoubt = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmed = form.data.body.trim();

        if (!trimmed) {
            setStatusMessage('Enter your doubt before submitting.');

            return;
        }

        setCurrentPrompt(trimmed);
        setStatusMessage(null);

        form.transform((data) => ({
            ...data,
            body: trimmed,
        })).post('/chat/messages', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                form.setData('body', '');
                setStatusMessage('Doubt submitted to support chat.');
            },
            onError: () => {
                setStatusMessage('Could not submit your doubt right now.');
            },
        });
    };

    return (
        <div className="space-y-4">
            <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_56px]">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {quickTools.map((tool, index) => (
                        <button
                            key={tool.title}
                            type="button"
                            onClick={tool.action}
                            className={`rounded-[18px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-left shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 ${
                                index === 0 ? 'ring-1 ring-violet-100' : ''
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`flex size-10 items-center justify-center rounded-[14px] ${tool.bgClassName}`}>
                                    <tool.icon className={`size-4 ${tool.iconClassName}`} />
                                </div>
                                <div>
                                    <div className="text-[15px] font-semibold leading-5 text-[var(--dashboard-heading)]">
                                        {tool.title}
                                    </div>
                                    <div className="mt-0.5 line-clamp-2 text-[13px] leading-5 text-[var(--dashboard-muted)]">
                                        {tool.subtitle}
                                    </div>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={handleClearChat}
                    className="flex h-12 w-12 items-center justify-center self-start rounded-full border border-[var(--dashboard-line)] bg-white text-[var(--dashboard-muted)] shadow-[0_10px_30px_rgba(15,23,42,0.05)]"
                >
                    <X className="size-4" />
                </button>
            </div>

            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,0.95fr)]">
                <div className="self-start space-y-5 rounded-[26px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.06),transparent_30%),white] p-5 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="flex size-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#eef2ff,#ede9fe)]">
                                <Bot className="size-6 text-violet-600" />
                            </div>
                            <div>
                                <h2 className="text-[17px] font-semibold text-[var(--dashboard-heading)]">
                                    AI Doubt Solver
                                </h2>
                                <p className="mt-1 text-[14px] leading-6 text-[var(--dashboard-muted)]">
                                    {student.first_name ? `${student.first_name}, ` : ''}{assistant.focus}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleClearChat}
                            className="inline-flex items-center gap-2 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-[14px] font-medium text-[var(--dashboard-heading)]"
                        >
                            <Trash2 className="size-3.5" />
                            Clear Chat
                        </button>
                    </div>

                    <div className="space-y-4 pt-1">
                        {currentPrompt.trim() ? (
                            <div className="flex justify-end">
                                <div className="max-w-[500px] rounded-[18px] rounded-tr-md bg-[linear-gradient(135deg,#ebe8ff,#dee6ff)] px-4 py-3.5 text-[14px] text-[var(--dashboard-heading)] shadow-[0_10px_24px_rgba(99,102,241,0.1)]">
                                    <p>{currentPrompt}</p>
                                    <div className="mt-2.5 flex items-center justify-end gap-2 text-[12px] text-[var(--dashboard-muted)]">
                                        <span>{ai_access.last_answered_at ? ai_access.last_answered_at.split(', ')[1] ?? 'Now' : 'Now'}</span>
                                        <span className="text-violet-600">✓✓</span>
                                    </div>
                                </div>
                            </div>
                        ) : null}

                        <div className="flex items-start gap-3">
                            <div className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#eef2ff,#ede9fe)]">
                                <Bot className="size-4 text-violet-600" />
                            </div>

                            <div className="max-w-[610px] rounded-[20px] rounded-tl-md border border-[var(--dashboard-line)] bg-white px-4 py-4 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
                                <p className="text-[14px] leading-7 text-[var(--dashboard-heading)]">
                                    {assistant.headline}
                                </p>

                                <div className="mt-3 text-[24px] font-semibold text-violet-700">
                                    {student.class_name || assistant.class_band}
                                </div>

                                <ul className="mt-3 space-y-1.5 text-[14px] text-[var(--dashboard-heading)]">
                                    {aiResponsePoints.map((point) => (
                                        <li key={point}>• {point}</li>
                                    ))}
                                </ul>

                                <div className="mt-4">
                                    <div className="text-[14px] font-semibold text-sky-700">Next Best Step:</div>
                                    <p className="mt-2 text-[14px] leading-7 text-[var(--dashboard-heading)]">
                                        {assistant.weekly_plan[0]?.detail ?? 'Open one lesson, revise it, and then try one paper question.'}
                                    </p>
                                    <div className="mt-3 inline-flex rounded-2xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-[14px] font-medium text-violet-700">
                                        {library.recommended_paper
                                            ? `${library.recommended_paper.subject_name || 'General'} • ${library.recommended_paper.exam_year}`
                                            : `${library.available_content} lesson items available`}
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between text-[13px] text-[var(--dashboard-muted)]">
                                    <span>{ai_access.last_answered_at ?? 'Ready now'}</span>
                                    <div className="flex items-center gap-3 text-[15px]">
                                        <button type="button">👍</button>
                                        <button type="button">📋</button>
                                        <button type="button">👎</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSubmitDoubt}
                        className="rounded-[24px] border border-[var(--dashboard-line)] bg-white shadow-[0_14px_34px_rgba(15,23,42,0.05)]"
                    >
                        <textarea
                            value={form.data.body}
                            onChange={(event) => {
                                form.setData('body', event.target.value);
                                setStatusMessage(null);
                            }}
                            className="min-h-[96px] w-full resize-none rounded-t-[24px] border-0 bg-transparent px-4 py-4 text-[14px] text-[var(--dashboard-heading)] outline-none placeholder:text-[var(--dashboard-muted)]"
                            placeholder={assistant.prompts[0] ?? 'Ask anything...'}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dashboard-line)] px-4 py-3">
                            <div className="flex flex-wrap gap-2.5">
                                <button type="button" className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3.5 py-2 text-[13px] font-medium text-[var(--dashboard-heading)]">
                                    <ImagePlus className="size-4 text-sky-600" />
                                    Upload Image
                                </button>
                                <button type="button" className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3.5 py-2 text-[13px] font-medium text-[var(--dashboard-heading)]">
                                    <Paperclip className="size-4 text-violet-600" />
                                    Attach File
                                </button>
                                <button type="button" className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3.5 py-2 text-[13px] font-medium text-[var(--dashboard-heading)]">
                                    <Sparkles className="size-4 text-pink-600" />
                                    Voice Input
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex size-11 items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#6366f1,#7c3aed)] text-white shadow-[0_12px_24px_rgba(99,102,241,0.24)] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Plane className="size-4" />
                            </button>
                        </div>
                    </form>

                    <p className="text-center text-[13px] text-[var(--dashboard-muted)]">
                        {statusMessage ?? 'AI can make mistakes. Please verify important information.'}
                    </p>
                </div>

                <div className="self-start space-y-5">
                    <SideCard>
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="text-[16px] font-semibold text-[var(--dashboard-heading)]">
                                    Study Streak <Flame className="mb-0.5 ml-1 inline size-4 text-orange-500" />
                                </div>
                                <div className="mt-3 flex items-end gap-2">
                                    <span className="text-[44px] font-bold leading-none text-[var(--dashboard-heading)]">{activity.study_streak.count}</span>
                                    <span className="pb-1 text-[16px] text-[var(--dashboard-heading)]">Days</span>
                                </div>
                                <p className="mt-2 text-[13px] leading-5 text-[var(--dashboard-muted)]">
                                    {activity.study_streak.message}
                                </p>
                            </div>
                            <div className="flex flex-col items-end gap-3">
                                <Link href={routes.dashboard} className="text-[13px] font-semibold text-violet-600 no-underline">
                                    View Stats
                                </Link>
                                <div className="relative flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                                    <CalendarDays className="size-6" />
                                    <Flame className="absolute -bottom-1 -left-1 size-4 fill-current" />
                                    <Flame className="absolute -right-1 -bottom-1 size-4 fill-current" />
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-between gap-2 border-t border-violet-100 pt-4">
                            {activity.study_streak.days.map((day) => (
                                <div key={day.label} className="flex flex-col items-center gap-2">
                                    <div
                                        className={`flex size-7 items-center justify-center rounded-full border text-[10px] ${
                                            day.active
                                                ? 'border-violet-500 bg-violet-500 text-white'
                                                : 'border-dashed border-violet-300 bg-white text-violet-300'
                                        }`}
                                    >
                                        {day.active ? <Check className="size-3" /> : null}
                                    </div>
                                    <span className="text-xs text-[var(--dashboard-muted)]">{day.label}</span>
                                </div>
                            ))}
                        </div>
                    </SideCard>

                    <SideCard>
                        <div className="flex items-center justify-between gap-3">
                            <h3 className="text-[16px] font-semibold text-[var(--dashboard-heading)]">AI Tools</h3>
                            <Link href={routes.e_content} className="text-[13px] font-semibold text-violet-600 no-underline">
                                View All
                            </Link>
                        </div>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-2">
                            {sideTools.map((tool) => (
                                <Link
                                    key={tool.title}
                                    href={tool.href}
                                    className="rounded-[18px] border border-[var(--dashboard-line)] bg-white px-4 py-3.5 text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`flex size-10 items-center justify-center rounded-[14px] ${tool.bg}`}>
                                            <tool.icon className={`size-4 ${tool.tone}`} />
                                        </div>
                                        <div>
                                            <div className="text-[14px] font-semibold text-[var(--dashboard-heading)]">
                                                {tool.title}
                                            </div>
                                            <div className="mt-0.5 line-clamp-2 text-[13px] text-[var(--dashboard-muted)]">
                                                {tool.subtitle}
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </SideCard>

                    <SideCard>
                        <div className="flex items-center justify-between gap-3">
                            <h3 className="text-[16px] font-semibold text-[var(--dashboard-heading)]">Recent Chats</h3>
                            <Link href={routes.chat} className="text-[13px] font-semibold text-violet-600 no-underline">
                                View All
                            </Link>
                        </div>

                        <div className="mt-4 space-y-3.5">
                            {recentChats.map((chat) => (
                                <div key={chat.title} className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex size-7 items-center justify-center rounded-full bg-[var(--dashboard-chip)] text-violet-600">
                                            <MessageCircle className="size-3.5" />
                                        </div>
                                        <span className="text-[14px] text-[var(--dashboard-heading)]">{chat.title}</span>
                                    </div>
                                    <span className="text-[13px] text-[var(--dashboard-muted)]">{chat.time}</span>
                                </div>
                            ))}
                        </div>
                    </SideCard>
                </div>
            </div>

            <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,0.95fr)]">
                <div className="overflow-hidden rounded-[26px] bg-[linear-gradient(135deg,#3558e6,#a855f7)] px-6 py-5 text-white shadow-[0_18px_40px_rgba(99,102,241,0.22)]">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="max-w-xl">
                            <h3 className="text-[18px] font-semibold leading-8">
                                Get 10x better learning with AI-powered assistance.
                            </h3>
                            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5 text-[13px] text-white/90">
                                <span className="inline-flex items-center gap-2">
                                    <Check className="size-3.5" />
                                    {ai_access.is_paid_unlocked ? 'Paid AI unlocked' : `${ai_access.remaining_free_answers} free answers left`}
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <Check className="size-3.5" />
                                    {library.paper_count} papers for guided practice
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <Check className="size-3.5" />
                                    {library.available_content} lesson items in library
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="hidden items-end md:flex">
                                <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-white/10 backdrop-blur">
                                    <Bot className="size-12 text-white" />
                                    <div className="absolute -top-2 left-2 h-3 w-3 rounded-full bg-white/40" />
                                    <div className="absolute right-0 top-4 h-2.5 w-2.5 rounded-full bg-white/30" />
                                </div>
                            </div>
                            <Link
                                href={routes.payment}
                                className="inline-flex h-11 items-center justify-center rounded-[18px] bg-white px-5 text-[14px] font-semibold text-violet-700 no-underline shadow-[0_12px_24px_rgba(255,255,255,0.22)]"
                            >
                                Upgrade to Pro
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="self-start rounded-[22px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_bottom_right,rgba(196,181,253,0.22),transparent_32%),linear-gradient(135deg,rgba(255,255,255,1),rgba(248,245,255,1))] p-5 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
                    <div className="flex items-center gap-3">
                        <div className="flex size-8 items-center justify-center rounded-xl bg-violet-100">
                            <Quote className="size-4 text-violet-600" />
                        </div>
                        <div className="text-[16px] font-semibold text-[var(--dashboard-heading)]">
                            {activity.quote.title}
                        </div>
                    </div>
                    <blockquote className="mt-4 text-[14px] leading-7 text-[var(--dashboard-heading)]">
                        “{activity.quote.body}”
                    </blockquote>
                    <p className="mt-4 text-[13px] font-medium text-violet-700">{activity.quote.author}</p>
                </div>
            </div>
        </div>
    );
}

StudentStudyAssistant.layout = (page: React.ReactNode) => (
    <StudentLayout title="AI Study Assistant">{page}</StudentLayout>
);

function SideCard({
    children,
    className = '',
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`rounded-[26px] border border-[var(--dashboard-line)] bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.06)] ${className}`}>
            {children}
        </div>
    );
}
