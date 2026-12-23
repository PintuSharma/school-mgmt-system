import { Link } from '@inertiajs/react';
import { ArrowRight, FileText, Globe, ShieldCheck } from 'lucide-react';
import { Reveal, TiltCard } from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import { contactChannels } from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';

const CHANNEL_ICONS = [Globe, ShieldCheck, FileText];

const ROLLOUT_STEPS = [
    'Review the platform pages and module overview',
    'Open the school website request form with the preferred domain and plan',
    'Move into superadmin operations after onboarding begins',
];

export default function ContactPage(props: SharedCentralPageProps) {
    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Contact & Next Steps — SchoolMS Platform"
            description="Request a school website, open superadmin access, or review platform updates from one clear action hub."
        >
            {/* Hero */}
            <section className="ub-hero-canvas pt-10 pb-12 md:pt-14 md:pb-16">
                <div className="ub-container">
                    <div className="max-w-3xl">
                        <div className="ub-fade-enter ub-kicker mb-4">
                            Contact &amp; Next Steps
                        </div>
                        <h1 className="ub-hero-title">
                            <span className="ub-line-mask">
                                <span className="ub-line-inner">
                                    Give schools a clearer
                                </span>
                            </span>
                            <span className="ub-line-mask">
                                <span className="ub-line-inner ub-line-delay-1">
                                    <span className="text-[#6e00b3]">
                                        path into the platform.
                                    </span>
                                </span>
                            </span>
                        </h1>
                        <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead mt-5 max-w-2xl">
                            Request a custom school website, open superadmin
                            access, or review platform updates without hunting
                            through multiple menus.
                        </p>
                    </div>
                </div>
            </section>

            {/* Contact Channels */}
            <section className="border-t border-[#ece9f4] bg-white py-16 md:py-20">
                <div className="ub-container">
                    <div className="grid gap-5 md:grid-cols-3">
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
                                            <h2 className="ub-card-title ub-cap-depth-md mt-6">
                                                {channel.title}
                                            </h2>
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

            {/* Recommended Flow + Why This Page Exists */}
            <section className="ub-soft-band py-14 md:py-20">
                <div className="ub-container">
                    <div className="grid gap-8 lg:grid-cols-2">
                        <Reveal className="lg:h-full">
                            <div className="ub-testimonial-card h-full">
                                <div className="ub-kicker">
                                    Recommended Flow
                                </div>
                                <h2 className="ub-section-title mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    A simple path from interest to rollout.
                                </h2>
                                <div className="mt-7 grid gap-3.5">
                                    {ROLLOUT_STEPS.map((item, index) => (
                                        <div
                                            key={item}
                                            className="rounded-2xl border border-[#ece8f3] bg-[#faf9fc] p-4 sm:p-5"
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
                                        Why This Page Exists
                                    </div>
                                    <h2 className="ub-section-title ub-section-title-light mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                        Not every visitor starts on the
                                        homepage.
                                    </h2>
                                    <p className="mt-3.5 text-[15px] leading-relaxed text-[#c9c4d6]">
                                        A dedicated contact hub helps the
                                        platform behave like a complete product
                                        website for principals, trusts, and
                                        partners arriving from referrals or
                                        direct outreach.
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
