import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FormCard from '@/Components/FormCard';
import admin from '@/routes/admin';
import React from 'react';

type Props = {
    tenant: {
        id: string;
        name: string;
        domain: string | null;
        plan_id: number | null;
    };
    plans: Record<string, string>;
};

export default function TenantEdit({ tenant, plans }: Props) {
    const form = useForm({
        name: tenant.name,
        domain: tenant.domain ?? '',
        plan_id: tenant.plan_id ? String(tenant.plan_id) : '',
    });

    return (
        <div className="row">
            <div className="col-lg-7">
                <FormCard title={`Edit tenant: ${tenant.name}`} description={`Tenant ID: ${tenant.id}`}>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.patch(admin.tenants.update({ tenant: tenant.id }).url);
                        }}
                    >
                        <div className="mb-3">
                            <label className="form-label">School name</label>
                            <input
                                className="form-control"
                                required
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Domain</label>
                            <input
                                className="form-control"
                                required
                                value={form.data.domain}
                                onChange={(event) => form.setData('domain', event.target.value)}
                                placeholder="https://school1.mysaas.com"
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Plan</label>
                            <select
                                className="form-select"
                                required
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

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary" disabled={form.processing}>
                                Save
                            </button>
                            <Link href={admin.tenants.index().url} className="btn btn-outline-secondary">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </FormCard>
            </div>
        </div>
    );
}

TenantEdit.layout = (page: React.ReactNode) => <AdminLayout title="Edit tenant">{page}</AdminLayout>;

