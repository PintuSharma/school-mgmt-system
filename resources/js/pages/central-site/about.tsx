import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Compass,
    Layers3,
    Rocket,
} from 'lucide-react';
import { Reveal, TiltCard } from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import { milestones, values } from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';

const VALUE_ICONS = [Rocket, Compass, Layers3];

export default function AboutPage(props: SharedCentralPageProps) {
    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="About SchoolMS — Built for Indian Schools & Trusts"
            description="SchoolMS is a multi-tenant rollout system, public website layer, and campus operations platform built for schools that need structure without losing identity."
        >
            {/* Hero */}
            <section className="ub-hero-canvas pt-10 pb-12 md:pt-14 md:pb-16">
                <div className="ub-container">
                    <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
                        <div>
                            <div className="ub-fade-enter ub-kicker mb-4">
                                About The Platform
                            </div>
                            <h1 className="ub-hero-title">
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner">
                                        Central control outside,
                                    </span>
                                </span>
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner ub-line-delay-1">
                                        <span className="text-[#6e00b3]">
                                            school identity inside.
                                        </span>
                                    </span>
                                </span>
                            </h1>
                            <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead mt-5 max-w-xl">
                                SchoolMS is not just a dashboard. It is a
                                rollout system, a public website layer, and an
                                operating surface for schools that need
                                structure without losing their own brand.
                            </p>
                            <div className="ub-fade-enter ub-fade-delay-2 mt-7 flex flex-wrap items-center gap-4">
                                <Link
                                    href="/school-website-request"
                                    className="ub-btn ub-btn-brand ub-btn-lg"
                                >
                                    Request Website
                                    <ArrowRight className="size-4" />
                                </Link>
                                <Link
                                    href="/modules"
                                    className="ub-underline-link"
                                >
                                    Explore modules
                                </Link>
                            </div>
                        </div>

                        <div className="ub-fade-enter ub-fade-delay-2 rounded-[22px] border border-[#e6e2ee] bg-white p-6 shadow-[0_24px_56px_-28px_rgba(110,0,179,0.18)] sm:p-8">
                            <div className="ub-kicker">Our Direction</div>
                            <h2 className="ub-card-title mt-3 text-[1.35rem]">
                                Built for real campus governance and trust.
                            </h2>
                            <p className="mt-3 text-[14.5px] leading-relaxed text-[#52525b]">
                                A superadmin can manage rollout, plans, domains,
                                communication, and growth from one place while
                                each school operates with its own domain, SSL,
                                and isolated database.
                            </p>
                            <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                {[
                                    'Isolated tenant databases',
                                    'Custom domain & SSL',
                                    'Admissions & notices',
                                    'Multi-campus ready',
                                ].map((point) => (
                                    <div
                                        key={point}
                                        className="flex items-center gap-2 rounded-xl border border-[#ece9f4] bg-[#faf9fc] px-3.5 py-2.5 text-[13px] font-medium text-[#18181b]"
                                    >
                                        <CheckCircle2 className="size-4 shrink-0 text-[#6e00b3]" />
                                        <span>{point}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Live Stats Band */}
            {props.stats.length > 0 ? (
                <section className="ub-gray-band py-12 md:py-14">
                    <div className="ub-container">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {props.stats.map((item, index) => (
                                <Reveal
                                    key={item.label}
                                    delayMs={index * 65}
                                    className="sm:h-full"
                                >
                                    <div className="ub-stat-card">
                                        <div className="ub-stat-badge w-fit">
                                            <span
                                                className="ub-stat-badge-dot"
                                                aria-hidden="true"
                                            />
                                            Live Metric
                                        </div>
                                        <div className="ub-stat-value mt-4 tabular-nums">
                                            {item.value}
                                        </div>
                                        <div className="mt-2 text-[13.5px] font-medium text-[#52525b]">
                                            {item.label}
                                        </div>
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>
            ) : null}

            {/* Core Values */}
            <section className="bg-white py-16 md:py-20">
                <div className="ub-container">
                    <Reveal>
                        <div className="max-w-2xl">
                            <div className="ub-kicker">Core Principles</div>
                            <h2 className="ub-section-title mt-3">
                                Designed for stability, clarity, and momentum.
                            </h2>
                        </div>
                    </Reveal>

                    <div className="mt-10 grid gap-5 md:grid-cols-3">
                        {values.map((item, index) => {
                            const Icon =
                                VALUE_ICONS[index % VALUE_ICONS.length];

                            return (
                                <Reveal
                                    key={item.title}
                                    delayMs={index * 70}
                                    className="md:h-full"
                                >
                                    <TiltCard
                                        maxTilt={6}
                                        glareOpacity={0.75}
                                        liftPx={-5}
                                        className="md:h-full"
                                    >
                                        <article className="ub-cap-card">
                                            <span
                                                className="ub-cap-icon-3d"
                                                aria-hidden="true"
                                            >
                                                <Icon className="size-6 stroke-[2]" />
                                            </span>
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

            {/* Milestones Dark Band */}
            <section className="ub-dark-band py-14 md:py-20">
                <div className="ub-container">
                    <Reveal>
                        <div className="max-w-2xl">
                            <div className="ub-kicker ub-kicker-dark">
                                Milestones
                            </div>
                            <h2 className="ub-section-title ub-section-title-light mt-3">
                                A clearer frontend built on real operational
                                strengths.
                            </h2>
                        </div>
                    </Reveal>

                    <div className="mt-10 grid gap-4 md:grid-cols-2">
                        {milestones.map((item, index) => (
                            <Reveal
                                key={item}
                                delayMs={index * 65}
                                className="md:h-full"
                            >
                                <div className="flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.04] p-6 backdrop-blur-md">
                                    <div className="text-[11px] font-bold tracking-[0.16em] text-[#d7a6ff] uppercase">
                                        Step{' '}
                                        {String(index + 1).padStart(2, '0')}
                                    </div>
                                    <div className="mt-3 font-[DM_Sans] text-lg font-semibold text-white">
                                        {item}
                                    </div>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}
