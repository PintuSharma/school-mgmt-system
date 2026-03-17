import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FormCard from '@/Components/FormCard';
import admin from '@/routes/admin';
import React from 'react';

type Plan = {
    id: number;
    name: string;
    slug: string;
    price: string;
    description: string | null;
    features?: string[];
};

type Props = {
    plan: Plan;
};

export default function PlanEdit({ plan }: Props) {
    const form = useForm({
        name: plan.name,
        slug: plan.slug,
        price: plan.price,
        description: plan.description ?? '',
        features: plan.features ?? [],
    });

    return (
        <div className="row">
            <div className="col-lg-6">
                <FormCard title={`Edit plan: ${plan.name}`}>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.patch(admin.plans.update({ plan: plan.id }).url);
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
                            />
                        </div>

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary" disabled={form.processing}>
                                Save
                            </button>
                            <Link href={admin.plans.index().url} className="btn btn-outline-secondary">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </FormCard>
            </div>
        </div>
    );
}

PlanEdit.layout = (page: React.ReactNode) => <AdminLayout title="Edit plan">{page}</AdminLayout>;

