import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/DataTable';
import FormCard from '@/Components/FormCard';
import Select2MultiSelect from '@/Components/Select2MultiSelect';
import React from 'react';
import admin from '@/routes/admin';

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

type PlanIndexProps = {
    plans: Plan[];
    features: Feature[];
};

export default function PlanIndex({ plans, features }: PlanIndexProps) {
    const form = useForm({
        name: '',
        slug: '',
        price: '',
        description: '',
        start_date: '',
        end_date: '',
        features: [] as string[],
        auto_provision_on_payment: false,
        default_theme_key: 'ocean',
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
        <div className="row gy-4">
            <div className="col-lg-8">
                <div className="mb-4">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Plan Catalog
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        Plans
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                        Manage subscription options, pricing, and positioning
                        for schools on the platform.
                    </p>
                </div>
                <DataTable
                    columns={[
                        { label: 'Plan', key: 'name' },
                        { label: 'Slug', key: 'slug' },
                        { label: 'Price', key: 'price' },
                        {
                            label: 'Launch mode',
                            key: 'auto_provision_on_payment',
                            render: (plan: Plan) =>
                                plan.auto_provision_on_payment
                                    ? 'Auto after payment'
                                    : 'Admin approval',
                        },
                        { label: 'Start date', key: 'start_date' },
                        { label: 'End date', key: 'end_date' },
                        { label: 'Description', key: 'description' },
                        {
                            label: 'Actions',
                            key: 'actions',
                            render: (plan: Plan) => (
                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href={
                                            admin.plans.edit({ plan: plan.id })
                                                .url
                                        }
                                        className="inline-flex rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                    >
                                        Edit
                                    </Link>
                                    <Link
                                        href={
                                            admin.plans.destroy({
                                                plan: plan.id,
                                            }).url
                                        }
                                        method="delete"
                                        as="button"
                                        className="inline-flex rounded-[12px] border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 no-underline dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                        type="button"
                                        onClick={(event) => {
                                            if (
                                                !confirm(
                                                    `Delete plan "${plan.name}"?`,
                                                )
                                            ) {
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
                            ></textarea>
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Features
                            </label>
                            <Select2MultiSelect
                                className="block min-h-44 w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                id="plan-create-features"
                                options={featureOptions}
                                placeholder="Select plan features"
                                value={form.data.features}
                                onChange={(features) =>
                                    form.setData('features', features)
                                }
                            />
                        </div>
                        <button
                            type="submit"
                            className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            disabled={form.processing}
                        >
                            Create plan
                        </button>
                    </form>
                </FormCard>
            </div>
        </div>
    );
}

PlanIndex.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;
