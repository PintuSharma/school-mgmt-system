import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FormCard from '@/Components/FormCard';
import admin from '@/routes/admin';
import React from 'react';

type Feature = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    sort_order: number;
    is_active: boolean;
};

type Props = {
    feature: Feature;
};

export default function FeatureEdit({ feature }: Props) {
    const form = useForm({
        name: feature.name,
        slug: feature.slug,
        description: feature.description ?? '',
        sort_order: feature.sort_order,
        is_active: feature.is_active,
    });

    return (
        <div className="row">
            <div className="col-lg-6">
                <FormCard title={`Edit feature: ${feature.name}`}>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.patch(
                                admin.features.update({ feature: feature.id })
                                    .url,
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

                        <div className="d-flex gap-2">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={form.processing}
                            >
                                Save
                            </button>
                            <Link
                                href={admin.features.index().url}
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

FeatureEdit.layout = (page: React.ReactNode) => (
    <AdminLayout title="Edit feature">{page}</AdminLayout>
);
