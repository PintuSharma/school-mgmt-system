import { Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    Check,
    CheckCircle2,
    Database,
    Globe2,
    ImagePlus,
    Layers,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    Sparkles,
    User,
} from 'lucide-react';
import React from 'react';
import { DomainStatusCard } from '@/components/domain/domain-status-card';
import { useDomainCheck } from '@/hooks/use-domain-check';
import AdminLayout from '@/Layouts/AdminLayout';

type Plan = {
    id: number;
    name: string;
    slug: string;
    price: number;
    description: string | null;
    features: string[];
    auto_provision_on_payment: boolean;
};

type Props = {
    request: {
        id: number;
        status: string;
        payment_status: string;
        requester_name: string;
        requester_email: string;
        requester_phone: string | null;
        school_name: string;
        school_email: string | null;
        school_phone: string | null;
        board: string | null;
        location: string | null;
        logo_url: string | null;
        desired_domain: string | null;
        domain_request_type: string;
        domain_request_type_label: string;
        plan_id: number | null;
        theme_key: string | null;
        message: string | null;
        approved_tenant_id: string | null;
    };
    defaults: {
        name: string;
        slug: string;
        domain: string | null;
        plan_id: number | null;
        theme_key: string;
        board: string | null;
        address: string | null;
        latitude: string;
        longitude: string;
        phone: string | null;
        email: string | null;
        tenant_admin_email: string;
        tenant_admin_name: string;
        hero_title: string;
        hero_description: string;
    };
    plans: Plan[];
    themes: Record<string, string>;
    databaseTemplate: {
        prefix: string;
        suffix: string;
    };
};

const inputClass =
    'block w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5';
const labelClass =
    'mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]';

export default function SchoolWebsiteRequestEdit({
    request,
    defaults,
    plans,
    themes,
    databaseTemplate,
}: Props) {
    const form = useForm({
        name: defaults.name ?? '',
        slug: defaults.slug ?? '',
        domain: defaults.domain ?? '',
        plan_id: defaults.plan_id
            ? String(defaults.plan_id)
            : plans[0]
              ? String(plans[0].id)
              : '',
        theme_key: defaults.theme_key || Object.keys(themes)[0] || 'ocean',
        board: defaults.board ?? '',
        address: defaults.address ?? '',
        latitude: defaults.latitude ?? '',
        longitude: defaults.longitude ?? '',
        principal: '',
        phone: defaults.phone ?? '',
        email: defaults.email ?? '',
        slogan: '',
        established: '',
        overview: request.message ?? '',
        hero_title: defaults.hero_title ?? '',
        hero_description: defaults.hero_description ?? '',
        admission_note: '',
        logo: null as File | null,
        tenant_admin_name: defaults.tenant_admin_name ?? '',
        tenant_admin_email: defaults.tenant_admin_email ?? '',
        tenant_admin_password: 'password',
    });

    const [logoPreview, setLogoPreview] = React.useState<string | null>(
        request.logo_url ?? null,
    );

    const selectedPlan =
        plans.find((plan) => String(plan.id) === form.data.plan_id) ?? null;
    const databaseName = buildDatabaseName(
        databaseTemplate.prefix,
        form.data.slug,
        databaseTemplate.suffix,
    );
    const isSubdomainMode = request.domain_request_type === 'subdomain';
    const {
        loading: domainCheckLoading,
        result: domainCheckResult,
        refetch: refetchDomainCheck,
    } = useDomainCheck(
        isSubdomainMode ? '' : form.data.domain,
        request.domain_request_type,
    );

    const firstError = Object.values(form.errors).find(Boolean) ?? '';

    const handleLogoChange = (file: File | null) => {
        form.setData('logo', file);

        if (!file) {
            setLogoPreview(request.logo_url ?? null);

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

    return (
        <div className="space-y-6">
            {/* Top Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/school-website-requests"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--dashboard-line)] bg-white/90 px-4 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline transition hover:opacity-85 dark:bg-white/5"
                    >
                        <ArrowLeft className="size-3.5" />
                        <span>Back to requests</span>
                    </Link>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-[var(--dashboard-heading)]">
                                {request.school_name}
                            </h1>
                            <StatusBadge status={request.status} />
                        </div>
                        <p className="text-xs text-[var(--dashboard-muted)]">
                            Request #{request.id} · Review details, configure
                            tenant settings, and approve provisioning
                        </p>
                    </div>
                </div>
            </div>

            {firstError ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                    {firstError}
                </div>
            ) : null}

            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(
                        `/admin/school-website-requests/${request.id}/approve`,
                        {
                            forceFormData: true,
                        },
                    );
                }}
                className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_360px]"
            >
                {/* Main Column */}
                <div className="space-y-6">
                    {/* School Identity & Domain */}
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                                    <Building2 className="size-4" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                        School identity &amp; domain
                                    </h2>
                                    <p className="text-xs text-[var(--dashboard-muted)]">
                                        Configure tenant slug, domain routing,
                                        plan, and website theme
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    School name *
                                </label>
                                <input
                                    className={inputClass}
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    required
                                />
                                <FieldError message={form.errors.name} />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Tenant slug *
                                </label>
                                <input
                                    className={inputClass}
                                    value={form.data.slug}
                                    onChange={(event) =>
                                        form.setData(
                                            'slug',
                                            slugify(event.target.value),
                                        )
                                    }
                                    required
                                />
                                <FieldError message={form.errors.slug} />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Website domain *
                                </label>
                                <input
                                    className={inputClass}
                                    value={form.data.domain}
                                    onChange={(event) =>
                                        form.setData(
                                            'domain',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <FieldError message={form.errors.domain} />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Database className="size-3.5 text-[var(--dashboard-muted)]" />
                                        Database name
                                    </span>
                                </label>
                                <input
                                    className={`${inputClass} opacity-80`}
                                    value={databaseName}
                                    readOnly
                                />
                            </div>

                            <div className="md:col-span-2">
                                {isSubdomainMode ? (
                                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                                        <div className="font-bold tracking-wider uppercase opacity-75">
                                            Central Wildcard Subdomain
                                        </div>
                                        <div className="mt-1 text-sm font-semibold">
                                            {form.data.domain}
                                        </div>
                                        <div className="mt-0.5 opacity-85">
                                            Routes automatically through the
                                            wildcard Nginx host without creating
                                            a separate virtual host.
                                        </div>
                                    </div>
                                ) : (
                                    <DomainStatusCard
                                        domain={form.data.domain}
                                        domainRequestType={
                                            request.domain_request_type
                                        }
                                        loading={domainCheckLoading}
                                        result={domainCheckResult}
                                        onRefresh={refetchDomainCheck}
                                    />
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>Plan *</label>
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
                                    {plans.map((plan) => (
                                        <option key={plan.id} value={plan.id}>
                                            {plan.name} (₹{plan.price})
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={form.errors.plan_id} />
                            </div>
                            <div>
                                <label className={labelClass}>Theme *</label>
                                <select
                                    className={inputClass}
                                    value={form.data.theme_key}
                                    onChange={(event) =>
                                        form.setData(
                                            'theme_key',
                                            event.target.value,
                                        )
                                    }
                                    required
                                >
                                    {Object.entries(themes).map(
                                        ([value, label]) => (
                                            <option key={value} value={value}>
                                                {label}
                                            </option>
                                        ),
                                    )}
                                </select>
                                <FieldError message={form.errors.theme_key} />
                            </div>
                            <div>
                                <label className={labelClass}>Board</label>
                                <input
                                    className={inputClass}
                                    value={form.data.board}
                                    onChange={(event) =>
                                        form.setData(
                                            'board',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="CBSE / ICSE / State Board"
                                />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    School logo
                                </label>
                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[var(--dashboard-line)] bg-white/70 px-3.5 py-2 transition hover:border-violet-400 dark:bg-white/5">
                                    {logoPreview ? (
                                        <img
                                            src={logoPreview}
                                            alt="School logo"
                                            className="size-8 shrink-0 rounded-lg border border-[var(--dashboard-line)] bg-white object-contain p-0.5"
                                        />
                                    ) : (
                                        <ImagePlus className="size-4 shrink-0 text-violet-600" />
                                    )}
                                    <span className="truncate text-xs font-medium text-[var(--dashboard-muted)]">
                                        {form.data.logo
                                            ? form.data.logo.name
                                            : 'Replace logo or keep submitted'}
                                    </span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/png,image/jpeg,image/jpg,image/webp"
                                        onChange={(event) =>
                                            handleLogoChange(
                                                event.target.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                </label>
                                <FieldError message={form.errors.logo} />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin className="size-3.5 text-[var(--dashboard-muted)]" />
                                        School address
                                    </span>
                                </label>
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
                            </div>
                            <div>
                                <label className={labelClass}>Latitude</label>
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
                            </div>
                            <div>
                                <label className={labelClass}>Longitude</label>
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
                            </div>
                        </div>
                    </section>

                    {/* Contact & Website Content */}
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex items-center gap-2.5 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                                <Globe2 className="size-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                    Contact &amp; website content
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Public contact details, hero copy, and
                                    admission notes
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                            <div>
                                <label className={labelClass}>Principal</label>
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
                            </div>
                            <div>
                                <label className={labelClass}>
                                    School contact
                                </label>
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
                            </div>
                            <div>
                                <label className={labelClass}>
                                    School email
                                </label>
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
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Established
                                </label>
                                <input
                                    className={inputClass}
                                    value={form.data.established}
                                    onChange={(event) =>
                                        form.setData(
                                            'established',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="e.g. 1998"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Slogan</label>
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
                            </div>
                            <div>
                                <label className={labelClass}>Hero title</label>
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
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Hero description
                                </label>
                                <input
                                    className={inputClass}
                                    value={form.data.hero_description}
                                    onChange={(event) =>
                                        form.setData(
                                            'hero_description',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Overview</label>
                                <textarea
                                    className={inputClass}
                                    rows={3}
                                    value={form.data.overview}
                                    onChange={(event) =>
                                        form.setData(
                                            'overview',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>
                                    Admission note
                                </label>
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
                            </div>
                        </div>
                    </section>

                    {/* Initial School Admin Account */}
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex items-center gap-2.5 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                <ShieldCheck className="size-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                    Initial school admin account
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Credentials created inside the new tenant
                                    database
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-4 md:grid-cols-3">
                            <div>
                                <label className={labelClass}>Admin name</label>
                                <input
                                    className={inputClass}
                                    value={form.data.tenant_admin_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'tenant_admin_name',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Admin email
                                </label>
                                <input
                                    className={inputClass}
                                    type="email"
                                    value={form.data.tenant_admin_email}
                                    onChange={(event) =>
                                        form.setData(
                                            'tenant_admin_email',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Temporary password
                                </label>
                                <input
                                    className={inputClass}
                                    value={form.data.tenant_admin_password}
                                    onChange={(event) =>
                                        form.setData(
                                            'tenant_admin_password',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>
                    </section>
                </div>

                {/* Sidebar Column */}
                <div className="space-y-6">
                    {/* Request Snapshot */}
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-5 dark:bg-white/5">
                        <div className="flex items-center justify-between gap-2 border-b border-[var(--dashboard-line)] pb-3.5">
                            <span className="text-xs font-bold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                Submitted Request
                            </span>
                            <span className="rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dashboard-heading)] capitalize">
                                Payment: {request.payment_status}
                            </span>
                        </div>

                        <div className="mt-4 space-y-3">
                            <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-3.5">
                                <div className="text-[10px] font-bold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                    Requester
                                </div>
                                <div className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    <User className="size-3.5 text-violet-600" />
                                    {request.requester_name}
                                </div>
                                <div className="mt-1 flex items-center gap-2 text-xs text-[var(--dashboard-muted)]">
                                    <Mail className="size-3.5" />
                                    {request.requester_email}
                                </div>
                                {request.requester_phone ? (
                                    <div className="mt-1 flex items-center gap-2 text-xs text-[var(--dashboard-muted)]">
                                        <Phone className="size-3.5" />
                                        {request.requester_phone}
                                    </div>
                                ) : null}
                            </div>

                            <div className="space-y-2 text-xs">
                                <InfoRow
                                    label="Preferred domain"
                                    value={
                                        request.desired_domain ?? 'Not provided'
                                    }
                                />
                                <InfoRow
                                    label="Domain option"
                                    value={request.domain_request_type_label}
                                />
                                <InfoRow
                                    label="Board"
                                    value={request.board ?? 'Not provided'}
                                />
                                <InfoRow
                                    label="Address"
                                    value={request.location ?? 'Not provided'}
                                />
                            </div>

                            {request.message ? (
                                <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-3 text-xs">
                                    <div className="text-[10px] font-bold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                        Requester notes
                                    </div>
                                    <p className="mt-1 leading-relaxed text-[var(--dashboard-heading)]">
                                        {request.message}
                                    </p>
                                </div>
                            ) : null}

                            {request.approved_tenant_id ? (
                                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                                    <div className="flex items-center gap-1.5 font-semibold">
                                        <CheckCircle2 className="size-4" />
                                        Provisioned as{' '}
                                        <strong>
                                            {request.approved_tenant_id}
                                        </strong>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </section>

                    {/* Selected Plan & Approve Action */}
                    <section className="dashboard-3d-card sticky top-24 rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-5 dark:bg-white/5">
                        <div className="flex items-center gap-2 border-b border-[var(--dashboard-line)] pb-3.5">
                            <Layers className="size-4 text-violet-600" />
                            <span className="text-xs font-bold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                Plan &amp; Provisioning
                            </span>
                        </div>

                        {selectedPlan ? (
                            <div className="mt-4">
                                <div className="flex items-baseline justify-between gap-2">
                                    <div className="text-base font-bold text-[var(--dashboard-heading)]">
                                        {selectedPlan.name}
                                    </div>
                                    <div className="text-lg font-bold text-[var(--dashboard-heading)] tabular-nums">
                                        {Number(selectedPlan.price) > 0
                                            ? `₹${selectedPlan.price}`
                                            : 'Free'}
                                    </div>
                                </div>
                                {selectedPlan.description ? (
                                    <p className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                        {selectedPlan.description}
                                    </p>
                                ) : null}
                                {selectedPlan.features.length > 0 ? (
                                    <ul className="mt-3 max-h-44 space-y-1.5 overflow-y-auto border-t border-[var(--dashboard-line)] pt-3 pr-1">
                                        {selectedPlan.features.map(
                                            (feature) => (
                                                <li
                                                    key={feature}
                                                    className="flex items-center gap-1.5 text-xs text-[var(--dashboard-heading)]"
                                                >
                                                    <Check className="size-3 shrink-0 text-emerald-600" />
                                                    <span>{feature}</span>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                ) : null}
                            </div>
                        ) : null}

                        <div className="mt-5 space-y-2.5 border-t border-[var(--dashboard-line)] pt-4">
                            <button
                                type="submit"
                                className="inline-flex w-full items-center justify-center gap-2 !rounded-full bg-[var(--dashboard-button)] !px-5 !py-2.5 !text-xs !leading-tight !font-bold whitespace-nowrap !text-[var(--dashboard-button-foreground)] shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={
                                    form.processing ||
                                    request.status === 'approved'
                                }
                            >
                                <Sparkles className="size-3.5 shrink-0" />
                                <span>
                                    {request.status === 'approved'
                                        ? 'Already approved'
                                        : form.processing
                                          ? 'Provisioning...'
                                          : 'Approve and provision'}
                                </span>
                            </button>
                            {request.status !== 'approved' ? (
                                <Link
                                    href={`/admin/school-website-requests/${request.id}/decline`}
                                    method="post"
                                    as="button"
                                    type="button"
                                    disabled={
                                        form.processing ||
                                        request.status === 'declined'
                                    }
                                    className="inline-flex w-full items-center justify-center !rounded-full border border-rose-300 bg-rose-50 !px-5 !py-2.5 !text-xs !leading-tight !font-bold !text-rose-700 !no-underline transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:!text-rose-200"
                                >
                                    {request.status === 'declined'
                                        ? 'Already declined'
                                        : 'Decline request'}
                                </Link>
                            ) : null}
                            <Link
                                href="/admin/school-website-requests"
                                className="inline-flex w-full items-center justify-center !rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] !px-5 !py-2.5 !text-xs !leading-tight !font-semibold !text-[var(--dashboard-heading)] !no-underline transition hover:opacity-85"
                            >
                                Cancel
                            </Link>
                        </div>
                    </section>
                </div>
            </form>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const tone =
        status === 'approved'
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200'
            : status === 'declined'
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200'
              : status === 'paid-awaiting-approval'
                ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200';

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${tone}`}
        >
            {status.replace(/-/g, ' ')}
        </span>
    );
}

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-start justify-between gap-2 rounded-xl border border-[var(--dashboard-line)] bg-white/60 px-3 py-2 dark:bg-white/5">
            <span className="shrink-0 text-[11px] font-semibold text-[var(--dashboard-muted)]">
                {label}
            </span>
            <span className="text-right font-medium break-all text-[var(--dashboard-heading)]">
                {value}
            </span>
        </div>
    );
}

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <p className="mt-1 text-xs font-medium text-rose-600">{message}</p>;
}

function slugify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function buildDatabaseName(prefix: string, slug: string, suffix: string) {
    if (!slug) {
        return '';
    }

    return `${prefix}${slug.replace(/-/g, '_')}${suffix}`;
}

SchoolWebsiteRequestEdit.layout = (page: React.ReactNode) => (
    <AdminLayout title="Approve school request">{page}</AdminLayout>
);
