import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    MonitorPlay,
    PanelsTopLeft,
    ShieldEllipsis,
    Sparkles,
} from 'lucide-react';
import { Reveal, TiltCard } from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import {
    facilityCards,
    siteLinks,
} from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';

const FACILITY_ICONS = [MonitorPlay, PanelsTopLeft, ShieldEllipsis, Sparkles];

const VISUAL_HIGHLIGHTS = [
    'DM Sans & Inter typography for crisp product presence',
    'Consistent royal violet and charcoal surface hierarchy',
    'Mobile-first responsive grids and touch-friendly navigation',
    'Accessible contrast, reveal transitions, and fast page loads',
];

export default function FacilitiesPage(props: SharedCentralPageProps) {
    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Frontend Facilities — SchoolMS Platform"
            description="Public-facing capabilities that make the central SchoolMS platform feel trustworthy, modern, and effortless to navigate."
        >
            {/* Hero */}
            <section className="ub-hero-canvas pt-10 pb-12 md:pt-14 md:pb-16">
                <div className="ub-container">
                    <div className="max-w-3xl">
                        <div className="ub-fade-enter ub-kicker mb-4">
                            Frontend Facilities
                        </div>
                        <h1 className="ub-hero-title">
                            <span className="ub-line-mask">
                                <span className="ub-line-inner">
                                    Polish that matches the
                                </span>
                            </span>
                            <span className="ub-line-mask">
                                <span className="ub-line-inner ub-line-delay-1">
                                    <span className="text-[#6e00b3]">
                                        platform behind it.
                                    </span>
                                </span>
                            </span>
                        </h1>
                        <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead mt-5 max-w-2xl">
                            Public-facing capabilities that make the SchoolMS
                            central frontend feel trustworthy, modern, and
                            simple to explore across every device.
                        </p>
                        <div className="ub-fade-enter ub-fade-delay-2 mt-7 flex flex-wrap items-center gap-4">
                            <Link
                                href="/school-website-request"
                                className="ub-btn ub-btn-brand ub-btn-lg"
                            >
                                Request Website
                                <ArrowRight className="size-4" />
                            </Link>
                            <Link href="/contact" className="ub-underline-link">
                                Contact team
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Facility Cards */}
            <section className="border-t border-[#ece9f4] bg-white py-16 md:py-20">
                <div className="ub-container">
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {facilityCards.map((item, index) => {
                            const Icon =
                                FACILITY_ICONS[index % FACILITY_ICONS.length];

                            return (
                                <Reveal
                                    key={item.title}
                                    delayMs={index * 65}
                                    className="sm:h-full"
                                >
                                    <TiltCard
                                        maxTilt={6}
                                        glareOpacity={0.75}
                                        liftPx={-5}
                                        className="sm:h-full"
                                    >
                                        <article className="ub-cap-card">
                                            <span
                                                className="ub-cap-icon-3d"
                                                aria-hidden="true"
                                            >
                                                <Icon className="size-6 stroke-[2]" />
                                            </span>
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

            {/* Visual System + Navigation Overview */}
            <section className="ub-soft-band py-14 md:py-20">
                <div className="ub-container">
                    <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                        <Reveal className="lg:h-full">
                            <div className="ub-testimonial-card h-full">
                                <div className="ub-kicker">Visual System</div>
                                <h2 className="ub-section-title mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    Coordinated typography, contrast, and
                                    motion.
                                </h2>
                                <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                                    {VISUAL_HIGHLIGHTS.map((item) => (
                                        <div
                                            key={item}
                                            className="flex items-start gap-2.5 rounded-2xl border border-[#ece8f3] bg-[#faf9fc] p-4 text-[14px] leading-relaxed text-[#27272a]"
                                        >
                                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#6e00b3]" />
                                            <span>{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Reveal>

                        <Reveal delayMs={90} className="lg:h-full">
                            <div className="ub-dark-band h-full rounded-[24px] p-6 sm:p-8">
                                <div className="ub-kicker ub-kicker-dark">
                                    Navigation
                                </div>
                                <h2 className="ub-section-title ub-section-title-light mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    Every menu stands on its own page.
                                </h2>
                                <p className="mt-3 text-[14.5px] leading-relaxed text-[#c9c4d6]">
                                    Visitors can move page by page through the
                                    platform story without relying on one
                                    endless homepage.
                                </p>
                                <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                    {siteLinks.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className="flex items-center justify-between rounded-xl border border-white/12 bg-white/[0.06] px-3.5 py-2.5 text-[13.5px] font-medium text-white transition hover:border-[#d7a6ff]/40 hover:bg-white/[0.12]"
                                        >
                                            <span>{item.label}</span>
                                            <ArrowRight className="size-3.5 text-[#d7a6ff]" />
                                        </Link>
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
