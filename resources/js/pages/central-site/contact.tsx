import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    FileText,
    Globe,
    Headphones,
    ShieldCheck,
} from 'lucide-react';
import { Reveal, TiltCard } from '@/components/central-site/motion-primitives';
import PageHeroBanner from '@/components/central-site/page-hero-banner';
import PremiumShell from '@/components/central-site/premium-shell';
import { contactChannels } from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';

const CHANNEL_ICONS = [Globe, ShieldCheck, FileText];

const ROLLOUT_STEPS = [
    'Review available plans and select your preferred academic theme',
    'Submit your school details and verify custom domain availability',
    'Our onboarding desk sets up DNS, SSL, and your isolated database',
];

export default function ContactPage(props: SharedCentralPageProps) {
    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Contact & Onboarding Desk — SchoolMS Platform"
            description="Request a school website, sign in to the admin console, or reach our onboarding desk for guided domain and DNS setup."
        >
            <PageHeroBanner
                kicker="Contact & Onboarding"
                titleLine1="Direct paths to launch"
                titleAccent="your school online."
                description="Whether you are launching a single school website or migrating a multi-campus trust, our onboarding desk helps you go live in 3–5 business days."
                primaryCta={{
                    label: 'Request Website',
                    href: '/school-website-request',
                }}
                secondaryCta={{
                    label: 'Admin Login',
                    href: '/admin/login',
                }}
                trustChips={[
                    'Guided DNS setup',
                    '3–5 business day launch',
                    'Rajasthan & Pan-India',
                ]}
                imageBase="campus-hero"
                imageAlt="Modern senior secondary school campus courtyard"
                badgeLabel="Onboarding Desk"
                badgeIcon={Headphones}
                telemetryLabel="Support & Rollout"
                telemetryMeta="Guided Setup"
                telemetrySteps={['Request', 'DNS + SSL', 'Live']}
            />

            {/* Contact Channels */}
            <section className="border-t border-[#ece9f4] bg-white py-16 md:py-20">
                <div className="ub-container">
                    <Reveal>
                        <div className="max-w-2xl">
                            <div className="ub-kicker">Action Hub</div>
                            <h2 className="ub-section-title mt-3">
                                Choose how you would like to get started.
                            </h2>
                        </div>
                    </Reveal>

                    <div className="mt-10 grid gap-5 md:grid-cols-3">
                        {contactChannels.map((channel, index) => {
                            const Icon =
                                CHANNEL_ICONS[index % CHANNEL_ICONS.length];

                            return (
                                <Reveal
                                    key={channel.title}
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
                                                {channel.title}
                                            </h3>
                                            <p className="ub-cap-depth-sm mt-2.5 text-[14.5px] leading-relaxed text-[#52525b]">
                                                {channel.body}
                                            </p>
                                            <div className="ub-cap-depth-sm mt-auto pt-6">
                                                <Link
                                                    href={channel.href}
                                                    className="ub-btn ub-btn-black !rounded-full"
                                                >
                                                    {channel.cta}
                                                    <ArrowRight className="size-4" />
                                                </Link>
                                            </div>
                                        </article>
                                    </TiltCard>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Recommended Flow + Guided Rollout */}
            <section className="ub-soft-band py-14 md:py-20">
                <div className="ub-container">
                    <div className="grid gap-8 lg:grid-cols-2">
                        <Reveal className="lg:h-full">
                            <div className="ub-testimonial-card h-full">
                                <div className="ub-kicker">
                                    Onboarding Timeline
                                </div>
                                <h2 className="ub-section-title mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    A simple path from enquiry to live domain.
                                </h2>
                                <div className="mt-7 grid gap-3.5">
                                    {ROLLOUT_STEPS.map((item, index) => (
                                        <div
                                            key={item}
                                            className="ub-step-card"
                                        >
                                            <div className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                                Step {index + 1}
                                            </div>
                                            <div className="mt-1.5 text-[14.5px] leading-relaxed font-medium text-[#18181b]">
                                                {item}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Reveal>

                        <Reveal delayMs={90} className="lg:h-full">
                            <div className="ub-dark-band flex h-full flex-col justify-between rounded-[24px] p-6 sm:p-8">
                                <div>
                                    <div className="ub-kicker ub-kicker-dark">
                                        Multi-Campus Trusts
                                    </div>
                                    <h2 className="ub-section-title ub-section-title-light mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                        Launching 3 or more schools together?
                                    </h2>
                                    <p className="mt-3.5 text-[15px] leading-relaxed text-[#c9c4d6]">
                                        Our team coordinates bulk domain
                                        mapping, unified trust billing, and
                                        dedicated training sessions for your
                                        principals and office staff.
                                    </p>
                                </div>

                                <div className="mt-7 rounded-2xl border border-white/12 bg-white/[0.06] p-5 text-[14px] leading-relaxed text-[#e4e1ed]">
                                    Ready to launch? Submit your school details
                                    and desired domain in under 2 minutes.
                                    <div className="mt-4">
                                        <Link
                                            href="/school-website-request"
                                            className="ub-btn ub-btn-brand !rounded-full"
                                        >
                                            Request Website
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}
