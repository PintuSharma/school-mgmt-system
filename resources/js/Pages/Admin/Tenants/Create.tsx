import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FormCard from '@/Components/FormCard';
import { DomainStatusCard } from '@/components/domain/domain-status-card';
import { useDomainCheck } from '@/hooks/use-domain-check';
import admin from '@/routes/admin';
import React from 'react';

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
    themes: Record<string, string>;
};

const steps = [
    { id: 1, title: 'School' },
    { id: 2, title: 'Domain' },
    { id: 3, title: 'Database' },
    { id: 4, title: 'Details' },
] as const;

export default function TenantCreate({
    plans,
    planDetails,
    databaseTemplate,
    themes,
}: CreateProps) {
    const [currentStep, setCurrentStep] =
        React.useState<(typeof steps)[number]['id']>(1);
    const form = useForm({
        name: '',
        slug: '',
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
    const normalizedDomain = normalizeDomain(form.data.domain);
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
    } = useDomainCheck(form.data.domain);
    const domainCheckMatchesInput =
        domainCheckResult?.normalized_domain === normalizedDomain;
    const domainCanBeUsedForTenant =
        domainCheckResult?.can_use_for_tenant ?? false;
    const schoolStepComplete = Boolean(
        form.data.name && form.data.slug && form.data.plan_id,
    );
    const domainStepComplete =
        Boolean(form.data.domain.trim()) &&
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
        <div className="row justify-content-center">
            <div className="col-xl-8">
                <div className="d-flex justify-content-between mb-4 flex-wrap gap-3">
                    <div>
                        <h1 className="h3 mb-1">Create tenant</h1>
                        <p className="mb-0 text-muted">
                            Provision a school with its own domain, database,
                            and starter admin account.
                        </p>
                    </div>
                    <div>
                        <Link
                            href={admin.tenants.index().url}
                            className="btn btn-outline-secondary"
                        >
                            Back to tenants
                        </Link>
                    </div>
                </div>

                <FormCard
                    title="Tenant setup wizard"
                    description="Multi-step tenant provisioning with separate domain and database bootstrap."
                >
                    <form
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
                        {firstError && (
                            <div
                                className="alert alert-danger mb-4"
                                role="alert"
                            >
                                {firstError}
                            </div>
                        )}

                        <div className="d-flex mb-4 flex-wrap gap-2">
                            {steps.map((step) => (
                                <button
                                    key={step.id}
                                    type="button"
                                    className={`btn btn-sm ${currentStep === step.id ? 'btn-primary' : step.id < currentStep ? 'btn-outline-success' : 'btn-outline-secondary'}`}
                                    onClick={() => {
                                        if (
                                            canNavigateToStep(
                                                step.id,
                                                schoolStepComplete,
                                                domainStepComplete,
                                            )
                                        ) {
                                            setCurrentStep(step.id);
                                        }
                                    }}
                                    disabled={
                                        !canNavigateToStep(
                                            step.id,
                                            schoolStepComplete,
                                            domainStepComplete,
                                        ) || form.processing
                                    }
                                >
                                    {step.id}. {step.title}
                                </button>
                            ))}
                        </div>

                        {currentStep === 1 && (
                            <div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        School name
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        Slug (tenant id)
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.slug}
                                        onChange={(event) =>
                                            form.setData(
                                                'slug',
                                                slugify(event.target.value),
                                            )
                                        }
                                        required
                                    />
                                    <div className="form-text">
                                        This slug is used for tenant
                                        provisioning and database naming.
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Plan</label>
                                    <select
                                        className="form-select"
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
                                </div>
                                {selectedPlan && (
                                    <div className="bg-light rounded border p-3">
                                        <div className="fw-semibold">
                                            {selectedPlan.name} package
                                        </div>
                                        <div className="small text-muted">
                                            ${selectedPlan.price} / month
                                            {selectedPlan.description
                                                ? ` • ${selectedPlan.description}`
                                                : ''}
                                        </div>
                                        {selectedPlan.features.length > 0 && (
                                            <ul className="small mt-2 mb-0 ps-3">
                                                {selectedPlan.features.map(
                                                    (feature) => (
                                                        <li key={feature}>
                                                            {feature}
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {currentStep === 2 && (
                            <div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        Primary domain
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.domain}
                                        onChange={(event) =>
                                            form.setData(
                                                'domain',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="ggssmandar.test"
                                        required
                                    />
                                    <div className="form-text">
                                        Use the exact school domain you will
                                        point in nginx and `/etc/hosts`,
                                        separate from `schoolms.test`.
                                    </div>
                                </div>
                                <div className="bg-light small rounded border p-3">
                                    <div>
                                        <strong>Normalized domain:</strong>{' '}
                                        {normalizedDomain ||
                                            'Waiting for domain input'}
                                    </div>
                                    <div className="mt-1">
                                        <strong>Public website:</strong>{' '}
                                        {normalizedDomain
                                            ? `http://${normalizedDomain}`
                                            : 'http://school-domain'}
                                    </div>
                                    <div className="mt-1">
                                        <strong>Tenant admin login:</strong>{' '}
                                        {adminEmail}
                                    </div>
                                </div>
                                <div className="mt-3">
                                    <DomainStatusCard
                                        domain={form.data.domain}
                                        loading={domainCheckLoading}
                                        result={domainCheckResult}
                                        onRefresh={refetchDomainCheck}
                                    />
                                </div>
                                {form.data.domain.trim() &&
                                domainCheckMatchesInput &&
                                domainCheckResult?.assigned_to_tenant ? (
                                    <div className="alert alert-danger mt-3 mb-0">
                                        This domain is already assigned to
                                        another tenant in this system.
                                    </div>
                                ) : null}
                                {form.data.domain.trim() &&
                                domainCheckMatchesInput &&
                                !domainCheckLoading &&
                                !domainCheckResult?.assigned_to_tenant &&
                                !domainCanBeUsedForTenant ? (
                                    <div className="alert alert-warning mt-3 mb-0">
                                        GoDaddy could not confirm this domain
                                        yet. Please use a valid domain or
                                        recheck before continuing.
                                    </div>
                                ) : null}
                                {form.data.domain.trim() &&
                                domainCheckMatchesInput &&
                                !domainCheckLoading &&
                                domainCheckResult?.status ===
                                    'not_configured' &&
                                !domainCheckResult?.assigned_to_tenant ? (
                                    <div className="alert alert-info mt-3 mb-0">
                                        GoDaddy lookup is not configured, but
                                        you can still continue as long as this
                                        domain is not already used in this app.
                                    </div>
                                ) : null}
                            </div>
                        )}

                        {currentStep === 3 && (
                            <div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        Generated database name
                                    </label>
                                    <input
                                        className="form-control"
                                        value={
                                            databaseName ||
                                            'Enter slug in step 1'
                                        }
                                        readOnly
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        Database bootstrap
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={5}
                                        readOnly
                                        value={[
                                            'A separate tenant database will be created automatically.',
                                            `Database name: ${databaseName || 'Pending slug'}`,
                                            'Tenant migrations will run automatically.',
                                            'All tenant tables such as users, classes, students, staff, attendance, fees, exams, and subjects will be created.',
                                        ].join('\n')}
                                    />
                                </div>
                                <div className="alert alert-info mb-0">
                                    After submit, the platform creates a
                                    separate database and full tenant schema for
                                    this school domain automatically.
                                </div>
                            </div>
                        )}

                        {currentStep === 4 && (
                            <div>
                                <div className="mb-3">
                                    <label className="form-label">Board</label>
                                    <input
                                        className="form-control"
                                        value={form.data.board}
                                        onChange={(event) =>
                                            form.setData(
                                                'board',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        School address
                                    </label>
                                    <input
                                        className="form-control"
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
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Latitude
                                        </label>
                                        <input
                                            className="form-control"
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
                                        <label className="form-label">
                                            Longitude
                                        </label>
                                        <input
                                            className="form-control"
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
                                <div className="form-text mb-3">
                                    Optional map coordinates for the public
                                    school network map and quick website launch
                                    links.
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        School logo
                                    </label>
                                    <input
                                        className="form-control"
                                        type="file"
                                        accept="image/png,image/jpeg,image/jpg,image/webp"
                                        onChange={(event) =>
                                            form.setData(
                                                'logo',
                                                event.target.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                    <div className="form-text">
                                        {form.data.logo
                                            ? `Selected: ${form.data.logo.name}`
                                            : 'Optional logo for the public school header and branding.'}
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        Principal
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.principal}
                                        onChange={(event) =>
                                            form.setData(
                                                'principal',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Phone</label>
                                    <input
                                        className="form-control"
                                        value={form.data.phone}
                                        onChange={(event) =>
                                            form.setData(
                                                'phone',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input
                                        className="form-control"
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
                                <div className="mb-3">
                                    <label className="form-label">Slogan</label>
                                    <input
                                        className="form-control"
                                        value={form.data.slogan}
                                        onChange={(event) =>
                                            form.setData(
                                                'slogan',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Theme</label>
                                    <select
                                        className="form-select"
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
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        Established
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.established}
                                        onChange={(event) =>
                                            form.setData(
                                                'established',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="2008"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        Hero title
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.hero_title}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_title',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        Hero description
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={2}
                                        value={form.data.hero_description}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_description',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">
                                        School overview
                                    </label>
                                    <textarea
                                        className="form-control"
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
                                <div className="mb-3">
                                    <label className="form-label">
                                        Admission note
                                    </label>
                                    <textarea
                                        className="form-control"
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
                                <div className="bg-light small rounded border p-3">
                                    <div>
                                        <strong>School:</strong>{' '}
                                        {form.data.name || 'Not set'}
                                    </div>
                                    <div className="mt-1">
                                        <strong>Domain:</strong>{' '}
                                        {normalizedDomain || 'Not set'}
                                    </div>
                                    <div className="mt-1">
                                        <strong>Database:</strong>{' '}
                                        {databaseName || 'Not set'}
                                    </div>
                                    <div className="mt-1">
                                        <strong>Package:</strong>{' '}
                                        {selectedPlan?.name ?? 'Not selected'}
                                    </div>
                                    <div className="mt-1">
                                        <strong>Address:</strong>{' '}
                                        {form.data.address || 'Not set'}
                                    </div>
                                    <div className="mt-1">
                                        <strong>Theme:</strong>{' '}
                                        {themes[form.data.theme_key] ??
                                            'Not selected'}
                                    </div>
                                    <div className="mt-1">
                                        <strong>Coordinates:</strong>{' '}
                                        {form.data.latitude &&
                                        form.data.longitude
                                            ? `${form.data.latitude}, ${form.data.longitude}`
                                            : 'Not set'}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="d-flex mt-4 gap-2">
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={goBack}
                                disabled={currentStep === 1 || form.processing}
                            >
                                Back
                            </button>
                            {currentStep < 4 ? (
                                <button
                                    type="button"
                                    className="btn btn-primary flex-fill"
                                    onClick={goNext}
                                    disabled={
                                        form.processing ||
                                        (currentStep === 2 &&
                                            !domainStepComplete)
                                    }
                                >
                                    Next step
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="btn btn-primary flex-fill"
                                    onClick={submitTenant}
                                    disabled={!readyToSubmit || form.processing}
                                >
                                    Provision tenant
                                </button>
                            )}
                        </div>
                    </form>
                </FormCard>
            </div>
        </div>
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

    return `${prefix}${slug}${suffix}`;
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
