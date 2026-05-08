import CentralCard from '@/components/central-site/card';
import SiteLayout from '@/components/central-site/site-layout';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    Rocket,
    Shield,
    Sparkles,
    Stars,
} from 'lucide-react';

export default function PricingPage(props: SharedCentralPageProps) {
    return (
        <SiteLayout
            currentPath={props.currentPath}
            eyebrow="Pricing & Rollout"
            title="Choose the rollout pace that fits your school, team, and growth plans."
            description="This page gives pricing its own stage: clearer comparison, stronger hierarchy, and a more premium path from plan selection into onboarding."
            hero={
                <div className="central-hero-card">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <div className="text-sm font-semibold tracking-[0.24em] text-slate-500 uppercase">
                                Pricing Overview
                            </div>
                            <div className="mt-3 font-[Sora] text-2xl font-semibold text-slate-950">
                                Live plans, framed like a real product offer.
                            </div>
                        </div>
                        <span className="rounded-full border border-orange-200 bg-orange-50 p-3 text-orange-600">
                            <Stars className="size-5" />
                        </span>
                    </div>
                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        {[
                            'Dedicated pricing page',
                            'Plan comparison first',
                            'Direct onboarding path',
                        ].map((item) => (
                            <div
                                key={item}
                                className="rounded-[22px] border border-white/80 bg-white/85 px-4 py-4 text-sm font-medium text-slate-700"
                            >
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            }
        >
            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="grid gap-5 xl:grid-cols-3">
                    {props.plans.map((plan, index) => (
                        <CentralCard
                            key={plan.slug}
                            className={`relative overflow-hidden p-0 ${
                                index === 1
                                    ? 'border-0 bg-[linear-gradient(160deg,#0f172a_0%,#1e3a8a_58%,#ea580c_100%)] text-white shadow-[0_26px_60px_rgba(15,23,42,0.28)]'
                                    : 'central-soft-card'
                            }`}
                        >
                            {index === 1 ? (
                                <div className="absolute top-5 right-5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-[0.2em] uppercase">
                                    Most Popular
                                </div>
                            ) : null}
                            <div className="p-7">
                                <div
                                    className={`text-sm font-semibold tracking-[0.22em] uppercase ${
                                        index === 1
                                            ? 'text-orange-200'
                                            : 'text-orange-600'
                                    }`}
                                >
                                    {index === 0
                                        ? 'Starter Path'
                                        : index === 1
                                          ? 'Growth Path'
                                          : 'Scale Path'}
                                </div>
                                <h2
                                    className={`mt-4 font-[Sora] text-3xl font-semibold ${
                                        index === 1
                                            ? 'text-white'
                                            : 'text-slate-950'
                                    }`}
                                >
                                    {plan.name}
                                </h2>
                                <p
                                    className={`mt-4 text-sm leading-7 ${
                                        index === 1
                                            ? 'text-white/80'
                                            : 'text-slate-600'
                                    }`}
                                >
                                    {plan.description}
                                </p>

                                <div className="mt-7 flex items-end justify-between gap-4">
                                    <div>
                                        <div
                                            className={`text-xs font-semibold tracking-[0.22em] uppercase ${
                                                index === 1
                                                    ? 'text-white/55'
                                                    : 'text-slate-400'
                                            }`}
                                        >
                                            Starting at
                                        </div>
                                        <div
                                            className={`mt-2 font-[Sora] text-4xl font-semibold ${
                                                index === 1
                                                    ? 'text-white'
                                                    : 'text-slate-950'
                                            }`}
                                        >
                                            {plan.price}
                                        </div>
                                    </div>
                                    <div
                                        className={`rounded-full px-4 py-2 text-xs font-semibold tracking-[0.18em] uppercase ${
                                            index === 1
                                                ? 'bg-white/12 text-white'
                                                : 'bg-slate-950 text-white'
                                        }`}
                                    >
                                        {plan.autoProvision
                                            ? 'Auto Provision'
                                            : 'Manual Review'}
                                    </div>
                                </div>

                                <div className="mt-7 grid gap-3">
                                    {plan.features.map((feature) => (
                                        <div
                                            key={feature}
                                            className={`flex items-start gap-3 rounded-[18px] px-4 py-3 text-sm ${
                                                index === 1
                                                    ? 'bg-white/10 text-white/88'
                                                    : 'bg-slate-50 text-slate-700'
                                            }`}
                                        >
                                            <span
                                                className={`mt-0.5 inline-flex rounded-full p-1 ${
                                                    index === 1
                                                        ? 'bg-white/15 text-orange-200'
                                                        : 'bg-emerald-100 text-emerald-600'
                                                }`}
                                            >
                                                <Check className="size-3.5" />
                                            </span>
                                            <span>{feature}</span>
                                        </div>
                                    ))}
                                </div>

                                <div
                                    className={`mt-7 flex items-center gap-3 rounded-[22px] px-4 py-4 text-sm ${
                                        index === 1
                                            ? 'bg-white/10 text-white/80'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    <span
                                        className={`inline-flex rounded-full p-2 ${
                                            index === 1
                                                ? 'bg-white/12 text-orange-200'
                                                : 'bg-white text-slate-700'
                                        }`}
                                    >
                                        {plan.autoProvision ? (
                                            <Rocket className="size-4" />
                                        ) : (
                                            <Shield className="size-4" />
                                        )}
                                    </span>
                                    <span>
                                        {plan.autoProvision
                                            ? 'Eligible schools can move toward launch faster after payment.'
                                            : 'Provisioning stays guided with central review and coordination.'}
                                    </span>
                                </div>

                                <Button
                                    asChild
                                    className={`mt-7 w-full rounded-full ${
                                        index === 1
                                            ? 'bg-white text-slate-950 hover:bg-white/90'
                                            : 'bg-slate-950 text-white'
                                    }`}
                                >
                                    <Link href="/school-website-request">
                                        Choose {plan.name}
                                        <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                </Button>
                            </div>
                        </CentralCard>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
                    <CentralCard className="central-panel bg-[linear-gradient(145deg,#fff7ed_0%,#ffffff_45%,#eff6ff_100%)]">
                        <div className="central-section-kicker">
                            How to choose
                        </div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
                            Pick the plan that matches your rollout maturity,
                            not just your feature list.
                        </h2>
                        <div className="mt-8 space-y-4">
                            {[
                                'Choose the lighter path when the priority is launching a strong public presence quickly.',
                                'Move into the middle plan when operations, automation, and scale need more support.',
                                'Use the highest tier when multiple campuses or deeper governance shape the rollout.',
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="rounded-[24px] border border-white/80 bg-white/85 px-5 py-5 text-sm leading-7 text-slate-700 shadow-[0_16px_40px_rgba(15,23,42,0.06)]"
                                >
                                    {item}
                                </div>
                            ))}
                        </div>
                    </CentralCard>

                    <CentralCard className="central-panel bg-[linear-gradient(180deg,rgba(15,23,42,0.96)_0%,rgba(30,41,59,0.96)_100%)] text-white">
                        <div className="central-section-kicker text-orange-300">
                            What’s included
                        </div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold">
                            Every pricing path is built around launch
                            confidence, clarity, and direct action.
                        </h2>
                        <div className="mt-8 grid gap-4 md:grid-cols-2">
                            {[
                                'Domain-ready onboarding so the public website can feel branded from day one.',
                                'Live plan records from the admin side, keeping the pricing page aligned with active setup.',
                                'A direct path into the website request and checkout flow without extra friction.',
                                'Room for custom rollout notes when a school needs something beyond a standard package.',
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="rounded-[22px] bg-white/8 px-4 py-4 text-sm leading-7 text-white/80"
                                >
                                    <div className="mb-3 inline-flex rounded-full bg-orange-500/15 p-2 text-orange-300">
                                        <Sparkles className="size-4" />
                                    </div>
                                    <div>{item}</div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Button
                                asChild
                                className="rounded-full bg-white text-slate-950 hover:bg-white/90"
                            >
                                <Link href="/school-website-request">
                                    Start Website Request
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="rounded-full border-white/20 bg-white/8 text-white hover:bg-white/14"
                            >
                                <Link href="/contact">Talk to the Team</Link>
                            </Button>
                        </div>
                    </CentralCard>
                </div>
            </section>
        </SiteLayout>
    );
}
