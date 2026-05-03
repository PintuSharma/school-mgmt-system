import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Palette, QrCode } from 'lucide-react';
import React from 'react';
import { ActiveSchoolsMap } from '@/components/school/active-schools-map';
import { DomainStatusCard } from '@/components/domain/domain-status-card';
import { useDomainCheck } from '@/hooks/use-domain-check';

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
        checkedDomainForStatus === form.data.desired_domain.trim().toLowerCase();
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
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,#dbeafe_0%,transparent_32%),linear-gradient(180deg,#f8fafc_0%,#ecfeff_44%,#f8fafc_100%)] px-4 py-8 sm:px-6 lg:px-8">
            <Head title="Buy School Website Plan" />

            <div className="mx-auto max-w-7xl space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href="/"
                        className="inline-flex items-center rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 no-underline shadow-sm"
                    >
                        Back to portal
                    </Link>
                    <div className="flex flex-wrap gap-2">
                        {gateway.supported_methods.map((method) => (
                            <span
                                key={method}
                                className="rounded-full border border-teal-200 bg-white/85 px-3 py-1 text-xs font-semibold text-teal-800 shadow-sm"
                            >
                                {method}
                            </span>
                        ))}
                    </div>
                </div>

                <ActiveSchoolsMap schools={mappableActiveSchools} />

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_360px]">
                    <div className="rounded-[32px] border border-slate-200/80 bg-white/88 p-6 shadow-[0_25px_60px_rgba(15,23,42,0.08)] backdrop-blur">
                        {flash?.success ? (
                            <div className="mb-4 rounded-[18px] border border-emerald-300 bg-emerald-50 px-4 py-4 text-sm text-emerald-700">
                                {flash.success}
                            </div>
                        ) : null}
                        {flash?.error ? (
                            <div className="mb-4 rounded-[18px] border border-rose-300 bg-rose-50 px-4 py-4 text-sm text-rose-700">
                                {flash.error}
                            </div>
                        ) : null}

                        <form
                            className="space-y-8"
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post('/school-website-request', {
                                    forceFormData: true,
                                });
                            }}
                        >
                            <div>
                                <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                    1. Choose a plan
                                </div>
                                <div className="mt-4 grid gap-4 xl:grid-cols-2">
                                    {plans.map((plan) => {
                                        const selected =
                                            String(plan.id) ===
                                            form.data.plan_id;

                                        return (
                                            <button
                                                key={plan.id}
                                                type="button"
                                                className={`rounded-[26px] border p-5 text-left transition ${
                                                    selected
                                                        ? 'border-teal-500 bg-teal-50 shadow-[0_18px_40px_rgba(13,148,136,0.18)]'
                                                        : 'border-slate-200 bg-slate-50 hover:border-teal-300'
                                                }`}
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
                                                    <div>
                                                        <div className="text-xl font-semibold text-slate-900">
                                                            {plan.name}
                                                        </div>
                                                        <div className="mt-2 text-sm leading-6 text-slate-600">
                                                            {plan.description}
                                                        </div>
                                                    </div>
                                                    {selected ? (
                                                        <CheckCircle2 className="size-5 text-teal-600" />
                                                    ) : null}
                                                </div>
                                                <div className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-slate-900">
                                                    INR {plan.price}
                                                </div>
                                                <div className="mt-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                                                    {plan.auto_provision_on_payment
                                                        ? 'Instant eligible after payment'
                                                        : 'Paid, then superadmin approval'}
                                                </div>
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    {plan.features
                                                        .slice(0, 4)
                                                        .map((feature) => (
                                                            <span
                                                                key={feature}
                                                                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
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

                            <div>
                                <div className="flex items-center gap-3">
                                    <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                        2. Choose a theme
                                    </div>
                                    <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600">
                                        Saved with your request
                                    </div>
                                </div>
                                <div className="mt-4 -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2">
                                    {visibleThemes.map((theme) => {
                                        const selected =
                                            theme.key === form.data.theme_key;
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
                                                className={`w-[280px] shrink-0 snap-start rounded-[26px] border p-5 text-left transition sm:w-[320px] ${
                                                    selected
                                                        ? 'border-slate-950 bg-slate-950 text-white shadow-[0_24px_50px_rgba(15,23,42,0.16)]'
                                                        : accessible
                                                          ? 'border-slate-200 bg-slate-50 hover:border-slate-300'
                                                          : 'cursor-not-allowed border-slate-200 bg-slate-100/80 text-slate-400 opacity-70'
                                                }`}
                                                onClick={() =>
                                                    form.setData(
                                                        'theme_key',
                                                        theme.key,
                                                    )
                                                }
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span
                                                                className="inline-flex size-2.5 rounded-full"
                                                                style={{
                                                                    backgroundColor:
                                                                        theme.primary,
                                                                }}
                                                            />
                                                            <div className="text-lg font-semibold">
                                                                {theme.name}
                                                            </div>
                                                        </div>
                                                        <div
                                                            className={`mt-2 text-sm leading-6 ${
                                                                selected
                                                                    ? 'text-white/76'
                                                                    : 'text-slate-600'
                                                            }`}
                                                        >
                                                            {theme.description ||
                                                                'A polished school website theme.'}
                                                        </div>
                                                    </div>
                                                    {selected ? (
                                                        <CheckCircle2 className="size-5 shrink-0" />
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
                                                            className="inline-flex size-8 rounded-full border border-white/70 shadow-sm"
                                                            style={{
                                                                backgroundColor:
                                                                    color,
                                                            }}
                                                        />
                                                    ))}
                                                </div>

                                                <div
                                                    className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                        selected
                                                            ? 'bg-white/10 text-white'
                                                            : accessible
                                                              ? 'bg-white text-slate-700 shadow-sm'
                                                              : 'bg-slate-200 text-slate-500'
                                                    }`}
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
                                <FieldError message={form.errors.theme_key} />
                            </div>

                            <div>
                                <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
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
                                            form.setData('school_name', value)
                                        }
                                        error={form.errors.school_name}
                                        required
                                    />
                                    <Field
                                        label="School email"
                                        type="email"
                                        value={form.data.school_email}
                                        onChange={(value) =>
                                            form.setData('school_email', value)
                                        }
                                        error={form.errors.school_email}
                                    />
                                    <Field
                                        label="School phone"
                                        value={form.data.school_phone}
                                        onChange={(value) =>
                                            form.setData('school_phone', value)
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

                                <div className="mt-4">
                                    <label className="block">
                                        <span className="mb-2 block text-sm font-semibold text-slate-800">
                                            School logo
                                        </span>
                                        <input
                                            className={`block w-full rounded-[18px] border bg-slate-50 px-4 py-3 text-sm text-slate-900 transition outline-none file:mr-4 file:rounded-full file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white ${
                                                form.errors.logo
                                                    ? 'border-rose-300 focus:border-rose-400'
                                                    : 'border-slate-200 focus:border-teal-500'
                                            }`}
                                            type="file"
                                            accept="image/png,image/jpeg,image/jpg,image/webp"
                                            onChange={(event) =>
                                                form.setData(
                                                    'logo',
                                                    event.target.files?.[0] ??
                                                        null,
                                                )
                                            }
                                        />
                                    </label>
                                    <div className="mt-2 text-xs text-slate-500">
                                        {form.data.logo
                                            ? `Selected: ${form.data.logo.name}`
                                            : 'Optional, but it helps super admin verify the school branding quickly.'}
                                    </div>
                                    <FieldError message={form.errors.logo} />
                                </div>

                                <div className="mt-4">
                                    <div className="mb-2 block text-sm font-semibold text-slate-800">
                                        Domain option
                                    </div>
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {domainRequestTypes.map((option) => {
                                            const selected =
                                                option.value ===
                                                form.data.domain_request_type;

                                            return (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    className={`rounded-[20px] border px-4 py-4 text-left transition ${
                                                        selected
                                                            ? 'border-teal-500 bg-teal-50 shadow-[0_18px_40px_rgba(13,148,136,0.12)]'
                                                            : 'border-slate-200 bg-slate-50 hover:border-teal-300'
                                                    }`}
                                                    onClick={() =>
                                                        form.setData(
                                                            'domain_request_type',
                                                            option.value,
                                                        )
                                                    }
                                                >
                                                    <div className="text-sm font-semibold text-slate-900">
                                                        {option.label}
                                                    </div>
                                                    <div className="mt-1 text-xs leading-5 text-slate-600">
                                                        {option.value ===
                                                        'new_domain'
                                                            ? 'Search for a domain and continue only when it is available.'
                                                            : 'Use a domain you already purchased from any registrar.'}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <FieldError
                                        message={
                                            form.errors.domain_request_type
                                        }
                                    />
                                </div>

                                <div className="mt-4">
                                    <Field
                                        label={
                                            form.data.domain_request_type ===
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
                                            form.data.domain_request_type ===
                                            'new_domain'
                                                ? 'greenvalleyschool.com'
                                                : 'portal.greenvalleyschool.com'
                                        }
                                        error={form.errors.desired_domain}
                                        required
                                    />
                                    <div className="mt-2 text-xs text-slate-500">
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

                                <div className="mt-4">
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

                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[18px] bg-slate-950 px-6 py-4 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={
                                    form.processing ||
                                    !gateway.configured ||
                                    !selectedPlan ||
                                    !selectedTheme ||
                                    !domainReadyForSubmit
                                }
                            >
                                Continue to payment
                            </button>
                            {!domainReadyForSubmit &&
                            form.data.desired_domain.trim() ? (
                                <div className="text-sm text-slate-500">
                                    {selectedDomainRequestType?.value ===
                                    'new_domain'
                                        ? 'Pick a domain that is currently available before continuing to payment.'
                                        : 'Use a valid domain that is not already assigned in this app before continuing to payment.'}
                                </div>
                            ) : null}
                        </form>
                    </div>

                    <aside className="space-y-5">
                        <div className="rounded-[30px] border border-slate-200/80 bg-white/90 p-6 shadow-sm">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                Selected plan
                            </div>
                            <div className="mt-3 text-2xl font-semibold text-slate-900">
                                {selectedPlan?.name || 'Choose a plan'}
                            </div>
                            <div className="mt-2 text-sm leading-6 text-slate-600">
                                {selectedPlan?.description ||
                                    'Pick a plan to continue into checkout.'}
                            </div>
                            <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-700">
                                <strong>Domain option:</strong>{' '}
                                {selectedDomainRequestType?.label ??
                                    'Already purchased domain'}
                            </div>
                            <div className="mt-5 rounded-[22px] bg-slate-950 px-5 py-5 text-white">
                                <div className="text-sm text-white/70">
                                    Total payable now
                                </div>
                                <div className="mt-2 text-4xl font-semibold tracking-[-0.04em]">
                                    INR {selectedPlan?.price || '0'}
                                </div>
                                <div className="mt-2 text-sm text-white/72">
                                    Payment is routed through the common
                                    platform checkout.
                                </div>
                            </div>
                            <div className="mt-5 rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-700">
                                {selectedPlan?.auto_provision_on_payment
                                    ? 'This plan is marked for automatic school website provisioning after successful payment, subject to domain availability.'
                                    : 'This plan takes payment first and then moves into superadmin approval before the website is provisioned.'}
                            </div>
                            {domainCheckResult?.expires_at ? (
                                <div className="mt-4 rounded-[20px] border border-amber-200 bg-amber-50 px-4 py-4 text-sm leading-6 text-amber-900">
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

                        <div className="rounded-[30px] border border-slate-200/80 bg-white/90 p-6 shadow-sm">
                            <div className="flex items-center gap-3 text-slate-900">
                                <Palette className="size-5 text-teal-600" />
                                <span className="font-semibold">
                                    Selected theme
                                </span>
                            </div>
                            <div className="mt-4 rounded-[22px] border border-slate-200 bg-slate-50 p-4">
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
                                                    className="inline-flex size-7 rounded-full border border-white shadow-sm"
                                                    style={{
                                                        backgroundColor: color,
                                                    }}
                                                />
                                            ))}
                                        </>
                                    ) : null}
                                </div>
                                <div className="mt-4 text-lg font-semibold text-slate-900">
                                    {selectedTheme?.name || 'No theme selected'}
                                </div>
                                <div className="mt-2 text-sm leading-6 text-slate-600">
                                    {selectedTheme?.description ||
                                        'Choose a plan and theme combination that matches the school brand.'}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-[30px] border border-slate-200/80 bg-white/90 p-6 shadow-sm">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                What happens next
                            </div>
                            <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
                                <li>
                                    1. Your request is saved with the selected
                                    plan, theme, and school details.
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

                        <div className="rounded-[30px] border border-slate-200/80 bg-white/90 p-6 shadow-sm">
                            <div className="flex items-center gap-3 text-slate-900">
                                <QrCode className="size-5 text-teal-600" />
                                <span className="font-semibold">
                                    Checkout methods
                                </span>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {gateway.supported_methods.map((method) => (
                                    <span
                                        key={method}
                                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                                    >
                                        {method}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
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
            <span className="mb-2 block text-sm font-semibold text-slate-800">
                {label}
            </span>
            <input
                className={`block w-full rounded-[18px] border bg-slate-50 px-4 py-3 text-sm text-slate-900 transition outline-none ${
                    error
                        ? 'border-rose-300 focus:border-rose-400'
                        : 'border-slate-200 focus:border-teal-500'
                }`}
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
            <span className="mb-2 block text-sm font-semibold text-slate-800">
                {label}
            </span>
            <textarea
                className={`block w-full rounded-[18px] border bg-slate-50 px-4 py-3 text-sm text-slate-900 transition outline-none ${
                    error
                        ? 'border-rose-300 focus:border-rose-400'
                        : 'border-slate-200 focus:border-teal-500'
                }`}
                rows={5}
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
        <div className="mt-2 text-xs font-medium text-rose-600">{message}</div>
    );
}
