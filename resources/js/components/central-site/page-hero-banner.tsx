import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { OptimizedPicture } from './motion-primitives';

type PageHeroBannerProps = {
    kicker: string;
    titleLine1: string;
    titleAccent: string;
    description: string;
    primaryCta?: {
        label: string;
        href: string;
    };
    secondaryCta?: {
        label: string;
        href: string;
    };
    trustChips?: string[];
    imageBase: string;
    imageAlt: string;
    badgeLabel: string;
    badgeIcon: LucideIcon;
    telemetryLabel: string;
    telemetryMeta: string;
    telemetrySteps: [string, string, string];
};

export default function PageHeroBanner({
    kicker,
    titleLine1,
    titleAccent,
    description,
    primaryCta,
    secondaryCta,
    trustChips,
    imageBase,
    imageAlt,
    badgeLabel,
    badgeIcon: BadgeIcon,
    telemetryLabel,
    telemetryMeta,
    telemetrySteps,
}: PageHeroBannerProps) {
    return (
        <section className="ub-hero-canvas pt-10 pb-12 md:pt-14 md:pb-16">
            <div className="ub-container">
                <div className="grid items-center gap-7 lg:grid-cols-[1.04fr_0.96fr] lg:gap-x-14 lg:gap-y-5">
                    {/* 1. Kicker + Heading */}
                    <div className="order-1 min-w-0 lg:col-start-1 lg:row-start-1 lg:self-end">
                        <div className="ub-fade-enter ub-kicker mb-4">
                            {kicker}
                        </div>
                        <h1 className="ub-hero-title">
                            <span className="ub-line-mask">
                                <span className="ub-line-inner">
                                    {titleLine1}
                                </span>
                            </span>
                            <span className="ub-line-mask">
                                <span className="ub-line-inner ub-line-delay-1">
                                    <span className="text-[#6e00b3]">
                                        {titleAccent}
                                    </span>
                                </span>
                            </span>
                        </h1>
                    </div>

                    {/* 2. Layered Banner Image Stage (below heading on mobile, right column on desktop) */}
                    <div className="ub-hero-stage order-2 min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                        <div className="ub-hero-plate" aria-hidden="true" />
                        <div className="ub-hero-curtain">
                            <OptimizedPicture
                                baseName={imageBase}
                                alt={imageAlt}
                                width={1152}
                                height={864}
                                sizes="(max-width: 1024px) 100vw, 48vw"
                                priority
                                className="size-full object-cover"
                            />
                        </div>

                        <div className="ub-hero-top-badge hidden items-center gap-2 sm:flex">
                            <BadgeIcon className="size-3.5 text-[#6e00b3]" />
                            <span>{badgeLabel}</span>
                        </div>

                        <div className="ub-hero-trip-card">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2.5">
                                    <span
                                        className="ub-live-dot"
                                        aria-hidden="true"
                                    />
                                    <span className="text-[11.5px] font-semibold tracking-[0.06em] text-white uppercase">
                                        {telemetryLabel}
                                    </span>
                                </div>
                                <span className="text-[12px] font-medium text-[#b8b3c4]">
                                    {telemetryMeta}
                                </span>
                            </div>
                            <div className="mt-3 flex items-center gap-2.5 text-[13px] font-medium text-white">
                                <span>{telemetrySteps[0]}</span>
                                <span
                                    className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-[#6e00b3] to-[#b14dff]"
                                    aria-hidden="true"
                                />
                                <span>{telemetrySteps[1]}</span>
                                <span
                                    className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-[#b14dff] to-[#05a357]"
                                    aria-hidden="true"
                                />
                                <span className="font-semibold text-[#3fd284]">
                                    {telemetrySteps[2]}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* 3. Description, CTAs, and Trust Chips */}
                    <div className="order-3 min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
                        <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead max-w-xl">
                            {description}
                        </p>

                        {primaryCta || secondaryCta ? (
                            <div className="ub-fade-enter ub-fade-delay-2 mt-7 flex flex-wrap items-center gap-4">
                                {primaryCta ? (
                                    <Link
                                        href={primaryCta.href}
                                        className="ub-btn ub-btn-brand ub-btn-lg"
                                    >
                                        {primaryCta.label}
                                        <ArrowRight className="size-4" />
                                    </Link>
                                ) : null}
                                {secondaryCta ? (
                                    <Link
                                        href={secondaryCta.href}
                                        className="ub-underline-link"
                                    >
                                        {secondaryCta.label}
                                    </Link>
                                ) : null}
                            </div>
                        ) : null}

                        {trustChips && trustChips.length > 0 ? (
                            <div className="ub-fade-enter ub-fade-delay-3 mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                                {trustChips.map((chip) => (
                                    <span key={chip} className="ub-trust-chip">
                                        <CheckCircle2
                                            className="size-3.5 text-[#6e00b3]"
                                            aria-hidden="true"
                                        />
                                        {chip}
                                    </span>
                                ))}
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </section>
    );
}
