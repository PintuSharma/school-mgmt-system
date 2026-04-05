import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/DataTable';
import FormCard from '@/Components/FormCard';
import React from 'react';
import admin from '@/routes/admin';

type Feature = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    sort_order: number;
    is_active: boolean;
};

type FeatureIndexProps = {
    features: Feature[];
};

export default function FeatureIndex({ features }: FeatureIndexProps) {
    const form = useForm({
        name: '',
        slug: '',
        description: '',
        sort_order: 0,
        is_active: true,
    });

    return (
        <div className="row gy-4">
            <div className="col-lg-8">
                <div className="mb-4">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Feature Catalog
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        Features
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                        Manage the feature list used across plan configuration
                        and paid feature access.
                    </p>
                </div>

                <DataTable
                    columns={[
                        { label: 'Name', key: 'name' },
                        { label: 'Slug', key: 'slug' },
                        { label: 'Order', key: 'sort_order' },
                        {
                            label: 'Status',
                            key: 'is_active',
                            render: (feature: Feature) =>
                                feature.is_active ? 'Active' : 'Inactive',
                        },
                        { label: 'Description', key: 'description' },
                        {
                            label: 'Actions',
                            key: 'actions',
                            render: (feature: Feature) => (
                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href={
                                            admin.features.edit({
                                                feature: feature.id,
                                            }).url
                                        }
                                        className="inline-flex rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                    >
                                        Edit
                                    </Link>
                                    <Link
                                        href={
                                            admin.features.destroy({
                                                feature: feature.id,
                                            }).url
                                        }
                                        method="delete"
                                        as="button"
                                        type="button"
                                        className="inline-flex rounded-[12px] border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 no-underline dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                        onClick={(event) => {
                                            if (
                                                !confirm(
                                                    `Delete feature "${feature.name}"?`,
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
                    rows={features}
                />
            </div>

            <div className="col-lg-4">
                <FormCard title="New feature">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(admin.features.store().url);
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
                                Sort order
                            </label>
                            <input
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                type="number"
                                min="0"
                                value={form.data.sort_order}
                                onChange={(event) =>
                                    form.setData(
                                        'sort_order',
                                        Number(event.target.value),
                                    )
                                }
                            />
                        </div>
                        <div className="mb-3">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Description
                            </label>
                            <textarea
                                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5"
                                rows={4}
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData(
                                        'description',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="mb-4 flex items-center gap-2">
                            <input
                                id="feature_is_active"
                                className="form-check-input"
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(event) =>
                                    form.setData(
                                        'is_active',
                                        event.target.checked,
                                    )
                                }
                            />
                            <label
                                htmlFor="feature_is_active"
                                className="text-sm font-semibold text-[var(--dashboard-heading)]"
                            >
                                Active
                            </label>
                        </div>
                        <button
                            type="submit"
                            className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            disabled={form.processing}
                        >
                            Create feature
                        </button>
                    </form>
                </FormCard>
            </div>
        </div>
    );
}

FeatureIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
