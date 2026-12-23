import { useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Globe,
    Palette,
    QrCode,
    ShieldCheck,
    Sparkles,
    Zap,
} from 'lucide-react';
import React from 'react';
import { Reveal } from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import { DomainStatusCard } from '@/components/domain/domain-status-card';
import { ActiveSchoolsMap } from '@/components/school/active-schools-map';
import { useDomainCheck } from '@/hooks/use-domain-check';
import { cn } from '@/lib/utils';

type FlashProps = {
    flash?: {
        success?: string;
        error?: string;
    };
};

type Plan = {
    id: number;
    name: string;
    slug: string;
    price: string;
    description: string | null;
    features: string[];
    auto_provision_on_payment: boolean;
    default_theme_key: string | null;
};

type ThemeOption = {
    key: string;
    name: string;
    description: string;
    access: 'free' | 'paid';
    unlock_mode: 'free' | 'plan' | 'product';
    primary: string;
    secondary: string;
    accent: string;
};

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

type Props = {
    plans: Plan[];
    gateway: {
        configured: boolean;
        supported_methods: string[];
    };
    domainRequestTypes: Array<{
        value: string;
        label: string;
    }>;
    themes: ThemeOption[];
    activeSchools: ActiveSchool[];
};

const MARQUEE_ITEMS = [
    'Custom Domain + SSL Included',
    'Isolated Tenant Database',
    '3–5 Business Day Launch',
    'UPI · Cards · Net Banking · QR',
    'CBSE · ICSE · RBSE Ready',
    'Guided DNS & Onboarding Desk',
];

function formatPlanPrice(rawPrice: string | number): string {
    const trimmed = String(rawPrice).trim();

    if (/^INR\s+/i.test(trimmed)) {
        return trimmed.replace(/^INR\s+/i, '₹');
    }

    if (/^\d/.test(trimmed)) {
        return `₹${trimmed}`;
    }

    return trimmed;
}

export default function SchoolWebsiteRequestCreate({
    plans,
    gateway,
    domainRequestTypes,
    themes,
    activeSchools,
}: Props) {
    const { flash } = usePage<FlashProps>().props;
    const visibleThemes = React.useMemo(
        () => themes.filter((theme) => theme.access === 'free'),
        [themes],
    );
    const initialPlan = plans[0] ?? null;
    const initialPlanId = initialPlan ? String(initialPlan.id) : '';
    const form = useForm({
        requester_name: '',
        requester_email: '',
        requester_phone: '',
        school_name: '',
        school_email: '',
        school_phone: '',
        board: '',
        location: '',
        logo: null as File | null,
        desired_domain: '',
        domain_request_type: 'owned_domain',
        plan_id: initialPlanId,
        theme_key: resolveThemeKeyForPlan(initialPlan, visibleThemes),
        message: '',
    });

    const selectedPlan =
        plans.find((plan) => String(plan.id) === form.data.plan_id) ?? null;
    const selectedTheme =
        visibleThemes.find((theme) => theme.key === form.data.theme_key) ??
        null;
    const mappableActiveSchools = React.useMemo(
        () => activeSchools.filter(hasActiveSchoolMapEntry),
        [activeSchools],
    );
    const {
        loading: domainCheckLoading,
        result: domainCheckResult,
        checkedDomain: checkedDomainForStatus,
        refetch: refetchDomainCheck,
    } = useDomainCheck(form.data.desired_domain, form.data.domain_request_type);
    const domainCheckIsCurrent =
        checkedDomainForStatus ===
        form.data.desired_domain.trim().toLowerCase();
    const selectedDomainRequestType =
        domainRequestTypes.find(
            (option) => option.value === form.data.domain_request_type,
        ) ?? domainRequestTypes[0];
    const domainReadyForSubmit =
        form.data.desired_domain.trim() !== '' &&
        domainCheckIsCurrent &&
        !domainCheckLoading &&
        Boolean(domainCheckResult?.can_submit_request);

    return (
        <PremiumShell
            currentPath="/school-website-request"
            title="Request Your School Website — SchoolMS"
            description="Choose your plan, preview themes, verify your school domain, and launch your custom school website in 3–5 business days."
        >
            {/* Animated Premium Hero Banner */}
            <section className="ub-hero-canvas pt-10 pb-10 md:pt-14 md:pb-12">
                <div className="ub-container">
                    <div className="grid items-center gap-7 lg:grid-cols-[1.08fr_0.92fr] lg:gap-x-12 lg:gap-y-5">
                        <div className="order-1 min-w-0 lg:col-start-1 lg:row-start-1 lg:self-end">
                            <div className="ub-fade-enter ub-kicker mb-4">
                                School Website Onboarding
                            </div>
                            <h1 className="ub-hero-title">
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner">
                                        Launch your campus
                                    </span>
                                </span>
                                <span className="ub-line-mask">
                                    <span className="ub-line-inner ub-line-delay-1">
                                        <span className="text-[#6e00b3]">
                                            website &amp; portal.
                                        </span>
                                    </span>
                                </span>
                            </h1>
                        </div>

                        <div className="order-3 min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
                            <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead max-w-xl">
                                Select a plan, pick your school theme, verify
                                domain availability in real time, and proceed
                                directly to checkout.
                            </p>

                            <div className="ub-fade-enter ub-fade-delay-2 mt-6 flex flex-wrap items-center gap-2.5">
                                {gateway.supported_methods.map((method) => (
                                    <span
                                        key={method}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#e2dced] bg-[#faf9fc] px-3 py-1.5 text-[12px] font-semibold text-[#3f3b4c]"
                                    >
                                        <CheckCircle2 className="size-3.5 text-[#6e00b3]" />
                                        {method}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Animated Dark Spotlight Banner Card */}
                        <div className="ub-fade-enter ub-fade-delay-2 order-2 min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                            <div className="ub-dark-band relative overflow-hidden rounded-[24px] p-6 shadow-[0_30px_70px_-28px_rgba(110,0,179,0.45)] sm:p-8">
                                <div
                                    className="ub-footer-aurora"
                                    aria-hidden="true"
                                />
                                <div className="relative z-10">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-white uppercase">
                                            <span
                                                className="ub-live-dot"
                                                aria-hidden="true"
                                            />
                                            Live Provisioning Pipeline
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6e00b3]/60 px-3 py-1 text-[11px] font-semibold text-[#f3e8ff]">
                                            <Sparkles className="size-3" />
                                            3–5 Day Launch
                                        </span>
                                    </div>

                                    <h2 className="mt-5 font-[DM_Sans] text-[1.4rem] leading-snug font-bold tracking-[-0.025em] text-white sm:text-[1.65rem]">
                                        From request to your school’s own live
                                        domain.
                                    </h2>
                                    <p className="mt-2 text-[14px] leading-relaxed text-[#c9c4d6]">
                                        Every request provisions SSL, custom DNS
                                        mapping, and an isolated tenant
                                        database.
                                    </p>

                                    {/* Animated Step Pipeline */}
                                    <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                        {[
                                            { step: '01', label: 'Plan' },
                                            { step: '02', label: 'Theme' },
                                            { step: '03', label: 'Domain' },
                                            { step: '04', label: 'Go Live' },
                                        ].map((item, idx) => (
                                            <div
                                                key={item.step}
                                                className={cn(
                                                    'rounded-xl border px-3 py-2.5 transition',
                                                    idx === 3
                                                        ? 'border-[#05a357]/40 bg-[#05a357]/15 text-[#6ee7b7]'
                                                        : 'border-white/12 bg-white/[0.05] text-white',
                                                )}
                                            >
                                                <div className="text-[10px] font-bold tracking-[0.14em] text-[#d7a6ff] uppercase">
                                                    {item.step}
                                                </div>
                                                <div className="mt-0.5 font-[DM_Sans] text-[13px] font-semibold">
                                                    {item.label}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/10 pt-4 text-[12.5px] text-[#c9c4d6]">
                                        <span className="inline-flex items-center gap-1.5">
                                            <ShieldCheck className="size-4 text-[#3fd284]" />
                                            SSL Included
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Globe className="size-4 text-[#d7a6ff]" />
                                            GoDaddy &amp; Custom DNS
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Kinetic Animated Marquee Banner */}
            <div className="ub-marquee-wrap">
                <div className="ub-container">
                    <div className="ub-marquee" aria-hidden="true">
                        <div className="ub-marquee-track">
                            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
                                (item, index) => (
                                    <span
                                        key={`${item}-${index}`}
                                        className="mx-6 inline-flex items-center gap-2.5 font-[DM_Sans] text-[13px] font-semibold tracking-[0.04em] text-white/95 uppercase"
                                    >
                                        <span className="size-1.5 rounded-full bg-[#d7a6ff]" />
                                        {item}
                                    </span>
                                ),
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Active Schools Map */}
            {mappableActiveSchools.length > 0 ? (
                <section className="bg-white pt-10 pb-4">
                    <div className="ub-container">
                        <Reveal>
                            <ActiveSchoolsMap schools={mappableActiveSchools} />
                        </Reveal>
                    </div>
                </section>
            ) : null}

            {/* Main Request Form & Sticky Summary */}
            <section className="bg-white py-10 md:py-14">
                <div className="ub-container">
                    <div className="grid gap-8 xl:grid-cols-[minmax(0,1.38fr)_380px]">
                        <div className="min-w-0 rounded-[24px] border border-[#e6e2ee] bg-white p-5 shadow-[0_20px_54px_-30px_rgba(110,0,179,0.16)] sm:p-8">
                            {flash?.success ? (
                                <div className="mb-6 rounded-2xl border border-[#05a357]/30 bg-[#e6f5ed] px-4 py-3.5 text-sm font-medium text-[#055a30]">
                                    {flash.success}
                                </div>
                            ) : null}
                            {flash?.error ? (
                                <div className="mb-6 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3.5 text-sm font-medium text-rose-700">
                                    {flash.error}
                                </div>
                            ) : null}

                            <form
                                className="space-y-9"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post('/school-website-request', {
                                        forceFormData: true,
                                    });
                                }}
                            >
                                {/* 1. Choose a plan */}
                                <div>
                                    <div className="ub-kicker">
                                        1. Choose a plan
                                    </div>
                                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                                        {plans.map((plan) => {
                                            const selected =
                                                String(plan.id) ===
                                                form.data.plan_id;

                                            return (
                                                <button
                                                    key={plan.id}
                                                    type="button"
                                                    className={cn(
                                                        'flex h-full flex-col rounded-[20px] border p-5 text-left transition',
                                                        selected
                                                            ? 'border-[#6e00b3] bg-[#f7f2fc] shadow-[0_18px_40px_-24px_rgba(110,0,179,0.42)] ring-1 ring-[#6e00b3]/20'
                                                            : 'border-[#e6e2ee] bg-[#faf9fc] hover:border-[#6e00b3]/40 hover:bg-white',
                                                    )}
                                                    onClick={() => {
                                                        form.setData(
                                                            'plan_id',
                                                            String(plan.id),
                                                        );
                                                        form.setData(
                                                            'theme_key',
                                                            resolveThemeKeyForPlan(
                                                                plan,
                                                                visibleThemes,
                                                            ),
                                                        );
                                                    }}
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <div className="font-[DM_Sans] text-lg font-bold text-[#0a0a0d]">
                                                                {plan.name}
                                                            </div>
                                                            <div className="mt-1.5 text-[13.5px] leading-relaxed text-[#52525b]">
                                                                {
                                                                    plan.description
                                                                }
                                                            </div>
                                                        </div>
                                                        {selected ? (
                                                            <CheckCircle2 className="size-5 shrink-0 text-[#6e00b3]" />
                                                        ) : null}
                                                    </div>
                                                    <div className="mt-4 font-[DM_Sans] text-2xl font-bold tracking-[-0.03em] text-[#0a0a0d] tabular-nums">
                                                        {formatPlanPrice(
                                                            plan.price,
                                                        )}
                                                    </div>
                                                    <div className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#e4e0ec] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#3f3b4c]">
                                                        <Zap className="size-3 text-[#6e00b3]" />
                                                        {plan.auto_provision_on_payment
                                                            ? 'Instant eligible after payment'
                                                            : 'Paid, then superadmin approval'}
                                                    </div>
                                                    <div className="mt-4 flex flex-wrap gap-1.5">
                                                        {plan.features
                                                            .slice(0, 4)
                                                            .map((feature) => (
                                                                <span
                                                                    key={
                                                                        feature
                                                                    }
                                                                    className="rounded-full border border-[#e4e0ec] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#3f3b4c]"
                                                                >
                                                                    {feature}
                                                                </span>
                                                            ))}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <FieldError message={form.errors.plan_id} />
                                </div>

                                {/* 2. Choose a theme */}
                                <div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <div className="ub-kicker">
                                            2. Choose a theme
                                        </div>
                                        <span className="rounded-full border border-[#e6e2ee] bg-[#faf9fc] px-3 py-1 text-[11px] font-semibold text-[#52525b]">
                                            Saved with your request
                                        </span>
                                    </div>
                                    <div className="-mx-1 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2">
                                        {visibleThemes.map((theme) => {
                                            const selected =
                                                theme.key ===
                                                form.data.theme_key;
                                            const accessible =
                                                themeAccessibleForPlan(
                                                    theme,
                                                    selectedPlan,
                                                );

                                            return (
                                                <button
                                                    key={theme.key}
                                                    type="button"
                                                    disabled={!accessible}
                                                    className={cn(
                                                        'w-[265px] shrink-0 snap-start rounded-[20px] border p-5 text-left transition sm:w-[300px]',
                                                        selected
                                                            ? 'border-[#6e00b3] bg-[#0a0a0d] text-white shadow-[0_22px_48px_-22px_rgba(110,0,179,0.5)]'
                                                            : accessible
                                                              ? 'border-[#e6e2ee] bg-[#faf9fc] hover:border-[#6e00b3]/40 hover:bg-white'
                                                              : 'cursor-not-allowed border-[#e6e2ee] bg-[#f4f3f7] text-[#9b96aa] opacity-70',
                                                    )}
                                                    onClick={() =>
                                                        form.setData(
                                                            'theme_key',
                                                            theme.key,
                                                        )
                                                    }
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <span
                                                                    className="inline-flex size-2.5 shrink-0 rounded-full"
                                                                    style={{
                                                                        backgroundColor:
                                                                            theme.primary,
                                                                    }}
                                                                />
                                                                <div className="font-[DM_Sans] text-[16px] font-bold">
                                                                    {theme.name}
                                                                </div>
                                                            </div>
                                                            <div
                                                                className={cn(
                                                                    'mt-2 text-[13px] leading-relaxed',
                                                                    selected
                                                                        ? 'text-[#c9c4d6]'
                                                                        : 'text-[#52525b]',
                                                                )}
                                                            >
                                                                {theme.description ||
                                                                    'A polished school website theme.'}
                                                            </div>
                                                        </div>
                                                        {selected ? (
                                                            <CheckCircle2 className="size-5 shrink-0 text-[#d7a6ff]" />
                                                        ) : null}
                                                    </div>

                                                    <div className="mt-4 flex items-center gap-2">
                                                        {[
                                                            theme.primary,
                                                            theme.secondary,
                                                            theme.accent,
                                                        ].map((color) => (
                                                            <span
                                                                key={`${theme.key}-${color}`}
                                                                className="inline-flex size-7 rounded-full border border-white/70 shadow-sm"
                                                                style={{
                                                                    backgroundColor:
                                                                        color,
                                                                }}
                                                            />
                                                        ))}
                                                    </div>

                                                    <div
                                                        className={cn(
                                                            'mt-4 inline-flex rounded-full px-3 py-1 text-[11.5px] font-semibold',
                                                            selected
                                                                ? 'bg-white/12 text-white'
                                                                : accessible
                                                                  ? 'border border-[#e4e0ec] bg-white text-[#3f3b4c]'
                                                                  : 'bg-[#e4e0ec] text-[#71717a]',
                                                        )}
                                                    >
                                                        {accessible
                                                            ? theme.access ===
                                                              'paid'
                                                                ? 'Unlocked by this plan'
                                                                : 'Included with every plan'
                                                            : theme.unlock_mode ===
                                                                'product'
                                                              ? 'Available through separate purchase'
                                                              : 'Choose a paid plan to unlock'}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <FieldError
                                        message={form.errors.theme_key}
                                    />
                                </div>

                                {/* 3. Contact and school details */}
                                <div>
                                    <div className="ub-kicker">
                                        3. Contact and school details
                                    </div>
                                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                                        <Field
                                            label="Requester name"
                                            value={form.data.requester_name}
                                            onChange={(value) =>
                                                form.setData(
                                                    'requester_name',
                                                    value,
                                                )
                                            }
                                            error={form.errors.requester_name}
                                            required
                                        />
                                        <Field
                                            label="Requester email"
                                            type="email"
                                            value={form.data.requester_email}
                                            onChange={(value) =>
                                                form.setData(
                                                    'requester_email',
                                                    value,
                                                )
                                            }
                                            error={form.errors.requester_email}
                                            required
                                        />
                                        <Field
                                            label="Requester phone"
                                            value={form.data.requester_phone}
                                            onChange={(value) =>
                                                form.setData(
                                                    'requester_phone',
                                                    value,
                                                )
                                            }
                                            error={form.errors.requester_phone}
                                        />
                                        <Field
                                            label="School name"
                                            value={form.data.school_name}
                                            onChange={(value) =>
                                                form.setData(
                                                    'school_name',
                                                    value,
                                                )
                                            }
                                            error={form.errors.school_name}
                                            required
                                        />
                                        <Field
                                            label="School email"
                                            type="email"
                                            value={form.data.school_email}
                                            onChange={(value) =>
                                                form.setData(
                                                    'school_email',
                                                    value,
                                                )
                                            }
                                            error={form.errors.school_email}
                                        />
                                        <Field
                                            label="School phone"
                                            value={form.data.school_phone}
                                            onChange={(value) =>
                                                form.setData(
                                                    'school_phone',
                                                    value,
                                                )
                                            }
                                            error={form.errors.school_phone}
                                        />
                                        <Field
                                            label="Board"
                                            value={form.data.board}
                                            onChange={(value) =>
                                                form.setData('board', value)
                                            }
                                            placeholder="CBSE / RBSE / ICSE"
                                            error={form.errors.board}
                                        />
                                        <Field
                                            label="Location"
                                            value={form.data.location}
                                            onChange={(value) =>
                                                form.setData('location', value)
                                            }
                                            placeholder="Near Main Bus Stand, Mandar, Sirohi, Rajasthan"
                                            error={form.errors.location}
                                        />
                                    </div>

                                    <div className="mt-5">
                                        <label className="block">
                                            <span className="mb-2 block text-[13.5px] font-semibold text-[#0a0a0d]">
                                                School logo
                                            </span>
                                            <input
                                                className={cn(
                                                    'block w-full rounded-xl border bg-[#faf9fc] px-3.5 py-2.5 text-sm text-[#0a0a0d] transition outline-none file:mr-4 file:rounded-full file:border-0 file:bg-[#0a0a0d] file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#6e00b3]',
                                                    form.errors.logo
                                                        ? 'border-rose-300 focus:border-rose-400'
                                                        : 'border-[#e2dced] focus:border-[#6e00b3]',
                                                )}
                                                type="file"
                                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                                onChange={(event) =>
                                                    form.setData(
                                                        'logo',
                                                        event.target
                                                            .files?.[0] ?? null,
                                                    )
                                                }
                                            />
                                        </label>
                                        <div className="mt-2 text-xs text-[#6c6778]">
                                            {form.data.logo
                                                ? `Selected: ${form.data.logo.name}`
                                                : 'Optional, but it helps super admin verify the school branding quickly.'}
                                        </div>
                                        <FieldError
                                            message={form.errors.logo}
                                        />
                                    </div>

                                    <div className="mt-5">
                                        <div className="mb-2 block text-[13.5px] font-semibold text-[#0a0a0d]">
                                            Domain option
                                        </div>
                                        <div className="grid gap-3 md:grid-cols-2">
                                            {domainRequestTypes.map(
                                                (option) => {
                                                    const selected =
                                                        option.value ===
                                                        form.data
                                                            .domain_request_type;

                                                    return (
                                                        <button
                                                            key={option.value}
                                                            type="button"
                                                            className={cn(
                                                                'rounded-2xl border px-4 py-4 text-left transition',
                                                                selected
                                                                    ? 'border-[#6e00b3] bg-[#f7f2fc] shadow-[0_14px_32px_-20px_rgba(110,0,179,0.4)]'
                                                                    : 'border-[#e6e2ee] bg-[#faf9fc] hover:border-[#6e00b3]/40',
                                                            )}
                                                            onClick={() =>
                                                                form.setData(
                                                                    'domain_request_type',
                                                                    option.value,
                                                                )
                                                            }
                                                        >
                                                            <div className="text-sm font-semibold text-[#0a0a0d]">
                                                                {option.label}
                                                            </div>
                                                            <div className="mt-1 text-xs leading-5 text-[#52525b]">
                                                                {option.value ===
                                                                'new_domain'
                                                                    ? 'Search for a domain and continue only when it is available.'
                                                                    : 'Use a domain you already purchased from any registrar.'}
                                                            </div>
                                                        </button>
                                                    );
                                                },
                                            )}
                                        </div>
                                        <FieldError
                                            message={
                                                form.errors.domain_request_type
                                            }
                                        />
                                    </div>

                                    <div className="mt-5">
                                        <Field
                                            label={
                                                form.data
                                                    .domain_request_type ===
                                                'new_domain'
                                                    ? 'Search domain'
                                                    : 'Owned domain'
                                            }
                                            value={form.data.desired_domain}
                                            onChange={(value) =>
                                                form.setData(
                                                    'desired_domain',
                                                    value,
                                                )
                                            }
                                            placeholder={
                                                form.data
                                                    .domain_request_type ===
                                                'new_domain'
                                                    ? 'greenvalleyschool.com'
                                                    : 'portal.greenvalleyschool.com'
                                            }
                                            error={form.errors.desired_domain}
                                            required
                                        />
                                        <div className="mt-2 text-xs text-[#6c6778]">
                                            {form.data.domain_request_type ===
                                            'new_domain'
                                                ? 'We will continue only when this domain is available and not already assigned in this app.'
                                                : 'We will continue when this domain is valid and not already assigned in this app.'}
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <DomainStatusCard
                                            domain={form.data.desired_domain}
                                            domainRequestType={
                                                form.data.domain_request_type
                                            }
                                            loading={domainCheckLoading}
                                            result={domainCheckResult}
                                            onRefresh={refetchDomainCheck}
                                        />
                                    </div>

                                    <div className="mt-5">
                                        <TextAreaField
                                            label="Message"
                                            value={form.data.message}
                                            onChange={(value) =>
                                                form.setData('message', value)
                                            }
                                            placeholder="Tell us about branding, launch urgency, theme preference, or any special pages."
                                            error={form.errors.message}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3 pt-2">
                                    <button
                                        type="submit"
                                        className="ub-btn ub-btn-brand ub-btn-lg !rounded-full disabled:cursor-not-allowed disabled:opacity-55"
                                        disabled={
                                            form.processing ||
                                            !gateway.configured ||
                                            !selectedPlan ||
                                            !selectedTheme ||
                                            !domainReadyForSubmit
                                        }
                                    >
                                        <span>Continue to payment</span>
                                        <ArrowRight className="size-4" />
                                    </button>
                                    {!domainReadyForSubmit &&
                                    form.data.desired_domain.trim() ? (
                                        <div className="text-sm text-[#6c6778]">
                                            {selectedDomainRequestType?.value ===
                                            'new_domain'
                                                ? 'Pick a domain that is currently available before continuing to payment.'
                                                : 'Use a valid domain that is not already assigned in this app before continuing to payment.'}
                                        </div>
                                    ) : null}
                                </div>
                            </form>
                        </div>

                        {/* Right Sticky Summary Sidebar */}
                        <aside className="min-w-0 space-y-5">
                            <div className="rounded-[24px] border border-[#e6e2ee] bg-white p-6 shadow-[0_20px_48px_-28px_rgba(110,0,179,0.14)]">
                                <div className="ub-kicker">Selected Plan</div>
                                <div className="mt-3 font-[DM_Sans] text-2xl font-bold text-[#0a0a0d]">
                                    {selectedPlan?.name || 'Choose a plan'}
                                </div>
                                <div className="mt-2 text-[13.5px] leading-relaxed text-[#52525b]">
                                    {selectedPlan?.description ||
                                        'Pick a plan to continue into checkout.'}
                                </div>
                                <div className="mt-4 rounded-xl border border-[#ece8f3] bg-[#faf9fc] px-4 py-3 text-[13.5px] leading-relaxed text-[#3f3b4c]">
                                    <strong>Domain option:</strong>{' '}
                                    {selectedDomainRequestType?.label ??
                                        'Already purchased domain'}
                                </div>
                                <div className="ub-dark-band mt-5 rounded-2xl p-5">
                                    <div className="text-xs font-semibold tracking-[0.08em] text-[#c9c4d6] uppercase">
                                        Total payable now
                                    </div>
                                    <div className="mt-2 font-[DM_Sans] text-3xl font-bold tracking-[-0.03em] text-white tabular-nums">
                                        {selectedPlan
                                            ? formatPlanPrice(
                                                  selectedPlan.price,
                                              )
                                            : '₹0'}
                                    </div>
                                    <div className="mt-2 text-xs leading-relaxed text-[#c9c4d6]">
                                        Payment is routed through the common
                                        platform checkout.
                                    </div>
                                </div>
                                <div className="mt-4 rounded-xl border border-[#ece8f3] bg-[#faf9fc] px-4 py-3.5 text-[13px] leading-relaxed text-[#52525b]">
                                    {selectedPlan?.auto_provision_on_payment
                                        ? 'This plan is marked for automatic school website provisioning after successful payment, subject to domain availability.'
                                        : 'This plan takes payment first and then moves into superadmin approval before the website is provisioned.'}
                                </div>
                                {domainCheckResult?.expires_at ? (
                                    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-[13px] leading-relaxed text-amber-900">
                                        Existing registration expires on{' '}
                                        {new Date(
                                            domainCheckResult.expires_at,
                                        ).toLocaleString()}
                                        .
                                        {domainCheckResult.can_renew
                                            ? ' Renewal can continue in GoDaddy from the card above.'
                                            : ' If you already own it outside this account, renew it from your registrar.'}
                                    </div>
                                ) : null}
                            </div>

                            <div className="rounded-[24px] border border-[#e6e2ee] bg-white p-6 shadow-sm">
                                <div className="flex items-center gap-2.5 text-[#0a0a0d]">
                                    <Palette className="size-4.5 text-[#6e00b3]" />
                                    <span className="font-[DM_Sans] text-[15px] font-bold">
                                        Selected theme
                                    </span>
                                </div>
                                <div className="mt-4 rounded-2xl border border-[#ece8f3] bg-[#faf9fc] p-4">
                                    <div className="flex items-center gap-2">
                                        {selectedTheme ? (
                                            <>
                                                {[
                                                    selectedTheme.primary,
                                                    selectedTheme.secondary,
                                                    selectedTheme.accent,
                                                ].map((color) => (
                                                    <span
                                                        key={color}
                                                        className="inline-flex size-6 rounded-full border border-white shadow-sm"
                                                        style={{
                                                            backgroundColor:
                                                                color,
                                                        }}
                                                    />
                                                ))}
                                            </>
                                        ) : null}
                                    </div>
                                    <div className="mt-3 font-[DM_Sans] text-[16px] font-bold text-[#0a0a0d]">
                                        {selectedTheme?.name ||
                                            'No theme selected'}
                                    </div>
                                    <div className="mt-1.5 text-[13px] leading-relaxed text-[#52525b]">
                                        {selectedTheme?.description ||
                                            'Choose a plan and theme combination that matches the school brand.'}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-[24px] border border-[#e6e2ee] bg-white p-6 shadow-sm">
                                <div className="ub-kicker">
                                    What happens next
                                </div>
                                <ol className="mt-4 space-y-2.5 text-[13.5px] leading-relaxed text-[#52525b]">
                                    <li>
                                        1. Your request is saved with the
                                        selected plan, theme, and school
                                        details.
                                    </li>
                                    <li>
                                        2. Checkout opens with cards, UPI, net
                                        banking, UPI apps, and QR-friendly flow.
                                    </li>
                                    <li>
                                        3. Eligible plans can auto-provision
                                        instantly; other plans stay visible for
                                        superadmin approval.
                                    </li>
                                </ol>
                            </div>

                            <div className="rounded-[24px] border border-[#e6e2ee] bg-white p-6 shadow-sm">
                                <div className="flex items-center gap-2.5 text-[#0a0a0d]">
                                    <QrCode className="size-4.5 text-[#6e00b3]" />
                                    <span className="font-[DM_Sans] text-[15px] font-bold">
                                        Checkout methods
                                    </span>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {gateway.supported_methods.map((method) => (
                                        <span
                                            key={method}
                                            className="rounded-full border border-[#e6e2ee] bg-[#faf9fc] px-3 py-1 text-xs font-semibold text-[#3f3b4c]"
                                        >
                                            {method}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}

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

function themeAccessibleForPlan(
    theme: ThemeOption,
    plan: Plan | null,
): boolean {
    if (theme.unlock_mode === 'product') {
        return false;
    }

    if (theme.unlock_mode === 'plan') {
        return planSupportsPaidThemes(plan);
    }

    return true;
}

function planSupportsPaidThemes(plan: Plan | null): boolean {
    return Number.parseFloat(String(plan?.price ?? 0)) > 0;
}

function resolveThemeKeyForPlan(
    plan: Plan | null,
    themes: ThemeOption[],
): string {
    const requestedTheme = themes.find(
        (theme) => theme.key === plan?.default_theme_key,
    );

    if (requestedTheme && themeAccessibleForPlan(requestedTheme, plan)) {
        return requestedTheme.key;
    }

    return (
        themes.find((theme) => themeAccessibleForPlan(theme, plan))?.key ??
        themes[0]?.key ??
        'ocean'
    );
}

function Field({
    label,
    value,
    onChange,
    type = 'text',
    placeholder,
    error,
    required = false,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
    error?: string;
    required?: boolean;
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-[13.5px] font-semibold text-[#0a0a0d]">
                {label}
            </span>
            <input
                className={cn(
                    'block w-full rounded-xl border bg-[#faf9fc] px-3.5 py-2.5 text-sm text-[#0a0a0d] transition outline-none placeholder:text-[#9b96aa] focus:bg-white focus:ring-2 focus:ring-[#6e00b3]/15',
                    error
                        ? 'border-rose-300 focus:border-rose-400'
                        : 'border-[#e2dced] focus:border-[#6e00b3]',
                )}
                type={type}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                required={required}
            />
            <FieldError message={error} />
        </label>
    );
}

function TextAreaField({
    label,
    value,
    onChange,
    placeholder,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    error?: string;
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-[13.5px] font-semibold text-[#0a0a0d]">
                {label}
            </span>
            <textarea
                className={cn(
                    'block w-full rounded-xl border bg-[#faf9fc] px-3.5 py-2.5 text-sm text-[#0a0a0d] transition outline-none placeholder:text-[#9b96aa] focus:bg-white focus:ring-2 focus:ring-[#6e00b3]/15',
                    error
                        ? 'border-rose-300 focus:border-rose-400'
                        : 'border-[#e2dced] focus:border-[#6e00b3]',
                )}
                rows={4}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
            />
            <FieldError message={error} />
        </label>
    );
}

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <div className="mt-1.5 text-xs font-medium text-rose-600">
            {message}
        </div>
    );
}
