import { Link } from '@inertiajs/react';
import {
    Bot,
    Check,
    Flame,
    HelpCircle,
    ImagePlus,
    Languages,
    Lightbulb,
    Link2,
    MoreHorizontal,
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
    };
    assistant: {
        class_level: number | null;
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

const studyDays = [
    { label: 'Mon', active: true },
    { label: 'Tue', active: true },
    { label: 'Wed', active: true },
    { label: 'Thu', active: true },
    { label: 'Fri', active: true },
    { label: 'Sat', active: true },
    { label: 'Sun', active: false },
];

const quickTools = [
    {
        title: 'Doubt Solver',
        subtitle: 'Get instant solution',
        icon: HelpCircle,
        iconClassName: 'text-violet-600',
        bgClassName: 'bg-violet-100',
    },
    {
        title: 'AI Explain',
        subtitle: 'Explain any topic',
        icon: Lightbulb,
        iconClassName: 'text-amber-500',
        bgClassName: 'bg-amber-100',
    },
    {
        title: 'Math Solver',
        subtitle: 'Solve step by step',
        icon: SquarePen,
        iconClassName: 'text-blue-600',
        bgClassName: 'bg-blue-100',
    },
    {
        title: 'Translator',
        subtitle: 'English ↔ हिन्दी',
        icon: Languages,
        iconClassName: 'text-indigo-600',
        bgClassName: 'bg-indigo-100',
    },
    {
        title: 'More',
        subtitle: 'Explore all tools',
        icon: MoreHorizontal,
        iconClassName: 'text-sky-600',
        bgClassName: 'bg-sky-100',
    },
];

const sideTools = [
    { title: 'Notes Maker', subtitle: 'Create notes', icon: NotebookText, tone: 'text-sky-600', bg: 'bg-sky-100' },
    { title: 'Mind Map', subtitle: 'Visualize ideas', icon: Sparkles, tone: 'text-amber-500', bg: 'bg-amber-100' },
    { title: 'Summarizer', subtitle: 'Summarize text', icon: PencilLine, tone: 'text-pink-600', bg: 'bg-pink-100' },
    { title: 'Quiz Generator', subtitle: 'Generate quizzes', icon: Star, tone: 'text-violet-600', bg: 'bg-violet-100' },
];

const recentChats = [
    { title: 'Photosynthesis Process', time: '10:20 AM' },
    { title: 'Quadratic Equation Solution', time: 'Yesterday' },
    { title: 'History of India Notes', time: 'Yesterday' },
    { title: 'Trigonometry Doubt', time: '2 Days Ago' },
];

export default function StudentStudyAssistant({ routes }: Props) {
    return (
        <div className="space-y-5">
            <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_56px]">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {quickTools.map((tool, index) => (
                        <button
                            key={tool.title}
                            type="button"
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
                                    <div className="mt-0.5 text-[13px] leading-5 text-[var(--dashboard-muted)]">
                                        {tool.subtitle}
                                    </div>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    className="flex h-12 w-12 items-center justify-center self-start rounded-full border border-[var(--dashboard-line)] bg-white text-[var(--dashboard-muted)] shadow-[0_10px_30px_rgba(15,23,42,0.05)]"
                >
                    <X className="size-4" />
                </button>
            </div>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,0.95fr)]">
                <div className="space-y-5 rounded-[26px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.06),transparent_30%),white] p-5 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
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
                                    Ask any question or upload an image of your doubt.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="inline-flex items-center gap-2 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-[14px] font-medium text-[var(--dashboard-heading)]"
                        >
                            <Trash2 className="size-3.5" />
                            Clear Chat
                        </button>
                    </div>

                    <div className="space-y-4 pt-1">
                        <div className="flex justify-end">
                            <div className="max-w-[500px] rounded-[18px] rounded-tr-md bg-[linear-gradient(135deg,#ebe8ff,#dee6ff)] px-4 py-3.5 text-[14px] text-[var(--dashboard-heading)] shadow-[0_10px_24px_rgba(99,102,241,0.1)]">
                                <p>Explain Newton&apos;s Second Law of Motion with example.</p>
                                <div className="mt-2.5 flex items-center justify-end gap-2 text-[12px] text-[var(--dashboard-muted)]">
                                    <span>10:30 AM</span>
                                    <span className="text-violet-600">✓✓</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#eef2ff,#ede9fe)]">
                                <Bot className="size-4 text-violet-600" />
                            </div>

                            <div className="max-w-[610px] rounded-[20px] rounded-tl-md border border-[var(--dashboard-line)] bg-white px-4 py-4 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
                                <p className="text-[14px] leading-7 text-[var(--dashboard-heading)]">
                                    Newton&apos;s Second Law states that the rate of change of momentum of an object is directly proportional to the net force applied on it and takes place in the direction of the net force.
                                </p>

                                <div className="mt-3 text-[24px] font-semibold text-violet-700">
                                    F = ma
                                </div>

                                <ul className="mt-3 space-y-1.5 text-[14px] text-[var(--dashboard-heading)]">
                                    <li>• F = Force (in Newtons)</li>
                                    <li>• m = Mass (in kg)</li>
                                    <li>• a = Acceleration (in m/s²)</li>
                                </ul>

                                <div className="mt-4">
                                    <div className="text-[14px] font-semibold text-sky-700">Example:</div>
                                    <p className="mt-2 text-[14px] leading-7 text-[var(--dashboard-heading)]">
                                        If a 5 kg object is pushed with a force of 20 N, then the acceleration produced is:
                                    </p>
                                    <div className="mt-3 inline-flex rounded-2xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-[20px] font-medium text-violet-700">
                                        a = F / m = 20 / 5 = 4 m/s²
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between text-[13px] text-[var(--dashboard-muted)]">
                                    <span>10:31 AM</span>
                                    <div className="flex items-center gap-3 text-[15px]">
                                        <button type="button">👍</button>
                                        <button type="button">📋</button>
                                        <button type="button">👎</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-white shadow-[0_14px_34px_rgba(15,23,42,0.05)]">
                        <textarea
                            className="min-h-[96px] w-full resize-none rounded-t-[24px] border-0 bg-transparent px-4 py-4 text-[14px] text-[var(--dashboard-heading)] outline-none placeholder:text-[var(--dashboard-muted)]"
                            placeholder="Ask anything..."
                            defaultValue=""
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
                                type="button"
                                className="inline-flex size-11 items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#6366f1,#7c3aed)] text-white shadow-[0_12px_24px_rgba(99,102,241,0.24)]"
                            >
                                <Plane className="size-4" />
                            </button>
                        </div>
                    </div>

                    <p className="text-center text-[13px] text-[var(--dashboard-muted)]">
                        AI can make mistakes. Please verify important information.
                    </p>
                </div>

                <div className="space-y-5">
                    <SideCard>
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="text-[16px] font-semibold text-[var(--dashboard-heading)]">
                                    Study Streak <Flame className="mb-0.5 ml-1 inline size-4 text-orange-500" />
                                </div>
                                <div className="mt-3 flex items-end gap-2">
                                    <span className="text-[44px] font-bold leading-none text-[var(--dashboard-heading)]">12</span>
                                    <span className="pb-1 text-[16px] text-[var(--dashboard-heading)]">Days</span>
                                </div>
                                <p className="mt-2 text-[13px] leading-5 text-[var(--dashboard-muted)]">
                                    Keep going! You&apos;re doing great.
                                </p>
                            </div>
                            <Link href={routes.dashboard} className="text-[13px] font-semibold text-violet-600 no-underline">
                                View Stats
                            </Link>
                        </div>

                        <div className="mt-6 flex items-center justify-between gap-2">
                            {studyDays.map((day) => (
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
                                <button
                                    key={tool.title}
                                    type="button"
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
                                            <div className="mt-0.5 text-[13px] text-[var(--dashboard-muted)]">
                                                {tool.subtitle}
                                            </div>
                                        </div>
                                    </div>
                                </button>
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
                                            <Bot className="size-3.5" />
                                        </div>
                                        <span className="text-[14px] text-[var(--dashboard-heading)]">{chat.title}</span>
                                    </div>
                                    <span className="text-[13px] text-[var(--dashboard-muted)]">{chat.time}</span>
                                </div>
                            ))}
                        </div>
                    </SideCard>

                    <SideCard className="bg-[radial-gradient(circle_at_top_right,rgba(168,85,247,0.12),transparent_40%),linear-gradient(135deg,rgba(255,255,255,1),rgba(245,243,255,1))]">
                        <div className="flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center rounded-[14px] bg-violet-100">
                                <Quote className="size-4 text-violet-600" />
                            </div>
                            <h3 className="text-[16px] font-semibold text-[var(--dashboard-heading)]">Daily Quote</h3>
                        </div>
                        <blockquote className="mt-4 text-[14px] leading-7 text-[var(--dashboard-heading)]">
                            “The beautiful thing about learning is that no one can take it away from you.”
                        </blockquote>
                        <p className="mt-3 text-[13px] font-medium text-violet-700">B.B. King</p>
                    </SideCard>
                </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(320px,0.95fr)]">
                <div className="overflow-hidden rounded-[26px] bg-[linear-gradient(135deg,#3558e6,#a855f7)] px-6 py-5 text-white shadow-[0_18px_40px_rgba(99,102,241,0.22)]">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="max-w-xl">
                            <h3 className="text-[18px] font-semibold leading-8">
                                Get 10x better learning with AI-powered assistance.
                            </h3>
                            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5 text-[13px] text-white/90">
                                <span className="inline-flex items-center gap-2">
                                    <Check className="size-3.5" />
                                    Instant Answers
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <Check className="size-3.5" />
                                    Step-by-step Explanations
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <Check className="size-3.5" />
                                    Smart &amp; Accurate
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="hidden h-24 w-24 items-center justify-center rounded-full bg-white/12 backdrop-blur md:flex">
                                <Bot className="size-10 text-white" />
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

                <div className="rounded-[26px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_bottom_right,rgba(196,181,253,0.28),transparent_32%),white] p-5 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
                    <div className="text-[12px] font-semibold uppercase tracking-[0.18em] text-violet-600">
                        Quick Access
                    </div>
                    <div className="mt-4 space-y-3">
                        <Link href={routes.previous_papers} className="flex items-center justify-between rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-[14px] font-medium text-[var(--dashboard-heading)] no-underline">
                            Previous Papers
                            <Link2 className="size-4 text-violet-500" />
                        </Link>
                        <Link href={routes.e_content} className="flex items-center justify-between rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-[14px] font-medium text-[var(--dashboard-heading)] no-underline">
                            Lesson Library
                            <Link2 className="size-4 text-violet-500" />
                        </Link>
                        <Link href={routes.chat} className="flex items-center justify-between rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-[14px] font-medium text-[var(--dashboard-heading)] no-underline">
                            School Help Chat
                            <Link2 className="size-4 text-violet-500" />
                        </Link>
                    </div>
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
