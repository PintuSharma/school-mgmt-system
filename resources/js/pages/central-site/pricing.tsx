import { Link } from '@inertiajs/react';
import { ArrowRight, Check, CheckCircle2, Sparkles, Zap } from 'lucide-react';
import { Reveal } from '@/components/central-site/motion-primitives';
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
            description="Straightforward plans for every campus, with custom domain setup, SSL security, and an isolated database included."
        >
            {/* Hero */}
            <section className="ub-hero-canvas pt-10 pb-12 md:pt-14 md:pb-16">
                <div className="ub-container">
                    <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
                        <div>
                            <div className="ub-fade-enter ub-kicker mb-4">
                                Pricing &amp; Rollout
                            </div>
                            <h1 className="ub-hero-title">
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner">
                                        Straightforward plans for
                                    </span>
                                </span>
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner ub-line-delay-1">
                                        <span className="text-[#6e00b3]">
                                            every school campus.
                                        </span>
                                    </span>
                                </span>
                            </h1>
                            <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead mt-5 max-w-xl">
                                Choose the rollout pace that fits your school,
                                team, and growth plans. Every plan includes
                                custom domain setup, SSL, and an isolated
                                database.
                            </p>
                            <div className="ub-fade-enter ub-fade-delay-2 mt-7 flex flex-wrap items-center gap-4">
                                <Link
                                    href="/school-website-request"
                                    className="ub-btn ub-btn-brand ub-btn-lg"
                                >
                                    Start Website Request
                                    <ArrowRight className="size-4" />
                                </Link>
                                <Link
                                    href="/contact"
                                    className="ub-underline-link"
                                >
                                    Talk to the team
                                </Link>
                            </div>
                        </div>

                        <div className="ub-fade-enter ub-fade-delay-2 rounded-[22px] border border-[#e6e2ee] bg-white p-6 shadow-[0_24px_56px_-28px_rgba(110,0,179,0.18)] sm:p-8">
                            <div className="ub-kicker">Pricing Overview</div>
                            <h2 className="ub-card-title mt-3 text-[1.35rem]">
                                Built around launch confidence and clarity.
                            </h2>
                            <div className="mt-5 grid gap-3 sm:grid-cols-3">
                                {[
                                    'Dedicated pricing',
                                    'Plan comparison',
                                    'Direct onboarding',
                                ].map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-center gap-2 rounded-xl border border-[#ece9f4] bg-[#faf9fc] px-3.5 py-3 text-[13px] font-medium text-[#18181b]"
                                    >
                                        <CheckCircle2 className="size-4 shrink-0 text-[#6e00b3]" />
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Plan Cards */}
            <section className="border-t border-[#ece9f4] bg-white py-16 md:py-20">
                <div className="ub-container">
                    <div className={cn('grid gap-6', gridColsClass)}>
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
                                    Pick the plan that matches your rollout
                                    maturity.
                                </h2>
                                <div className="mt-7 grid gap-3.5">
                                    {[
                                        'Choose the starter path when the priority is launching a strong public presence quickly.',
                                        'Move into the growth plan when operations, automation, and scale need more support.',
                                        'Use the scale tier when multiple campuses or deeper governance shape the rollout.',
                                    ].map((item) => (
                                        <div
                                            key={item}
                                            className="rounded-2xl border border-[#ece8f3] bg-[#faf9fc] p-4 text-[14.5px] leading-relaxed text-[#27272a]"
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
                                    What’s Included
                                </div>
                                <h2 className="ub-section-title ub-section-title-light mt-3 !text-[1.75rem] sm:!text-[2.1rem]">
                                    Launch confidence from day one.
                                </h2>
                                <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                                    {[
                                        'Domain-ready onboarding so your public site is branded from day one.',
                                        'Live plan records aligned with active central setup.',
                                        'Direct path into website request and checkout without friction.',
                                        'Room for custom rollout notes for multi-campus trusts.',
                                    ].map((item) => (
                                        <div
                                            key={item}
                                            className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 text-[13.5px] leading-relaxed text-[#d6d1e3]"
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
                    <h2
                        className={cn(
                            'ub-card-title',
                            featured && 'ub-card-title-light',
                        )}
                    >
                        {plan.name}
                    </h2>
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
