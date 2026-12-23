import {
    CheckCircle2,
    Database,
    Globe,
    Layers3,
    LayoutTemplate,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { Reveal, TiltCard } from '@/components/central-site/motion-primitives';
import PageHeroBanner from '@/components/central-site/page-hero-banner';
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
    'Select a plan tailored to your school size and campus count',
    'Verify your custom .in or .edu.in domain and pick a theme',
    'Our team provisions SSL, DNS, and your isolated database',
    'Publish notices, admissions, and academics from day one',
];

export default function ModulesPage(props: SharedCentralPageProps) {
    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Modules & Workflows — SchoolMS Platform"
            description="Explore the modular stack powering custom school websites, admissions enquiries, digital notice boards, and isolated tenant databases."
        >
            <PageHeroBanner
                kicker="Modules & Workflows"
                titleLine1="Connected modules for"
                titleAccent="modern campus ops."
                description="From public admissions websites and live notice boards to isolated tenant databases and role-based portals, every module works together out of the box."
                primaryCta={{
                    label: 'Request Website',
                    href: '/school-website-request',
                }}
                secondaryCta={{
                    label: 'View pricing',
                    href: '/pricing',
                }}
                trustChips={[
                    '6 core modules',
                    'Zero developer needed',
                    'Role-based access',
                ]}
                imageBase="campus-smart-class"
                imageAlt="Indian school students and teacher in a modern smart classroom"
                badgeLabel="Modular Architecture"
                badgeIcon={Layers3}
                telemetryLabel="Stack Ready"
                telemetryMeta="All Modules"
                telemetrySteps={['Website', 'Notices', 'Portal']}
            />

            {/* Module Cards */}
            <section className="border-t border-[#ece9f4] bg-white py-16 md:py-20">
                <div className="ub-container">
                    <Reveal>
                        <div className="max-w-2xl">
                            <div className="ub-kicker">Core Stack</div>
                            <h2 className="ub-section-title mt-3">
                                Purpose-built tools for school leadership and
                                staff.
                            </h2>
                        </div>
                    </Reveal>

                    <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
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
                                            <h3 className="ub-card-title ub-cap-depth-md mt-6">
                                                {item.title}
                                            </h3>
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
                                <div className="ub-kicker">Rollout Flow</div>
                                <h2 className="ub-section-title mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    From enquiry to live school portal in four
                                    steps.
                                </h2>
                                <div className="mt-7 grid gap-3.5">
                                    {OPERATIONAL_STEPS.map((step, index) => (
                                        <div
                                            key={step}
                                            className="ub-step-card"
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
                                    Active plans ready for your campus.
                                </h2>
                                <div className="mt-7 grid gap-4">
                                    {props.plans.map((plan) => (
                                        <div
                                            key={plan.slug}
                                            className="rounded-2xl border border-[#e6e2ee] bg-white p-5 shadow-sm transition hover:border-[#6e00b3]/30"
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
