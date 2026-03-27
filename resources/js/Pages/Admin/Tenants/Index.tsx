import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/DataTable';
import FormCard from '@/Components/FormCard';
import React from 'react';
import admin from '@/routes/admin';

type Tenant = {
    id: string;
    name: string;
    created_at: string;
    domains: string[];
    plan: string | null;
};

type Plan = {
    id: number;
    label: string;
};

type IndexProps = {
    tenants: Tenant[];
    plans: Record<string, string>;
};

export default function TenantIndex({ tenants, plans }: IndexProps) {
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

    return (
        <div className="row gy-4">
            <div className="col-lg-7">
                <DataTable
                    columns={[
                        { label: 'School', key: 'name' },
                        {
                            label: 'Domain',
                            key: 'domains',
                            render: (tenant: Tenant) => tenant.domains.join(', '),
                        },
                        { label: 'Plan', key: 'plan' },
                        { label: 'Created', key: 'created_at' },
                        {
                            label: 'Actions',
                            key: 'actions',
                            render: (tenant: Tenant) => (
                                <div className="d-flex gap-2">
                                    <Link
                                        href={admin.tenants.edit({ tenant: tenant.id }).url}
                                        className="btn btn-sm btn-outline-primary"
                                    >
                                        Edit
                                    </Link>
                                    <Link
                                        href={admin.tenants.destroy({ tenant: tenant.id }).url}
                                        method="delete"
                                        as="button"
                                        className="btn btn-sm btn-outline-danger"
                                        type="button"
                                        onClick={(event) => {
                                            if (!confirm(`Delete tenant "${tenant.name}"?`)) {
                                                event.preventDefault();
                                            }
                                        }}
                                    >
                                        Delete
                                    </Link>
                                </div>
                            ),
                        },
                    ]}
                    rows={tenants}
                />
            </div>
            <div className="col-lg-5">
                <FormCard title="Create school" description="One click tenant provisioning.">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(admin.tenants.store().url);
                        }}
                    >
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
                            <label className="form-label">Slug (db & tenant id)</label>
                            <input
                                className="form-control"
                                value={form.data.slug}
                                onChange={(event) => form.setData('slug', event.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Domain</label>
                            <input
                                className="form-control"
                                value={form.data.domain}
                                onChange={(event) => form.setData('domain', event.target.value)}
                                placeholder="school1.mysaas.com"
                                required
                            />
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
                        <button type="submit" className="btn btn-primary w-100" disabled={form.processing}>
                            Provision tenant
                        </button>
                    </form>
                </FormCard>
            </div>
        </div>
    );
}

TenantIndex.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;
