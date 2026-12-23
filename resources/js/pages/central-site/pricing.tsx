import { Link } from '@inertiajs/react';
import { ArrowRight, Check, CreditCard, Sparkles, Zap } from 'lucide-react';
import { Reveal } from '@/components/central-site/motion-primitives';
import PageHeroBanner from '@/components/central-site/page-hero-banner';
import PremiumShell from '@/components/central-site/premium-shell';
import type {
    PlanPreview,
    SharedCentralPageProps,
} from '@/components/central-site/site-types';
import { cn } from '@/lib/utils';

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

export default function PricingPage(props: SharedCentralPageProps) {
    const gridColsClass =
        props.plans.length === 1
            ? 'mx-auto max-w-md grid-cols-1'
            : props.plans.length === 2
              ? 'mx-auto max-w-4xl md:grid-cols-2'
              : 'lg:grid-cols-3';

    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Pricing & Rollout — SchoolMS Platform"
            description="Straightforward plans for every school campus, with custom domain setup, SSL security, and an isolated database included."
        >
            <PageHeroBanner
                kicker="Pricing & Rollout"
                titleLine1="Straightforward plans for"
                titleAccent="every school campus."
                description="Choose the rollout pace that fits your school or education trust. Every plan includes custom domain setup, automated SSL, and an isolated database."
                primaryCta={{
                    label: 'Start Website Request',
                    href: '/school-website-request',
                }}
                secondaryCta={{
                    label: 'Talk to the team',
                    href: '/contact',
                }}
                trustChips={[
                    'No hidden setup fees',
                    'Custom domain + SSL',
                    'Isolated tenant DB',
                ]}
                imageBase="campus-library"
                imageAlt="Modern school library and study commons"
                badgeLabel="Transparent Pricing"
                badgeIcon={CreditCard}
                telemetryLabel="Instant Onboarding"
                telemetryMeta="UPI · Cards · NetBanking"
                telemetrySteps={['Select', 'Checkout', 'Launch']}
            />

            {/* Plan Cards */}
            <section className="border-t border-[#ece9f4] bg-white py-16 md:py-20">
                <div className="ub-container">
                    <Reveal>
                        <div className="mx-auto max-w-2xl text-center">
                            <div className="ub-kicker justify-center">
                                Compare Plans
                            </div>
                            <h2 className="ub-section-title mt-3">
                                Pick the tier built for your campus stage.
                            </h2>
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
                </div>
            </section>

            {/* How to Choose + What's Included */}
            <section className="ub-soft-band py-14 md:py-20">
                <div className="ub-container">
                    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
                        <Reveal className="lg:h-full">
                            <div className="ub-testimonial-card h-full">
                                <div className="ub-kicker">How To Choose</div>
                                <h2 className="ub-section-title mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    Match your plan to your campus roadmap.
                                </h2>
                                <div className="mt-7 grid gap-3.5">
                                    {[
                                        'Start with the foundational plan when launching your school’s first custom-domain website and digital notice board.',
                                        'Choose the growth plan when admissions workflows, galleries, and automated provisioning matter most.',
                                        'Select the scale tier when managing 3+ campuses under a single trust with unified billing and priority rollout.',
                                    ].map((item) => (
                                        <div
                                            key={item}
                                            className="ub-step-card text-[14.5px] leading-relaxed text-[#27272a]"
                                        >
                                            {item}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Reveal>

                        <Reveal delayMs={90} className="lg:h-full">
                            <div className="ub-dark-band h-full rounded-[24px] p-6 sm:p-8">
                                <div className="ub-kicker ub-kicker-dark">
                                    Included In Every Plan
                                </div>
                                <h2 className="ub-section-title ub-section-title-light mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    Launch confidence from day one.
                                </h2>
                                <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                                    {[
                                        'Guided custom domain & DNS mapping with free SSL certificates.',
                                        'Isolated tenant database so your school’s records stay strictly private.',
                                        'Direct checkout with UPI, cards, net banking, and QR support.',
                                        'Dedicated onboarding support for school crests, themes, and initial content.',
                                    ].map((item) => (
                                        <div
                                            key={item}
                                            className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 text-[13.5px] leading-relaxed text-[#d6d1e3] transition hover:border-[#d7a6ff]/35 hover:bg-white/[0.08]"
                                        >
                                            <Sparkles className="mb-2.5 size-4 text-[#d7a6ff]" />
                                            <div>{item}</div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-7 flex flex-wrap gap-3">
                                    <Link
                                        href="/school-website-request"
                                        className="ub-btn ub-btn-brand !rounded-full"
                                    >
                                        Start Website Request
                                        <ArrowRight className="size-4" />
                                    </Link>
                                    <Link
                                        href="/contact"
                                        className="ub-btn ub-btn-white !rounded-full"
                                    >
                                        Talk to the Team
                                    </Link>
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </section>
        </PremiumShell>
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
