import { useForm } from '@inertiajs/react';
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
    const form = useForm({ name: '', slug: '', domain: '', plan_id: '' });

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
                                placeholder="https://school1.mysaas.com"
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Plan</label>
                            <select
                                className="form-select"
                                value={form.data.plan_id}
                                onChange={(event) => form.setData('plan_id', event.target.value)}
                            >
                                <option value="">Select a plan</option>
                                {Object.entries(plans).map(([id, label]) => (
                                    <option key={id} value={id}>
                                        {label}
                                    </option>
                                ))}
                            </select>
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
