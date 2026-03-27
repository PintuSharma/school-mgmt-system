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
        database_name: string | null;
        plan_id: number | null;
        board: string;
        location: string;
        principal: string;
        phone: string;
        email: string;
        slogan: string;
        established: string;
        overview: string;
        admission_note: string;
    };
    plans: Record<string, string>;
};

export default function TenantEdit({ tenant, plans }: Props) {
    const form = useForm({
        name: tenant.name,
        domain: tenant.domain ?? '',
        plan_id: tenant.plan_id ? String(tenant.plan_id) : '',
        board: tenant.board ?? '',
        location: tenant.location ?? '',
        principal: tenant.principal ?? '',
        phone: tenant.phone ?? '',
        email: tenant.email ?? '',
        slogan: tenant.slogan ?? '',
        established: tenant.established ?? '',
        overview: tenant.overview ?? '',
        admission_note: tenant.admission_note ?? '',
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
                                placeholder="school1.mysaas.com"
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Database name</label>
                            <input className="form-control" value={tenant.database_name ?? 'Not generated yet'} readOnly />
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
                            <input className="form-control" value={form.data.established} onChange={(event) => form.setData('established', event.target.value)} />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">School overview</label>
                            <textarea className="form-control" rows={3} value={form.data.overview} onChange={(event) => form.setData('overview', event.target.value)} />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Admission note</label>
                            <textarea className="form-control" rows={3} value={form.data.admission_note} onChange={(event) => form.setData('admission_note', event.target.value)} />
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
