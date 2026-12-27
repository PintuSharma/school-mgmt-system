import { Link, useForm } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle2,
    Clock,
    CreditCard,
    Layers,
    Pencil,
    PlusCircle,
    Search,
    Sparkles,
    Trash2,
    Zap,
} from 'lucide-react';
import React from 'react';
import DataTable from '@/Components/DataTable';
import FormCard from '@/Components/FormCard';
import Select2MultiSelect from '@/Components/Select2MultiSelect';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/lib/utils';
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

export default function PlanIndex({ plans, features }: PlanIndexProps) {
    const [slugEdited, setSlugEdited] = React.useState(false);
    const [search, setSearch] = React.useState('');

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

    const autoCount = React.useMemo(
        () => plans.filter((plan) => plan.auto_provision_on_payment).length,
        [plans],
    );
    const approvalCount = plans.length - autoCount;
    const paidCount = React.useMemo(
        () => plans.filter((plan) => Number(plan.price) > 0).length,
        [plans],
    );

    const filteredPlans = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) {
            return plans;
        }

        return plans.filter((plan) =>
            [plan.name, plan.slug, plan.description, plan.price]
                .filter(Boolean)
                .join(' ')
                .toLowerCase()
                .includes(q),
        );
    }, [plans, search]);

    return (
        <div className="space-y-6">
            {/* KPI Summary Strip */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    {
                        label: 'Total plans',
                        value: plans.length,
                        helper: 'Subscription tiers',
                        icon: Layers,
                        tone: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
                    },
                    {
                        label: 'Auto-provision',
                        value: autoCount,
                        helper: 'Instant launch on pay',
                        icon: Zap,
                        tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
                    },
                    {
                        label: 'Admin approval',
                        value: approvalCount,
                        helper: 'Manual review queue',
                        icon: Clock,
                        tone: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
                    },
                    {
                        label: 'Paid plans',
                        value: `${paidCount} / ${plans.length}`,
                        helper: `${plans.length - paidCount} free tier(s)`,
                        icon: CreditCard,
                        tone: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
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
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_400px] xl:items-start">
                {/* Left Column: Plans Table */}
                <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] p-5 shadow-[var(--dashboard-shadow)] sm:p-6 dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="flex flex-col gap-4 border-b border-[var(--dashboard-line)] pb-5 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                <Sparkles className="size-3.5 text-violet-600 dark:text-violet-300" />
                                <span>Plan Catalog</span>
                            </div>
                            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                Plans
                            </h1>
                            <p className="mt-1.5 mb-0 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                                Manage subscription options, pricing, launch
                                mode, and included features for schools.
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search plans, slugs, price..."
                                className="w-full rounded-full border border-[var(--dashboard-line)] bg-white/90 py-2 pr-4 pl-9 text-xs text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5"
                            />
                        </div>
                    </div>

                    <div className="mt-5">
                        <DataTable
                            columns={[
                                {
                                    label: 'Plan',
                                    key: 'name',
                                    render: (plan: Plan) => (
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-semibold text-[var(--dashboard-heading)]">
                                                    {plan.name}
                                                </span>
                                                <code className="rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2 py-0.5 text-[10px] font-semibold text-[var(--dashboard-muted)]">
                                                    {plan.slug}
                                                </code>
                                            </div>
                                            {plan.description ? (
                                                <div className="mt-1 line-clamp-2 max-w-xs text-xs text-[var(--dashboard-muted)]">
                                                    {plan.description}
                                                </div>
                                            ) : null}
                                        </div>
                                    ),
                                },
                                {
                                    label: 'Price',
                                    key: 'price',
                                    render: (plan: Plan) =>
                                        Number(plan.price) > 0 ? (
                                            <span className="font-bold text-[var(--dashboard-heading)] tabular-nums">
                                                ₹{plan.price}
                                            </span>
                                        ) : (
                                            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                                                Free
                                            </span>
                                        ),
                                },
                                {
                                    label: 'Launch mode',
                                    key: 'auto_provision_on_payment',
                                    render: (plan: Plan) =>
                                        plan.auto_provision_on_payment ? (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                                                <CheckCircle2 className="size-3" />
                                                Auto after payment
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
                                                <Clock className="size-3" />
                                                Admin approval
                                            </span>
                                        ),
                                },
                                {
                                    label: 'Validity',
                                    key: 'start_date',
                                    render: (plan: Plan) => (
                                        <div className="inline-flex items-center gap-1.5 text-xs text-[var(--dashboard-muted)]">
                                            <Calendar className="size-3.5 shrink-0" />
                                            <span>
                                                {plan.start_date ||
                                                plan.end_date
                                                    ? `${plan.start_date || 'Now'} → ${plan.end_date || 'Open'}`
                                                    : 'Ongoing'}
                                            </span>
                                        </div>
                                    ),
                                },
                                {
                                    label: 'Actions',
                                    key: 'actions',
                                    render: (plan: Plan) => (
                                        <div className="flex flex-nowrap items-center gap-2">
                                            <Link
                                                href={
                                                    admin.plans.edit({
                                                        plan: plan.id,
                                                    }).url
                                                }
                                                className="inline-flex items-center gap-1.5 !rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] !px-3 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-[var(--dashboard-heading)] !no-underline transition hover:opacity-85"
                                            >
                                                <Pencil className="size-3.5" />
                                                <span>Edit</span>
                                            </Link>
                                            <Link
                                                href={
                                                    admin.plans.destroy({
                                                        plan: plan.id,
                                                    }).url
                                                }
                                                method="delete"
                                                as="button"
                                                className="inline-flex items-center gap-1.5 !rounded-xl border border-rose-300/70 bg-rose-50 !px-3 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-rose-700 !no-underline transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:!text-rose-200"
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
                                                <Trash2 className="size-3.5" />
                                                <span>Delete</span>
                                            </Link>
                                        </div>
                                    ),
                                },
                            ]}
                            rows={filteredPlans}
                        />
                    </div>
                </div>

                {/* Right Column: Create Plan Card */}
                <div className="xl:sticky xl:top-24">
                    <FormCard title="New plan">
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post(admin.plans.store().url, {
                                    onSuccess: () => {
                                        form.reset();
                                        setSlugEdited(false);
                                    },
                                });
                            }}
                            className="space-y-3.5"
                        >
                            <div>
                                <label className={labelClass}>Name *</label>
                                <input
                                    className={inputClass}
                                    placeholder="e.g. Growth Campus"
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
                                        placeholder="growth-campus"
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
                                        Price (₹) *
                                    </label>
                                    <input
                                        className={inputClass}
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        required
                                        value={form.data.price}
                                        onChange={(event) =>
                                            form.setData(
                                                'price',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.price ? (
                                        <p className="mt-1 text-xs font-medium text-rose-600">
                                            {form.errors.price}
                                        </p>
                                    ) : null}
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Start date
                                    </label>
                                    <input
                                        className={inputClass}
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
                                <div>
                                    <label className={labelClass}>
                                        End date
                                    </label>
                                    <input
                                        className={inputClass}
                                        type="date"
                                        min={form.data.start_date || undefined}
                                        value={form.data.end_date}
                                        onChange={(event) =>
                                            form.setData(
                                                'end_date',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Default theme key
                                </label>
                                <input
                                    className={inputClass}
                                    placeholder="ocean"
                                    value={form.data.default_theme_key}
                                    onChange={(event) =>
                                        form.setData(
                                            'default_theme_key',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>

                            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-3.5 py-2.5 text-xs font-semibold text-[var(--dashboard-heading)]">
                                <input
                                    type="checkbox"
                                    className="form-check-input mt-0.5"
                                    checked={
                                        form.data.auto_provision_on_payment
                                    }
                                    onChange={(event) =>
                                        form.setData(
                                            'auto_provision_on_payment',
                                            event.target.checked,
                                        )
                                    }
                                />
                                <span>
                                    Auto provision school website immediately
                                    after successful payment
                                </span>
                            </label>

                            <div>
                                <label className={labelClass}>
                                    Description
                                </label>
                                <textarea
                                    className={inputClass}
                                    rows={2}
                                    placeholder="Plan positioning summary..."
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Features</label>
                                <Select2MultiSelect
                                    className={inputClass}
                                    id="plan-create-features"
                                    options={featureOptions}
                                    placeholder="Select plan features"
                                    value={form.data.features}
                                    onChange={(selected) =>
                                        form.setData('features', selected)
                                    }
                                />
                            </div>

                            <button
                                type="submit"
                                className="inline-flex w-full items-center justify-center gap-2 !rounded-full bg-[var(--dashboard-button)] !px-5 !py-2.5 !text-xs !font-bold !text-[var(--dashboard-button-foreground)] shadow-md transition hover:opacity-95 disabled:opacity-50"
                                disabled={form.processing}
                            >
                                <PlusCircle className="size-4" />
                                <span>
                                    {form.processing
                                        ? 'Creating...'
                                        : 'Create plan'}
                                </span>
                            </button>
                        </form>
                    </FormCard>
                </div>
            </div>
        </div>
    );
}

PlanIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Plans">{page}</AdminLayout>
);
