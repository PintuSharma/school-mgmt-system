import CentralCard from '@/components/central-site/card';
import SiteLayout from '@/components/central-site/site-layout';
import { moduleCards } from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';

export default function ModulesPage(props: SharedCentralPageProps) {
    return (
        <SiteLayout
            currentPath={props.currentPath}
            eyebrow="Modules & Workflows"
            title="A module stack that speaks to operations, onboarding, visibility, and school growth."
            description="This page turns the platform into something easier to understand publicly, with enough structure to show how the superadmin layer, school websites, and rollout workflows connect."
        >
            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {moduleCards.map((item) => (
                        <CentralCard
                            key={item.title}
                            className="central-soft-card"
                        >
                            <h2 className="font-[Sora] text-xl font-semibold text-slate-950">
                                {item.title}
                            </h2>
                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                {item.description}
                            </p>
                        </CentralCard>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-8 md:px-6 md:py-12">
                <div className="grid gap-6 lg:grid-cols-[0.98fr_1.02fr]">
                    <CentralCard className="central-panel">
                        <div className="central-section-kicker">Operational flow</div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
                            The public site now explains the product in the order a real buyer thinks about it.
                        </h2>
                        <div className="mt-8 space-y-4">
                            {[
                                'Discover the platform and understand the multi-school model',
                                'Review modules, rollout readiness, and public website capabilities',
                                'Choose a plan and request the school website setup',
                                'Move from public trust into private admin action without friction',
                            ].map((step, index) => (
                                <div
                                    key={step}
                                    className="rounded-[26px] border border-white/70 bg-white/80 px-5 py-5"
                                >
                                    <div className="text-sm font-semibold tracking-[0.22em] text-orange-600 uppercase">
                                        Step {index + 1}
                                    </div>
                                    <div className="mt-3 text-base leading-7 text-slate-700">
                                        {step}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CentralCard>

                    <CentralCard className="central-panel bg-[linear-gradient(135deg,#eff6ff_0%,#fff7ed_55%,#f8fafc_100%)]">
                        <div className="central-section-kicker">Plan preview</div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
                            Active plans can now be surfaced inside a stronger presentation layer.
                        </h2>
                        <div className="mt-8 grid gap-4">
                            {props.plans.map((plan) => (
                                <div
                                    key={plan.slug}
                                    className="rounded-[26px] border border-white/80 bg-white/90 px-5 py-5 shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="font-[Sora] text-xl font-semibold text-slate-950">
                                                {plan.name}
                                            </div>
                                            <div className="mt-2 text-sm leading-7 text-slate-600">
                                                {plan.description}
                                            </div>
                                        </div>
                                        <div className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
                                            {plan.price}
                                        </div>
                                    </div>
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {plan.features.map((feature) => (
                                            <span key={feature} className="central-chip">
                                                {feature}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CentralCard>
                </div>
            </section>
        </SiteLayout>
    );
}
