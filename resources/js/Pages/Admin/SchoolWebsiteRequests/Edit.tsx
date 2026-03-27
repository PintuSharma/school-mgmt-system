import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FormCard from '@/Components/FormCard';
import React from 'react';

type Plan = {
    id: number;
    name: string;
    slug: string;
    price: number;
    description: string | null;
    features: string[];
};

type Props = {
    request: {
        id: number;
        status: string;
        requester_name: string;
        requester_email: string;
        requester_phone: string | null;
        school_name: string;
        school_email: string | null;
        school_phone: string | null;
        board: string | null;
        location: string | null;
        desired_domain: string | null;
        message: string | null;
        approved_tenant_id: string | null;
    };
    defaults: {
        name: string;
        slug: string;
        domain: string | null;
        board: string | null;
        location: string | null;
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
    const form = useForm({
        name: defaults.name ?? '',
        slug: defaults.slug ?? '',
        domain: defaults.domain ?? '',
        plan_id: plans[0] ? String(plans[0].id) : '',
        theme_key: Object.keys(themes)[0] ?? 'ocean',
        board: defaults.board ?? '',
        location: defaults.location ?? '',
        principal: '',
        phone: defaults.phone ?? '',
        email: defaults.email ?? '',
        slogan: '',
        established: '',
        overview: request.message ?? '',
        hero_title: defaults.hero_title ?? '',
        hero_description: defaults.hero_description ?? '',
        admission_note: '',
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

    return (
        <div className="row g-4">
            <div className="col-lg-4">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start gap-2">
                            <div>
                                <h1 className="h4 mb-1">
                                    {request.school_name}
                                </h1>
                                <p className="mb-0 text-muted">
                                    Request #{request.id}
                                </p>
                            </div>
                            <span
                                className={`badge ${request.status === 'approved' ? 'text-bg-success' : 'text-bg-warning'}`}
                            >
                                {request.status}
                            </span>
                        </div>

                        <hr />

                        <div className="small mb-2 text-muted">Requester</div>
                        <div className="mb-3">
                            <div>{request.requester_name}</div>
                            <div className="text-muted">
                                {request.requester_email}
                            </div>
                            {request.requester_phone && (
                                <div className="text-muted">
                                    {request.requester_phone}
                                </div>
                            )}
                        </div>

                        <div className="small mb-2 text-muted">
                            Requested details
                        </div>
                        <div className="mb-2">
                            <strong>Preferred domain:</strong>{' '}
                            {request.desired_domain ?? 'Not provided'}
                        </div>
                        <div className="mb-2">
                            <strong>Location:</strong>{' '}
                            {request.location ?? 'Not provided'}
                        </div>
                        <div className="mb-2">
                            <strong>Board:</strong>{' '}
                            {request.board ?? 'Not provided'}
                        </div>
                        {request.message && (
                            <div className="bg-light mt-3 rounded border p-3">
                                <div className="small mb-1 text-muted">
                                    Message
                                </div>
                                <div>{request.message}</div>
                            </div>
                        )}

                        {request.approved_tenant_id && (
                            <div className="alert alert-success mt-3 mb-0">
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
                            );
                        }}
                    >
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label">
                                    School name
                                </label>
                                <input
                                    className="form-control"
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Slug</label>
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
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Domain</label>
                                <input
                                    className="form-control"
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
                            <div className="col-md-6">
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
                                    {plans.map((plan) => (
                                        <option key={plan.id} value={plan.id}>
                                            {plan.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-6">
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
                                <label className="form-label">
                                    Database name
                                </label>
                                <input
                                    className="form-control"
                                    value={databaseName}
                                    readOnly
                                />
                            </div>
                            <div className="col-md-6">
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
                            <div className="col-md-6">
                                <label className="form-label">Location</label>
                                <input
                                    className="form-control"
                                    value={form.data.location}
                                    onChange={(event) =>
                                        form.setData(
                                            'location',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Principal</label>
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
                            <div className="col-md-6">
                                <label className="form-label">
                                    School contact
                                </label>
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
                            <div className="col-md-6">
                                <label className="form-label">
                                    School email
                                </label>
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
                            <div className="col-md-6">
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
                                />
                            </div>
                            <div className="col-12">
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
                            <div className="col-md-6">
                                <label className="form-label">Hero title</label>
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
                            <div className="col-md-6">
                                <label className="form-label">
                                    Hero description
                                </label>
                                <input
                                    className="form-control"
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
                                <label className="form-label">Overview</label>
                                <textarea
                                    className="form-control"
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
                        </div>

                        <hr className="my-4" />

                        <h2 className="h5 mb-3">
                            Initial school admin account
                        </h2>
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className="form-label">Admin name</label>
                                <input
                                    className="form-control"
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
                                <label className="form-label">
                                    Admin email
                                </label>
                                <input
                                    className="form-control"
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
                                <label className="form-label">
                                    Temporary password
                                </label>
                                <input
                                    className="form-control"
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
                            <div className="bg-light mt-4 rounded border p-3">
                                <div className="fw-semibold">
                                    {selectedPlan.name}
                                </div>
                                <div className="small text-muted">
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
                                className="btn btn-primary"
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
                                className="btn btn-outline-secondary"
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
