import { useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Building2,
    Check,
    CheckCircle2,
    CreditCard,
    Globe,
    ImagePlus,
    Layers,
    Palette,
    ShieldCheck,
    Sparkles,
    User,
    Zap,
} from 'lucide-react';
import React from 'react';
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

const STEPS = [
    { id: 1, label: 'Plan', icon: Layers },
    { id: 2, label: 'Theme', icon: Palette },
    { id: 3, label: 'School Info', icon: Building2 },
    { id: 4, label: 'Domain & Pay', icon: Globe },
] as const;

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
    const [step, setStep] = React.useState<number>(1);
    const [logoPreview, setLogoPreview] = React.useState<string | null>(null);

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

    const handleLogoChange = (file: File | null) => {
        form.setData('logo', file);

        if (!file) {
            setLogoPreview(null);

            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setLogoPreview(reader.result);
            }
        };
        reader.readAsDataURL(file);
    };

    const canProceedStep3 =
        form.data.requester_name.trim() !== '' &&
        form.data.requester_email.trim() !== '' &&
        form.data.school_name.trim() !== '';

    return (
        <PremiumShell
            currentPath="/school-website-request"
            title="Request Your School Website — SchoolMS"
            description="Choose your plan, pick a theme, enter school details, verify your domain, and launch your school website."
        >
            {/* Full-Viewport Active Schools Map & Listing */}
            <ActiveSchoolsMap
                schools={mappableActiveSchools}
                fullViewport
                ctaHref="#request-form"
                ctaLabel="Request School Website"
            />

            {/* Compact Studio Header + Stepper */}
            <section
                id="request-form"
                className="border-b border-[#ece9f4] bg-white pt-14 pb-8 sm:pt-16 sm:pb-10"
            >
                <div className="ub-container">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e3dcf2] bg-[#faf8ff] px-3 py-1 text-xs font-semibold text-[#6e00b3]">
                                <Sparkles className="size-3.5" />
                                3–5 Business Day Launch
                            </span>
                            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#12101a] sm:text-4xl">
                                Launch your school{' '}
                                <span className="bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] bg-clip-text text-transparent">
                                    website &amp; portal
                                </span>
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm text-[#5c586b] sm:text-base">
                                Complete the four quick steps below to reserve
                                your domain, choose your theme, and proceed to
                                checkout.
                            </p>
                        </div>

                        {/* Interactive 4-Step Progress Bar */}
                        <nav
                            aria-label="Onboarding steps"
                            className="flex flex-wrap items-center gap-2"
                        >
                            {STEPS.map((item) => {
                                const isActive = step === item.id;
                                const isDone = step > item.id;

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setStep(item.id)}
                                        className={cn(
                                            'inline-flex items-center gap-2 !rounded-full border px-3.5 py-2 text-xs font-semibold transition',
                                            isActive
                                                ? 'border-[#6e00b3] bg-[#6e00b3] text-white shadow-sm'
                                                : isDone
                                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                  : 'border-[#e6e2ee] bg-[#faf9fc] text-[#4b455b] hover:border-[#c8bedd]',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'flex size-5 items-center justify-center rounded-full text-[10px] font-bold',
                                                isActive
                                                    ? 'bg-white/20 text-white'
                                                    : isDone
                                                      ? 'bg-emerald-600 text-white'
                                                      : 'bg-white text-[#4b455b]',
                                            )}
                                        >
                                            {isDone ? (
                                                <Check className="size-3" />
                                            ) : (
                                                item.id
                                            )}
                                        </span>
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>
            </section>

            {/* Main Wizard + Sticky Summary */}
            <section className="overflow-x-clip bg-[#f8f7fb] py-10 md:py-12">
                <div className="ub-container">
                    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.4fr)_370px]">
                        {/* Left Form Card */}
                        <div className="min-w-0 rounded-3xl border border-[#e6e2ee] bg-white p-5 shadow-[0_20px_54px_-30px_rgba(18,16,26,0.12)] sm:p-8">
                            {flash?.success ? (
                                <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                                    {flash.success}
                                </div>
                            ) : null}
                            {flash?.error ? (
                                <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                                    {flash.error}
                                </div>
                            ) : null}

                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post('/school-website-request', {
                                        forceFormData: true,
                                        onError: (errors) => {
                                            const errKeys = Object.keys(errors);

                                            if (errKeys.includes('plan_id')) {
                                                setStep(1);
                                            } else if (
                                                errKeys.includes('theme_key')
                                            ) {
                                                setStep(2);
                                            } else if (
                                                errKeys.some((k) =>
                                                    [
                                                        'requester_name',
                                                        'requester_email',
                                                        'requester_phone',
                                                        'school_name',
                                                        'school_email',
                                                        'school_phone',
                                                        'board',
                                                        'location',
                                                        'logo',
                                                    ].includes(k),
                                                )
                                            ) {
                                                setStep(3);
                                            } else if (errKeys.length > 0) {
                                                setStep(4);
                                            }
                                        },
                                    });
                                }}
                            >
                                {/* STEP 1: PLAN */}
                                {step === 1 ? (
                                    <div>
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <div className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                                    Step 1 of 4
                                                </div>
                                                <h2 className="mt-1 text-xl font-bold text-[#12101a]">
                                                    Choose your campus plan
                                                </h2>
                                            </div>
                                        </div>

                                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                                            {plans.map((plan) => {
                                                const selected =
                                                    String(plan.id) ===
                                                    form.data.plan_id;

                                                return (
                                                    <button
                                                        key={plan.id}
                                                        type="button"
                                                        className={cn(
                                                            'flex h-full flex-col !rounded-2xl border p-5 text-left transition',
                                                            selected
                                                                ? 'border-[#6e00b3] bg-[#faf7ff] shadow-[0_18px_40px_-24px_rgba(110,0,179,0.35)] ring-2 ring-[#6e00b3]/20'
                                                                : 'border-[#e6e2ee] bg-[#faf9fc] hover:border-[#c8bedd] hover:bg-white',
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
                                                                <div className="text-lg font-bold text-[#12101a]">
                                                                    {plan.name}
                                                                </div>
                                                                <p className="mt-1 text-xs leading-relaxed text-[#5c586b]">
                                                                    {
                                                                        plan.description
                                                                    }
                                                                </p>
                                                            </div>
                                                            {selected ? (
                                                                <CheckCircle2 className="size-5 shrink-0 text-[#6e00b3]" />
                                                            ) : null}
                                                        </div>

                                                        <div className="mt-4 text-2xl font-bold tracking-tight text-[#12101a] tabular-nums">
                                                            {formatPlanPrice(
                                                                plan.price,
                                                            )}
                                                        </div>

                                                        <div className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#e4e0ec] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3f3b4c]">
                                                            <Zap className="size-3 text-[#6e00b3]" />
                                                            {plan.auto_provision_on_payment
                                                                ? 'Instant provisioning'
                                                                : 'Superadmin approval'}
                                                        </div>

                                                        <ul className="mt-4 space-y-1.5 border-t border-[#ece8f3] pt-3">
                                                            {plan.features
                                                                .slice(0, 4)
                                                                .map(
                                                                    (
                                                                        feature,
                                                                    ) => (
                                                                        <li
                                                                            key={
                                                                                feature
                                                                            }
                                                                            className="flex items-center gap-2 text-xs text-[#3f3b4c]"
                                                                        >
                                                                            <Check className="size-3.5 shrink-0 text-emerald-600" />
                                                                            <span>
                                                                                {
                                                                                    feature
                                                                                }
                                                                            </span>
                                                                        </li>
                                                                    ),
                                                                )}
                                                        </ul>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <FieldError
                                            message={form.errors.plan_id}
                                        />

                                        <div className="mt-7 flex justify-end border-t border-[#ece9f4] pt-5">
                                            <button
                                                type="button"
                                                disabled={!selectedPlan}
                                                onClick={() => setStep(2)}
                                                className="inline-flex items-center gap-2 !rounded-full bg-[#12101a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2a2638] disabled:opacity-50"
                                            >
                                                <span>Next: Choose Theme</span>
                                                <ArrowRight className="size-4" />
                                            </button>
                                        </div>
                                    </div>
                                ) : null}

                                {/* STEP 2: THEME */}
                                {step === 2 ? (
                                    <div>
                                        <div className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                            Step 2 of 4
                                        </div>
                                        <h2 className="mt-1 text-xl font-bold text-[#12101a]">
                                            Pick your school website theme
                                        </h2>
                                        <p className="mt-1 text-xs text-[#5c586b]">
                                            You can also switch themes anytime
                                            later from your school dashboard.
                                        </p>

                                        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                                                        onClick={() =>
                                                            form.setData(
                                                                'theme_key',
                                                                theme.key,
                                                            )
                                                        }
                                                        className={cn(
                                                            'group flex flex-col overflow-hidden !rounded-2xl border text-left transition',
                                                            selected
                                                                ? 'border-[#6e00b3] bg-[#faf7ff] shadow-[0_14px_32px_-18px_rgba(110,0,179,0.45)] ring-2 ring-[#6e00b3]/25'
                                                                : accessible
                                                                  ? 'border-[#e6e2ee] bg-white hover:border-[#c8bedd] hover:shadow-sm'
                                                                  : 'cursor-not-allowed border-[#e6e2ee] bg-[#f4f3f7] opacity-65',
                                                        )}
                                                    >
                                                        {/* Theme Color Header Preview */}
                                                        <div
                                                            className="flex items-center justify-between px-4 py-3 text-white"
                                                            style={{
                                                                background: `linear-gradient(120deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                                                            }}
                                                        >
                                                            <span className="text-xs font-bold">
                                                                {theme.name}
                                                            </span>
                                                            {selected ? (
                                                                <CheckCircle2 className="size-4 text-white" />
                                                            ) : null}
                                                        </div>

                                                        <div className="flex flex-1 flex-col justify-between p-4">
                                                            <p className="line-clamp-2 text-xs leading-relaxed text-[#5c586b]">
                                                                {theme.description ||
                                                                    'A polished school website theme.'}
                                                            </p>

                                                            <div className="mt-3 flex items-center justify-between">
                                                                <div className="flex items-center gap-1.5">
                                                                    {[
                                                                        theme.primary,
                                                                        theme.secondary,
                                                                        theme.accent,
                                                                    ].map(
                                                                        (
                                                                            color,
                                                                        ) => (
                                                                            <span
                                                                                key={`${theme.key}-${color}`}
                                                                                className="size-4 rounded-full border border-black/10"
                                                                                style={{
                                                                                    backgroundColor:
                                                                                        color,
                                                                                }}
                                                                            />
                                                                        ),
                                                                    )}
                                                                </div>
                                                                <span className="text-[10px] font-bold text-[#6e00b3] uppercase">
                                                                    {selected
                                                                        ? 'Selected'
                                                                        : 'Select'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <FieldError
                                            message={form.errors.theme_key}
                                        />

                                        <div className="mt-7 flex items-center justify-between border-t border-[#ece9f4] pt-5">
                                            <button
                                                type="button"
                                                onClick={() => setStep(1)}
                                                className="inline-flex items-center gap-2 !rounded-full border border-[#e2dced] bg-white px-5 py-2.5 text-sm font-semibold text-[#12101a] transition hover:bg-[#faf9fc]"
                                            >
                                                <ArrowLeft className="size-4" />
                                                Back
                                            </button>
                                            <button
                                                type="button"
                                                disabled={!selectedTheme}
                                                onClick={() => setStep(3)}
                                                className="inline-flex items-center gap-2 !rounded-full bg-[#12101a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2a2638] disabled:opacity-50"
                                            >
                                                <span>
                                                    Next: School Details
                                                </span>
                                                <ArrowRight className="size-4" />
                                            </button>
                                        </div>
                                    </div>
                                ) : null}

                                {/* STEP 3: CONTACT & SCHOOL DETAILS */}
                                {step === 3 ? (
                                    <div>
                                        <div className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                            Step 3 of 4
                                        </div>
                                        <h2 className="mt-1 text-xl font-bold text-[#12101a]">
                                            Contact &amp; school details
                                        </h2>

                                        {/* Sub-card 1: Requester */}
                                        <div className="mt-5 rounded-2xl border border-[#ece9f4] bg-[#faf9fc] p-5">
                                            <div className="mb-4 flex items-center gap-2 text-xs font-bold tracking-wider text-[#12101a] uppercase">
                                                <User className="size-4 text-[#6e00b3]" />
                                                Requester Contact
                                            </div>
                                            <div className="grid gap-4 md:grid-cols-3">
                                                <Field
                                                    label="Your full name"
                                                    value={
                                                        form.data.requester_name
                                                    }
                                                    onChange={(value) =>
                                                        form.setData(
                                                            'requester_name',
                                                            value,
                                                        )
                                                    }
                                                    placeholder="Rajesh Sharma"
                                                    error={
                                                        form.errors
                                                            .requester_name
                                                    }
                                                    required
                                                />
                                                <Field
                                                    label="Your email"
                                                    type="email"
                                                    value={
                                                        form.data
                                                            .requester_email
                                                    }
                                                    onChange={(value) =>
                                                        form.setData(
                                                            'requester_email',
                                                            value,
                                                        )
                                                    }
                                                    placeholder="principal@school.in"
                                                    error={
                                                        form.errors
                                                            .requester_email
                                                    }
                                                    required
                                                />
                                                <Field
                                                    label="Phone number"
                                                    value={
                                                        form.data
                                                            .requester_phone
                                                    }
                                                    onChange={(value) =>
                                                        form.setData(
                                                            'requester_phone',
                                                            value,
                                                        )
                                                    }
                                                    placeholder="+91 98290 12345"
                                                    error={
                                                        form.errors
                                                            .requester_phone
                                                    }
                                                />
                                            </div>
                                        </div>

                                        {/* Sub-card 2: School Info */}
                                        <div className="mt-5 rounded-2xl border border-[#ece9f4] bg-[#faf9fc] p-5">
                                            <div className="mb-4 flex items-center gap-2 text-xs font-bold tracking-wider text-[#12101a] uppercase">
                                                <Building2 className="size-4 text-[#6e00b3]" />
                                                School Identity &amp; Branding
                                            </div>
                                            <div className="grid gap-4 md:grid-cols-2">
                                                <Field
                                                    label="School name"
                                                    value={
                                                        form.data.school_name
                                                    }
                                                    onChange={(value) =>
                                                        form.setData(
                                                            'school_name',
                                                            value,
                                                        )
                                                    }
                                                    placeholder="Sunrise Public Academy"
                                                    error={
                                                        form.errors.school_name
                                                    }
                                                    required
                                                />
                                                <Field
                                                    label="Board / Affiliation"
                                                    value={form.data.board}
                                                    onChange={(value) =>
                                                        form.setData(
                                                            'board',
                                                            value,
                                                        )
                                                    }
                                                    placeholder="CBSE / RBSE / ICSE"
                                                    error={form.errors.board}
                                                />
                                                <Field
                                                    label="Official school email"
                                                    type="email"
                                                    value={
                                                        form.data.school_email
                                                    }
                                                    onChange={(value) =>
                                                        form.setData(
                                                            'school_email',
                                                            value,
                                                        )
                                                    }
                                                    placeholder="office@school.in"
                                                    error={
                                                        form.errors.school_email
                                                    }
                                                />
                                                <Field
                                                    label="School phone"
                                                    value={
                                                        form.data.school_phone
                                                    }
                                                    onChange={(value) =>
                                                        form.setData(
                                                            'school_phone',
                                                            value,
                                                        )
                                                    }
                                                    placeholder="+91 98290 00000"
                                                    error={
                                                        form.errors.school_phone
                                                    }
                                                />
                                                <div className="md:col-span-2">
                                                    <Field
                                                        label="Campus address / location"
                                                        value={
                                                            form.data.location
                                                        }
                                                        onChange={(value) =>
                                                            form.setData(
                                                                'location',
                                                                value,
                                                            )
                                                        }
                                                        placeholder="Near Main Bus Stand, Jaipur, Rajasthan"
                                                        error={
                                                            form.errors.location
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            {/* Logo Upload with Preview */}
                                            <div className="mt-4">
                                                <span className="mb-2 block text-[13px] font-semibold text-[#12101a]">
                                                    School logo (optional)
                                                </span>
                                                <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-[#cfc7df] bg-white px-4 py-3 transition hover:border-[#6e00b3]">
                                                    {logoPreview ? (
                                                        <img
                                                            src={logoPreview}
                                                            alt="Logo preview"
                                                            className="size-11 rounded-lg border border-black/10 object-cover"
                                                        />
                                                    ) : (
                                                        <span className="flex size-11 items-center justify-center rounded-lg bg-[#faf7ff] text-[#6e00b3]">
                                                            <ImagePlus className="size-5" />
                                                        </span>
                                                    )}
                                                    <div className="min-w-0 flex-1">
                                                        <div className="truncate text-xs font-semibold text-[#12101a]">
                                                            {form.data.logo
                                                                ? form.data.logo
                                                                      .name
                                                                : 'Click to upload school logo'}
                                                        </div>
                                                        <div className="text-[11px] text-[#6c6778]">
                                                            PNG, JPG, or WEBP
                                                        </div>
                                                    </div>
                                                    <input
                                                        type="file"
                                                        className="hidden"
                                                        accept="image/png,image/jpeg,image/jpg,image/webp"
                                                        onChange={(event) =>
                                                            handleLogoChange(
                                                                event.target
                                                                    .files?.[0] ??
                                                                    null,
                                                            )
                                                        }
                                                    />
                                                </label>
                                                <FieldError
                                                    message={form.errors.logo}
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-7 flex items-center justify-between border-t border-[#ece9f4] pt-5">
                                            <button
                                                type="button"
                                                onClick={() => setStep(2)}
                                                className="inline-flex items-center gap-2 !rounded-full border border-[#e2dced] bg-white px-5 py-2.5 text-sm font-semibold text-[#12101a] transition hover:bg-[#faf9fc]"
                                            >
                                                <ArrowLeft className="size-4" />
                                                Back
                                            </button>
                                            <button
                                                type="button"
                                                disabled={!canProceedStep3}
                                                onClick={() => setStep(4)}
                                                className="inline-flex items-center gap-2 !rounded-full bg-[#12101a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2a2638] disabled:opacity-50"
                                            >
                                                <span>
                                                    Next: Domain &amp; Launch
                                                </span>
                                                <ArrowRight className="size-4" />
                                            </button>
                                        </div>
                                    </div>
                                ) : null}

                                {/* STEP 4: DOMAIN & PAYMENT */}
                                {step === 4 ? (
                                    <div>
                                        <div className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                            Step 4 of 4
                                        </div>
                                        <h2 className="mt-1 text-xl font-bold text-[#12101a]">
                                            Verify domain &amp; continue to
                                            payment
                                        </h2>

                                        <div className="mt-5 grid gap-3 md:grid-cols-2">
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
                                                                '!rounded-2xl border px-4 py-4 text-left transition',
                                                                selected
                                                                    ? 'border-[#6e00b3] bg-[#faf7ff] ring-2 ring-[#6e00b3]/20'
                                                                    : 'border-[#e6e2ee] bg-[#faf9fc] hover:border-[#c8bedd]',
                                                            )}
                                                            onClick={() =>
                                                                form.setData(
                                                                    'domain_request_type',
                                                                    option.value,
                                                                )
                                                            }
                                                        >
                                                            <div className="text-sm font-bold text-[#12101a]">
                                                                {option.label}
                                                            </div>
                                                            <div className="mt-1 text-xs leading-5 text-[#5c586b]">
                                                                {option.value ===
                                                                'new_domain'
                                                                    ? 'Search for a new domain and continue when available.'
                                                                    : 'Use a domain you already own from any registrar.'}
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
                                                error={
                                                    form.errors.desired_domain
                                                }
                                                required
                                            />
                                        </div>

                                        <div className="mt-4">
                                            <DomainStatusCard
                                                domain={
                                                    form.data.desired_domain
                                                }
                                                domainRequestType={
                                                    form.data
                                                        .domain_request_type
                                                }
                                                loading={domainCheckLoading}
                                                result={domainCheckResult}
                                                onRefresh={refetchDomainCheck}
                                            />
                                        </div>

                                        <div className="mt-5">
                                            <TextAreaField
                                                label="Additional notes (optional)"
                                                value={form.data.message}
                                                onChange={(value) =>
                                                    form.setData(
                                                        'message',
                                                        value,
                                                    )
                                                }
                                                placeholder="Tell us about branding, launch urgency, or special pages."
                                                error={form.errors.message}
                                            />
                                        </div>

                                        {domainCheckResult?.expires_at ? (
                                            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
                                                Existing registration expires on{' '}
                                                {new Date(
                                                    domainCheckResult.expires_at,
                                                ).toLocaleString()}
                                                .
                                            </div>
                                        ) : null}

                                        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#ece9f4] pt-5">
                                            <button
                                                type="button"
                                                onClick={() => setStep(3)}
                                                className="inline-flex items-center gap-2 !rounded-full border border-[#e2dced] bg-white px-5 py-2.5 text-sm font-semibold text-[#12101a] transition hover:bg-[#faf9fc]"
                                            >
                                                <ArrowLeft className="size-4" />
                                                Back
                                            </button>

                                            <button
                                                type="submit"
                                                className="inline-flex items-center gap-2 !rounded-full bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] px-7 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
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
                                        </div>
                                    </div>
                                ) : null}
                            </form>
                        </div>

                        {/* Right Sticky Summary Sidebar */}
                        <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
                            <div className="rounded-3xl border border-[#e6e2ee] bg-white p-6 shadow-[0_20px_48px_-28px_rgba(18,16,26,0.14)]">
                                <div className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                    Order Summary
                                </div>
                                <div className="mt-2 text-xl font-bold text-[#12101a]">
                                    {selectedPlan?.name || 'Choose a plan'}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[#5c586b]">
                                    {selectedPlan?.description ||
                                        'Select a plan to view pricing.'}
                                </p>

                                <div className="mt-4 space-y-2.5 rounded-2xl border border-[#ece8f3] bg-[#faf9fc] p-4 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[#645e73]">
                                            Theme
                                        </span>
                                        <span className="flex items-center gap-1.5 font-semibold text-[#12101a]">
                                            {selectedTheme ? (
                                                <span
                                                    className="size-2.5 rounded-full"
                                                    style={{
                                                        backgroundColor:
                                                            selectedTheme.primary,
                                                    }}
                                                />
                                            ) : null}
                                            {selectedTheme?.name || 'Not set'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[#645e73]">
                                            Domain Type
                                        </span>
                                        <span className="font-semibold text-[#12101a]">
                                            {selectedDomainRequestType?.label ??
                                                'Owned domain'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[#645e73]">
                                            Domain
                                        </span>
                                        <span className="truncate font-semibold text-[#12101a]">
                                            {form.data.desired_domain.trim() ||
                                                'Pending'}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 rounded-2xl bg-[#12101a] p-5 text-white">
                                    <div className="text-[11px] font-semibold tracking-wider text-[#b6b0c7] uppercase">
                                        Total payable now
                                    </div>
                                    <div className="mt-1.5 text-3xl font-bold tracking-tight tabular-nums">
                                        {selectedPlan
                                            ? formatPlanPrice(
                                                  selectedPlan.price,
                                              )
                                            : '₹0'}
                                    </div>
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                        {gateway.supported_methods.map(
                                            (method) => (
                                                <span
                                                    key={method}
                                                    className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-medium text-white/90"
                                                >
                                                    {method}
                                                </span>
                                            ),
                                        )}
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center gap-2 text-xs text-[#5c586b]">
                                    <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
                                    <span>
                                        SSL certificate, custom DNS &amp;
                                        isolated database included.
                                    </span>
                                </div>
                            </div>

                            <div className="rounded-3xl border border-[#e6e2ee] bg-white p-5 shadow-2xs">
                                <div className="flex items-center gap-2 text-xs font-bold text-[#12101a]">
                                    <CreditCard className="size-4 text-[#6e00b3]" />
                                    What happens after payment?
                                </div>
                                <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#5c586b]">
                                    <li>
                                        1. Request is saved with your plan,
                                        theme &amp; school branding.
                                    </li>
                                    <li>
                                        2. Instant or superadmin-verified tenant
                                        provisioning starts.
                                    </li>
                                    <li>
                                        3. Your live campus portal &amp; DNS go
                                        live with SSL.
                                    </li>
                                </ol>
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
            <span className="mb-1.5 block text-[13px] font-semibold text-[#12101a]">
                {label}
                {required ? (
                    <span className="ml-0.5 text-rose-500">*</span>
                ) : null}
            </span>
            <input
                className={cn(
                    'block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#12101a] transition outline-none placeholder:text-[#9b96aa] focus:ring-2 focus:ring-[#6e00b3]/15',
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
            <span className="mb-1.5 block text-[13px] font-semibold text-[#12101a]">
                {label}
            </span>
            <textarea
                className={cn(
                    'block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#12101a] transition outline-none placeholder:text-[#9b96aa] focus:ring-2 focus:ring-[#6e00b3]/15',
                    error
                        ? 'border-rose-300 focus:border-rose-400'
                        : 'border-[#e2dced] focus:border-[#6e00b3]',
                )}
                rows={3}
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
