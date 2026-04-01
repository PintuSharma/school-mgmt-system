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
    const featureText = form.data.features.join('\n');

    return (
        <div className="row gy-4">
            <div className="col-lg-8">
                <div className="mb-4">
                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dashboard-muted)]">
                        Plan Catalog
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        Plans
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                        Manage subscription options, pricing, and positioning for schools on the platform.
                    </p>
                </div>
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
                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href={admin.plans.edit({ plan: plan.id }).url}
                                        className="inline-flex rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                    >
                                        Edit
                                    </Link>
                                    <Link
                                        href={admin.plans.destroy({ plan: plan.id }).url}
                                        method="delete"
                                        as="button"
                                        className="inline-flex rounded-[12px] border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 no-underline dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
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
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Name</label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                required
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Slug</label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                required
                                value={form.data.slug}
                                onChange={(event) => form.setData('slug', event.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Price</label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                type="number"
                                step="0.01"
                                required
                                value={form.data.price}
                                onChange={(event) => form.setData('price', event.target.value)}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Description</label>
                            <textarea
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                rows={3}
                                value={form.data.description}
                                onChange={(event) => form.setData('description', event.target.value)}
                            ></textarea>
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Feature keys</label>
                            <textarea
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                rows={4}
                                placeholder={`Unlimited students\nquestion-paper-generator\nfinal-exam-seating-arrangement\ntimetable-generator`}
                                value={featureText}
                                onChange={(event) =>
                                    form.setData(
                                        'features',
                                        event.target.value
                                            .split('\n')
                                            .map((feature) => feature.trim())
                                            .filter(Boolean),
                                    )
                                }
                            />
                        </div>
                        <button type="submit" className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60" disabled={form.processing}>
                            Create plan
                        </button>
                    </form>
                </FormCard>
            </div>
        </div>
    );
}

PlanIndex.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;
