import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import React from 'react';
import StudentLayout from '@/Layouts/StudentLayout';
import { studyAssistantModuleCards } from './aiStudyAssistantModules';
import type { StudyAssistantModuleKey } from './aiStudyAssistantModules';

type Props = {
    routes: {
        modules: Record<StudyAssistantModuleKey, string>;
    };
};

export default function StudentStudyAssistantHub({ routes }: Props) {
    return (
        <div className="space-y-5">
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
