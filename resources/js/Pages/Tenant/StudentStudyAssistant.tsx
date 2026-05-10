import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    BrainCircuit,
    CalendarClock,
    CheckCircle2,
    ClipboardList,
    MessageSquare,
    ScrollText,
    Sparkles,
    Trophy,
} from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import StudentLayout from '@/Layouts/StudentLayout';

type Props = {
    student: {
        name: string;
        first_name: string;
        class_name: string | null;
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
    routes,
}: Props) {
    const nextBestStep = library.available_content > 0 ? 'Open your lesson shelf and revise one topic before using AI answer support.' : 'Start with previous papers and ask your teacher to add more class lessons for guided revision.';

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[32px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_right,rgba(250,204,21,0.24),transparent_22%),linear-gradient(135deg,#0f172a_0%,#0f766e_46%,#0ea5e9_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(14,165,233,0.22)] sm:px-6 lg:px-7">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_320px] lg:items-end">
                    <div>
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            {assistant.class_band}
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            AI Study Assistant for {student.first_name}
                        </h1>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/82 sm:text-[15px]">
                            {assistant.headline}
                        </p>
                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                            <HeroFact label="Class" value={student.class_name || 'Not assigned'} />
                            <HeroFact label="Teacher" value={student.class_teacher || 'Not assigned'} />
                            <HeroFact label="AI access" value={ai_access.is_paid_unlocked ? 'Unlocked' : `${ai_access.remaining_free_answers} free left`} />
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] uppercase text-white/62">
                            <BrainCircuit className="size-4" />
                            Smart guidance
                        </div>
                        <p className="mt-3 text-sm leading-7 text-white/82">
                            {assistant.focus}
                        </p>
                        <div className="mt-5 rounded-[18px] border border-white/12 bg-black/10 px-4 py-4">
                            <div className="text-xs font-semibold text-white/70">Best next step</div>
                            <div className="mt-2 text-sm text-white">{nextBestStep}</div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard label="Lesson Library" value={library.available_content} helper="Approved class learning items available now." accent="bg-gradient-to-br from-sky-500 to-cyan-600" icon={BookOpen} />
                <MetricCard label="Paper Practice" value={library.paper_count} helper="Previous year papers available for your class." accent="bg-gradient-to-br from-amber-500 to-orange-600" icon={ScrollText} />
                <MetricCard label="Free AI Tries" value={ai_access.remaining_free_answers} helper={`Out of ${ai_access.free_answers_allowed} free AI answer generations.`} accent="bg-gradient-to-br from-violet-500 to-fuchsia-600" icon={Sparkles} />
                <MetricCard label="Progress Links" value={routes.marks ? 'Marks ready' : routes.exams ? 'Exam plan' : 'Study flow'} helper="Use marks or exam screens to decide what to revise next." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={Trophy} />
            </div>

            <DashboardSection
                title="Assistant Menu"
                subtitle="Quick actions that make sense for students from class 1 to 12, with room for both simple learning and exam-focused practice."
            >
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <ActionCard title="Open Lesson Shelf" detail="Watch lessons, revise notes, and strengthen topics one by one." href={routes.e_content} icon={BookOpen} />
                    <ActionCard title="Practice Previous Papers" detail="Use real questions and improve writing speed with AI-supported review." href={routes.recommended_paper} icon={ScrollText} />
                    <ActionCard title="Unlock Full AI Answers" detail="Move beyond the free limit if you want full paper-answer support anytime." href={routes.payment} icon={Sparkles} />
                    <ActionCard title="Ask For Help" detail="Use the school chat when a chapter, homework task, or revision plan feels stuck." href={routes.chat} icon={MessageSquare} />
                </div>
            </DashboardSection>

            <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
                <DashboardSection
                    title="Class-Wise Study Modes"
                    subtitle="The assistant shifts its tone and study pattern based on the student stage."
                >
                    <div className="grid gap-4">
                        {assistant.study_modes.map((mode) => (
                            <div key={mode.title} className="rounded-[24px] border border-[var(--dashboard-line)] bg-white px-5 py-5">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <div className="text-base font-semibold text-[var(--dashboard-heading)]">
                                            {mode.title}
                                        </div>
                                        <p className="mt-2 text-sm leading-7 text-[var(--dashboard-muted)]">
                                            {mode.detail}
                                        </p>
                                    </div>
                                    <div className="rounded-full bg-[var(--dashboard-chip)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-heading)]">
                                        {mode.badge}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Weekly Guidance"
                    subtitle="A simple pattern students can repeat without feeling overloaded."
                >
                    <div className="space-y-4">
                        {assistant.weekly_plan.map((step, index) => (
                            <div key={step.day} className="rounded-[24px] border border-[var(--dashboard-line)] bg-white px-5 py-5">
                                <div className="flex gap-4">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--dashboard-chip)] text-sm font-semibold text-[var(--dashboard-heading)]">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                            <CalendarClock className="size-4 text-sky-600" />
                                            {step.day}
                                        </div>
                                        <p className="mt-2 text-sm leading-7 text-[var(--dashboard-muted)]">
                                            {step.detail}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </DashboardSection>
            </div>

            <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                <DashboardSection
                    title="Prompt Ideas"
                    subtitle="Examples students can use when asking the assistant for structured help."
                >
                    <div className="space-y-3">
                        {assistant.prompts.map((prompt) => (
                            <div key={prompt} className="rounded-[20px] border border-[var(--dashboard-line)] bg-white px-4 py-4">
                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="mt-0.5 size-4 text-emerald-600" />
                                    <p className="text-sm leading-7 text-[var(--dashboard-heading)]">
                                        {prompt}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Revision Snapshot"
                    subtitle="A quick view of what is already available inside the school portal."
                >
                    <div className="space-y-4">
                        <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-5 py-5">
                            <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                                AI answer status
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                                <div className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    {ai_access.is_paid_unlocked ? 'Paid unlock active' : `${ai_access.remaining_free_answers} free tries left`}
                                </div>
                                {ai_access.preferred_answer_language ? (
                                    <div className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Last language: {ai_access.preferred_answer_language}
                                    </div>
                                ) : null}
                            </div>
                            {ai_access.last_answered_at ? (
                                <p className="mt-3 text-sm text-[var(--dashboard-muted)]">
                                    Last AI answer activity: {ai_access.last_answered_at}
                                </p>
                            ) : (
                                <p className="mt-3 text-sm text-[var(--dashboard-muted)]">
                                    No AI answer activity yet. A previous paper is the best place to begin.
                                </p>
                            )}
                        </div>

                        <div className="grid gap-3">
                            {library.subject_buckets.length > 0 ? (
                                library.subject_buckets.map((subject) => (
                                    <div key={subject.subject} className="rounded-[20px] border border-[var(--dashboard-line)] bg-white px-4 py-4">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {subject.subject}
                                                </div>
                                                <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                                    {subject.total} resources, {subject.videos} videos
                                                </div>
                                            </div>
                                            <Link href={routes.e_content} className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 no-underline">
                                                Open lessons
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-white px-4 py-4 text-sm text-[var(--dashboard-muted)]">
                                    Class-wise subject resources have not been uploaded yet.
                                </div>
                            )}
                        </div>

                        {library.recommended_paper ? (
                            <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,rgba(14,165,233,0.08),rgba(16,185,129,0.12))] px-5 py-5">
                                <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                                    <ClipboardList className="size-4 text-sky-600" />
                                    Recommended paper
                                </div>
                                <div className="mt-3 text-lg font-semibold text-[var(--dashboard-heading)]">
                                    {library.recommended_paper.title}
                                </div>
                                <p className="mt-2 text-sm leading-7 text-[var(--dashboard-muted)]">
                                    {library.recommended_paper.subject_name || 'General subject'} • {library.recommended_paper.exam_year}
                                </p>
                                <Link href={library.recommended_paper.show_url} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline">
                                    Start paper practice
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        ) : null}
                    </div>
                </DashboardSection>
            </div>
        </div>
    );
}

StudentStudyAssistant.layout = (page: React.ReactNode) => (
    <StudentLayout title="AI Study Assistant">{page}</StudentLayout>
);

function HeroFact({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[18px] border border-white/12 bg-black/10 px-4 py-4">
            <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/62">
                {label}
            </div>
            <div className="mt-2 text-sm font-semibold text-white">{value}</div>
        </div>
    );
}

function ActionCard({
    title,
    detail,
    href,
    icon: Icon,
}: {
    title: string;
    detail: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
}) {
    return (
        <Link
            href={href}
            className="rounded-[24px] border border-[var(--dashboard-line)] bg-white px-5 py-5 text-inherit no-underline transition hover:-translate-y-0.5"
        >
            <div className="flex size-12 items-center justify-center rounded-[18px] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]">
                <Icon className="size-5" />
            </div>
            <div className="mt-4 text-base font-semibold text-[var(--dashboard-heading)]">
                {title}
            </div>
            <p className="mt-2 text-sm leading-7 text-[var(--dashboard-muted)]">
                {detail}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-700">
                Open now
                <ArrowRight className="size-4" />
            </div>
        </Link>
    );
}
