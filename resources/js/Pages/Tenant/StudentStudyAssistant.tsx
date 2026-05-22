import { Link } from '@inertiajs/react';
import {
    AudioLines,
    BadgeHelp,
    Bot,
    BriefcaseBusiness,
    Check,
    Languages,
    MessageCircle,
    Mic,
    NotebookPen,
    ScanSearch,
    Square,
    Trash2,
    Upload,
    UserRound,
    Volume2,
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
    speaking_practice: {
        hero: {
            title: string;
            subtitle: string;
        };
        question: {
            greeting: string;
            prompt: string;
            asked_at: string;
        };
        answer: {
            transcript: string;
            duration: string;
            answered_at: string;
        };
        feedback: {
            headline: string;
            summary: string;
            metrics: Array<{
                label: string;
                value: string;
                tone: 'green' | 'blue' | 'emerald' | 'amber';
            }>;
            suggestion: string;
        };
        streak: {
            count: number;
            message: string;
            days: Array<{
                label: string;
                active: boolean;
                date: string;
            }>;
        };
        tools: Array<{
            title: string;
            subtitle: string;
            tone: 'green' | 'violet' | 'amber' | 'blue' | 'pink' | 'cyan';
        }>;
        recent_sessions: Array<{
            title: string;
            time: string;
        }>;
        progress: {
            stats: Array<{
                label: string;
                value: string;
                change: string;
            }>;
            chart: Array<{
                label: string;
                this_week: number;
                last_week: number;
            }>;
        };
    };
    routes: {
        dashboard: string;
        e_content: string;
        chat: string;
    };
};

const moduleCards = [
    {
        title: 'Speaking Practice',
        subtitle: 'Talk with AI in real time',
        icon: Mic,
        iconClassName: 'text-violet-600',
        bgClassName: 'bg-violet-100',
        active: true,
    },
    {
        title: 'AI Q&A',
        subtitle: 'Answer AI questions',
        icon: BadgeHelp,
        iconClassName: 'text-teal-600',
        bgClassName: 'bg-teal-100',
    },
    {
        title: 'Debate Arena',
        subtitle: 'Debate with AI',
        icon: AudioLines,
        iconClassName: 'text-orange-600',
        bgClassName: 'bg-orange-100',
    },
    {
        title: 'Group Discussion',
        subtitle: 'Discuss with AI',
        icon: UserRound,
        iconClassName: 'text-blue-600',
        bgClassName: 'bg-blue-100',
    },
    {
        title: 'Interview Practice',
        subtitle: 'Mock interviews',
        icon: BriefcaseBusiness,
        iconClassName: 'text-fuchsia-600',
        bgClassName: 'bg-fuchsia-100',
    },
    {
        title: 'Translator',
        subtitle: 'Eng → Hindi',
        icon: Languages,
        iconClassName: 'text-cyan-600',
        bgClassName: 'bg-cyan-100',
    },
] as const;

const toolToneMap = {
    green: 'bg-green-100 text-green-600',
    violet: 'bg-violet-100 text-violet-600',
    amber: 'bg-amber-100 text-amber-600',
    blue: 'bg-blue-100 text-blue-600',
    pink: 'bg-pink-100 text-pink-600',
    cyan: 'bg-cyan-100 text-cyan-600',
} as const;

const metricValueToneMap = {
    green: 'text-green-600',
    blue: 'text-blue-600',
    emerald: 'text-emerald-600',
    amber: 'text-amber-500',
} as const;

export default function StudentStudyAssistant({
    speaking_practice,
    routes,
}: Props) {
    const chartMax = Math.max(
        ...speaking_practice.progress.chart.flatMap((entry) => [entry.this_week, entry.last_week]),
        1,
    );

    return (
        <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
                {moduleCards.map((card) => (
                    <button
                        key={card.title}
                        type="button"
                        className={`rounded-[22px] border px-4 py-4 text-left shadow-[0_12px_28px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 ${
                            card.active
                                ? 'border-violet-200 bg-[linear-gradient(180deg,#ffffff,rgba(246,242,255,0.95))]'
                                : 'border-[var(--dashboard-line)] bg-white'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${card.bgClassName}`}>
                                <card.icon className={`size-5 ${card.iconClassName}`} />
                            </div>
                            <div className="min-w-0">
                                <div className="truncate text-[15px] font-semibold text-[var(--dashboard-heading)]">
                                    {card.title}
                                </div>
                                <div className="mt-0.5 line-clamp-2 text-[12px] leading-5 text-[var(--dashboard-muted)]">
                                    {card.subtitle}
                                </div>
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.68fr)_340px]">
                <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.07),transparent_28%),linear-gradient(180deg,#ffffff,#fdfdff)] shadow-[0_18px_42px_rgba(15,23,42,0.06)]">
                    <div className="flex items-center justify-between gap-3 border-b border-[var(--dashboard-line)] px-5 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,#eef2ff,#ede9fe)]">
                                <Bot className="size-5 text-violet-600" />
                            </div>
                            <div>
                                <h2 className="text-[18px] font-semibold text-[var(--dashboard-heading)]">
                                    {speaking_practice.hero.title}
                                </h2>
                                <p className="text-[13px] text-[var(--dashboard-muted)]">
                                    {speaking_practice.hero.subtitle}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="inline-flex items-center gap-2 rounded-2xl border border-[var(--dashboard-line)] bg-white px-4 py-2 text-[13px] font-medium text-[var(--dashboard-heading)]"
                        >
                            <Trash2 className="size-3.5" />
                            Clear Chat
                        </button>
                    </div>

                    <div className="space-y-4 px-5 py-4">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#eef2ff,#ede9fe)]">
                                <Bot className="size-4 text-violet-600" />
                            </div>
                            <div className="max-w-[410px] rounded-[20px] rounded-tl-md border border-violet-100 bg-[linear-gradient(180deg,#f6f3ff,#ffffff)] px-4 py-4 shadow-[0_12px_28px_rgba(99,102,241,0.08)]">
                                <p className="text-[14px] text-[var(--dashboard-heading)]">
                                    {speaking_practice.question.greeting}
                                </p>
                                <p className="mt-2 text-[18px] font-semibold leading-7 text-[var(--dashboard-heading)]">
                                    {speaking_practice.question.prompt}
                                </p>
                                <div className="mt-2 text-right text-[11px] text-[var(--dashboard-muted)]">
                                    {speaking_practice.question.asked_at}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <div className="w-full max-w-[470px] rounded-[22px] rounded-tr-md border border-sky-100 bg-[linear-gradient(180deg,#edf6ff,#ffffff)] px-4 py-3.5 shadow-[0_14px_30px_rgba(59,130,246,0.08)]">
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"
                                    >
                                        <Volume2 className="size-4" />
                                    </button>

                                    <div className="flex flex-1 items-end gap-1">
                                        {Array.from({ length: 34 }).map((_, index) => {
                                            const heights = [7, 13, 19, 12, 20, 16, 10, 18];

                                            return (
                                                <span
                                                    key={index}
                                                    className="w-1 rounded-full bg-blue-500/85"
                                                    style={{ height: heights[index % heights.length] }}
                                                />
                                            );
                                        })}
                                    </div>

                                    <span className="text-[12px] font-medium text-[var(--dashboard-heading)]">
                                        {speaking_practice.answer.duration}
                                    </span>
                                </div>

                                <p className="mt-3 text-[14px] leading-6 text-[var(--dashboard-heading)]">
                                    {speaking_practice.answer.transcript}
                                </p>

                                <div className="mt-2 text-right text-[11px] text-[var(--dashboard-muted)]">
                                    {speaking_practice.answer.answered_at} <span className="text-blue-600">✓✓</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#eef2ff,#ede9fe)]">
                                <Bot className="size-4 text-violet-600" />
                            </div>

                            <div className="max-w-[500px] rounded-[20px] rounded-tl-md border border-emerald-100 bg-[linear-gradient(180deg,#fcfffd,#ffffff)] px-4 py-4 shadow-[0_14px_30px_rgba(16,185,129,0.07)]">
                                <div className="text-[14px] font-semibold text-[var(--dashboard-heading)]">
                                    {speaking_practice.feedback.headline} <span className="text-amber-500">🎉</span> {speaking_practice.feedback.summary}
                                </div>

                                <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                                    {speaking_practice.feedback.metrics.map((metric) => (
                                        <div
                                            key={metric.label}
                                            className="rounded-[16px] border border-[var(--dashboard-line)] bg-white px-3 py-2.5"
                                        >
                                            <div className="text-[11px] text-[var(--dashboard-muted)]">
                                                {metric.label}
                                            </div>
                                            <div className={`mt-1 text-[14px] font-semibold ${metricValueToneMap[metric.tone]}`}>
                                                {metric.value}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <p className="mt-3 text-[13px] text-[var(--dashboard-heading)]">
                                    Suggestion: {speaking_practice.feedback.suggestion}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[var(--dashboard-line)] px-4 py-3.5">
                        <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-white px-4 py-3.5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                            <div className="text-[13px] text-[var(--dashboard-muted)]">
                                Tap the mic and start speaking...
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] px-3.5 py-2 text-[12px] font-medium text-[var(--dashboard-heading)]"
                                    >
                                        <Upload className="size-3.5 text-slate-500" />
                                        Upload File
                                    </button>
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] px-3.5 py-2 text-[12px] font-medium text-[var(--dashboard-heading)]"
                                    >
                                        <AudioLines className="size-3.5 text-blue-500" />
                                        Voice Note
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    className="relative flex size-[74px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,#8b5cf6,#4f46e5)] text-white shadow-[0_18px_36px_rgba(79,70,229,0.28)]"
                                >
                                    <span className="absolute inset-[-8px] rounded-full border border-violet-200" />
                                    <Mic className="size-7" />
                                </button>

                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] px-3.5 py-2 text-[12px] font-medium text-[var(--dashboard-heading)]"
                                    >
                                        <NotebookPen className="size-3.5 text-slate-500" />
                                        Type Message
                                    </button>
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-3.5 py-2 text-[12px] font-medium text-red-500"
                                    >
                                        <Square className="size-3.5 fill-current" />
                                        End Session
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <SideCard className="p-5">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="text-[17px] font-semibold text-[var(--dashboard-heading)]">
                                    <span className="mr-1.5 text-orange-500">🔥</span>Speaking Streak
                                </div>
                                <div className="mt-3 flex items-end gap-2">
                                    <span className="text-[42px] font-bold leading-none text-[var(--dashboard-heading)]">
                                        {speaking_practice.streak.count}
                                    </span>
                                    <span className="pb-1 text-[15px] text-[var(--dashboard-heading)]">Days</span>
                                </div>
                                <p className="mt-2 max-w-[190px] text-[12px] leading-5 text-[var(--dashboard-muted)]">
                                    {speaking_practice.streak.message}
                                </p>
                            </div>

                            <Link href={routes.dashboard} className="text-[12px] font-semibold text-violet-600 no-underline">
                                View Stats
                            </Link>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2">
                            {speaking_practice.streak.days.map((day) => (
                                <div key={day.date} className="flex flex-col items-center gap-1.5">
                                    <div
                                        className={`flex size-6 items-center justify-center rounded-full border ${
                                            day.active
                                                ? 'border-violet-500 bg-violet-500 text-white'
                                                : 'border-dashed border-violet-300 bg-white text-violet-300'
                                        }`}
                                    >
                                        {day.active ? <Check className="size-3" /> : null}
                                    </div>
                                    <span className="text-[11px] text-[var(--dashboard-muted)]">{day.label}</span>
                                </div>
                            ))}
                        </div>
                    </SideCard>

                    <SideCard className="p-5">
                        <div className="flex items-center justify-between gap-3">
                            <h3 className="text-[16px] font-semibold text-[var(--dashboard-heading)]">AI Tools</h3>
                            <Link href={routes.e_content} className="text-[12px] font-semibold text-violet-600 no-underline">
                                View All
                            </Link>
                        </div>

                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            {speaking_practice.tools.map((tool) => (
                                <div
                                    key={tool.title}
                                    className="rounded-[16px] border border-[var(--dashboard-line)] bg-white px-3 py-3"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className={`flex size-9 items-center justify-center rounded-[12px] ${toolToneMap[tool.tone]}`}>
                                            <ScanSearch className="size-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="truncate text-[12px] font-semibold text-[var(--dashboard-heading)]">
                                                {tool.title}
                                            </div>
                                            <div className="line-clamp-2 text-[11px] leading-4 text-[var(--dashboard-muted)]">
                                                {tool.subtitle}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </SideCard>

                    <SideCard className="p-5">
                        <div className="flex items-center justify-between gap-3">
                            <h3 className="text-[16px] font-semibold text-[var(--dashboard-heading)]">Recent Sessions</h3>
                            <Link href={routes.chat} className="text-[12px] font-semibold text-violet-600 no-underline">
                                View All
                            </Link>
                        </div>

                        <div className="mt-3.5 space-y-3">
                            {speaking_practice.recent_sessions.map((session) => (
                                <div key={`${session.title}-${session.time}`} className="flex items-center justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                                            <MessageCircle className="size-3.5" />
                                        </div>
                                        <span className="truncate text-[13px] text-[var(--dashboard-heading)]">
                                            {session.title}
                                        </span>
                                    </div>
                                    <span className="shrink-0 text-[12px] text-[var(--dashboard-muted)]">{session.time}</span>
                                </div>
                            ))}
                        </div>
                    </SideCard>

                </div>
            </div>

            <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-white px-5 py-4 shadow-[0_18px_42px_rgba(15,23,42,0.06)]">
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.28fr)_minmax(320px,0.92fr)]">
                    <div>
                        <div className="text-[17px] font-semibold text-[var(--dashboard-heading)]">
                            Your Progress This Week
                        </div>

                        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                            {speaking_practice.progress.stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-[18px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,#ffffff,#fbfbff)] px-4 py-3"
                                >
                                    <div className="text-[12px] text-[var(--dashboard-muted)]">{stat.label}</div>
                                    <div className="mt-2 text-[28px] font-bold leading-none text-[var(--dashboard-heading)]">
                                        {stat.value}
                                    </div>
                                    <div className="mt-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-600">
                                        {stat.change}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <div className="text-[15px] font-semibold text-[var(--dashboard-heading)]">
                                    Speaking Time (mins)
                                </div>
                                <p className="mt-1 text-[12px] text-[var(--dashboard-muted)]">
                                    This Week vs Last Week
                                </p>
                            </div>
                            <div className="flex items-center gap-3 text-[11px] text-[var(--dashboard-muted)]">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="size-2 rounded-full bg-violet-500" />
                                    This Week
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="size-2 rounded-full bg-violet-200" />
                                    Last Week
                                </span>
                            </div>
                        </div>

                        <div className="mt-4 flex h-[126px] items-end justify-between gap-3 rounded-[18px] bg-[linear-gradient(180deg,#ffffff,#fcfbff)] px-2 py-2">
                            {speaking_practice.progress.chart.map((item) => (
                                <div key={item.label} className="flex flex-1 flex-col items-center gap-2">
                                    <div className="flex h-[100px] items-end gap-1">
                                        <div
                                            className="w-3 rounded-full bg-violet-500"
                                            style={{ height: `${(item.this_week / chartMax) * 100}%` }}
                                        />
                                        <div
                                            className="w-3 rounded-full bg-violet-200"
                                            style={{ height: `${(item.last_week / chartMax) * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-[11px] text-[var(--dashboard-muted)]">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

StudentStudyAssistant.layout = (page: React.ReactNode) => (
    <StudentLayout title="AI Speaking Agent">{page}</StudentLayout>
);

function SideCard({
    children,
    className = '',
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`rounded-[24px] border border-[var(--dashboard-line)] bg-white shadow-[0_14px_34px_rgba(15,23,42,0.06)] ${className}`}>
            {children}
        </div>
    );
}
