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
    const featureText = form.data.features.join('\n');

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
                            />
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

                        <div className="d-flex gap-2">
                            <button type="submit" className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60" disabled={form.processing}>
                                Save
                            </button>
                            <Link href={admin.plans.index().url} className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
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
