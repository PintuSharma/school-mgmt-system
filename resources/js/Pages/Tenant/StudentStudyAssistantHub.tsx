import { Link } from '@inertiajs/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import React from 'react';
import StudentLayout from '@/Layouts/StudentLayout';
import { studyAssistantModuleCards } from './aiStudyAssistantModules';
import type { StudyAssistantModuleKey } from './aiStudyAssistantModules';

type Props = {
    student: {
        name: string;
        first_name: string;
        class_name: string;
        class_teacher: string | null;
    };
    routes: {
        dashboard: string;
        modules: Record<StudyAssistantModuleKey, string>;
    };
};

export default function StudentStudyAssistantHub({ student, routes }: Props) {
    return (
        <div className="space-y-5">
            <section className="overflow-hidden rounded-[34px] border border-sky-100 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.2),transparent_24%),radial-gradient(circle_at_top_right,rgba(20,184,166,0.18),transparent_22%),linear-gradient(135deg,#071a33,#0f2f4f_55%,#14532d_140%)] px-6 py-7 text-white shadow-[0_26px_70px_rgba(8,26,52,0.28)]">
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_360px]">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-100">
                            <Sparkles className="size-3.5" />
                            AI Study Assistant
                        </div>
                        <h1 className="mt-4 max-w-[720px] text-[30px] font-semibold leading-tight text-white md:text-[38px]">
                            Choose a practice room and let AI guide your next speaking session.
                        </h1>
                        <p className="mt-3 max-w-[680px] text-[15px] leading-7 text-slate-200">
                            {student.first_name || student.name}, your assistant is ready with role-based speaking, Q&amp;A, debate, interview, discussion, and translation tools.
                        </p>

                        <div className="mt-5 flex flex-wrap gap-3">
                            <div className="rounded-2xl border border-white/12 bg-white/8 px-4 py-3">
                                <div className="text-[11px] uppercase tracking-[0.18em] text-cyan-100">Student</div>
                                <div className="mt-1 text-[15px] font-semibold text-white">{student.name}</div>
                            </div>
                            <div className="rounded-2xl border border-white/12 bg-white/8 px-4 py-3">
                                <div className="text-[11px] uppercase tracking-[0.18em] text-cyan-100">Class</div>
                                <div className="mt-1 text-[15px] font-semibold text-white">{student.class_name}</div>
                            </div>
                            <div className="rounded-2xl border border-white/12 bg-white/8 px-4 py-3">
                                <div className="text-[11px] uppercase tracking-[0.18em] text-cyan-100">Teacher</div>
                                <div className="mt-1 text-[15px] font-semibold text-white">
                                    {student.class_teacher || 'Class mentor'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[28px] border border-white/12 bg-white/8 p-5 backdrop-blur">
                        <div className="text-[13px] font-semibold uppercase tracking-[0.18em] text-emerald-100">
                            Suggested Flow
                        </div>
                        <div className="mt-4 space-y-3">
                            {[
                                'Start with Speaking Practice for warm-up confidence.',
                                'Move to AI Q&A for question answering under pressure.',
                                'Use Debate, GD, and Interview pages for advanced communication drills.',
                            ].map((item) => (
                                <div key={item} className="rounded-2xl border border-white/10 bg-black/10 px-4 py-3 text-[14px] leading-6 text-slate-100">
                                    {item}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {studyAssistantModuleCards.map((card) => (
                    <Link
                        key={card.key}
                        href={routes.modules[card.key]}
                        className="group overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-white p-5 no-underline shadow-[0_18px_44px_rgba(15,23,42,0.06)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_24px_56px_rgba(15,23,42,0.1)]"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className={`flex size-14 items-center justify-center rounded-[20px] ${card.bgClassName}`}>
                                <card.icon className={`size-7 ${card.iconClassName}`} />
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
                                Open
                                <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                            </span>
                        </div>

                        <h2 className="mt-5 text-[22px] font-semibold text-[var(--dashboard-heading)]">
                            {card.title}
                        </h2>
                        <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--dashboard-muted)]">
                            {card.subtitle}
                        </p>
                        <p className="mt-4 text-[14px] leading-7 text-[var(--dashboard-muted)]">
                            {card.description}
                        </p>
                    </Link>
                ))}
            </section>
        </div>
    );
}

StudentStudyAssistantHub.layout = (page: React.ReactNode) => (
    <StudentLayout title="AI Study Assistant">{page}</StudentLayout>
);
