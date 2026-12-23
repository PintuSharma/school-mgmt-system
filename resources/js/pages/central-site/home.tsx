import { Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    Bell,
    Building2,
    Check,
    CheckCircle2,
    Database,
    FileText,
    Globe,
    Layers3,
    LayoutTemplate,
    Loader2,
    ShieldCheck,
    Sparkles,
    Zap,
} from 'lucide-react';
import * as React from 'react';
import {
    OptimizedPicture,
    Reveal,
    TiltCard,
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

const CAPABILITY_CARDS = [
    {
        icon: LayoutTemplate,
        badge: 'Public Site',
        title: 'Custom School Website',
        description:
            'Admissions pages, faculty profiles, galleries, and board results tailored to your school identity on mobile and desktop.',
        href: '/school-website-request',
        cta: 'Request website',
    },
    {
        icon: Globe,
        badge: 'DNS + SSL',
        title: 'Your Own Domain Name',
        description:
            'Connect your existing .in or .edu.in address or reserve a new domain with automatic SSL certificates included.',
        href: '/school-website-request',
        cta: 'Check domain',
    },
    {
        icon: Database,
        badge: 'Security',
        title: 'Isolated Tenant Database',
        description:
            'Every school stores students, staff, attendance, marks, and fee records inside its own strictly separated database.',
        href: '/modules',
        cta: 'Explore modules',
    },
    {
        icon: Bell,
        badge: 'Daily Ops',
        title: 'Live Notice Board',
        description:
            'Publish exam dates, holiday circulars, PDF schedules, and student achievements in seconds without developer help.',
        href: '/modules',
        cta: 'See workflow',
    },
    {
        icon: ShieldCheck,
        badge: 'Access',
        title: 'Role-Based Portals',
        description:
            'Keep principals, office accountants, class teachers, and parents inside clean dashboards matched to their role.',
        href: '/modules',
        cta: 'View roles',
    },
    {
        icon: Building2,
        badge: 'Multi-Campus',
        title: 'School Group Console',
        description:
            'Oversee multiple branches, domain mappings, plans, and onboarding approvals from one central superadmin view.',
        href: '/pricing',
        cta: 'Compare plans',
    },
];

const BLOG_FALLBACK_BASES = [
    'campus-classroom',
    'campus-library',
    'story-desk',
    'campus-hero',
];

const STAT_META = [
    { icon: Building2, badge: 'Live' },
    { icon: Globe, badge: 'SSL Ready' },
    { icon: FileText, badge: 'Published' },
    { icon: Layers3, badge: 'Active' },
];

function formatPlanPrice(rawPrice: string): {
    amount: string;
    isCustom: boolean;
} {
    const trimmed = rawPrice.trim();

    if (/^INR\s+/i.test(trimmed)) {
        return {
            amount: trimmed.replace(/^INR\s+/i, '₹'),
            isCustom: false,
        };
    }

    return {
        amount: trimmed,
        isCustom: /custom|quote/i.test(trimmed),
    };
}

function parseNumericStat(value: string): {
    target: number;
    suffix: string;
    isNumeric: boolean;
} {
    const match = value.trim().match(/^(\d[\d,]*)(.*)$/);

    if (!match) {
        return { target: 0, suffix: '', isNumeric: false };
    }

    return {
        target: Number.parseInt(match[1].replace(/,/g, ''), 10),
        suffix: match[2] ?? '',
        isNumeric: true,
    };
}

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

    const gridColsClass =
        props.plans.length === 1
            ? 'mx-auto max-w-md grid-cols-1'
            : props.plans.length === 2
              ? 'mx-auto max-w-4xl md:grid-cols-2'
              : 'lg:grid-cols-3';

    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Launch your school website on your own domain"
            description="SchoolMS gives Indian schools a custom domain website, online admissions, digital notices, and an isolated campus management database in days."
        >
            {/* Hero — Clean Split + Domain Checker + Campus Stage */}
            <section className="ub-hero-canvas pt-10 pb-12 md:pt-14 md:pb-16">
                <div className="ub-container">
                    <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
                        <div>
                            <div className="ub-fade-enter ub-kicker mb-5">
                                Built for Indian Schools &amp; Trusts
                            </div>
                            <h1 className="ub-hero-title">
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner">
                                        Your school,
                                    </span>
                                </span>
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner ub-line-delay-1">
                                        live on its own
                                    </span>
                                </span>
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner ub-line-delay-2">
                                        <span className="text-[#6e00b3]">
                                            domain &amp; portal.
                                        </span>
                                    </span>
                                </span>
                            </h1>

                            <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead mt-6 max-w-lg">
                                Launch a mobile-ready school website with
                                admissions, notice boards, board results, and an
                                isolated campus database — without hiring a
                                developer.
                            </p>

                            {/* Connected Domain Check Form */}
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
                                            placeholder="School or trust name"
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
                                            'Check availability'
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
                                        View pricing
                                    </Link>
                                </div>

                                <div className="ub-fade-enter ub-fade-delay-3 mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                                    {[
                                        'CBSE · ICSE · RBSE',
                                        '3–5 day launch',
                                        'Separate database',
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

                        {/* Layered Campus Stage */}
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

            {/* 3D Animated Capabilities Grid */}
            <section
                id="capabilities"
                className="border-t border-[#ece9f4] bg-white py-16 md:py-20"
            >
                <div className="ub-container">
                    <Reveal>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <div className="ub-kicker mb-3">
                                    Core Capabilities
                                </div>
                                <h2 className="ub-section-title">
                                    Everything a modern campus runs on.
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
                        {CAPABILITY_CARDS.map((card, index) => {
                            const Icon = card.icon;

                            return (
                                <Reveal
                                    key={card.title}
                                    delayMs={(index % 3) * 70}
                                    className="md:h-full"
                                >
                                    <TiltCard
                                        maxTilt={7}
                                        glareOpacity={0.9}
                                        liftPx={-6}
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
                                                    {card.badge}
                                                </span>
                                            </div>

                                            <h3 className="ub-card-title ub-cap-depth-md mt-6">
                                                {card.title}
                                            </h3>
                                            <p className="ub-cap-depth-sm mt-2.5 text-[14.5px] leading-relaxed text-[#52525b]">
                                                {card.description}
                                            </p>

                                            <div className="ub-cap-depth-sm mt-auto pt-6">
                                                <Link
                                                    href={card.href}
                                                    className="ub-cap-link"
                                                >
                                                    <span>{card.cta}</span>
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

            {/* Compact Animated Interactive Showcase */}
            <section id="showcase" className="ub-dark-band py-14 md:py-16">
                <div className="ub-container">
                    <Reveal>
                        <WebsitePreviewShowcase />
                    </Reveal>
                </div>
            </section>

            {/* Animated Stats Cards Band (ub-gray-band) */}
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
                                    <AnimatedStatCard
                                        value={item.value}
                                        label={item.label}
                                        index={index}
                                    />
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>
            ) : null}

            {/* Fixed Pricing Section */}
            <section id="pricing" className="bg-white py-16 md:py-20">
                <div className="ub-container">
                    <Reveal>
                        <div className="mx-auto max-w-2xl text-center">
                            <div className="ub-kicker justify-center">
                                Transparent Pricing
                            </div>
                            <h2 className="ub-section-title mt-3">
                                Straightforward plans for every campus.
                            </h2>
                            <p className="ub-body-lead mx-auto mt-3.5 max-w-xl">
                                Every plan includes your custom domain setup,
                                SSL security, and an isolated database for your
                                school records.
                            </p>
                        </div>
                    </Reveal>

                    <div className={cn('mt-12 grid gap-6', gridColsClass)}>
                        {props.plans.map((plan, index) => {
                            const featured =
                                props.plans.length === 3
                                    ? index === 1
                                    : props.plans.length === 2 && index === 1;

                            return (
                                <Reveal
                                    key={plan.slug}
                                    delayMs={index * 80}
                                    className="lg:h-full"
                                >
                                    <PlanCard plan={plan} featured={featured} />
                                </Reveal>
                            );
                        })}
                    </div>

                    <Reveal delayMs={140}>
                        <div className="mx-auto mt-8 flex max-w-4xl flex-col items-start justify-between gap-4 rounded-2xl border border-[#e4e0ec] bg-[#f8f6fc] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                            <div className="text-[14px] text-[#3f3b4c]">
                                <strong className="font-semibold text-[#0a0a0d]">
                                    Managing 3+ campuses under one trust?
                                </strong>{' '}
                                Get unified billing, priority rollout, and
                                custom onboarding support.
                            </div>
                            <Link
                                href="/pricing"
                                className="ub-underline-link shrink-0 text-[14px]"
                            >
                                Compare full details
                            </Link>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Verified School Voices */}
            {props.testimonials.length > 0 ? (
                <section className="ub-soft-band py-14 md:py-20">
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

            {/* Latest Platform Stories (Guaranteed Default Campus Imagery) */}
            {props.recentBlogs.length > 0 ? (
                <section id="blog" className="bg-white py-16 md:py-20">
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
                                    View all articles
                                </Link>
                            </div>
                        </Reveal>

                        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {props.recentBlogs
                                .slice(0, 3)
                                .map((post, index) => (
                                    <Reveal
                                        key={`${post.slug}-${index}`}
                                        delayMs={index * 75}
                                        className="md:h-full"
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
        </PremiumShell>
    );
}

function AnimatedStatCard({
    value,
    label,
    index,
}: {
    value: string;
    label: string;
    index: number;
}) {
    const meta = STAT_META[index % STAT_META.length];
    const Icon = meta.icon;
    const parsed = React.useMemo(() => parseNumericStat(value), [value]);
    const ref = React.useRef<HTMLDivElement | null>(null);
    const [displayCount, setDisplayCount] = React.useState(
        parsed.isNumeric ? 0 : null,
    );

    React.useEffect(() => {
        if (!parsed.isNumeric) {
            return;
        }

        const node = ref.current;

        if (!node) {
            return;
        }

        if (
            typeof IntersectionObserver === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setDisplayCount(parsed.target);

            return;
        }

        let rafId = 0;
        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) {
                    return;
                }

                observer.disconnect();
                const duration = 900;
                const start = performance.now();

                const tick = (now: number) => {
                    const progress = Math.min(1, (now - start) / duration);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    setDisplayCount(Math.round(parsed.target * eased));

                    if (progress < 1) {
                        rafId = window.requestAnimationFrame(tick);
                    }
                };

                rafId = window.requestAnimationFrame(tick);
            },
            { threshold: 0.25 },
        );

        observer.observe(node);

        return () => {
            observer.disconnect();

            if (rafId) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, [parsed]);

    const renderedValue = parsed.isNumeric
        ? `${(displayCount ?? parsed.target).toLocaleString('en-IN')}${parsed.suffix}`
        : value;

    return (
        <div ref={ref} className="ub-stat-card">
            <div className="flex items-center justify-between gap-3">
                <span className="ub-stat-icon" aria-hidden="true">
                    <Icon className="size-[19px] stroke-[2.1]" />
                </span>
                <span className="ub-stat-badge">
                    <span className="ub-stat-badge-dot" aria-hidden="true" />
                    {meta.badge}
                </span>
            </div>
            <div className="ub-stat-value mt-5 tabular-nums">
                {renderedValue}
            </div>
            <div className="mt-2 text-[13.5px] font-medium text-[#52525b]">
                {label}
            </div>
        </div>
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
                  'Custom school domain & SSL setup',
                  'Isolated tenant database',
                  'Admissions & notice board portal',
                  'Role-based school dashboard',
              ];

    const formatted = formatPlanPrice(plan.price);

    return (
        <article className={cn('ub-plan-card', featured && 'is-featured')}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3
                        className={cn(
                            'ub-card-title',
                            featured && 'ub-card-title-light',
                        )}
                    >
                        {plan.name}
                    </h3>
                    <div
                        className={cn(
                            'mt-1 text-[12px] font-medium',
                            featured ? 'text-[#b8b3c4]' : 'text-[#6c6778]',
                        )}
                    >
                        {plan.autoProvision
                            ? 'Automated setup ready'
                            : 'Guided onboarding'}
                    </div>
                </div>
                {featured ? (
                    <span className="ub-plan-ribbon shrink-0">
                        <Sparkles className="size-3" />
                        Popular
                    </span>
                ) : null}
            </div>

            <div className="mt-6 flex items-baseline gap-2">
                <span
                    className={cn(
                        'ub-plan-price tabular-nums',
                        featured && 'ub-plan-price-light',
                    )}
                >
                    {formatted.amount}
                </span>
                {!formatted.isCustom ? (
                    <span
                        className={cn(
                            'text-[13px] font-medium',
                            featured ? 'text-[#b8b3c4]' : 'text-[#6c6778]',
                        )}
                    >
                        / plan
                    </span>
                ) : null}
            </div>

            <p
                className={cn(
                    'mt-3.5 text-[14.5px] leading-relaxed',
                    featured ? 'text-[#c9c4d6]' : 'text-[#52525b]',
                )}
            >
                {plan.description}
            </p>

            <div
                className={cn(
                    'my-6 h-px',
                    featured ? 'bg-white/14' : 'bg-[#e4e0ec]',
                )}
            />

            <ul className="flex flex-col gap-3.5 text-[14px]">
                {displayFeatures.map((feature) => (
                    <li
                        key={feature}
                        className={cn(
                            'flex items-start gap-2.5 leading-snug',
                            featured ? 'text-white/92' : 'text-[#18181b]',
                        )}
                    >
                        <span
                            className={cn(
                                'mt-0.5 inline-flex size-4.5 shrink-0 items-center justify-center rounded-full',
                                featured
                                    ? 'bg-[#6e00b3]/60 text-[#e9d5ff]'
                                    : 'bg-[#f3eafa] text-[#6e00b3]',
                            )}
                            aria-hidden="true"
                        >
                            <Check className="size-3 stroke-[2.6]" />
                        </span>
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>

            <div className="mt-auto pt-8">
                <div
                    className={cn(
                        'mb-4 flex items-center gap-2 text-[12.5px] font-medium',
                        featured ? 'text-[#c4b5fd]' : 'text-[#52525b]',
                    )}
                >
                    <Zap className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>
                        {plan.autoProvision
                            ? 'Auto-provisioning on payment'
                            : 'Dedicated rollout specialist'}
                    </span>
                </div>
                <Link
                    href="/school-website-request"
                    className={cn(
                        'ub-btn w-full justify-center !rounded-full',
                        featured ? 'ub-btn-brand' : 'ub-btn-black',
                    )}
                >
                    Choose {plan.name}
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
    const [imageFailed, setImageFailed] = React.useState(false);
    const cleanedImage = post.image?.trim() ?? '';
    const showRemoteImage = cleanedImage !== '' && !imageFailed;

    return (
        <article className="ub-story-card ub-media-hover">
            <div className="ub-media-frame aspect-[16/10] rounded-none shadow-none">
                {showRemoteImage ? (
                    <img
                        src={cleanedImage}
                        alt={post.title}
                        width={960}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        onError={() => setImageFailed(true)}
                        className="size-full object-cover"
                    />
                ) : (
                    <OptimizedPicture
                        baseName={fallbackBase}
                        alt={post.title}
                        width={960}
                        height={600}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="size-full object-cover"
                    />
                )}
                <span className="absolute top-3.5 left-3.5 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-white uppercase backdrop-blur-md">
                    {post.category}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="text-[12px] font-medium text-[#6c6778]">
                    {post.date}
                    {post.author ? ` · ${post.author}` : ''}
                </div>
                <h3 className="ub-blog-title mt-2.5 line-clamp-2">
                    {post.title}
                </h3>
                <p className="mt-2.5 line-clamp-3 text-[14px] leading-relaxed text-[#52525b]">
                    {post.excerpt}
                </p>
                <div className="mt-auto pt-5">
                    <Link
                        href="/blog"
                        className="ub-cap-link text-[13.5px] text-[#0a0a0d] hover:text-[#6e00b3]"
                    >
                        <span>Read story</span>
                        <ArrowRight className="size-3.5" />
                    </Link>
                </div>
            </div>
        </article>
    );
}
