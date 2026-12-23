import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Database,
    Globe,
    Layers3,
    LayoutTemplate,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { Reveal, TiltCard } from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import { moduleCards } from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';

const MODULE_ICONS = [
    Database,
    LayoutTemplate,
    Sparkles,
    Globe,
    ShieldCheck,
    Layers3,
];

const OPERATIONAL_STEPS = [
    'Discover the platform and understand the multi-school model',
    'Review modules, rollout readiness, and public website capabilities',
    'Choose a plan and request the school website setup',
    'Move from public trust into private admin action without friction',
];

export default function ModulesPage(props: SharedCentralPageProps) {
    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Modules & Workflows — SchoolMS Platform"
            description="A module stack that speaks to operations, onboarding, visibility, and school growth across your entire campus network."
        >
            {/* Hero */}
            <section className="ub-hero-canvas pt-10 pb-12 md:pt-14 md:pb-16">
                <div className="ub-container">
                    <div className="max-w-3xl">
                        <div className="ub-fade-enter ub-kicker mb-4">
                            Modules &amp; Workflows
                        </div>
                        <h1 className="ub-hero-title">
                            <span className="ub-line-mask">
                                <span className="ub-line-inner">
                                    A module stack built for
                                </span>
                            </span>
                            <span className="ub-line-mask">
                                <span className="ub-line-inner ub-line-delay-1">
                                    <span className="text-[#6e00b3]">
                                        operations &amp; growth.
                                    </span>
                                </span>
                            </span>
                        </h1>
                        <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead mt-5 max-w-2xl">
                            See how the superadmin layer, public school
                            websites, and isolated campus rollout workflows
                            connect from day one.
                        </p>
                        <div className="ub-fade-enter ub-fade-delay-2 mt-7 flex flex-wrap items-center gap-4">
                            <Link
                                href="/school-website-request"
                                className="ub-btn ub-btn-brand ub-btn-lg"
                            >
                                Request Website
                                <ArrowRight className="size-4" />
                            </Link>
                            <Link href="/pricing" className="ub-underline-link">
                                View pricing
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Module Cards */}
            <section className="border-t border-[#ece9f4] bg-white py-16 md:py-20">
                <div className="ub-container">
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {moduleCards.map((item, index) => {
                            const Icon =
                                MODULE_ICONS[index % MODULE_ICONS.length];

                            return (
                                <Reveal
                                    key={item.title}
                                    delayMs={(index % 3) * 70}
                                    className="md:h-full"
                                >
                                    <TiltCard
                                        maxTilt={6}
                                        glareOpacity={0.75}
                                        liftPx={-5}
                                        className="md:h-full"
                                    >
                                        <article className="ub-cap-card">
                                            <div className="flex items-start justify-between gap-4">
                                                <span
                                                    className="ub-cap-icon-3d"
                                                    aria-hidden="true"
                                                >
                                                    <Icon className="size-6 stroke-[2]" />
                                                </span>
                                                <span className="ub-cap-badge ub-cap-depth-sm">
                                                    Module{' '}
                                                    {String(index + 1).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </span>
                                            </div>
                                            <h2 className="ub-card-title ub-cap-depth-md mt-6">
                                                {item.title}
                                            </h2>
                                            <p className="ub-cap-depth-sm mt-2.5 text-[14.5px] leading-relaxed text-[#52525b]">
                                                {item.description}
                                            </p>
                                        </article>
                                    </TiltCard>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Operational Flow & Plan Preview */}
            <section className="ub-soft-band py-14 md:py-20">
                <div className="ub-container">
                    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
                        <Reveal className="lg:h-full">
                            <div className="ub-testimonial-card h-full">
                                <div className="ub-kicker">
                                    Operational Flow
                                </div>
                                <h2 className="ub-section-title mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    Explained in the order a school thinks about
                                    it.
                                </h2>
                                <div className="mt-7 grid gap-3.5">
                                    {OPERATIONAL_STEPS.map((step, index) => (
                                        <div
                                            key={step}
                                            className="rounded-2xl border border-[#ece8f3] bg-[#faf9fc] p-4 sm:p-5"
                                        >
                                            <div className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                                Step {index + 1}
                                            </div>
                                            <div className="mt-1.5 text-[14.5px] leading-relaxed font-medium text-[#18181b]">
                                                {step}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Reveal>

                        <Reveal delayMs={90} className="lg:h-full">
                            <div className="ub-testimonial-card h-full">
                                <div className="ub-kicker">Plan Preview</div>
                                <h2 className="ub-section-title mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    Active plans ready for rollout.
                                </h2>
                                <div className="mt-7 grid gap-4">
                                    {props.plans.map((plan) => (
                                        <div
                                            key={plan.slug}
                                            className="rounded-2xl border border-[#e6e2ee] bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <h3 className="ub-card-title">
                                                        {plan.name}
                                                    </h3>
                                                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#52525b]">
                                                        {plan.description}
                                                    </p>
                                                </div>
                                                <span className="shrink-0 rounded-full bg-[#0a0a0d] px-3.5 py-1.5 text-[13px] font-semibold text-white">
                                                    {plan.price}
                                                </span>
                                            </div>
                                            {plan.features.length > 0 ? (
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    {plan.features.map(
                                                        (feature) => (
                                                            <span
                                                                key={feature}
                                                                className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e2ee] bg-[#faf9fc] px-3 py-1 text-[12px] font-medium text-[#3f3b4c]"
                                                            >
                                                                <CheckCircle2 className="size-3 text-[#6e00b3]" />
                                                                {feature}
                                                            </span>
                                                        ),
                                                    )}
                                                </div>
                                            ) : null}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}
