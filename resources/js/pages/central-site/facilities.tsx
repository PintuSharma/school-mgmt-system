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
import PageHeroBanner from '@/components/central-site/page-hero-banner';
import PremiumShell from '@/components/central-site/premium-shell';
import {
    facilityCards,
    siteLinks,
} from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';

const FACILITY_ICONS = [MonitorPlay, PanelsTopLeft, ShieldEllipsis, Sparkles];

const DIGITAL_STANDARDS = [
    'Responsive mobile-first pages optimized for low-bandwidth networks',
    'Automated HTTPS/SSL certificates and guided DNS setup',
    'Curated academic themes with custom crest and color support',
    'Accessible typography, fast WebP imagery, and SEO-ready metadata',
];

export default function FacilitiesPage(props: SharedCentralPageProps) {
    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Digital Facilities — SchoolMS Platform"
            description="Every school website launched on SchoolMS includes mobile-first design, custom domain + SSL, theme personalization, and verified review showcases."
        >
            <PageHeroBanner
                kicker="Digital Facilities"
                titleLine1="Modern web standards"
                titleAccent="built into every campus."
                description="Give parents, students, and alumni a fast, trustworthy digital experience — with mobile responsiveness, SSL security, and effortless content updates included."
                primaryCta={{
                    label: 'Request Website',
                    href: '/school-website-request',
                }}
                secondaryCta={{
                    label: 'Contact team',
                    href: '/contact',
                }}
                trustChips={[
                    'Mobile-first design',
                    'Automated SSL',
                    'SEO-ready structure',
                ]}
                imageBase="campus-classroom"
                imageAlt="Modern school classroom with clean desks and natural light"
                badgeLabel="Mobile + SSL Ready"
                badgeIcon={Sparkles}
                telemetryLabel="Campus Standards"
                telemetryMeta="99.9% Uptime"
                telemetrySteps={['Design', 'Security', 'Speed']}
            />

            {/* Facility Cards */}
            <section className="border-t border-[#ece9f4] bg-white py-16 md:py-20">
                <div className="ub-container">
                    <Reveal>
                        <div className="max-w-2xl">
                            <div className="ub-kicker">Included Facilities</div>
                            <h2 className="ub-section-title mt-3">
                                Built for parents on mobile and principals at
                                the desk.
                            </h2>
                        </div>
                    </Reveal>

                    <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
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

            {/* Standards + Quick Navigation */}
            <section className="ub-soft-band py-14 md:py-20">
                <div className="ub-container">
                    <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                        <Reveal className="lg:h-full">
                            <div className="ub-testimonial-card h-full">
                                <div className="ub-kicker">
                                    Quality Benchmarks
                                </div>
                                <h2 className="ub-section-title mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    Performance, security, and clarity by
                                    default.
                                </h2>
                                <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                                    {DIGITAL_STANDARDS.map((item) => (
                                        <div
                                            key={item}
                                            className="ub-step-card flex items-start gap-2.5 text-[14px] leading-relaxed text-[#27272a]"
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
                                    Explore Platform
                                </div>
                                <h2 className="ub-section-title ub-section-title-light mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    Navigate every section of SchoolMS.
                                </h2>
                                <p className="mt-3 text-[14.5px] leading-relaxed text-[#c9c4d6]">
                                    Jump directly to pricing, modules, recent
                                    stories, or submit your school website
                                    request.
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
