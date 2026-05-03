import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FormCard from '@/Components/FormCard';
import { DomainStatusCard } from '@/components/domain/domain-status-card';
import { useDomainCheck } from '@/hooks/use-domain-check';
import React from 'react';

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

export default function SchoolWebsiteRequestEdit({
    request,
    defaults,
    plans,
    themes,
    databaseTemplate,
}: Props) {
    const inputClassName =
        'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5';
    const labelClassName =
        'mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]';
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

    const selectedPlan =
        plans.find((plan) => String(plan.id) === form.data.plan_id) ?? null;
    const databaseName = buildDatabaseName(
        databaseTemplate.prefix,
        form.data.slug,
        databaseTemplate.suffix,
    );
    const {
        loading: domainCheckLoading,
        result: domainCheckResult,
        refetch: refetchDomainCheck,
    } = useDomainCheck(form.data.domain, request.domain_request_type);

    return (
        <div className="row g-4">
            <div className="col-lg-4">
                <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="px-5 py-5 sm:px-6">
                        <div className="d-flex justify-content-between align-items-start gap-2">
                            <div>
                                <h1 className="mb-1 text-xl font-semibold text-[var(--dashboard-heading)]">
                                    {request.school_name}
                                </h1>
                                <p className="mb-0 text-sm text-[var(--dashboard-muted)]">
                                    Request #{request.id}
                                </p>
                            </div>
                            <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                    request.status === 'approved'
                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200'
                                        : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200'
                                }`}
                            >
                                {request.status}
                            </span>
                        </div>

                        <hr className="border-[var(--dashboard-line)]" />

                        <div className="mb-2 text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Requester
                        </div>
                        <div className="mb-3">
                            <div className="font-medium text-[var(--dashboard-heading)]">
                                {request.requester_name}
                            </div>
                            <div className="text-sm text-[var(--dashboard-muted)]">
                                {request.requester_email}
                            </div>
                            {request.requester_phone && (
                                <div className="text-sm text-[var(--dashboard-muted)]">
                                    {request.requester_phone}
                                </div>
                            )}
                        </div>

                        <div className="mb-2 text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Requested details
                        </div>
                        <div className="mb-2 text-sm text-[var(--dashboard-heading)]">
                            <strong>Payment:</strong> {request.payment_status}
                        </div>
                        <div className="mb-2 text-sm text-[var(--dashboard-heading)]">
                            <strong>Preferred domain:</strong>{' '}
                            {request.desired_domain ?? 'Not provided'}
                        </div>
                        <div className="mb-2 text-sm text-[var(--dashboard-heading)]">
                            <strong>Domain option:</strong>{' '}
                            {request.domain_request_type_label}
                        </div>
                        <div className="mb-2 text-sm text-[var(--dashboard-heading)]">
                            <strong>School address:</strong>{' '}
                            {request.location ?? 'Not provided'}
                        </div>
                        <div className="mb-2 text-sm text-[var(--dashboard-heading)]">
                            <strong>Board:</strong>{' '}
                            {request.board ?? 'Not provided'}
                        </div>
                        {request.message && (
                            <div className="mt-3 rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-3">
                                <div className="mb-1 text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Message
                                </div>
                                <div className="text-sm text-[var(--dashboard-heading)]">
                                    {request.message}
                                </div>
                            </div>
                        )}

                        {request.logo_url && (
                            <div className="mt-3 rounded-[20px] border border-[var(--dashboard-line)] bg-white/70 p-3">
                                <div className="mb-2 text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Submitted logo
                                </div>
                                <img
                                    src={request.logo_url}
                                    alt={request.school_name}
                                    className="h-16 rounded-[16px] border border-[var(--dashboard-line)] bg-white object-contain p-2"
                                />
                            </div>
                        )}

                        {request.approved_tenant_id && (
                            <div className="mt-3 mb-0 rounded-[18px] border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                                Already provisioned as tenant{' '}
                                <strong>{request.approved_tenant_id}</strong>.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="col-lg-8">
                <FormCard
                    title="Approval and provisioning"
                    description="Assign final tenant details, choose a theme, and create the school website with its own database."
                >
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
                    >
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    School name
                                </label>
                                <input
                                    className={inputClassName}
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>Slug</label>
                                <input
                                    className={inputClassName}
                                    value={form.data.slug}
                                    onChange={(event) =>
                                        form.setData(
                                            'slug',
                                            slugify(event.target.value),
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>Domain</label>
                                <input
                                    className={inputClassName}
                                    value={form.data.domain}
                                    onChange={(event) =>
                                        form.setData(
                                            'domain',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="col-12">
                                <DomainStatusCard
                                    domain={form.data.domain}
                                    domainRequestType={
                                        request.domain_request_type
                                    }
                                    loading={domainCheckLoading}
                                    result={domainCheckResult}
                                    onRefresh={refetchDomainCheck}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>Plan</label>
                                <select
                                    className={inputClassName}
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
                                            {plan.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>Theme</label>
                                <select
                                    className={inputClassName}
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
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    Database name
                                </label>
                                <input
                                    className={inputClassName}
                                    value={databaseName}
                                    readOnly
                                />
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>Board</label>
                                <input
                                    className={inputClassName}
                                    value={form.data.board}
                                    onChange={(event) =>
                                        form.setData(
                                            'board',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    School address
                                </label>
                                <input
                                    className={inputClassName}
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
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    School logo
                                </label>
                                <input
                                    className={inputClassName}
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                    onChange={(event) =>
                                        form.setData(
                                            'logo',
                                            event.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <div className="mt-2 text-xs text-[var(--dashboard-muted)]">
                                    {form.data.logo
                                        ? `Selected: ${form.data.logo.name}`
                                        : 'Upload a new logo now or keep the submitted one.'}
                                </div>
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    Latitude
                                </label>
                                <input
                                    className={inputClassName}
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
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    Longitude
                                </label>
                                <input
                                    className={inputClassName}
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
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    Principal
                                </label>
                                <input
                                    className={inputClassName}
                                    value={form.data.principal}
                                    onChange={(event) =>
                                        form.setData(
                                            'principal',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    School contact
                                </label>
                                <input
                                    className={inputClassName}
                                    value={form.data.phone}
                                    onChange={(event) =>
                                        form.setData(
                                            'phone',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    School email
                                </label>
                                <input
                                    className={inputClassName}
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
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    Established
                                </label>
                                <input
                                    className={inputClassName}
                                    value={form.data.established}
                                    onChange={(event) =>
                                        form.setData(
                                            'established',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-12">
                                <label className={labelClassName}>Slogan</label>
                                <input
                                    className={inputClassName}
                                    value={form.data.slogan}
                                    onChange={(event) =>
                                        form.setData(
                                            'slogan',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    Hero title
                                </label>
                                <input
                                    className={inputClassName}
                                    value={form.data.hero_title}
                                    onChange={(event) =>
                                        form.setData(
                                            'hero_title',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <label className={labelClassName}>
                                    Hero description
                                </label>
                                <input
                                    className={inputClassName}
                                    value={form.data.hero_description}
                                    onChange={(event) =>
                                        form.setData(
                                            'hero_description',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-12">
                                <label className={labelClassName}>
                                    Overview
                                </label>
                                <textarea
                                    className={inputClassName}
                                    rows={4}
                                    value={form.data.overview}
                                    onChange={(event) =>
                                        form.setData(
                                            'overview',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-12">
                                <label className={labelClassName}>
                                    Admission note
                                </label>
                                <textarea
                                    className={inputClassName}
                                    rows={3}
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

                        <hr className="my-4 border-[var(--dashboard-line)]" />

                        <h2 className="mb-3 text-lg font-semibold text-[var(--dashboard-heading)]">
                            Initial school admin account
                        </h2>
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className={labelClassName}>
                                    Admin name
                                </label>
                                <input
                                    className={inputClassName}
                                    value={form.data.tenant_admin_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'tenant_admin_name',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-4">
                                <label className={labelClassName}>
                                    Admin email
                                </label>
                                <input
                                    className={inputClassName}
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
                            <div className="col-md-4">
                                <label className={labelClassName}>
                                    Temporary password
                                </label>
                                <input
                                    className={inputClassName}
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

                        {selectedPlan && (
                            <div className="mt-4 rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-3">
                                <div className="font-semibold text-[var(--dashboard-heading)]">
                                    {selectedPlan.name}
                                </div>
                                <div className="text-sm text-[var(--dashboard-muted)]">
                                    ${selectedPlan.price}
                                    {selectedPlan.description
                                        ? ` • ${selectedPlan.description}`
                                        : ''}
                                </div>
                            </div>
                        )}

                        <div className="d-flex mt-4 gap-2">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={
                                    form.processing ||
                                    request.status === 'approved'
                                }
                            >
                                {request.status === 'approved'
                                    ? 'Already approved'
                                    : 'Approve and provision'}
                            </button>
                            <Link
                                href="/admin/school-website-requests"
                                className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                            >
                                Back
                            </Link>
                        </div>
                    </form>
                </FormCard>
            </div>
        </div>
    );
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

    return `${prefix}${slug}${suffix}`;
}

SchoolWebsiteRequestEdit.layout = (page: React.ReactNode) => (
    <AdminLayout title="Approve school request">{page}</AdminLayout>
);
