import { Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Building2,
    Check,
    CheckCircle2,
    Database,
    Globe2,
    ImagePlus,
    Rocket,
} from 'lucide-react';
import React from 'react';
import { DomainStatusCard } from '@/components/domain/domain-status-card';
import { useDomainCheck } from '@/hooks/use-domain-check';
import AdminLayout from '@/Layouts/AdminLayout';
import admin from '@/routes/admin';

type Plan = {
    id: number;
    name: string;
    slug: string;
    price: number;
    description: string | null;
    features: string[];
};

type CreateProps = {
    plans: Record<string, string>;
    planDetails: Plan[];
    databaseTemplate: {
        prefix: string;
        suffix: string;
    };
    centralDomain: string;
    existingDomains: string[];
    themes: Record<string, string>;
};

const steps = [
    { id: 1, title: 'School & Plan', icon: Building2 },
    { id: 2, title: 'Domain', icon: Globe2 },
    { id: 3, title: 'Database', icon: Database },
    { id: 4, title: 'Details & Launch', icon: Rocket },
] as const;

const inputClass =
    'block w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5';

export default function TenantCreate({
    plans,
    planDetails,
    databaseTemplate,
    centralDomain,
    existingDomains,
    themes,
}: CreateProps) {
    const [currentStep, setCurrentStep] =
        React.useState<(typeof steps)[number]['id']>(1);
    const [slugTouched, setSlugTouched] = React.useState(false);
    const [subdomainTouched, setSubdomainTouched] = React.useState(false);
    const form = useForm({
        name: '',
        slug: '',
        domain_mode: 'subdomain' as 'subdomain' | 'custom',
        subdomain: '',
        domain: '',
        plan_id: '',
        logo: null as File | null,
        board: '',
        address: '',
        latitude: '',
        longitude: '',
        principal: '',
        phone: '',
        email: '',
        slogan: '',
        established: '',
        overview: '',
        hero_title: '',
        hero_description: '',
        admission_note: '',
        theme_key: Object.keys(themes)[0] ?? 'ocean',
    });

    const selectedPlan =
        planDetails.find((plan) => String(plan.id) === form.data.plan_id) ??
        null;
    const normalizedSubdomain = subdomainify(form.data.subdomain);
    const subdomainFullDomain = normalizedSubdomain
        ? `${normalizedSubdomain}.${centralDomain}`
        : '';
    const normalizedDomain =
        form.data.domain_mode === 'subdomain'
            ? subdomainFullDomain
            : normalizeDomain(form.data.domain);
    const existingDomainSet = React.useMemo(
        () => new Set(existingDomains.map((d) => d.toLowerCase())),
        [existingDomains],
    );
    const subdomainTaken =
        Boolean(subdomainFullDomain) &&
        existingDomainSet.has(subdomainFullDomain.toLowerCase());
    const databaseName = buildDatabaseName(
        databaseTemplate.prefix,
        form.data.slug,
        databaseTemplate.suffix,
    );
    const adminEmail = normalizedDomain
        ? `admin@${normalizedDomain}`
        : 'admin@school-domain';
    const {
        loading: domainCheckLoading,
        result: domainCheckResult,
        refetch: refetchDomainCheck,
    } = useDomainCheck(
        form.data.domain_mode === 'custom' ? form.data.domain : '',
    );
    const domainCheckMatchesInput =
        domainCheckResult?.normalized_domain === normalizedDomain;
    const domainCanBeUsedForTenant =
        domainCheckResult?.can_use_for_tenant ?? false;
    const schoolStepComplete = Boolean(
        form.data.name && form.data.slug && form.data.plan_id,
    );
    const domainStepComplete =
        form.data.domain_mode === 'subdomain'
            ? Boolean(normalizedSubdomain) && !subdomainTaken
            : Boolean(form.data.domain.trim()) &&
              !domainCheckLoading &&
              domainCheckMatchesInput &&
              domainCanBeUsedForTenant;
    const readyToSubmit =
        schoolStepComplete && domainStepComplete && currentStep === 4;
    const firstError = getFirstError(form.errors);

    const goNext = () => {
        if (currentStep === 1 && !schoolStepComplete) {
            return;
        }

        if (currentStep === 2 && !domainStepComplete) {
            return;
        }

        setCurrentStep(
            (step) => Math.min(step + 1, 4) as (typeof steps)[number]['id'],
        );
    };

    const goBack = () => {
        setCurrentStep(
            (step) => Math.max(step - 1, 1) as (typeof steps)[number]['id'],
        );
    };

    const submitTenant = () => {
        if (!schoolStepComplete) {
            setCurrentStep(1);

            return;
        }

        if (!domainStepComplete) {
            setCurrentStep(2);

            return;
        }

        if (currentStep !== 4) {
            setCurrentStep(4);

            return;
        }

        form.post(admin.tenants.store().url, {
            forceFormData: true,
        });
    };

    return (
        <div className="w-full space-y-6">
            <section className="dashboard-3d-card rounded-[26px] border border-[var(--dashboard-line)] bg-white/95 p-6 shadow-sm dark:bg-white/5">
                {/* Top bar */}
                <div className="flex items-center justify-end">
                    <Link
                        href={admin.tenants.index().url}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline transition hover:opacity-90"
                    >
                        <ArrowLeft className="size-3.5" />
                        Back to tenants
                    </Link>
                </div>

                {/* Stepper */}
                <div className="mt-4 grid gap-2.5 sm:grid-cols-4">
                    {steps.map((step) => {
                        const Icon = step.icon;
                        const isActive = currentStep === step.id;
                        const isDone = step.id < currentStep;
                        const allowed = canNavigateToStep(
                            step.id,
                            schoolStepComplete,
                            domainStepComplete,
                        );

                        return (
                            <button
                                key={step.id}
                                type="button"
                                disabled={!allowed || form.processing}
                                onClick={() => {
                                    if (allowed) {
                                        setCurrentStep(step.id);
                                    }
                                }}
                                className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition ${
                                    isActive
                                        ? '!border-2 !border-black bg-black/5 text-black shadow-sm dark:!border-white dark:bg-white/10 dark:text-white'
                                        : isDone
                                          ? 'border-emerald-300 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200'
                                          : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 text-[var(--dashboard-muted)] disabled:opacity-50'
                                }`}
                            >
                                <span
                                    className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                        isActive
                                            ? 'bg-black text-white dark:bg-white dark:text-black'
                                            : isDone
                                              ? 'bg-emerald-600 text-white'
                                              : 'bg-white text-[var(--dashboard-muted)] dark:bg-white/10'
                                    }`}
                                >
                                    {isDone ? (
                                        <Check className="size-3.5" />
                                    ) : (
                                        <Icon className="size-3.5" />
                                    )}
                                </span>
                                <span className="min-w-0 truncate text-xs font-semibold">
                                    {step.id}. {step.title}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {firstError ? (
                    <div
                        className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                        role="alert"
                    >
                        {firstError}
                    </div>
                ) : null}

                <form
                    className="mt-6"
                    onSubmit={(event) => {
                        event.preventDefault();
                    }}
                    onKeyDown={(event) => {
                        const target = event.target;

                        if (
                            event.key === 'Enter' &&
                            currentStep < 4 &&
                            target instanceof HTMLElement &&
                            target.tagName !== 'TEXTAREA'
                        ) {
                            event.preventDefault();
                        }
                    }}
                >
                    {currentStep === 1 && (
                        <div className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <Field
                                    label="School name"
                                    error={form.errors.name}
                                >
                                    <input
                                        className={inputClass}
                                        value={form.data.name}
                                        onChange={(event) => {
                                            const nextName = event.target.value;
                                            const nextSlug = slugTouched
                                                ? form.data.slug
                                                : slugify(nextName);
                                            const nextSubdomain =
                                                subdomainTouched
                                                    ? form.data.subdomain
                                                    : makeUniqueSubdomain(
                                                          nextName,
                                                          centralDomain,
                                                          existingDomainSet,
                                                      );

                                            form.setData((prev) => ({
                                                ...prev,
                                                name: nextName,
                                                slug: nextSlug,
                                                subdomain: nextSubdomain,
                                                domain:
                                                    prev.domain_mode ===
                                                    'subdomain'
                                                        ? nextSubdomain
                                                            ? `${nextSubdomain}.${centralDomain}`
                                                            : ''
                                                        : prev.domain,
                                            }));
                                        }}
                                        placeholder="GGSS Mandar"
                                        required
                                    />
                                </Field>

                                <Field
                                    label="Slug (tenant ID)"
                                    error={form.errors.slug}
                                    helper="Used for tenant provisioning and database naming."
                                >
                                    <input
                                        className={inputClass}
                                        value={form.data.slug}
                                        onChange={(event) => {
                                            setSlugTouched(true);
                                            form.setData(
                                                'slug',
                                                slugify(event.target.value),
                                            );
                                        }}
                                        placeholder="ggss-mandar"
                                        required
                                    />
                                </Field>
                                <Field label="Plan" error={form.errors.plan_id}>
                                    <select
                                        className={inputClass}
                                        value={form.data.plan_id}
                                        onChange={(event) =>
                                            form.setData(
                                                'plan_id',
                                                event.target.value,
                                            )
                                        }
                                        required
                                    >
                                        <option value="">Select a plan</option>
                                        {Object.entries(plans).map(
                                            ([id, label]) => (
                                                <option key={id} value={id}>
                                                    {label}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </Field>
                            </div>

                            {selectedPlan ? (
                                <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-4 dark:border-violet-500/30 dark:bg-violet-500/10">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="text-sm font-bold text-[var(--dashboard-heading)]">
                                            {selectedPlan.name} package
                                        </div>
                                        <span className="rounded-full bg-violet-600 px-3 py-0.5 text-xs font-semibold text-white">
                                            ${selectedPlan.price} / month
                                        </span>
                                    </div>
                                    {selectedPlan.description ? (
                                        <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                            {selectedPlan.description}
                                        </div>
                                    ) : null}
                                    {selectedPlan.features.length > 0 ? (
                                        <ul className="mt-3 grid gap-1.5 pl-0 sm:grid-cols-2">
                                            {selectedPlan.features.map(
                                                (feature) => (
                                                    <li
                                                        key={feature}
                                                        className="flex items-center gap-2 text-xs text-[var(--dashboard-heading)]"
                                                    >
                                                        <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                                                        <span>{feature}</span>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    ) : null}
                                </div>
                            ) : null}
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div className="space-y-4">
                            <div className="grid gap-3 md:grid-cols-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        form.setData((prev) => ({
                                            ...prev,
                                            domain_mode: 'subdomain',
                                            domain: normalizedSubdomain
                                                ? `${normalizedSubdomain}.${centralDomain}`
                                                : '',
                                        }))
                                    }
                                    className={`rounded-2xl border p-4 text-left transition ${
                                        form.data.domain_mode === 'subdomain'
                                            ? '!border-2 !border-black bg-black/5 dark:!border-white dark:bg-white/10'
                                            : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 hover:border-slate-400'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-bold text-[var(--dashboard-heading)]">
                                            Auto-generated Subdomain
                                        </span>
                                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                            Wildcard
                                        </span>
                                    </div>
                                    <p className="mt-1.5 text-xs text-[var(--dashboard-muted)]">
                                        Uses{' '}
                                        <code className="font-mono">
                                            *.{centralDomain}
                                        </code>{' '}
                                        under the single wildcard Nginx virtual
                                        host without modifying Nginx config.
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        form.setData((prev) => ({
                                            ...prev,
                                            domain_mode: 'custom',
                                            domain:
                                                prev.domain &&
                                                !prev.domain.endsWith(
                                                    `.${centralDomain}`,
                                                )
                                                    ? prev.domain
                                                    : '',
                                        }))
                                    }
                                    className={`rounded-2xl border p-4 text-left transition ${
                                        form.data.domain_mode === 'custom'
                                            ? '!border-2 !border-black bg-black/5 dark:!border-white dark:bg-white/10'
                                            : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 hover:border-slate-400'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-bold text-[var(--dashboard-heading)]">
                                            Custom Domain
                                        </span>
                                        <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                                            Separate vhost
                                        </span>
                                    </div>
                                    <p className="mt-1.5 text-xs text-[var(--dashboard-muted)]">
                                        Use a purchased or new custom domain. A
                                        separate Nginx virtual host will be
                                        created for this school.
                                    </p>
                                </button>
                            </div>

                            {form.data.domain_mode === 'subdomain' ? (
                                <div className="space-y-4">
                                    <Field
                                        label="School subdomain"
                                        error={
                                            form.errors.subdomain ||
                                            form.errors.domain
                                        }
                                        helper={`Automatically generated from school name. Full URL: http://${subdomainFullDomain || `school.${centralDomain}`}`}
                                    >
                                        <div className="flex items-center overflow-hidden rounded-xl border border-[var(--dashboard-line)] bg-white focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/15 dark:bg-white/5">
                                            <input
                                                className="block w-full border-0 bg-transparent px-3.5 py-2.5 font-mono text-sm text-[var(--dashboard-heading)] outline-none"
                                                value={form.data.subdomain}
                                                onChange={(event) => {
                                                    setSubdomainTouched(true);
                                                    const clean = subdomainify(
                                                        event.target.value,
                                                    );
                                                    form.setData((prev) => ({
                                                        ...prev,
                                                        subdomain: clean,
                                                        domain: clean
                                                            ? `${clean}.${centralDomain}`
                                                            : '',
                                                    }));
                                                }}
                                                placeholder="ggssmandar"
                                                required
                                            />
                                            <span className="shrink-0 border-l border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3.5 py-2.5 font-mono text-xs font-semibold text-[var(--dashboard-muted)]">
                                                .{centralDomain}
                                            </span>
                                        </div>
                                    </Field>

                                    {subdomainTaken ? (
                                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                                            {subdomainFullDomain} is already
                                            assigned to another tenant. Choose a
                                            different subdomain.
                                        </div>
                                    ) : normalizedSubdomain ? (
                                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                                            <span className="font-mono font-bold">
                                                {subdomainFullDomain}
                                            </span>{' '}
                                            is available and will resolve
                                            automatically via the wildcard Nginx
                                            virtual host (
                                            <code className="font-mono">
                                                server_name {centralDomain} *.
                                                {centralDomain};
                                            </code>
                                            ).
                                        </div>
                                    ) : null}
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <Field
                                        label="Custom domain"
                                        error={form.errors.domain}
                                        helper="Enter an already purchased or new custom domain. A separate Nginx virtual host will be created for this domain."
                                    >
                                        <input
                                            className={inputClass}
                                            value={form.data.domain}
                                            onChange={(event) =>
                                                form.setData(
                                                    'domain',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="ggssmandar.com"
                                            required
                                        />
                                    </Field>

                                    <DomainStatusCard
                                        domain={form.data.domain}
                                        loading={domainCheckLoading}
                                        result={domainCheckResult}
                                        onRefresh={refetchDomainCheck}
                                    />

                                    {form.data.domain.trim() &&
                                    domainCheckMatchesInput &&
                                    domainCheckResult?.assigned_to_tenant ? (
                                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                                            This domain is already assigned to
                                            another tenant in this system.
                                        </div>
                                    ) : null}

                                    {form.data.domain.trim() &&
                                    domainCheckMatchesInput &&
                                    !domainCheckLoading &&
                                    !domainCheckResult?.assigned_to_tenant &&
                                    !domainCanBeUsedForTenant ? (
                                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
                                            GoDaddy could not confirm this
                                            domain yet. Please use a valid
                                            domain or recheck before continuing.
                                        </div>
                                    ) : null}

                                    {form.data.domain.trim() &&
                                    domainCheckMatchesInput &&
                                    !domainCheckLoading &&
                                    domainCheckResult?.status ===
                                        'not_configured' &&
                                    !domainCheckResult?.assigned_to_tenant ? (
                                        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-medium text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-200">
                                            GoDaddy lookup is not configured,
                                            but you can still continue as long
                                            as this domain is not already used
                                            in this app.
                                        </div>
                                    ) : null}
                                </div>
                            )}

                            <div className="grid gap-3 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-4 text-xs sm:grid-cols-3">
                                <div>
                                    <div className="font-semibold text-[var(--dashboard-muted)]">
                                        Normalized domain
                                    </div>
                                    <div className="mt-1 font-mono font-semibold text-[var(--dashboard-heading)]">
                                        {normalizedDomain || 'Waiting input'}
                                    </div>
                                </div>
                                <div>
                                    <div className="font-semibold text-[var(--dashboard-muted)]">
                                        Public website
                                    </div>
                                    <div className="mt-1 font-mono font-semibold text-violet-600 dark:text-violet-400">
                                        {normalizedDomain
                                            ? `http://${normalizedDomain}`
                                            : 'http://school-domain'}
                                    </div>
                                </div>
                                <div>
                                    <div className="font-semibold text-[var(--dashboard-muted)]">
                                        Tenant admin login
                                    </div>
                                    <div className="mt-1 font-mono font-semibold text-[var(--dashboard-heading)]">
                                        {adminEmail}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {currentStep === 3 && (
                        <div className="space-y-4">
                            <Field label="Generated database name">
                                <input
                                    className={`${inputClass} font-mono`}
                                    value={
                                        databaseName || 'Enter slug in step 1'
                                    }
                                    readOnly
                                />
                            </Field>

                            <Field label="Database bootstrap">
                                <textarea
                                    className={`${inputClass} font-mono text-xs leading-6`}
                                    rows={5}
                                    readOnly
                                    value={[
                                        'A separate tenant database will be created automatically.',
                                        `Database name: ${databaseName || 'Pending slug'}`,
                                        'Tenant migrations will run automatically.',
                                        'All tenant tables such as users, classes, students, staff, attendance, fees, exams, and subjects will be created.',
                                    ].join('\n')}
                                />
                            </Field>

                            <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-medium text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-200">
                                After submit, the platform creates a separate
                                database and full tenant schema for this school
                                domain automatically.
                            </div>
                        </div>
                    )}

                    {currentStep === 4 && (
                        <div className="space-y-5">
                            <div className="grid gap-4 md:grid-cols-2">
                                <Field label="Board" error={form.errors.board}>
                                    <input
                                        className={inputClass}
                                        value={form.data.board}
                                        onChange={(event) =>
                                            form.setData(
                                                'board',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="CBSE / RBSE / ICSE"
                                    />
                                </Field>

                                <Field
                                    label="Theme"
                                    error={form.errors.theme_key}
                                >
                                    <select
                                        className={inputClass}
                                        value={form.data.theme_key}
                                        onChange={(event) =>
                                            form.setData(
                                                'theme_key',
                                                event.target.value,
                                            )
                                        }
                                    >
                                        {Object.entries(themes).map(
                                            ([value, label]) => (
                                                <option
                                                    key={value}
                                                    value={value}
                                                >
                                                    {label}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </Field>

                                <Field
                                    label="School address"
                                    error={form.errors.address}
                                    className="md:col-span-2"
                                >
                                    <input
                                        className={inputClass}
                                        value={form.data.address}
                                        onChange={(event) =>
                                            form.setData(
                                                'address',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Near Main Bus Stand, Mandar, Sirohi, Rajasthan"
                                    />
                                </Field>

                                <Field
                                    label="Latitude"
                                    error={form.errors.latitude}
                                >
                                    <input
                                        className={inputClass}
                                        type="number"
                                        step="any"
                                        value={form.data.latitude}
                                        onChange={(event) =>
                                            form.setData(
                                                'latitude',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="26.9124"
                                    />
                                </Field>

                                <Field
                                    label="Longitude"
                                    error={form.errors.longitude}
                                >
                                    <input
                                        className={inputClass}
                                        type="number"
                                        step="any"
                                        value={form.data.longitude}
                                        onChange={(event) =>
                                            form.setData(
                                                'longitude',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="75.7873"
                                    />
                                </Field>

                                <Field
                                    label="Principal"
                                    error={form.errors.principal}
                                >
                                    <input
                                        className={inputClass}
                                        value={form.data.principal}
                                        onChange={(event) =>
                                            form.setData(
                                                'principal',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>

                                <Field label="Phone" error={form.errors.phone}>
                                    <input
                                        className={inputClass}
                                        value={form.data.phone}
                                        onChange={(event) =>
                                            form.setData(
                                                'phone',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>

                                <Field label="Email" error={form.errors.email}>
                                    <input
                                        className={inputClass}
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) =>
                                            form.setData(
                                                'email',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>

                                <Field
                                    label="Established"
                                    error={form.errors.established}
                                >
                                    <input
                                        className={inputClass}
                                        value={form.data.established}
                                        onChange={(event) =>
                                            form.setData(
                                                'established',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="2008"
                                    />
                                </Field>

                                <Field
                                    label="Slogan"
                                    error={form.errors.slogan}
                                >
                                    <input
                                        className={inputClass}
                                        value={form.data.slogan}
                                        onChange={(event) =>
                                            form.setData(
                                                'slogan',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>

                                <Field
                                    label="Hero title"
                                    error={form.errors.hero_title}
                                >
                                    <input
                                        className={inputClass}
                                        value={form.data.hero_title}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_title',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            </div>

                            <div>
                                <span className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                                    School logo (optional)
                                </span>
                                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-3.5 transition hover:border-violet-400">
                                    <ImagePlus className="size-5 shrink-0 text-violet-600 dark:text-violet-400" />
                                    <span className="text-xs font-semibold text-[var(--dashboard-heading)]">
                                        {form.data.logo
                                            ? form.data.logo.name
                                            : 'Click to choose school logo (PNG, JPG, WEBP)'}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/jpg,image/webp"
                                        className="hidden"
                                        onChange={(event) =>
                                            form.setData(
                                                'logo',
                                                event.target.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                </label>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <Field
                                    label="Hero description"
                                    error={form.errors.hero_description}
                                >
                                    <textarea
                                        className={inputClass}
                                        rows={2}
                                        value={form.data.hero_description}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_description',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>

                                <Field
                                    label="School overview"
                                    error={form.errors.overview}
                                >
                                    <textarea
                                        className={inputClass}
                                        rows={2}
                                        value={form.data.overview}
                                        onChange={(event) =>
                                            form.setData(
                                                'overview',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            </div>

                            <Field
                                label="Admission note"
                                error={form.errors.admission_note}
                            >
                                <textarea
                                    className={inputClass}
                                    rows={2}
                                    value={form.data.admission_note}
                                    onChange={(event) =>
                                        form.setData(
                                            'admission_note',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            {/* Summary */}
                            <div className="grid gap-3 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                                <div>
                                    <span className="font-semibold text-[var(--dashboard-muted)]">
                                        School:{' '}
                                    </span>
                                    <span className="font-semibold text-[var(--dashboard-heading)]">
                                        {form.data.name || 'Not set'}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-semibold text-[var(--dashboard-muted)]">
                                        Domain:{' '}
                                    </span>
                                    <span className="font-mono font-semibold text-[var(--dashboard-heading)]">
                                        {normalizedDomain || 'Not set'}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-semibold text-[var(--dashboard-muted)]">
                                        Database:{' '}
                                    </span>
                                    <span className="font-mono font-semibold text-[var(--dashboard-heading)]">
                                        {databaseName || 'Not set'}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-semibold text-[var(--dashboard-muted)]">
                                        Package:{' '}
                                    </span>
                                    <span className="font-semibold text-[var(--dashboard-heading)]">
                                        {selectedPlan?.name ?? 'Not selected'}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-semibold text-[var(--dashboard-muted)]">
                                        Theme:{' '}
                                    </span>
                                    <span className="font-semibold text-[var(--dashboard-heading)]">
                                        {themes[form.data.theme_key] ??
                                            'Not selected'}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-semibold text-[var(--dashboard-muted)]">
                                        Coordinates:{' '}
                                    </span>
                                    <span className="font-semibold text-[var(--dashboard-heading)]">
                                        {form.data.latitude &&
                                        form.data.longitude
                                            ? `${form.data.latitude}, ${form.data.longitude}`
                                            : 'Not set'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Navigation Footer */}
                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--dashboard-line)] pt-5">
                        <button
                            type="button"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:opacity-90 disabled:opacity-45"
                            onClick={goBack}
                            disabled={currentStep === 1 || form.processing}
                        >
                            <ArrowLeft className="size-4" />
                            Back
                        </button>

                        {currentStep < 4 ? (
                            <button
                                type="button"
                                className="inline-flex items-center gap-2 rounded-2xl bg-[var(--dashboard-button)] px-6 py-2.5 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-md transition hover:opacity-95 disabled:opacity-45"
                                onClick={goNext}
                                disabled={
                                    form.processing ||
                                    (currentStep === 1 &&
                                        !schoolStepComplete) ||
                                    (currentStep === 2 && !domainStepComplete)
                                }
                            >
                                Next step
                                <ArrowRight className="size-4" />
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="inline-flex items-center gap-2 rounded-2xl bg-[var(--dashboard-button)] px-6 py-2.5 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-md transition hover:opacity-95 disabled:opacity-45"
                                onClick={submitTenant}
                                disabled={!readyToSubmit || form.processing}
                            >
                                <Rocket className="size-4" />
                                {form.processing
                                    ? 'Provisioning...'
                                    : 'Provision tenant'}
                            </button>
                        )}
                    </div>
                </form>
            </section>
        </div>
    );
}

function Field({
    label,
    error,
    helper,
    className,
    children,
}: {
    label: string;
    error?: string;
    helper?: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <label className={`!block w-full ${className ?? ''}`}>
            <span className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                {label}
            </span>
            {children}
            {helper ? (
                <span className="mt-1 block text-[11px] text-[var(--dashboard-muted)]">
                    {helper}
                </span>
            ) : null}
            {error ? (
                <span className="mt-1 block text-xs text-rose-600">
                    {error}
                </span>
            ) : null}
        </label>
    );
}

TenantCreate.layout = (page: React.ReactNode) => (
    <AdminLayout title="Create tenant">{page}</AdminLayout>
);

function slugify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function subdomainify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, '')
        .replace(/^-+|-+$/g, '');
}

function makeUniqueSubdomain(
    schoolName: string,
    centralDomain: string,
    existingDomainSet: Set<string>,
) {
    const base = schoolName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '');

    if (!base) {
        return '';
    }

    let candidate = base;
    let suffix = 2;

    while (
        existingDomainSet.has(`${candidate}.${centralDomain}`.toLowerCase())
    ) {
        candidate = `${base}${suffix}`;
        suffix += 1;
    }

    return candidate;
}

function normalizeDomain(value: string) {
    const trimmed = value.trim().toLowerCase();

    if (!trimmed) {
        return '';
    }

    return trimmed.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
}

function buildDatabaseName(prefix: string, slug: string, suffix: string) {
    if (!slug.trim()) {
        return '';
    }

    return `${prefix}${slug.replace(/-/g, '_')}${suffix}`;
}

function canNavigateToStep(
    stepId: (typeof steps)[number]['id'],
    schoolStepComplete: boolean,
    domainStepComplete: boolean,
) {
    if (stepId === 1) {
        return true;
    }

    if (stepId === 2) {
        return schoolStepComplete;
    }

    if (stepId === 3 || stepId === 4) {
        return schoolStepComplete && domainStepComplete;
    }

    return false;
}

function getFirstError(errors: Record<string, string>) {
    return Object.values(errors).find(Boolean) ?? '';
}
