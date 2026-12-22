import { Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    Bell,
    Building2,
    Check,
    CheckCircle2,
    Database,
    Globe,
    LayoutTemplate,
    Loader2,
    ShieldCheck,
    Zap,
} from 'lucide-react';
import * as React from 'react';
import {
    OptimizedPicture,
    Reveal,
} from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import type {
    BlogPreview,
    CentralHomePageProps,
    PlanPreview,
} from '@/components/central-site/site-types';
import TestimonialCarousel from '@/components/central-site/testimonial-carousel';
import WebsitePreviewShowcase from '@/components/central-site/website-preview-showcase';
import { useDomainCheck } from '@/hooks/use-domain-check';
import { cn } from '@/lib/utils';

const MARQUEE_ITEMS = [
    'Custom school domains',
    'Isolated tenant databases',
    'Admissions portals',
    'Digital notice boards',
    'CBSE · ICSE · State boards',
    'Role-based dashboards',
    'Fast mobile websites',
    'Zero coding required',
];

const SUGGESTION_TILES = [
    {
        icon: LayoutTemplate,
        title: 'School Website',
        description:
            'A bold, mobile-ready homepage built to earn parents’ trust from the first visit.',
        href: '/school-website-request',
        cta: 'Request',
    },
    {
        icon: Globe,
        title: 'Custom Domain',
        description:
            'Connect an existing domain or check a fresh school address in seconds.',
        href: '/school-website-request',
        cta: 'Check',
    },
    {
        icon: Database,
        title: 'Separate Database',
        description:
            'Every campus receives its own isolated database for student, fee, and staff data.',
        href: '/modules',
        cta: 'Details',
    },
    {
        icon: Bell,
        title: 'Notice Board',
        description:
            'Publish circulars, exam dates, holidays, and achievements without developer help.',
        href: '/modules',
        cta: 'Details',
    },
    {
        icon: ShieldCheck,
        title: 'Role Portals',
        description:
            'Keep superadmin oversight separate from principals, office staff, and students.',
        href: '/modules',
        cta: 'Details',
    },
    {
        icon: Building2,
        title: 'Multi-Campus',
        description:
            'Onboard and oversee an entire group of schools from one central platform.',
        href: '/pricing',
        cta: 'Plans',
    },
];

const BLOG_FALLBACK_BASES = [
    'campus-classroom',
    'story-desk',
    'campus-library',
];

export default function CentralHomePage(props: CentralHomePageProps) {
    const [schoolName, setSchoolName] = React.useState('');
    const [domainDraft, setDomainDraft] = React.useState('');
    const [domainToCheck, setDomainToCheck] = React.useState('');
    const {
        loading: checkingDomain,
        result: domainResult,
        checkedDomain,
    } = useDomainCheck(domainToCheck, 'new_domain');

    const normalizedDraft = domainDraft.trim().toLowerCase();
    const hasCurrentResult =
        domainResult !== null &&
        checkedDomain !== '' &&
        checkedDomain === domainToCheck.trim().toLowerCase();

    const handleRouteSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!normalizedDraft) {
            router.visit('/school-website-request');

            return;
        }

        if (normalizedDraft === domainToCheck && hasCurrentResult) {
            router.visit('/school-website-request');

            return;
        }

        setDomainToCheck(normalizedDraft);
    };

    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Launch your school anywhere on the web"
            description="Request a custom school website with its own domain, isolated tenant database, admissions flow, and modern campus portal on SchoolMS."
        >
            {/* Hero — Framed Split + Connected Route Form + Layered Campus Visual */}
            <section className="ub-hero-canvas pt-10 pb-12 md:pt-14 md:pb-14">
                <div className="ub-container">
                    <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
                        <div>
                            <div className="ub-fade-enter ub-kicker mb-5">
                                Multi-School Website Platform
                            </div>
                            <h1 className="ub-hero-title">
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner">
                                        Launch your
                                    </span>
                                </span>
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner ub-line-delay-1">
                                        school website
                                    </span>
                                </span>
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner ub-line-delay-2">
                                        with{' '}
                                        <span className="text-[#6e00b3]">
                                            SchoolMS.
                                        </span>
                                    </span>
                                </span>
                            </h1>

                            <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead mt-6 max-w-lg">
                                One platform for your custom domain, admissions
                                portal, digital notices, and isolated campus
                                database — ready for parents on every device.
                            </p>

                            {/* Connected Route Form */}
                            <form
                                onSubmit={handleRouteSubmit}
                                className="ub-fade-enter ub-fade-delay-2 mt-8 max-w-md"
                                aria-label="Request a school website"
                            >
                                <div className="ub-route-form">
                                    <span
                                        className="ub-route-track"
                                        aria-hidden="true"
                                    />

                                    <label
                                        htmlFor="hero-school-name"
                                        className="ub-route-field"
                                    >
                                        <span
                                            className="ub-route-marker"
                                            aria-hidden="true"
                                        >
                                            <span className="ub-dot" />
                                        </span>
                                        <input
                                            id="hero-school-name"
                                            type="text"
                                            value={schoolName}
                                            onChange={(event) =>
                                                setSchoolName(
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="School name"
                                            className="ub-route-input"
                                            autoComplete="organization"
                                        />
                                    </label>

                                    <label
                                        htmlFor="hero-domain-input"
                                        className="ub-route-field"
                                    >
                                        <span
                                            className="ub-route-marker"
                                            aria-hidden="true"
                                        >
                                            <span className="ub-square" />
                                        </span>
                                        <input
                                            id="hero-domain-input"
                                            type="text"
                                            value={domainDraft}
                                            onChange={(event) => {
                                                setDomainDraft(
                                                    event.target.value,
                                                );

                                                if (
                                                    event.target.value.trim() ===
                                                    ''
                                                ) {
                                                    setDomainToCheck('');
                                                }
                                            }}
                                            placeholder="Desired domain (e.g. sunrise.in)"
                                            className="ub-route-input"
                                            autoComplete="off"
                                            spellCheck={false}
                                        />
                                    </label>
                                </div>

                                {hasCurrentResult && domainResult ? (
                                    <DomainInlineFeedback
                                        result={domainResult}
                                    />
                                ) : null}

                                <div className="mt-6 flex flex-wrap items-center gap-5">
                                    <button
                                        id="hero-domain-submit-btn"
                                        type="submit"
                                        className="ub-btn ub-btn-brand ub-btn-lg"
                                    >
                                        {checkingDomain ? (
                                            <>
                                                <Loader2 className="size-4 animate-spin" />
                                                Checking…
                                            </>
                                        ) : normalizedDraft &&
                                          !hasCurrentResult ? (
                                            'Check domain'
                                        ) : (
                                            <>
                                                Request website
                                                <ArrowRight className="size-4" />
                                            </>
                                        )}
                                    </button>
                                    <Link
                                        id="hero-plans-link"
                                        href="/pricing"
                                        className="ub-underline-link"
                                    >
                                        See plans &amp; pricing
                                    </Link>
                                </div>

                                <div className="ub-fade-enter ub-fade-delay-3 mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                                    {[
                                        'CBSE · ICSE · RBSE',
                                        '3–5 day launch',
                                        'Isolated tenant DB',
                                    ].map((label) => (
                                        <span
                                            key={label}
                                            className="ub-trust-chip"
                                        >
                                            <CheckCircle2
                                                className="size-3.5 text-[#6e00b3]"
                                                aria-hidden="true"
                                            />
                                            {label}
                                        </span>
                                    ))}
                                </div>
                            </form>
                        </div>

                        {/* Layered Curtain-Reveal Campus Stage */}
                        <div className="ub-hero-stage">
                            <div className="ub-hero-plate" aria-hidden="true" />
                            <div className="ub-hero-curtain">
                                <OptimizedPicture
                                    baseName="campus-hero"
                                    alt="Modern senior secondary school campus courtyard"
                                    width={1152}
                                    height={864}
                                    sizes="(max-width: 1024px) 100vw, 48vw"
                                    priority
                                    className="size-full object-cover"
                                />
                            </div>

                            <div className="ub-hero-top-badge hidden items-center gap-2 sm:flex">
                                <Globe className="size-3.5 text-[#6e00b3]" />
                                <span>Custom Domain + SSL</span>
                            </div>

                            <div className="ub-hero-trip-card">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className="ub-live-dot"
                                            aria-hidden="true"
                                        />
                                        <span className="text-[12px] font-semibold tracking-[0.06em] text-white uppercase">
                                            Ready to provision
                                        </span>
                                    </div>
                                    <span className="text-[12px] font-medium text-[#b8b3c4]">
                                        3–5 days
                                    </span>
                                </div>
                                <div className="mt-3 flex items-center gap-2.5 text-[13.5px] font-medium text-white">
                                    <span>Domain</span>
                                    <span
                                        className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-[#6e00b3] to-[#b14dff]"
                                        aria-hidden="true"
                                    />
                                    <span>Database</span>
                                    <span
                                        className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-[#b14dff] to-[#05a357]"
                                        aria-hidden="true"
                                    />
                                    <span className="font-semibold text-[#3fd284]">
                                        Live
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Framed Inset Royal Violet Kinetic Marquee */}
            <div className="ub-marquee-wrap" aria-label="Platform capabilities">
                <div className="ub-container">
                    <div className="ub-marquee">
                        <div className="ub-marquee-track">
                            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
                                (item, index) => (
                                    <span
                                        key={`${item}-${index}`}
                                        className="inline-flex items-center gap-6 px-6 text-[13px] font-semibold tracking-[0.14em] text-white/95 uppercase"
                                    >
                                        <span>{item}</span>
                                        <span
                                            className="size-1.5 rounded-full bg-white/70"
                                            aria-hidden="true"
                                        />
                                    </span>
                                ),
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Suggestions Grid */}
            <section id="capabilities" className="bg-white py-16 md:py-24">
                <div className="ub-container">
                    <Reveal>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <div className="ub-kicker mb-3">
                                    Platform Capabilities
                                </div>
                                <h2 className="ub-section-title">
                                    Everything your campus needs
                                </h2>
                            </div>
                            <Link
                                href="/modules"
                                className="ub-underline-link w-fit"
                            >
                                Explore all modules
                            </Link>
                        </div>
                    </Reveal>

                    <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {SUGGESTION_TILES.map((tile, index) => {
                            const Icon = tile.icon;

                            return (
                                <Reveal
                                    key={tile.title}
                                    delayMs={(index % 3) * 70}
                                >
                                    <article className="ub-tile h-full">
                                        <div className="flex flex-1 flex-col justify-between gap-4">
                                            <div>
                                                <h3 className="ub-card-title">
                                                    {tile.title}
                                                </h3>
                                                <p className="mt-2.5 text-[14px] leading-relaxed text-[#555261]">
                                                    {tile.description}
                                                </p>
                                            </div>
                                            <Link
                                                href={tile.href}
                                                className="ub-btn ub-btn-white ub-btn-pill w-fit"
                                            >
                                                {tile.cta}
                                            </Link>
                                        </div>
                                        <span
                                            className="ub-tile-icon"
                                            aria-hidden="true"
                                        >
                                            <Icon className="size-7" />
                                        </span>
                                    </article>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Editorial Split 50/50 Band */}
            <section className="bg-white py-12 md:py-20">
                <div className="ub-container">
                    <div className="grid items-center gap-12 lg:grid-cols-[0.94fr_1.06fr] lg:gap-16">
                        <Reveal>
                            <div className="ub-kicker">
                                Centralized control, local identity
                            </div>
                            <h2 className="ub-section-title mt-4">
                                Run every school from one quiet command center.
                            </h2>
                            <p className="ub-body-lead mt-5 max-w-lg">
                                Give every school a distinctive public website
                                on its own domain while your operations team
                                governs plans, content, approvals, and tenant
                                databases cleanly behind the scenes.
                            </p>

                            <div className="mt-7 grid grid-cols-3 gap-3">
                                <div className="ub-mini-stat">
                                    <div className="ub-card-title text-[#6e00b3]">
                                        &lt; 5 days
                                    </div>
                                    <div className="mt-1 text-[12px] font-medium text-[#555261]">
                                        Avg. launch
                                    </div>
                                </div>
                                <div className="ub-mini-stat">
                                    <div className="ub-card-title">100%</div>
                                    <div className="mt-1 text-[12px] font-medium text-[#555261]">
                                        Isolated DB
                                    </div>
                                </div>
                                <div className="ub-mini-stat">
                                    <div className="ub-card-title">SSL</div>
                                    <div className="mt-1 text-[12px] font-medium text-[#555261]">
                                        Custom domain
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-5">
                                <Link
                                    href="/school-website-request"
                                    className="ub-btn ub-btn-black ub-btn-lg"
                                >
                                    Get started
                                    <ArrowRight className="size-4" />
                                </Link>
                                <Link
                                    href="/about"
                                    className="ub-underline-link"
                                >
                                    About the platform
                                </Link>
                            </div>
                        </Reveal>

                        <Reveal delayMs={100} className="ub-media-hover">
                            <div className="ub-media-frame aspect-[16/10]">
                                <OptimizedPicture
                                    baseName="campus-library"
                                    alt="Modern school library and study hall"
                                    width={1120}
                                    height={630}
                                    sizes="(max-width: 1024px) 100vw, 48vw"
                                    className="size-full object-cover"
                                />
                            </div>
                        </Reveal>
                    </div>
                </div>
            </section>

            {/* Selective Dark Band — Interactive Launch Simulator */}
            <section id="showcase" className="ub-dark-band py-20 md:py-24">
                <div className="ub-container">
                    <Reveal>
                        <div className="mb-10 max-w-2xl">
                            <div className="ub-kicker ub-kicker-dark">
                                Interactive Launch Simulator
                            </div>
                            <h2 className="ub-section-title ub-section-title-light mt-4">
                                Preview your school website before you request
                                it.
                            </h2>
                            <p className="mt-4 text-[16px] leading-relaxed text-[#b8b3c4]">
                                Switch pages and accent styles to experience how
                                your school appears to parents, students, and
                                prospective families.
                            </p>
                        </div>
                    </Reveal>

                    <Reveal delayMs={90}>
                        <WebsitePreviewShowcase />
                    </Reveal>
                </div>
            </section>

            {/* Platform Numbers Strip */}
            {props.stats.length > 0 ? (
                <section className="ub-gray-band">
                    <div className="ub-container">
                        <div className="ub-stats-grid">
                            {props.stats.map((item) => (
                                <div key={item.label} className="ub-stat-cell">
                                    <div className="ub-stat-value">
                                        {item.value}
                                    </div>
                                    <div className="mt-2.5 text-[13.5px] font-medium text-[#555261]">
                                        {item.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            ) : null}

            {/* Pricing Plans */}
            <section id="pricing" className="bg-white py-20 md:py-24">
                <div className="ub-container">
                    <Reveal>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div className="max-w-xl">
                                <div className="ub-kicker">Pricing</div>
                                <h2 className="ub-section-title mt-3">
                                    Simple plans built to grow with your school.
                                </h2>
                            </div>
                            <Link
                                href="/pricing"
                                className="ub-underline-link w-fit"
                            >
                                Compare all plans
                            </Link>
                        </div>
                    </Reveal>

                    <div
                        className={cn(
                            'mt-12 grid gap-6',
                            props.plans.length === 1
                                ? 'max-w-md grid-cols-1'
                                : props.plans.length === 2
                                  ? 'md:grid-cols-2'
                                  : 'lg:grid-cols-3',
                        )}
                    >
                        {props.plans.map((plan, index) => (
                            <Reveal key={plan.slug} delayMs={index * 80}>
                                <PlanCard
                                    plan={plan}
                                    featured={
                                        props.plans.length >= 2 && index === 1
                                    }
                                />
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* Airy Light Verified Testimonials */}
            {props.testimonials.length > 0 ? (
                <section className="ub-soft-band py-20 md:py-24">
                    <div className="ub-container">
                        <Reveal>
                            <TestimonialCarousel
                                testimonials={props.testimonials}
                                summary={props.testimonialSummary}
                            />
                        </Reveal>
                    </div>
                </section>
            ) : null}

            {/* Latest Journal */}
            {props.recentBlogs.length > 0 ? (
                <section id="blog" className="bg-white py-20 md:py-24">
                    <div className="ub-container">
                        <Reveal>
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                                <div className="max-w-xl">
                                    <div className="ub-kicker">Journal</div>
                                    <h2 className="ub-section-title mt-3">
                                        Latest platform stories.
                                    </h2>
                                </div>
                                <Link
                                    href="/blog"
                                    className="ub-underline-link w-fit"
                                >
                                    View all posts
                                </Link>
                            </div>
                        </Reveal>

                        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {props.recentBlogs
                                .slice(0, 3)
                                .map((post, index) => (
                                    <Reveal
                                        key={`${post.slug}-${index}`}
                                        delayMs={index * 80}
                                    >
                                        <BlogCard
                                            post={post}
                                            fallbackBase={
                                                BLOG_FALLBACK_BASES[
                                                    index %
                                                        BLOG_FALLBACK_BASES.length
                                                ]
                                            }
                                        />
                                    </Reveal>
                                ))}
                        </div>
                    </div>
                </section>
            ) : null}

            {/* Dual High-Impact Split Action Cards (#6E00B3 + #0A0A0D) */}
            <section className="bg-white pt-4 pb-20 md:pb-24">
                <div className="ub-container">
                    <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
                        <Link
                            id="mega-cta-request"
                            href="/school-website-request"
                            className="ub-mega-card ub-mega-card-brand"
                        >
                            <div>
                                <div className="text-[12px] font-semibold tracking-[0.1em] text-white/78 uppercase">
                                    For schools &amp; trusts
                                </div>
                                <div className="ub-mega-title mt-2">
                                    Request your school website
                                </div>
                            </div>
                            <span className="ub-mega-arrow">
                                <ArrowRight className="size-6 text-white" />
                            </span>
                        </Link>

                        <Link
                            id="mega-cta-login"
                            href="/admin/login"
                            className="ub-mega-card ub-mega-card-dark"
                        >
                            <div>
                                <div className="text-[12px] font-semibold tracking-[0.1em] text-white/65 uppercase">
                                    For platform operators
                                </div>
                                <div className="ub-mega-title mt-2">
                                    Open admin console
                                </div>
                            </div>
                            <span className="ub-mega-arrow">
                                <ArrowRight className="size-6 text-white" />
                            </span>
                        </Link>
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}

function DomainInlineFeedback({
    result,
}: {
    result: NonNullable<ReturnType<typeof useDomainCheck>['result']>;
}) {
    const isAvailable = result.available === true && !result.assigned_to_tenant;
    const isWarning =
        result.assigned_to_tenant ||
        result.status === 'registered' ||
        result.status === 'lookup_failed';

    return (
        <div
            className={cn(
                'ub-view-fade mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-3 text-[13px]',
                isAvailable
                    ? 'bg-[#e6f5ed] text-[#055a30]'
                    : isWarning
                      ? 'bg-[#fef3c7] text-[#92400e]'
                      : 'bg-[#f4f3f7] text-[#111111]',
            )}
            role="status"
            aria-live="polite"
        >
            <div className="flex min-w-0 items-center gap-2">
                {isAvailable ? (
                    <CheckCircle2 className="size-4 shrink-0 text-[#05a357]" />
                ) : (
                    <AlertCircle className="size-4 shrink-0 text-[#b45309]" />
                )}
                <span className="truncate font-medium">
                    <strong className="font-semibold">
                        {result.normalized_domain}
                    </strong>{' '}
                    — {result.message}
                </span>
            </div>
            <Link
                href="/school-website-request"
                className="shrink-0 font-semibold underline underline-offset-4"
            >
                Continue →
            </Link>
        </div>
    );
}

function PlanCard({
    plan,
    featured,
}: {
    plan: PlanPreview;
    featured: boolean;
}) {
    const displayFeatures =
        plan.features.length > 0
            ? plan.features
            : [
                  'Custom school domain setup',
                  'Dedicated tenant database',
                  'Admissions & notices portal',
                  'Role-based admin dashboard',
              ];

    return (
        <article className={cn('ub-plan-card', featured && 'is-featured')}>
            <div className="flex items-center justify-between gap-3">
                <h3
                    className={cn(
                        'ub-card-title',
                        featured && 'ub-card-title-light',
                    )}
                >
                    {plan.name}
                </h3>
                {featured ? (
                    <span className="rounded-full bg-[#6e00b3] px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-white uppercase">
                        Popular
                    </span>
                ) : null}
            </div>

            <div
                className={cn(
                    'ub-plan-price mt-5',
                    featured && 'ub-plan-price-light',
                )}
            >
                {plan.price}
            </div>

            <p
                className={cn(
                    'mt-3.5 text-[14.5px] leading-relaxed',
                    featured ? 'text-[#c2c2c2]' : 'text-[#555261]',
                )}
            >
                {plan.description}
            </p>

            <div
                className={cn(
                    'my-6 h-px',
                    featured ? 'bg-white/14' : 'bg-[#e2dfea]',
                )}
            />

            <ul className="flex flex-col gap-3 text-[14px]">
                {displayFeatures.map((feature) => (
                    <li
                        key={feature}
                        className={cn(
                            'flex items-start gap-2.5 leading-snug',
                            featured ? 'text-white/92' : 'text-[#111111]',
                        )}
                    >
                        <Check
                            className={cn(
                                'mt-0.5 size-4 shrink-0',
                                featured ? 'text-[#d7a6ff]' : 'text-[#6e00b3]',
                            )}
                            aria-hidden="true"
                        />
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>

            <div className="mt-auto pt-8">
                <div
                    className={cn(
                        'mb-4 flex items-center gap-2 text-[12.5px] font-medium',
                        featured ? 'text-[#b8b3c4]' : 'text-[#555261]',
                    )}
                >
                    <Zap className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>
                        {plan.autoProvision
                            ? 'Auto-provisioning on payment'
                            : 'Guided onboarding & setup'}
                    </span>
                </div>
                <Link
                    href="/school-website-request"
                    className={cn(
                        'ub-btn w-full justify-center',
                        featured ? 'ub-btn-brand' : 'ub-btn-black',
                    )}
                >
                    Request {plan.name}
                    <ArrowRight className="size-4" />
                </Link>
            </div>
        </article>
    );
}

function BlogCard({
    post,
    fallbackBase,
}: {
    post: BlogPreview;
    fallbackBase: string;
}) {
    return (
        <article className="ub-media-hover flex h-full flex-col">
            <div className="ub-media-frame aspect-[16/10]">
                {post.image ? (
                    <img
                        src={post.image}
                        alt={post.title}
                        width={960}
                        height={540}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                    />
                ) : (
                    <OptimizedPicture
                        baseName={fallbackBase}
                        alt={post.title}
                        width={960}
                        height={540}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="size-full object-cover"
                    />
                )}
            </div>
            <div className="mt-5 flex flex-1 flex-col">
                <div className="text-[12px] font-semibold tracking-[0.06em] text-[#555261] uppercase">
                    {post.category} · {post.date}
                </div>
                <h3 className="ub-blog-title mt-2.5">{post.title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#555261]">
                    {post.excerpt}
                </p>
                <div className="mt-auto pt-5">
                    <Link href="/blog" className="ub-underline-link text-sm">
                        Read article
                    </Link>
                </div>
            </div>
        </article>
    );
}
