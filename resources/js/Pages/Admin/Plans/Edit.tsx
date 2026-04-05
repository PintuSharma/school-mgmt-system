import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FormCard from '@/Components/FormCard';
import Select2MultiSelect from '@/Components/Select2MultiSelect';
import admin from '@/routes/admin';
import React from 'react';

type Feature = {
    id: number;
    name: string;
    slug: string;
};

type Plan = {
    id: number;
    name: string;
    slug: string;
    price: string;
    description: string | null;
    start_date: string | null;
    end_date: string | null;
    features?: string[];
    auto_provision_on_payment?: boolean;
    default_theme_key?: string | null;
};

type Props = {
    plan: Plan;
    features: Feature[];
};

export default function PlanEdit({ plan, features }: Props) {
    const form = useForm({
        name: plan.name,
        slug: plan.slug,
        price: plan.price,
        description: plan.description ?? '',
        start_date: plan.start_date ?? '',
        end_date: plan.end_date ?? '',
        features: plan.features ?? [],
        auto_provision_on_payment: plan.auto_provision_on_payment ?? false,
        default_theme_key: plan.default_theme_key ?? 'ocean',
    });
    const featureOptions = [
        ...features.map((feature) => ({
            label: feature.name,
            value: feature.slug,
        })),
        ...form.data.features
            .filter(
                (feature) => !features.some((item) => item.slug === feature),
            )
            .map((feature) => ({
                label: feature,
                value: feature,
            })),
    ];

    return (
        <div className="row">
            <div className="col-lg-6">
                <FormCard title={`Edit plan: ${plan.name}`}>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.patch(
                                admin.plans.update({ plan: plan.id }).url,
                            );
                        }}
                    >
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Name
                            </label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                required
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Slug
                            </label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                required
                                value={form.data.slug}
                                onChange={(event) =>
                                    form.setData('slug', event.target.value)
                                }
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Price
                            </label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                type="number"
                                step="0.01"
                                required
                                value={form.data.price}
                                onChange={(event) =>
                                    form.setData('price', event.target.value)
                                }
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Start date
                            </label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                type="date"
                                value={form.data.start_date}
                                onChange={(event) =>
                                    form.setData(
                                        'start_date',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                End date
                            </label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                type="date"
                                min={form.data.start_date || undefined}
                                value={form.data.end_date}
                                onChange={(event) =>
                                    form.setData('end_date', event.target.value)
                                }
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Default theme key
                            </label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                value={form.data.default_theme_key}
                                onChange={(event) =>
                                    form.setData(
                                        'default_theme_key',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <label className="mb-3 flex items-center gap-3 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                            <input
                                type="checkbox"
                                checked={form.data.auto_provision_on_payment}
                                onChange={(event) =>
                                    form.setData(
                                        'auto_provision_on_payment',
                                        event.target.checked,
                                    )
                                }
                            />
                            Auto provision school website immediately after successful payment
                        </label>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Description
                            </label>
                            <textarea
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                rows={3}
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData(
                                        'description',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Features
                            </label>
                            <Select2MultiSelect
                                className="block min-h-44 w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                id="plan-edit-features"
                                options={featureOptions}
                                placeholder="Select plan features"
                                value={form.data.features}
                                onChange={(features) =>
                                    form.setData('features', features)
                                }
                            />
                        </div>

                        <div className="d-flex gap-2">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={form.processing}
                            >
                                Save
                            </button>
                            <Link
                                href={admin.plans.index().url}
                                className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                            >
                                Cancel
                            </Link>
                        </div>
                    </form>
                </FormCard>
            </div>
        </div>
    );
}

PlanEdit.layout = (page: React.ReactNode) => (
    <AdminLayout title="Edit plan">{page}</AdminLayout>
);
