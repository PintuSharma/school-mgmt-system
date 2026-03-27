import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FormCard from '@/Components/FormCard';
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
};

const steps = [
    { id: 1, title: 'School' },
    { id: 2, title: 'Domain' },
    { id: 3, title: 'Database' },
    { id: 4, title: 'Details' },
] as const;

export default function TenantCreate({ plans, planDetails, databaseTemplate }: CreateProps) {
    const [currentStep, setCurrentStep] = React.useState<(typeof steps)[number]['id']>(1);
    const form = useForm({
        name: '',
        slug: '',
        domain: '',
        plan_id: '',
        board: '',
        location: '',
        principal: '',
        phone: '',
        email: '',
        slogan: '',
        established: '',
        overview: '',
        admission_note: '',
    });

    const selectedPlan = planDetails.find((plan) => String(plan.id) === form.data.plan_id) ?? null;
    const normalizedDomain = normalizeDomain(form.data.domain);
    const databaseName = buildDatabaseName(databaseTemplate.prefix, form.data.slug, databaseTemplate.suffix);
    const adminEmail = normalizedDomain ? `admin@${normalizedDomain}` : 'admin@school-domain';
    const schoolStepComplete = Boolean(form.data.name && form.data.slug && form.data.plan_id);
    const domainStepComplete = Boolean(form.data.domain.trim());
    const readyToSubmit = schoolStepComplete && domainStepComplete && currentStep === 4;
    const firstError = getFirstError(form.errors);

    const goNext = () => {
        if (currentStep === 1 && !schoolStepComplete) {
            return;
        }

        if (currentStep === 2 && !domainStepComplete) {
            return;
        }

        setCurrentStep((step) => Math.min(step + 1, 4) as (typeof steps)[number]['id']);
    };

    const goBack = () => {
        setCurrentStep((step) => Math.max(step - 1, 1) as (typeof steps)[number]['id']);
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

        form.post(admin.tenants.store().url);
    };

    return (
        <div className="row justify-content-center">
            <div className="col-xl-8">
                <div className="d-flex flex-wrap justify-content-between gap-3 mb-4">
                    <div>
                        <h1 className="h3 mb-1">Create tenant</h1>
                        <p className="text-muted mb-0">Provision a school with its own domain, database, and starter admin account.</p>
                    </div>
                    <div>
                        <Link href={admin.tenants.index().url} className="btn btn-outline-secondary">
                            Back to tenants
                        </Link>
                    </div>
                </div>

                <FormCard title="Tenant setup wizard" description="Multi-step tenant provisioning with separate domain and database bootstrap.">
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
                            <div className="alert alert-danger mb-4" role="alert">
                                {firstError}
                            </div>
                        )}

                        <div className="mb-4 d-flex flex-wrap gap-2">
                            {steps.map((step) => (
                                <button
                                    key={step.id}
                                    type="button"
                                    className={`btn btn-sm ${currentStep === step.id ? 'btn-primary' : step.id < currentStep ? 'btn-outline-success' : 'btn-outline-secondary'}`}
                                    onClick={() => {
                                        if (canNavigateToStep(step.id, schoolStepComplete, domainStepComplete)) {
                                            setCurrentStep(step.id);
                                        }
                                    }}
                                    disabled={!canNavigateToStep(step.id, schoolStepComplete, domainStepComplete) || form.processing}
                                >
                                    {step.id}. {step.title}
                                </button>
                            ))}
                        </div>

                        {currentStep === 1 && (
                            <div>
                                <div className="mb-3">
                                    <label className="form-label">School name</label>
                                    <input
                                        className="form-control"
                                        value={form.data.name}
                                        onChange={(event) => form.setData('name', event.target.value)}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Slug (tenant id)</label>
                                    <input
                                        className="form-control"
                                        value={form.data.slug}
                                        onChange={(event) => form.setData('slug', slugify(event.target.value))}
                                        required
                                    />
                                    <div className="form-text">This slug is used for tenant provisioning and database naming.</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Plan</label>
                                    <select
                                        className="form-select"
                                        value={form.data.plan_id}
                                        onChange={(event) => form.setData('plan_id', event.target.value)}
                                        required
                                    >
                                        <option value="">Select a plan</option>
                                        {Object.entries(plans).map(([id, label]) => (
                                            <option key={id} value={id}>
                                                {label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {selectedPlan && (
                                    <div className="rounded border bg-light p-3">
                                        <div className="fw-semibold">{selectedPlan.name} package</div>
                                        <div className="text-muted small">
                                            ${selectedPlan.price} / month
                                            {selectedPlan.description ? ` • ${selectedPlan.description}` : ''}
                                        </div>
                                        {selectedPlan.features.length > 0 && (
                                            <ul className="mb-0 mt-2 ps-3 small">
                                                {selectedPlan.features.map((feature) => (
                                                    <li key={feature}>{feature}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {currentStep === 2 && (
                            <div>
                                <div className="mb-3">
                                    <label className="form-label">Primary domain</label>
                                    <input
                                        className="form-control"
                                        value={form.data.domain}
                                        onChange={(event) => form.setData('domain', event.target.value)}
                                        placeholder="school1.mysaas.com"
                                        required
                                    />
                                    <div className="form-text">Use the exact host you will point in nginx and `/etc/hosts`.</div>
                                </div>
                                <div className="rounded border bg-light p-3 small">
                                    <div><strong>Normalized domain:</strong> {normalizedDomain || 'Waiting for domain input'}</div>
                                    <div className="mt-1"><strong>Public website:</strong> {normalizedDomain ? `http://${normalizedDomain}` : 'http://school-domain'}</div>
                                    <div className="mt-1"><strong>Tenant admin login:</strong> {adminEmail}</div>
                                </div>
                            </div>
                        )}

                        {currentStep === 3 && (
                            <div>
                                <div className="mb-3">
                                    <label className="form-label">Generated database name</label>
                                    <input className="form-control" value={databaseName || 'Enter slug in step 1'} readOnly />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Database bootstrap</label>
                                    <textarea
                                        className="form-control"
                                        rows={5}
                                        readOnly
                                        value={[
                                            'A separate tenant database will be created automatically.',
                                            `Database name: ${databaseName || 'Pending slug'}`,
                                            'Tenant migrations will run automatically.',
                                            'All tenant tables such as users, classes, students, teachers, attendance, fees, exams, and subjects will be created.',
                                        ].join('\n')}
                                    />
                                </div>
                                <div className="alert alert-info mb-0">
                                    The platform uses domain-based tenancy and a separate tenant database for each school.
                                </div>
                            </div>
                        )}

                        {currentStep === 4 && (
                            <div>
                                <div className="mb-3">
                                    <label className="form-label">Board</label>
                                    <input className="form-control" value={form.data.board} onChange={(event) => form.setData('board', event.target.value)} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Location</label>
                                    <input className="form-control" value={form.data.location} onChange={(event) => form.setData('location', event.target.value)} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Principal</label>
                                    <input className="form-control" value={form.data.principal} onChange={(event) => form.setData('principal', event.target.value)} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Phone</label>
                                    <input className="form-control" value={form.data.phone} onChange={(event) => form.setData('phone', event.target.value)} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input className="form-control" type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Slogan</label>
                                    <input className="form-control" value={form.data.slogan} onChange={(event) => form.setData('slogan', event.target.value)} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Established</label>
                                    <input className="form-control" value={form.data.established} onChange={(event) => form.setData('established', event.target.value)} placeholder="2008" />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">School overview</label>
                                    <textarea className="form-control" rows={3} value={form.data.overview} onChange={(event) => form.setData('overview', event.target.value)} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Admission note</label>
                                    <textarea className="form-control" rows={3} value={form.data.admission_note} onChange={(event) => form.setData('admission_note', event.target.value)} />
                                </div>
                                <div className="rounded border bg-light p-3 small">
                                    <div><strong>School:</strong> {form.data.name || 'Not set'}</div>
                                    <div className="mt-1"><strong>Domain:</strong> {normalizedDomain || 'Not set'}</div>
                                    <div className="mt-1"><strong>Database:</strong> {databaseName || 'Not set'}</div>
                                    <div className="mt-1"><strong>Package:</strong> {selectedPlan?.name ?? 'Not selected'}</div>
                                </div>
                            </div>
                        )}

                        <div className="mt-4 d-flex gap-2">
                            <button type="button" className="btn btn-outline-secondary" onClick={goBack} disabled={currentStep === 1 || form.processing}>
                                Back
                            </button>
                            {currentStep < 4 ? (
                                <button type="button" className="btn btn-primary flex-fill" onClick={goNext} disabled={form.processing}>
                                    Next step
                                </button>
                            ) : (
                                <button type="button" className="btn btn-primary flex-fill" onClick={submitTenant} disabled={!readyToSubmit || form.processing}>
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

TenantCreate.layout = (page: React.ReactNode) => <AdminLayout title="Create tenant">{page}</AdminLayout>;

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

function canNavigateToStep(stepId: (typeof steps)[number]['id'], schoolStepComplete: boolean, domainStepComplete: boolean) {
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
