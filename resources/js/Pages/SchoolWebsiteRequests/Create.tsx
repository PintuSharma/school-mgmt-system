import { useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Building2,
    Check,
    CheckCircle2,
    Globe,
    ImagePlus,
    Layers,
    Loader2,
    Palette,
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
    centralDomain?: string;
    existingDomains?: string[];
    themes: ThemeOption[];
    activeSchools: ActiveSchool[];
};

const STEPS = [
    { id: 1, label: 'Plan', icon: Layers },
    { id: 2, label: 'Theme', icon: Palette },
    { id: 3, label: 'School Info', icon: Building2 },
    { id: 4, label: 'Domain & Pay', icon: Globe },
] as const;

function generateSubdomainSlug(schoolName: string): string {
    const clean = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, '');

    return clean || 'school';
}

function ensureUniqueSubdomainDomain(
    slugSeed: string,
    centralDomain: string,
    existingDomains: string[],
): string {
    const clean =
        slugSeed
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, '')
            .replace(/^-+|-+$/g, '') || 'school';
    const existingSet = new Set(existingDomains.map((d) => d.toLowerCase()));
    let candidate = `${clean}.${centralDomain}`;
    let suffix = 2;

    while (existingSet.has(candidate)) {
        candidate = `${clean}${suffix}.${centralDomain}`;
        suffix += 1;
    }

    return candidate;
}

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

function parsePlanPrice(rawPrice: string | number): number {
    if (typeof rawPrice === 'number') {
        return Number.isFinite(rawPrice) ? rawPrice : 0;
    }

    const numeric = Number(String(rawPrice).replace(/[^0-9.]/g, ''));

    return Number.isFinite(numeric) ? numeric : 0;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SchoolWebsiteRequestCreate({
    plans,
    gateway,
    domainRequestTypes,
    centralDomain = 'schoolms.test',
    existingDomains = [],
    themes,
    activeSchools,
}: Props) {
    const { flash } = usePage<FlashProps>().props;
    const [step, setStep] = React.useState<number>(1);
    const [logoPreview, setLogoPreview] = React.useState<string | null>(null);
    const [subdomainEdited, setSubdomainEdited] = React.useState(false);

    const visibleThemes = React.useMemo(() => themes, [themes]);
    const initialPlan = plans[0] ?? null;
    const initialPlanId = initialPlan ? String(initialPlan.id) : '';
    const initialThemeKey = resolveThemeKeyForPlan(initialPlan, visibleThemes);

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
        domain_request_type: 'subdomain',
        plan_id: initialPlanId,
        theme_key: initialThemeKey,
        message: '',
    });

    const [previewThemeKey, setPreviewThemeKey] =
        React.useState<string>(initialThemeKey);

    const selectedPlan =
        plans.find((plan) => String(plan.id) === form.data.plan_id) ?? null;
    const selectedTheme =
        visibleThemes.find((theme) => theme.key === form.data.theme_key) ??
        null;
    const activePreviewTheme =
        visibleThemes.find((theme) => theme.key === previewThemeKey) ??
        selectedTheme ??
        visibleThemes[0] ??
        null;
    const mappableActiveSchools = React.useMemo(
        () => activeSchools.filter(hasActiveSchoolMapEntry),
        [activeSchools],
    );
    const isSubdomainMode = form.data.domain_request_type === 'subdomain';

    const subdomainSlug = React.useMemo(() => {
        const raw = form.data.desired_domain.trim().toLowerCase();
        const suffix = `.${centralDomain.toLowerCase()}`;
        const stripped = raw.endsWith(suffix)
            ? raw.slice(0, -suffix.length)
            : raw;

        return stripped.replace(/[^a-z0-9-]+/g, '').replace(/^-+|-+$/g, '');
    }, [form.data.desired_domain, centralDomain]);

    const subdomainFullDomain = subdomainSlug
        ? `${subdomainSlug}.${centralDomain}`
        : '';
    const subdomainTaken =
        subdomainFullDomain !== '' &&
        existingDomains.some(
            (d) => d.toLowerCase() === subdomainFullDomain.toLowerCase(),
        );

    const {
        loading: domainCheckLoading,
        result: domainCheckResult,
        checkedDomain: checkedDomainForStatus,
        refetch: refetchDomainCheck,
    } = useDomainCheck(
        isSubdomainMode ? '' : form.data.desired_domain,
        form.data.domain_request_type,
    );

    const domainCheckIsCurrent =
        checkedDomainForStatus ===
        form.data.desired_domain.trim().toLowerCase();
    const domainReadyForSubmit = isSubdomainMode
        ? subdomainSlug !== '' && !subdomainTaken
        : form.data.desired_domain.trim() !== '' &&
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

    const selectedPlanPrice = selectedPlan
        ? parsePlanPrice(selectedPlan.price)
        : 0;
    const isPaidPlan = selectedPlanPrice > 0;

    const validateStep = (targetStep: number): boolean => {
        if (targetStep === 1) {
            form.clearErrors('plan_id');

            if (!selectedPlan) {
                form.setError(
                    'plan_id',
                    'Please select a campus plan before continuing.',
                );

                return false;
            }

            return true;
        }

        if (targetStep === 2) {
            form.clearErrors('theme_key');

            if (!selectedTheme) {
                form.setError(
                    'theme_key',
                    'Please choose a school website theme before continuing.',
                );

                return false;
            }

            if (!themeAccessibleForPlan(selectedTheme, selectedPlan)) {
                form.setError(
                    'theme_key',
                    'This paid theme requires a paid plan. Pick a free theme or upgrade your plan.',
                );

                return false;
            }

            return true;
        }

        if (targetStep === 3) {
            form.clearErrors(
                'requester_name',
                'requester_email',
                'requester_phone',
                'school_name',
                'school_email',
                'school_phone',
            );

            let valid = true;

            if (form.data.requester_name.trim() === '') {
                form.setError('requester_name', 'Please enter your full name.');
                valid = false;
            }

            const requesterEmail = form.data.requester_email.trim();

            if (requesterEmail === '') {
                form.setError(
                    'requester_email',
                    'Please enter your email address.',
                );
                valid = false;
            } else if (!EMAIL_REGEX.test(requesterEmail)) {
                form.setError(
                    'requester_email',
                    'Please enter a valid email address.',
                );
                valid = false;
            }

            const requesterPhone = form.data.requester_phone.trim();

            if (
                requesterPhone !== '' &&
                requesterPhone.replace(/\D/g, '').length < 7
            ) {
                form.setError(
                    'requester_phone',
                    'Please enter a valid phone number.',
                );
                valid = false;
            }

            if (form.data.school_name.trim() === '') {
                form.setError('school_name', 'Please enter your school name.');
                valid = false;
            }

            const schoolEmail = form.data.school_email.trim();

            if (schoolEmail !== '' && !EMAIL_REGEX.test(schoolEmail)) {
                form.setError(
                    'school_email',
                    'Please enter a valid school email address.',
                );
                valid = false;
            }

            const schoolPhone = form.data.school_phone.trim();

            if (
                schoolPhone !== '' &&
                schoolPhone.replace(/\D/g, '').length < 7
            ) {
                form.setError(
                    'school_phone',
                    'Please enter a valid school phone number.',
                );
                valid = false;
            }

            return valid;
        }

        if (targetStep === 4) {
            form.clearErrors('domain_request_type', 'desired_domain');

            if (isSubdomainMode) {
                if (subdomainSlug === '') {
                    form.setError(
                        'desired_domain',
                        'Please enter a valid subdomain for your school.',
                    );

                    return false;
                }

                if (subdomainTaken) {
                    form.setError(
                        'desired_domain',
                        'This subdomain is already in use. Please choose another one.',
                    );

                    return false;
                }

                return true;
            }

            if (form.data.desired_domain.trim() === '') {
                form.setError(
                    'desired_domain',
                    'Please enter a domain name to verify.',
                );

                return false;
            }

            if (!domainReadyForSubmit) {
                form.setError(
                    'desired_domain',
                    domainCheckLoading
                        ? 'Please wait for the domain check to finish.'
                        : 'Please verify an eligible domain before continuing.',
                );

                return false;
            }

            return true;
        }

        return true;
    };

    const goToStep = (targetStep: number) => {
        if (targetStep <= step) {
            setStep(targetStep);

            return;
        }

        for (let s = step; s < targetStep; s += 1) {
            if (!validateStep(s)) {
                setStep(s);

                return;
            }
        }

        setStep(targetStep);
    };

    return (
        <PremiumShell
            currentPath="/school-website-request"
            title="Request Your School Website — SchoolMS"
            description="Choose your plan, pick a theme, enter school details, verify your domain, and launch your school website."
        >
            {/* Single-Viewport Full-Width Request Form */}
            <section
                id="request-form"
                className="flex scroll-mt-16 flex-col justify-center bg-[#f8f7fb] py-4 lg:h-[calc(100vh-4.5rem)]"
            >
                <div className="ub-container flex h-full w-full flex-col">
                    {/* Compact Combined Header + Stepper */}
                    <div className="mb-3 flex shrink-0 flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e3dcf2] bg-white px-3 py-1 text-[11px] font-semibold text-[#6e00b3]">
                                <Sparkles className="size-3" />
                                3–5 Day Launch
                            </span>
                            <h1 className="text-xl font-bold tracking-tight text-[#12101a] sm:text-2xl">
                                Launch your school{' '}
                                <span className="bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] bg-clip-text text-transparent">
                                    website &amp; portal
                                </span>
                            </h1>
                        </div>

                        {/* Interactive 4-Step Progress Bar */}
                        <nav
                            aria-label="Onboarding steps"
                            className="flex shrink-0 flex-nowrap items-center gap-1.5 overflow-x-auto"
                        >
                            {STEPS.map((item) => {
                                const isActive = step === item.id;
                                const isDone = step > item.id;

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => goToStep(item.id)}
                                        className={cn(
                                            'inline-flex shrink-0 items-center gap-1.5 !rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition',
                                            isActive
                                                ? 'border-[#6e00b3] bg-[#6e00b3] text-white shadow-sm'
                                                : isDone
                                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                  : 'border-[#e6e2ee] bg-white text-[#4b455b] hover:border-[#c8bedd]',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'flex size-4 items-center justify-center rounded-full text-[10px] font-bold',
                                                isActive
                                                    ? 'bg-white/20 text-white'
                                                    : isDone
                                                      ? 'bg-emerald-600 text-white'
                                                      : 'bg-[#f4f1fb] text-[#4b455b]',
                                            )}
                                        >
                                            {isDone ? (
                                                <Check className="size-2.5" />
                                            ) : (
                                                item.id
                                            )}
                                        </span>
                                        <span>
                                            {item.id === 4
                                                ? isPaidPlan
                                                    ? 'Domain & Pay'
                                                    : 'Domain & Save'
                                                : item.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Full-Width Wizard Card */}
                    <div className="flex min-h-0 min-w-0 flex-1 flex-col rounded-3xl border border-[#e6e2ee] bg-white p-4 shadow-[0_20px_54px_-30px_rgba(18,16,26,0.12)] sm:p-5">
                        {flash?.success ? (
                            <div className="mb-3 shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800">
                                {flash.success}
                            </div>
                        ) : null}
                        {flash?.error ? (
                            <div className="mb-3 shrink-0 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700">
                                {flash.error}
                            </div>
                        ) : null}

                        <form
                            className="flex min-h-0 flex-1 flex-col"
                            onSubmit={(event) => {
                                event.preventDefault();

                                for (const s of [1, 2, 3, 4]) {
                                    if (!validateStep(s)) {
                                        setStep(s);

                                        return;
                                    }
                                }

                                form.post('/school-website-request', {
                                    forceFormData: true,
                                    onSuccess: () => {
                                        if (!isPaidPlan) {
                                            form.reset();
                                            setLogoPreview(null);
                                            setSubdomainEdited(false);
                                            setStep(1);
                                        }
                                    },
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
                                <div className="flex flex-1 flex-col">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex flex-1 flex-col">
                                            <span className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                                Step 1 of 4
                                            </span>
                                            <h2 className="text-lg font-bold text-[#12101a]">
                                                Choose your campus plan
                                            </h2>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                                        {plans.map((plan) => {
                                            const selected =
                                                String(plan.id) ===
                                                form.data.plan_id;

                                            return (
                                                <button
                                                    key={plan.id}
                                                    type="button"
                                                    className={cn(
                                                        'flex h-full min-h-[330px] flex-col !rounded-2xl border p-4 text-left transition',
                                                        selected
                                                            ? 'border-2 border-black bg-[#faf9fc] shadow-[0_16px_34px_-20px_rgba(0,0,0,0.35)] ring-2 ring-black/15'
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
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <div className="text-base font-bold text-[#12101a]">
                                                                {plan.name}
                                                            </div>
                                                            <p className="mt-0.5 line-clamp-2 text-xs text-[#5c586b]">
                                                                {
                                                                    plan.description
                                                                }
                                                            </p>
                                                        </div>
                                                        {selected ? (
                                                            <CheckCircle2 className="size-4.5 shrink-0 text-black" />
                                                        ) : null}
                                                    </div>

                                                    <div className="mt-3 flex items-baseline justify-between gap-2">
                                                        <div className="text-xl font-bold tracking-tight text-[#12101a] tabular-nums">
                                                            {formatPlanPrice(
                                                                plan.price,
                                                            )}
                                                        </div>
                                                        <span className="inline-flex items-center gap-1 rounded-full border border-[#e4e0ec] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#3f3b4c]">
                                                            <Zap className="size-2.5 text-[#6e00b3]" />
                                                            {plan.auto_provision_on_payment
                                                                ? 'Instant'
                                                                : 'Approval'}
                                                        </span>
                                                    </div>

                                                    <ul className="mt-3 max-h-[220px] flex-1 space-y-1.5 overflow-y-auto border-t border-[#ece8f3] pt-3 pr-1">
                                                        {plan.features.map(
                                                            (feature) => (
                                                                <li
                                                                    key={
                                                                        feature
                                                                    }
                                                                    className="flex items-center gap-1.5 text-[11.5px] text-[#3f3b4c]"
                                                                >
                                                                    <Check className="size-3 shrink-0 text-emerald-600" />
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
                                    <FieldError message={form.errors.plan_id} />

                                    <div className="mt-auto flex shrink-0 items-center justify-between border-t border-[#ece9f4] pt-3.5">
                                        <span className="text-xs text-[#5c586b]">
                                            Selected:{' '}
                                            <strong className="text-[#12101a]">
                                                {selectedPlan?.name ?? 'None'}
                                            </strong>{' '}
                                            (
                                            {selectedPlan
                                                ? formatPlanPrice(
                                                      selectedPlan.price,
                                                  )
                                                : '₹0'}
                                            )
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => goToStep(2)}
                                            className="inline-flex items-center gap-2 !rounded-full bg-[#12101a] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2a2638]"
                                        >
                                            <span>Next: Choose Theme</span>
                                            <ArrowRight className="size-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ) : null}

                            {/* STEP 2: THEME */}
                            {step === 2 ? (
                                <div className="flex min-h-0 flex-1 flex-col">
                                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <span className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                                Step 2 of 4
                                            </span>
                                            <h2 className="text-lg font-bold text-[#12101a]">
                                                Preview &amp; pick your school
                                                website theme
                                            </h2>
                                        </div>
                                        {activePreviewTheme ? (
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold text-[#12101a]">
                                                    {activePreviewTheme.name}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase',
                                                        activePreviewTheme.access ===
                                                            'paid'
                                                            ? 'bg-amber-100 text-amber-800'
                                                            : 'bg-emerald-100 text-emerald-800',
                                                    )}
                                                >
                                                    {activePreviewTheme.access ===
                                                    'paid'
                                                        ? 'Paid'
                                                        : 'Free'}
                                                </span>
                                            </div>
                                        ) : null}
                                    </div>

                                    {/* Single Actual Live Theme Preview */}
                                    <div className="mt-3 min-h-[210px] flex-1 overflow-hidden rounded-2xl border border-[#e2dced] bg-[#faf9fc]">
                                        {activePreviewTheme ? (
                                            <StepThemeLivePreview
                                                themeKey={
                                                    activePreviewTheme.key
                                                }
                                                themeName={
                                                    activePreviewTheme.name
                                                }
                                            />
                                        ) : null}
                                    </div>

                                    {/* Horizontal Scrollbar Theme Selector */}
                                    <div className="mt-3 flex shrink-0 flex-nowrap gap-3 overflow-x-auto pb-2">
                                        {visibleThemes.map((theme) => {
                                            const isSelected =
                                                theme.key ===
                                                form.data.theme_key;
                                            const isPreviewing =
                                                theme.key ===
                                                activePreviewTheme?.key;
                                            const accessible =
                                                themeAccessibleForPlan(
                                                    theme,
                                                    selectedPlan,
                                                );
                                            const isPaid =
                                                theme.access === 'paid';

                                            return (
                                                <button
                                                    key={theme.key}
                                                    type="button"
                                                    onClick={() => {
                                                        setPreviewThemeKey(
                                                            theme.key,
                                                        );

                                                        if (accessible) {
                                                            form.setData(
                                                                'theme_key',
                                                                theme.key,
                                                            );
                                                        }
                                                    }}
                                                    className={cn(
                                                        'flex w-[205px] shrink-0 flex-col overflow-hidden !rounded-xl border text-left transition',
                                                        isSelected
                                                            ? 'border-2 border-black bg-[#faf9fc] shadow-sm'
                                                            : isPreviewing
                                                              ? 'border-[#6e00b3] bg-[#faf7ff]'
                                                              : 'border-[#e6e2ee] bg-white hover:border-[#bdb6cc]',
                                                    )}
                                                >
                                                    <div
                                                        className="flex items-center justify-between px-3 py-1.5 text-white"
                                                        style={{
                                                            background: `linear-gradient(120deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                                                        }}
                                                    >
                                                        <span className="truncate text-[11px] font-bold">
                                                            {theme.name}
                                                        </span>
                                                        {isSelected ? (
                                                            <CheckCircle2 className="size-3.5 shrink-0 text-white" />
                                                        ) : null}
                                                    </div>

                                                    <div className="flex items-center justify-between gap-2 px-3 py-2">
                                                        <div className="flex items-center gap-1">
                                                            {[
                                                                theme.primary,
                                                                theme.secondary,
                                                                theme.accent,
                                                            ].map((color) => (
                                                                <span
                                                                    key={`${theme.key}-${color}`}
                                                                    className="size-3 rounded-full border border-black/10"
                                                                    style={{
                                                                        backgroundColor:
                                                                            color,
                                                                    }}
                                                                />
                                                            ))}
                                                        </div>

                                                        <span
                                                            className={cn(
                                                                'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                                                                isPaid
                                                                    ? 'bg-amber-100 text-amber-800'
                                                                    : 'bg-emerald-100 text-emerald-800',
                                                            )}
                                                        >
                                                            {isPaid
                                                                ? 'Paid'
                                                                : 'Free'}
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <FieldError
                                        message={form.errors.theme_key}
                                    />

                                    <div className="mt-auto flex shrink-0 items-center justify-between border-t border-[#ece9f4] pt-3.5">
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="inline-flex items-center gap-1.5 !rounded-full border border-[#e2dced] bg-white px-5 py-2 text-xs font-semibold text-[#12101a] transition hover:bg-[#faf9fc]"
                                        >
                                            <ArrowLeft className="size-3.5" />
                                            Back
                                        </button>
                                        <div className="flex items-center gap-3">
                                            {activePreviewTheme &&
                                            !themeAccessibleForPlan(
                                                activePreviewTheme,
                                                selectedPlan,
                                            ) ? (
                                                <span className="text-[11px] font-medium text-amber-700">
                                                    Paid theme — select a paid
                                                    plan to use
                                                </span>
                                            ) : null}
                                            <button
                                                type="button"
                                                onClick={() => goToStep(3)}
                                                className="inline-flex items-center gap-2 !rounded-full bg-[#12101a] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2a2638]"
                                            >
                                                <span>
                                                    Next: School Details
                                                </span>
                                                <ArrowRight className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : null}

                            {/* STEP 3: CONTACT & SCHOOL DETAILS */}
                            {step === 3 ? (
                                <div className="flex min-h-0 flex-1 flex-col">
                                    <span className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                        Step 3 of 4
                                    </span>
                                    <h2 className="text-lg font-bold text-[#12101a]">
                                        Contact &amp; school details
                                    </h2>

                                    <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
                                        <div className="grid gap-4 lg:grid-cols-2">
                                            {/* Requester Contact */}
                                            <div className="rounded-2xl border border-[#ece9f4] bg-[#faf9fc] p-4">
                                                <div className="mb-3 flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#12101a] uppercase">
                                                    <User className="size-3.5 text-[#6e00b3]" />
                                                    Requester Contact
                                                </div>
                                                <div className="space-y-2.5">
                                                    <Field
                                                        label="Your full name"
                                                        value={
                                                            form.data
                                                                .requester_name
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
                                                </div>
                                            </div>

                                            {/* School Identity & Branding */}
                                            <div className="rounded-2xl border border-[#ece9f4] bg-[#faf9fc] p-4">
                                                <div className="mb-3 flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#12101a] uppercase">
                                                    <Building2 className="size-3.5 text-[#6e00b3]" />
                                                    School Identity
                                                </div>
                                                <div className="space-y-2.5">
                                                    <Field
                                                        label="School name"
                                                        value={
                                                            form.data
                                                                .school_name
                                                        }
                                                        onChange={(value) => {
                                                            form.setData(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    school_name:
                                                                        value,
                                                                    desired_domain:
                                                                        isSubdomainMode &&
                                                                        !subdomainEdited
                                                                            ? ensureUniqueSubdomainDomain(
                                                                                  generateSubdomainSlug(
                                                                                      value,
                                                                                  ),
                                                                                  centralDomain,
                                                                                  existingDomains,
                                                                              )
                                                                            : prev.desired_domain,
                                                                }),
                                                            );
                                                        }}
                                                        placeholder="Sunrise Public Academy"
                                                        error={
                                                            form.errors
                                                                .school_name
                                                        }
                                                        required
                                                    />
                                                    <Field
                                                        label="Board"
                                                        value={form.data.board}
                                                        onChange={(value) =>
                                                            form.setData(
                                                                'board',
                                                                value,
                                                            )
                                                        }
                                                        placeholder="CBSE / RBSE / ICSE"
                                                        error={
                                                            form.errors.board
                                                        }
                                                    />
                                                    <Field
                                                        label="School email"
                                                        type="email"
                                                        value={
                                                            form.data
                                                                .school_email
                                                        }
                                                        onChange={(value) =>
                                                            form.setData(
                                                                'school_email',
                                                                value,
                                                            )
                                                        }
                                                        placeholder="office@school.in"
                                                        error={
                                                            form.errors
                                                                .school_email
                                                        }
                                                    />
                                                    <Field
                                                        label="School phone"
                                                        value={
                                                            form.data
                                                                .school_phone
                                                        }
                                                        onChange={(value) =>
                                                            form.setData(
                                                                'school_phone',
                                                                value,
                                                            )
                                                        }
                                                        placeholder="+91 98290 00000"
                                                        error={
                                                            form.errors
                                                                .school_phone
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-3 grid gap-4 lg:grid-cols-2">
                                            <Field
                                                label="Campus address / location"
                                                value={form.data.location}
                                                onChange={(value) =>
                                                    form.setData(
                                                        'location',
                                                        value,
                                                    )
                                                }
                                                placeholder="Near Main Bus Stand, Jaipur, Rajasthan"
                                                error={form.errors.location}
                                            />

                                            <div className="flex flex-col">
                                                <span className="mb-1 block text-xs font-semibold text-[#12101a]">
                                                    School logo (optional)
                                                </span>
                                                <label className="!flex h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-[#cfc7df] bg-[#faf9fc] px-3 transition hover:border-[#6e00b3]">
                                                    {logoPreview ? (
                                                        <img
                                                            src={logoPreview}
                                                            alt="Logo preview"
                                                            className="size-6 shrink-0 rounded border border-black/10 object-cover"
                                                        />
                                                    ) : (
                                                        <ImagePlus className="size-4 shrink-0 text-[#6e00b3]" />
                                                    )}
                                                    <span className="truncate text-xs font-medium text-[#3f3b4c]">
                                                        {form.data.logo
                                                            ? form.data.logo
                                                                  .name
                                                            : 'Upload PNG, JPG, or WEBP'}
                                                    </span>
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
                                    </div>

                                    <div className="mt-auto flex shrink-0 items-center justify-between border-t border-[#ece9f4] pt-3.5">
                                        <button
                                            type="button"
                                            onClick={() => setStep(2)}
                                            className="inline-flex items-center gap-1.5 !rounded-full border border-[#e2dced] bg-white px-5 py-2 text-xs font-semibold text-[#12101a] transition hover:bg-[#faf9fc]"
                                        >
                                            <ArrowLeft className="size-3.5" />
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => goToStep(4)}
                                            className="inline-flex items-center gap-2 !rounded-full bg-[#12101a] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2a2638]"
                                        >
                                            <span>
                                                {isPaidPlan
                                                    ? 'Next: Domain & Pay'
                                                    : 'Next: Domain & Save'}
                                            </span>
                                            <ArrowRight className="size-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ) : null}

                            {/* STEP 4: DOMAIN & PAYMENT */}
                            {step === 4 ? (
                                <div className="flex min-h-0 flex-1 flex-col">
                                    <div className="shrink-0">
                                        <span className="text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                            Step 4 of 4
                                        </span>
                                        <h2 className="text-lg font-bold text-[#12101a]">
                                            {isPaidPlan
                                                ? 'Verify domain & continue to payment'
                                                : 'Verify domain & save'}
                                        </h2>
                                    </div>

                                    <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
                                        <div className="grid gap-2.5 md:grid-cols-3">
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
                                                                '!rounded-2xl border px-3.5 py-2.5 text-left transition',
                                                                selected
                                                                    ? 'border-2 border-black bg-[#faf9fc] ring-2 ring-black/15'
                                                                    : 'border-[#e6e2ee] bg-[#faf9fc] hover:border-[#c8bedd]',
                                                            )}
                                                            onClick={() => {
                                                                form.setData(
                                                                    'domain_request_type',
                                                                    option.value,
                                                                );

                                                                if (
                                                                    option.value ===
                                                                    'subdomain'
                                                                ) {
                                                                    setSubdomainEdited(
                                                                        false,
                                                                    );
                                                                    const base =
                                                                        generateSubdomainSlug(
                                                                            form
                                                                                .data
                                                                                .school_name,
                                                                        );
                                                                    form.setData(
                                                                        'desired_domain',
                                                                        ensureUniqueSubdomainDomain(
                                                                            base,
                                                                            centralDomain,
                                                                            existingDomains,
                                                                        ),
                                                                    );
                                                                } else if (
                                                                    form.data.desired_domain.endsWith(
                                                                        `.${centralDomain}`,
                                                                    )
                                                                ) {
                                                                    form.setData(
                                                                        'desired_domain',
                                                                        '',
                                                                    );
                                                                }
                                                            }}
                                                        >
                                                            <div className="text-xs font-bold text-[#12101a]">
                                                                {option.label}
                                                            </div>
                                                            <div className="mt-0.5 text-[11px] text-[#5c586b]">
                                                                {option.value ===
                                                                'subdomain'
                                                                    ? `Free *.${centralDomain} address — instant setup.`
                                                                    : option.value ===
                                                                        'new_domain'
                                                                      ? 'Search a new domain and register via GoDaddy.'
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

                                        <div className="mt-3 grid gap-4 lg:grid-cols-2">
                                            <div>
                                                {isSubdomainMode ? (
                                                    <div>
                                                        <div className="mb-1.5 flex items-center justify-between gap-2">
                                                            <label className="block text-xs font-semibold text-[#12101a]">
                                                                School subdomain{' '}
                                                                <span className="text-rose-500">
                                                                    *
                                                                </span>
                                                            </label>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSubdomainEdited(
                                                                        false,
                                                                    );
                                                                    const base =
                                                                        generateSubdomainSlug(
                                                                            form
                                                                                .data
                                                                                .school_name,
                                                                        );
                                                                    form.setData(
                                                                        'desired_domain',
                                                                        ensureUniqueSubdomainDomain(
                                                                            base,
                                                                            centralDomain,
                                                                            existingDomains,
                                                                        ),
                                                                    );
                                                                }}
                                                                className="text-[11px] font-semibold text-[#6e00b3] hover:underline"
                                                            >
                                                                Auto-generate
                                                                from school name
                                                            </button>
                                                        </div>
                                                        <div className="flex items-stretch overflow-hidden rounded-xl border border-[#dfd9eb] bg-[#fcfbfe] focus-within:border-[#6e00b3] focus-within:ring-2 focus-within:ring-[#6e00b3]/15">
                                                            <input
                                                                type="text"
                                                                value={
                                                                    subdomainSlug
                                                                }
                                                                onChange={(
                                                                    e,
                                                                ) => {
                                                                    setSubdomainEdited(
                                                                        true,
                                                                    );
                                                                    const cleaned =
                                                                        e.target.value
                                                                            .toLowerCase()
                                                                            .replace(
                                                                                /[^a-z0-9-]/g,
                                                                                '',
                                                                            );
                                                                    form.setData(
                                                                        'desired_domain',
                                                                        cleaned
                                                                            ? `${cleaned}.${centralDomain}`
                                                                            : '',
                                                                    );
                                                                }}
                                                                placeholder="ggssmandar"
                                                                className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-sm text-[#12101a] outline-none placeholder:text-[#9c95ad]"
                                                            />
                                                            <span className="flex shrink-0 items-center border-l border-[#e6e2ee] bg-[#f4f1fb] px-3 text-xs font-semibold text-[#4b455b]">
                                                                .{centralDomain}
                                                            </span>
                                                        </div>
                                                        <FieldError
                                                            message={
                                                                form.errors
                                                                    .desired_domain
                                                            }
                                                        />
                                                        <p className="mt-1.5 text-[11px] text-[#5c586b]">
                                                            Your school portal
                                                            will open at{' '}
                                                            <span className="font-semibold text-[#12101a]">
                                                                {subdomainFullDomain ||
                                                                    `school.${centralDomain}`}
                                                            </span>
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <Field
                                                        label={
                                                            form.data
                                                                .domain_request_type ===
                                                            'new_domain'
                                                                ? 'Search domain'
                                                                : 'Owned domain'
                                                        }
                                                        value={
                                                            form.data
                                                                .desired_domain
                                                        }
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
                                                            form.errors
                                                                .desired_domain
                                                        }
                                                        required
                                                    />
                                                )}
                                            </div>

                                            <div>
                                                {isSubdomainMode ? (
                                                    <div
                                                        className={cn(
                                                            'rounded-[18px] border px-3.5 py-3 text-xs shadow-sm',
                                                            subdomainTaken
                                                                ? 'border-rose-200 bg-rose-50 text-rose-900'
                                                                : 'border-emerald-200 bg-emerald-50 text-emerald-900',
                                                        )}
                                                    >
                                                        <div className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-75">
                                                            Free school
                                                            subdomain
                                                        </div>
                                                        <div className="mt-1 truncate text-sm font-semibold">
                                                            {subdomainFullDomain ||
                                                                `Enter a subdomain.${centralDomain}`}
                                                        </div>
                                                        <div className="mt-1 leading-5">
                                                            {subdomainTaken
                                                                ? 'This subdomain is already used by another school. Please adjust it or click Auto-generate.'
                                                                : 'Ready immediately on the central wildcard host (*.schoolms.test) — no extra domain purchase or server config needed.'}
                                                        </div>
                                                        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                                                            <div className="rounded-xl bg-white/60 px-2.5 py-2">
                                                                <div className="text-[10px] font-bold tracking-[0.14em] uppercase opacity-65">
                                                                    Routing
                                                                </div>
                                                                <div className="mt-0.5 text-xs font-medium">
                                                                    Wildcard (*.
                                                                    {
                                                                        centralDomain
                                                                    }
                                                                    )
                                                                </div>
                                                            </div>
                                                            <div className="rounded-xl bg-white/60 px-2.5 py-2">
                                                                <div className="text-[10px] font-bold tracking-[0.14em] uppercase opacity-65">
                                                                    Availability
                                                                </div>
                                                                <div className="mt-0.5 text-xs font-medium">
                                                                    {subdomainTaken
                                                                        ? 'Already taken'
                                                                        : subdomainSlug
                                                                          ? 'Available & ready'
                                                                          : 'Enter a subdomain'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <DomainStatusCard
                                                            domain={
                                                                form.data
                                                                    .desired_domain
                                                            }
                                                            domainRequestType={
                                                                form.data
                                                                    .domain_request_type
                                                            }
                                                            loading={
                                                                domainCheckLoading
                                                            }
                                                            result={
                                                                domainCheckResult
                                                            }
                                                            onRefresh={
                                                                refetchDomainCheck
                                                            }
                                                        />

                                                        {domainCheckResult?.expires_at ? (
                                                            <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                                                                Expires:{' '}
                                                                {new Date(
                                                                    domainCheckResult.expires_at,
                                                                ).toLocaleString()}
                                                            </div>
                                                        ) : null}
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-3">
                                            <TextAreaField
                                                label="Additional notes (optional)"
                                                value={form.data.message}
                                                onChange={(value) =>
                                                    form.setData(
                                                        'message',
                                                        value,
                                                    )
                                                }
                                                placeholder="Branding notes or launch urgency..."
                                                error={form.errors.message}
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-auto flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#ece9f4] pt-3.5">
                                        <button
                                            type="button"
                                            onClick={() => setStep(3)}
                                            className="inline-flex items-center gap-1.5 !rounded-full border border-[#e2dced] bg-white px-5 py-2 text-xs font-semibold text-[#12101a] transition hover:bg-[#faf9fc]"
                                        >
                                            <ArrowLeft className="size-3.5" />
                                            Back
                                        </button>

                                        <div className="flex flex-wrap items-center gap-4">
                                            <div className="text-right text-xs">
                                                <span className="text-[#5c586b]">
                                                    {selectedPlan?.name} ·{' '}
                                                    {selectedTheme?.name} ·{' '}
                                                </span>
                                                <strong className="text-sm text-[#12101a]">
                                                    {selectedPlan
                                                        ? isPaidPlan
                                                            ? formatPlanPrice(
                                                                  selectedPlan.price,
                                                              )
                                                            : 'Free (No payment required)'
                                                        : '₹0'}
                                                </strong>
                                            </div>
                                            <button
                                                type="submit"
                                                className="inline-flex items-center gap-2 !rounded-full bg-black px-6 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-[#272727] disabled:cursor-not-allowed disabled:opacity-50"
                                                disabled={
                                                    form.processing ||
                                                    (isPaidPlan &&
                                                        !gateway.configured)
                                                }
                                            >
                                                <span>
                                                    {isPaidPlan
                                                        ? 'Continue to payment'
                                                        : 'Save'}
                                                </span>
                                                <ArrowRight className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : null}
                        </form>
                    </div>
                </div>
            </section>

            {/* Full-Viewport Active Schools Map */}
            <ActiveSchoolsMap
                schools={mappableActiveSchools}
                fullViewport
                ctaHref="#request-form"
                ctaLabel="Request School Website"
            />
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
        <label className="!block w-full">
            <span className="mb-1 block text-xs font-semibold text-[#12101a]">
                {label}
                {required ? (
                    <span className="ml-0.5 text-rose-500">*</span>
                ) : null}
            </span>
            <input
                className={cn(
                    'block h-[38px] w-full rounded-xl border bg-white px-3 text-xs text-[#12101a] transition outline-none placeholder:text-[#9b96aa] focus:ring-2 focus:ring-[#6e00b3]/15',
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
        <label className="!block w-full">
            <span className="mb-1 block text-xs font-semibold text-[#12101a]">
                {label}
            </span>
            <textarea
                className={cn(
                    '!block !w-full rounded-xl border bg-white px-3 py-2 text-xs text-[#12101a] transition outline-none placeholder:text-[#9b96aa] focus:ring-2 focus:ring-[#6e00b3]/15',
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
        <div className="mt-1 text-[11px] font-medium text-rose-600">
            {message}
        </div>
    );
}

function StepThemeLivePreview({
    themeKey,
    themeName,
}: {
    themeKey: string;
    themeName: string;
}) {
    const containerRef = React.useRef<HTMLDivElement | null>(null);
    const [box, setBox] = React.useState<{ width: number; height: number }>({
        width: 960,
        height: 300,
    });
    const [loadedKey, setLoadedKey] = React.useState<string>('');

    const targetWidth = 1280;
    const previewUrl = `/themes/${encodeURIComponent(themeKey)}/preview`;
    const isLoading = loadedKey !== themeKey;

    React.useEffect(() => {
        const el = containerRef.current;

        if (!el) {
            return;
        }

        const updateSize = () => {
            if (!el) {
                return;
            }

            setBox({
                width: Math.max(320, el.clientWidth),
                height: Math.max(210, el.clientHeight),
            });
        };

        updateSize();

        if (typeof ResizeObserver !== 'undefined') {
            const observer = new ResizeObserver(updateSize);
            observer.observe(el);

            return () => observer.disconnect();
        }

        window.addEventListener('resize', updateSize);

        return () => window.removeEventListener('resize', updateSize);
    }, []);

    const scale = Math.min(1, box.width / targetWidth);
    const scaledHeight = Math.round(box.height / scale);

    return (
        <div
            ref={containerRef}
            className="relative h-full min-h-[210px] w-full overflow-hidden bg-white"
        >
            {isLoading ? (
                <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center gap-2 bg-white/85 backdrop-blur-xs">
                    <Loader2 className="size-4 animate-spin text-black" />
                    <span className="text-xs font-semibold text-[#12101a]">
                        Loading {themeName}...
                    </span>
                </div>
            ) : null}

            <iframe
                key={themeKey}
                src={previewUrl}
                title={`${themeName} live preview`}
                onLoad={() => setLoadedKey(themeKey)}
                style={{
                    width: `${targetWidth}px`,
                    height: `${scaledHeight}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                }}
                className="border-0 bg-white"
            />
        </div>
    );
}
