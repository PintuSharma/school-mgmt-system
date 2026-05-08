import CentralCard from '@/components/central-site/card';
import SiteLayout from '@/components/central-site/site-layout';
import {
    milestones,
    values,
} from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';
import { Compass, Layers3, Rocket } from 'lucide-react';

export default function AboutPage(props: SharedCentralPageProps) {
    return (
        <SiteLayout
            currentPath={props.currentPath}
            eyebrow="About The Platform"
            title="Built to help one central team launch many distinct school experiences."
            description="School MS is not just a dashboard. It is a rollout system, a public website layer, and an operating surface for schools that need structure without losing identity."
        >
            <section className="mx-auto grid max-w-7xl gap-6 px-5 py-6 md:px-6 md:py-10 lg:grid-cols-[1.05fr_0.95fr]">
                <CentralCard className="central-panel">
                    <div className="central-section-kicker">Our direction</div>
                    <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
                        The goal is simple: central control outside, school personality inside.
                    </h2>
                    <p className="mt-4 text-base leading-8 text-slate-600">
                        The platform is designed so a superadmin can manage rollout, plans, domains, communication, and growth from one place while each school still feels like its own real institution online.
                    </p>
                    <p className="mt-4 text-base leading-8 text-slate-600">
                        That balance matters. Schools need trust, clarity, and a public identity. Central teams need repeatable systems. This frontend now explains both sides more clearly.
                    </p>
                </CentralCard>

                <div className="grid gap-4">
                    {props.stats.map((item) => (
                        <CentralCard
                            key={item.label}
                            className="central-soft-card"
                        >
                            <div className="font-[Sora] text-3xl font-semibold text-slate-950">
                                {item.value}
                            </div>
                            <div className="mt-2 text-sm leading-7 text-slate-500">
                                {item.label}
                            </div>
                        </CentralCard>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="grid gap-5 md:grid-cols-3">
                    {values.map((item, index) => (
                        <CentralCard
                            key={item.title}
                            className="central-soft-card"
                        >
                            <span className="inline-flex rounded-full bg-slate-950 p-3 text-white">
                                {index === 0 ? (
                                    <Rocket className="size-4" />
                                ) : index === 1 ? (
                                    <Compass className="size-4" />
                                ) : (
                                    <Layers3 className="size-4" />
                                )}
                            </span>
                            <h3 className="mt-5 font-[Sora] text-xl font-semibold text-slate-950">
                                {item.title}
                            </h3>
                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                {item.description}
                            </p>
                        </CentralCard>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-8 md:px-6 md:py-12">
                <CentralCard className="central-panel">
                    <div className="central-section-kicker">Milestones</div>
                    <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
                        A clearer frontend built on top of the platform’s real operational strengths.
                    </h2>
                    <div className="mt-8 grid gap-4 md:grid-cols-2">
                        {milestones.map((item, index) => (
                            <div
                                key={item}
                                className="rounded-[28px] border border-white/70 bg-white/80 px-6 py-6"
                            >
                                <div className="text-sm font-semibold tracking-[0.22em] text-orange-600 uppercase">
                                    Step {index + 1}
                                </div>
                                <div className="mt-3 font-[Sora] text-xl font-semibold text-slate-950">
                                    {item}
                                </div>
                            </div>
                        ))}
                    </div>
                </CentralCard>
            </section>
        </SiteLayout>
    );
}
