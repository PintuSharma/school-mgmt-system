import {
    Building2,
    CheckCircle2,
    Compass,
    Layers3,
    Rocket,
    ShieldCheck,
} from 'lucide-react';
import React from 'react';
import { Reveal, TiltCard } from '@/components/central-site/motion-primitives';
import PageHeroBanner from '@/components/central-site/page-hero-banner';
import PremiumShell from '@/components/central-site/premium-shell';
import { milestones, values } from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';
import { ActiveSchoolsMap } from '@/components/school/active-schools-map';

type ActiveSchool = {
    id: string;
    name: string;
    domain: string | null;
    location: string | null;
    lat: number | null;
    lng: number | null;
    logo_url: string | null;
    website_url: string | null;
    created_at: string | null;
};

type MappableActiveSchool = ActiveSchool & {
    lat: number;
    lng: number;
    website_url: string;
};

type AboutPageProps = SharedCentralPageProps & {
    activeSchools?: ActiveSchool[];
};

function hasActiveSchoolMapEntry(
    school: ActiveSchool,
): school is MappableActiveSchool {
    return (
        school.lat !== null &&
        school.lng !== null &&
        typeof school.website_url === 'string' &&
        school.website_url.trim() !== ''
    );
}

const VALUE_ICONS = [ShieldCheck, Compass, Layers3];

export default function AboutPage({
    activeSchools = [],
    ...props
}: AboutPageProps) {
    const mappableActiveSchools = React.useMemo(
        () => activeSchools.filter(hasActiveSchoolMapEntry),
        [activeSchools],
    );

    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="About SchoolMS — Built for Indian Schools & Trusts"
            description="SchoolMS gives Indian schools and education trusts a custom-domain website, digital admissions, and an isolated campus database in days."
        >
            <PageHeroBanner
                kicker="About The Platform"
                titleLine1="Central control outside,"
                titleAccent="school identity inside."
                description="SchoolMS empowers education trusts and school directors to launch distinct, mobile-ready campus websites backed by unified governance and isolated databases."
                primaryCta={{
                    label: 'Request Website',
                    href: '/school-website-request',
                }}
                secondaryCta={{
                    label: 'Explore modules',
                    href: '/modules',
                }}
                trustChips={[
                    'CBSE · ICSE · RBSE',
                    'Isolated databases',
                    '3–5 day rollout',
                ]}
                imageBase="campus-leadership"
                imageAlt="Indian school principal and academic director reviewing campus operations"
                badgeLabel="Trust & Governance"
                badgeIcon={Building2}
                telemetryLabel="Multi-Campus Ready"
                telemetryMeta="100% Isolated"
                telemetrySteps={['Brand', 'Domain', 'Live']}
            />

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
                                Engineered for institutional trust and daily
                                speed.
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
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div className="max-w-2xl">
                                <div className="ub-kicker ub-kicker-dark">
                                    Platform Capabilities
                                </div>
                                <h2 className="ub-section-title ub-section-title-light mt-3">
                                    Everything required to run a modern school
                                    online.
                                </h2>
                            </div>
                            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold text-[#d7a6ff]">
                                <Rocket className="size-3.5" />
                                Built for India
                            </span>
                        </div>
                    </Reveal>

                    <div className="mt-10 grid gap-4 md:grid-cols-2">
                        {milestones.map((item, index) => (
                            <Reveal
                                key={item}
                                delayMs={index * 65}
                                className="md:h-full"
                            >
                                <div className="flex h-full items-start gap-4 rounded-2xl border border-white/12 bg-white/[0.045] p-6 backdrop-blur-md transition hover:border-[#d7a6ff]/40 hover:bg-white/[0.08]">
                                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#6e00b3]/60 text-[#e9d5ff]">
                                        <CheckCircle2 className="size-4.5" />
                                    </span>
                                    <div>
                                        <div className="text-[11px] font-bold tracking-[0.16em] text-[#d7a6ff] uppercase">
                                            Pillar{' '}
                                            {String(index + 1).padStart(2, '0')}
                                        </div>
                                        <div className="mt-1.5 font-[DM_Sans] text-[17px] font-semibold text-white">
                                            {item}
                                        </div>
                                    </div>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* Full-Viewport Active Schools Map */}
            <ActiveSchoolsMap
                schools={mappableActiveSchools}
                fullViewport
                ctaHref="/school-website-request"
                ctaLabel="Request School Website"
            />
        </PremiumShell>
    );
}
