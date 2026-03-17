import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/DataTable';
import FormCard from '@/Components/FormCard';
import React from 'react';
import admin from '@/routes/admin';

type Plan = {
    id: number;
    name: string;
    slug: string;
    price: string;
    description: string;
};

type PlanIndexProps = {
    plans: Plan[];
};

export default function PlanIndex({ plans }: PlanIndexProps) {
    const form = useForm({ name: '', slug: '', price: '', description: '', features: [] as string[] });

    return (
        <div className="row gy-4">
            <div className="col-lg-8">
                <DataTable
                    columns={[
                        { label: 'Plan', key: 'name' },
                        { label: 'Slug', key: 'slug' },
                        { label: 'Price', key: 'price' },
                        { label: 'Description', key: 'description' },
                        {
                            label: 'Actions',
                            key: 'actions',
                            render: (plan: Plan) => (
                                <div className="d-flex gap-2">
                                    <Link
                                        href={admin.plans.edit({ plan: plan.id }).url}
                                        className="btn btn-sm btn-outline-primary"
                                    >
                                        Edit
                                    </Link>
                                    <Link
                                        href={admin.plans.destroy({ plan: plan.id }).url}
                                        method="delete"
                                        as="button"
                                        className="btn btn-sm btn-outline-danger"
                                        type="button"
                                        onClick={(event) => {
                                            if (!confirm(`Delete plan "${plan.name}"?`)) {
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
                    rows={plans}
                />
            </div>
            <div className="col-lg-4">
                <FormCard title="New plan">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(admin.plans.store().url);
                        }}
                    >
                        <div className="mb-3">
                            <label className="form-label">Name</label>
                            <input
                                className="form-control"
                                required
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Slug</label>
                            <input
                                className="form-control"
                                required
                                value={form.data.slug}
                                onChange={(event) => form.setData('slug', event.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Price</label>
                            <input
                                className="form-control"
                                type="number"
                                step="0.01"
                                required
                                value={form.data.price}
                                onChange={(event) => form.setData('price', event.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-control"
                                rows={3}
                                value={form.data.description}
                                onChange={(event) => form.setData('description', event.target.value)}
                            ></textarea>
                        </div>
                        <button type="submit" className="btn btn-primary w-100" disabled={form.processing}>
                            Create plan
                        </button>
                    </form>
                </FormCard>
            </div>
        </div>
    );
}

PlanIndex.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;
