import { Link, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Layers,
    Pencil,
    PlusCircle,
    Search,
    Sparkles,
    Tag,
    Trash2,
    XCircle,
} from 'lucide-react';
import React from 'react';
import DataTable from '@/Components/DataTable';
import FormCard from '@/Components/FormCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/lib/utils';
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

type StatusFilter = 'all' | 'active' | 'inactive';

const inputClass =
    'block w-full rounded-xl border border-[var(--dashboard-line)] bg-white/90 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5';
const labelClass =
    'mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]';

function slugify(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export default function FeatureIndex({ features }: FeatureIndexProps) {
    const [slugEdited, setSlugEdited] = React.useState(false);
    const [search, setSearch] = React.useState('');
    const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('all');

    const form = useForm({
        name: '',
        slug: '',
        description: '',
        sort_order: 0,
        is_active: true,
    });

    const activeCount = React.useMemo(
        () => features.filter((feature) => feature.is_active).length,
        [features],
    );
    const inactiveCount = features.length - activeCount;

    const filteredFeatures = React.useMemo(() => {
        const q = search.trim().toLowerCase();

        return features.filter((feature) => {
            if (statusFilter === 'active' && !feature.is_active) {
                return false;
            }
            if (statusFilter === 'inactive' && feature.is_active) {
                return false;
            }
            if (!q) {
                return true;
            }

            return [feature.name, feature.slug, feature.description]
                .filter(Boolean)
                .join(' ')
                .toLowerCase()
                .includes(q);
        });
    }, [features, search, statusFilter]);

    return (
        <div className="space-y-6">
            {/* KPI Summary Strip */}
            <section className="grid gap-4 sm:grid-cols-3">
                {[
                    {
                        label: 'Total features',
                        value: features.length,
                        helper: 'Configured in catalog',
                        icon: Layers,
                        tone: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
                    },
                    {
                        label: 'Active features',
                        value: activeCount,
                        helper: 'Available for plans',
                        icon: CheckCircle2,
                        tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
                    },
                    {
                        label: 'Inactive features',
                        value: inactiveCount,
                        helper: 'Hidden from selection',
                        icon: XCircle,
                        tone: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300',
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="rounded-[22px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.88))] px-5 py-4 shadow-[0_14px_34px_-22px_rgba(15,23,42,0.16)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-[11px] font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                    {item.label}
                                </span>
                                <span
                                    className={cn(
                                        'flex size-8 items-center justify-center rounded-xl',
                                        item.tone,
                                    )}
                                >
                                    <Icon className="size-4" />
                                </span>
                            </div>
                            <div className="mt-2.5 text-2xl font-bold tracking-tight text-[var(--dashboard-heading)] tabular-nums">
                                {item.value}
                            </div>
                            <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                {item.helper}
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Main 2-Column Layout */}
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_380px] xl:items-start">
                {/* Left Column: Feature Table */}
                <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] p-5 shadow-[var(--dashboard-shadow)] sm:p-6 dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--dashboard-line)] pb-5">
                        <div>
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                <Sparkles className="size-3.5 text-violet-600 dark:text-violet-300" />
                                <span>Feature Catalog</span>
                            </div>
                            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                Features
                            </h1>
                            <p className="mt-1.5 mb-0 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                                Manage the feature list used across plan
                                configuration and paid feature access.
                            </p>
                        </div>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="mt-5 mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                            {(
                                [
                                    ['all', 'All', features.length],
                                    ['active', 'Active', activeCount],
                                    ['inactive', 'Inactive', inactiveCount],
                                ] as const
                            ).map(([key, label, count]) => {
                                const isActive = statusFilter === key;

                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setStatusFilter(key)}
                                        className={cn(
                                            'inline-flex items-center gap-1.5 !rounded-full border !px-3.5 !py-1.5 !text-xs !font-semibold whitespace-nowrap transition',
                                            isActive
                                                ? 'border-violet-600 bg-violet-600 !text-white shadow-sm'
                                                : 'border-[var(--dashboard-line)] bg-white/80 !text-[var(--dashboard-heading)] hover:bg-[var(--dashboard-chip)] dark:bg-white/5',
                                        )}
                                    >
                                        <span>{label}</span>
                                        <span
                                            className={cn(
                                                'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                                                isActive
                                                    ? 'bg-white/20 text-white'
                                                    : 'bg-[var(--dashboard-chip)] text-[var(--dashboard-muted)]',
                                            )}
                                        >
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search features or slugs..."
                                className="w-full rounded-full border border-[var(--dashboard-line)] bg-white/90 py-2 pr-4 pl-9 text-xs text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5"
                            />
                        </div>
                    </div>

                    <DataTable
                        columns={[
                            {
                                label: 'Feature',
                                key: 'name',
                                render: (feature: Feature) => (
                                    <div>
                                        <div className="font-semibold text-[var(--dashboard-heading)]">
                                            {feature.name}
                                        </div>
                                        {feature.description ? (
                                            <div className="mt-0.5 line-clamp-2 max-w-xs text-xs text-[var(--dashboard-muted)]">
                                                {feature.description}
                                            </div>
                                        ) : null}
                                    </div>
                                ),
                            },
                            {
                                label: 'Slug',
                                key: 'slug',
                                render: (feature: Feature) => (
                                    <code className="inline-flex items-center gap-1 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dashboard-heading)]">
                                        <Tag className="size-2.5 text-violet-600 dark:text-violet-300" />
                                        {feature.slug}
                                    </code>
                                ),
                            },
                            {
                                label: 'Order',
                                key: 'sort_order',
                                render: (feature: Feature) => (
                                    <span className="inline-flex rounded-lg border border-[var(--dashboard-line)] bg-white/70 px-2.5 py-1 text-xs font-semibold text-[var(--dashboard-heading)] tabular-nums dark:bg-white/5">
                                        {feature.sort_order}
                                    </span>
                                ),
                            },
                            {
                                label: 'Status',
                                key: 'is_active',
                                render: (feature: Feature) => (
                                    <span
                                        className={cn(
                                            'inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                                            feature.is_active
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200'
                                                : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300',
                                        )}
                                    >
                                        {feature.is_active
                                            ? 'Active'
                                            : 'Inactive'}
                                    </span>
                                ),
                            },
                            {
                                label: 'Actions',
                                key: 'actions',
                                render: (feature: Feature) => (
                                    <div className="flex flex-nowrap items-center gap-2">
                                        <Link
                                            href={
                                                admin.features.edit({
                                                    feature: feature.id,
                                                }).url
                                            }
                                            className="inline-flex items-center gap-1.5 !rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] !px-3 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-[var(--dashboard-heading)] !no-underline transition hover:opacity-85"
                                        >
                                            <Pencil className="size-3.5" />
                                            <span>Edit</span>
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
                                            className="inline-flex items-center gap-1.5 !rounded-xl border border-rose-300/70 bg-rose-50 !px-3 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-rose-700 !no-underline transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:!text-rose-200"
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
                                            <Trash2 className="size-3.5" />
                                            <span>Delete</span>
                                        </Link>
                                    </div>
                                ),
                            },
                        ]}
                        rows={filteredFeatures}
                    />
                </div>

                {/* Right Column: Create Feature Card */}
                <div className="xl:sticky xl:top-24">
                    <FormCard title="New feature">
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post(admin.features.store().url, {
                                    onSuccess: () => {
                                        form.reset();
                                        setSlugEdited(false);
                                    },
                                });
                            }}
                            className="space-y-4"
                        >
                            <div>
                                <label className={labelClass}>Name *</label>
                                <input
                                    className={inputClass}
                                    placeholder="e.g. Custom Domain & SSL"
                                    required
                                    value={form.data.name}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        form.setData((current) => ({
                                            ...current,
                                            name: value,
                                            slug: slugEdited
                                                ? current.slug
                                                : slugify(value),
                                        }));
                                    }}
                                />
                                {form.errors.name ? (
                                    <p className="mt-1 text-xs font-medium text-rose-600">
                                        {form.errors.name}
                                    </p>
                                ) : null}
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>Slug *</label>
                                    <input
                                        className={inputClass}
                                        placeholder="custom-domain-ssl"
                                        required
                                        value={form.data.slug}
                                        onChange={(event) => {
                                            setSlugEdited(true);
                                            form.setData(
                                                'slug',
                                                event.target.value,
                                            );
                                        }}
                                    />
                                    {form.errors.slug ? (
                                        <p className="mt-1 text-xs font-medium text-rose-600">
                                            {form.errors.slug}
                                        </p>
                                    ) : null}
                                </div>
                                <div>
                                    <label className={labelClass}>
                                        Sort order
                                    </label>
                                    <input
                                        className={inputClass}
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
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Description
                                </label>
                                <textarea
                                    className={inputClass}
                                    rows={3}
                                    placeholder="Short explanation shown in plan comparisons..."
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>

                            <label
                                htmlFor="feature_is_active"
                                className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-3.5 py-2.5 text-xs font-semibold text-[var(--dashboard-heading)]"
                            >
                                <input
                                    id="feature_is_active"
                                    className="form-check-input mt-0"
                                    type="checkbox"
                                    checked={form.data.is_active}
                                    onChange={(event) =>
                                        form.setData(
                                            'is_active',
                                            event.target.checked,
                                        )
                                    }
                                />
                                <span>Active (available for plans)</span>
                            </label>

                            <button
                                type="submit"
                                className="inline-flex w-full items-center justify-center gap-2 !rounded-full bg-[var(--dashboard-button)] !px-5 !py-2.5 !text-xs !font-bold !text-[var(--dashboard-button-foreground)] shadow-md transition hover:opacity-95 disabled:opacity-50"
                                disabled={form.processing}
                            >
                                <PlusCircle className="size-4" />
                                <span>
                                    {form.processing
                                        ? 'Creating...'
                                        : 'Create feature'}
                                </span>
                            </button>
                        </form>
                    </FormCard>
                </div>
            </div>
        </div>
    );
}

FeatureIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Features">{page}</AdminLayout>
);
