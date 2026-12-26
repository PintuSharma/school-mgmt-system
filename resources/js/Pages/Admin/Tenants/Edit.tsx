import { Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    Database,
    Globe2,
    ImagePlus,
    Images,
    MapPin,
    Palette,
    Save,
} from 'lucide-react';
import React from 'react';
import { DomainStatusCard } from '@/components/domain/domain-status-card';
import { useDomainCheck } from '@/hooks/use-domain-check';
import AdminLayout from '@/Layouts/AdminLayout';
import admin from '@/routes/admin';

type Props = {
    tenant: {
        id: string;
        name: string;
        logo_url: string | null;
        domain: string | null;
        database_name: string | null;
        plan_id: number | null;
        board: string;
        address: string;
        latitude: string;
        longitude: string;
        principal: string;
        phone: string;
        email: string;
        slogan: string;
        established: string;
        overview: string;
        hero_title: string;
        hero_description: string;
        admission_note: string;
        theme_key: string;
    };
    plans: Record<string, string>;
    themes: Record<string, string>;
};

const inputClass =
    'block w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5';

export default function TenantEdit({ tenant, plans, themes }: Props) {
    const form = useForm({
        name: tenant.name,
        logo: null as File | null,
        domain: tenant.domain ?? '',
        plan_id: tenant.plan_id ? String(tenant.plan_id) : '',
        board: tenant.board ?? '',
        address: tenant.address ?? '',
        latitude: tenant.latitude ?? '',
        longitude: tenant.longitude ?? '',
        principal: tenant.principal ?? '',
        phone: tenant.phone ?? '',
        email: tenant.email ?? '',
        slogan: tenant.slogan ?? '',
        established: tenant.established ?? '',
        overview: tenant.overview ?? '',
        hero_title: tenant.hero_title ?? '',
        hero_description: tenant.hero_description ?? '',
        admission_note: tenant.admission_note ?? '',
        theme_key: tenant.theme_key ?? 'ocean',
    });

    const {
        loading: domainCheckLoading,
        result: domainCheckResult,
        refetch: refetchDomainCheck,
    } = useDomainCheck(form.data.domain);

    const firstError = Object.values(form.errors).find(Boolean) ?? '';

    return (
        <div className="space-y-6">
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    form.patch(
                        admin.tenants.update({ tenant: tenant.id }).url,
                        {
                            forceFormData: true,
                        },
                    );
                }}
                className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_360px]"
            >
                {/* Main Column */}
                <div className="space-y-6">
                    {/* School Identity & Domain */}
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                                    <Building2 className="size-4" />
                                </div>
                                <div>
                                    <h1 className="text-base font-bold text-[var(--dashboard-heading)]">
                                        Edit Tenant: {tenant.name}
                                    </h1>
                                    <p className="text-xs text-[var(--dashboard-muted)]">
                                        Tenant ID: {tenant.id}
                                    </p>
                                </div>
                            </div>
                            <Link
                                href={admin.tenants.index().url}
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline transition hover:opacity-90"
                            >
                                <ArrowLeft className="size-3.5" />
                                Back to tenants
                            </Link>
                        </div>

                        {firstError ? (
                            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                                {firstError}
                            </div>
                        ) : null}

                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                            <Field
                                label="School name"
                                error={form.errors.name}
                                className="md:col-span-2"
                            >
                                <input
                                    className={inputClass}
                                    required
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                />
                            </Field>

                            <Field label="Domain" error={form.errors.domain}>
                                <input
                                    className={inputClass}
                                    required
                                    value={form.data.domain}
                                    onChange={(event) =>
                                        form.setData(
                                            'domain',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="ggssmandar.test"
                                />
                            </Field>

                            <Field label="Plan" error={form.errors.plan_id}>
                                <select
                                    className={inputClass}
                                    required
                                    value={form.data.plan_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'plan_id',
                                            event.target.value,
                                        )
                                    }
                                >
                                    <option value="">Select a plan</option>
                                    {Object.entries(plans).map(
                                        ([id, label]) => (
                                            <option key={id} value={id}>
                                                {label}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </Field>

                            <div className="md:col-span-2">
                                <DomainStatusCard
                                    domain={form.data.domain}
                                    loading={domainCheckLoading}
                                    result={domainCheckResult}
                                    onRefresh={refetchDomainCheck}
                                />
                            </div>
                        </div>
                    </section>

                    {/* School Contact & Location */}
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex items-center gap-2.5 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                                <MapPin className="size-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                    School Details & Location
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Board, leadership contact, address, and map
                                    coordinates.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                            <Field label="Board" error={form.errors.board}>
                                <input
                                    className={inputClass}
                                    value={form.data.board}
                                    onChange={(event) =>
                                        form.setData(
                                            'board',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="CBSE / RBSE / ICSE"
                                />
                            </Field>

                            <Field
                                label="Established"
                                error={form.errors.established}
                            >
                                <input
                                    className={inputClass}
                                    value={form.data.established}
                                    onChange={(event) =>
                                        form.setData(
                                            'established',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="2008"
                                />
                            </Field>

                            <Field
                                label="Principal"
                                error={form.errors.principal}
                            >
                                <input
                                    className={inputClass}
                                    value={form.data.principal}
                                    onChange={(event) =>
                                        form.setData(
                                            'principal',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <Field label="Phone" error={form.errors.phone}>
                                <input
                                    className={inputClass}
                                    value={form.data.phone}
                                    onChange={(event) =>
                                        form.setData(
                                            'phone',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <Field label="Email" error={form.errors.email}>
                                <input
                                    className={inputClass}
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <Field label="Slogan" error={form.errors.slogan}>
                                <input
                                    className={inputClass}
                                    value={form.data.slogan}
                                    onChange={(event) =>
                                        form.setData(
                                            'slogan',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <Field
                                label="School address"
                                error={form.errors.address}
                                className="md:col-span-2"
                            >
                                <input
                                    className={inputClass}
                                    value={form.data.address}
                                    onChange={(event) =>
                                        form.setData(
                                            'address',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Near Main Bus Stand, Mandar, Sirohi, Rajasthan"
                                />
                            </Field>

                            <Field
                                label="Latitude"
                                error={form.errors.latitude}
                            >
                                <input
                                    className={inputClass}
                                    type="number"
                                    step="any"
                                    value={form.data.latitude}
                                    onChange={(event) =>
                                        form.setData(
                                            'latitude',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="26.9124"
                                />
                            </Field>

                            <Field
                                label="Longitude"
                                error={form.errors.longitude}
                            >
                                <input
                                    className={inputClass}
                                    type="number"
                                    step="any"
                                    value={form.data.longitude}
                                    onChange={(event) =>
                                        form.setData(
                                            'longitude',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="75.7873"
                                />
                            </Field>
                        </div>
                    </section>

                    {/* Public Website Copy */}
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex items-center gap-2.5 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                <Globe2 className="size-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                    Public Website Content
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Hero messaging, school overview, and
                                    admission callouts.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 space-y-4">
                            <Field
                                label="Hero title"
                                error={form.errors.hero_title}
                            >
                                <input
                                    className={inputClass}
                                    value={form.data.hero_title}
                                    onChange={(event) =>
                                        form.setData(
                                            'hero_title',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <Field
                                label="Hero description"
                                error={form.errors.hero_description}
                            >
                                <textarea
                                    className={inputClass}
                                    rows={2}
                                    value={form.data.hero_description}
                                    onChange={(event) =>
                                        form.setData(
                                            'hero_description',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <Field
                                label="School overview"
                                error={form.errors.overview}
                            >
                                <textarea
                                    className={inputClass}
                                    rows={3}
                                    value={form.data.overview}
                                    onChange={(event) =>
                                        form.setData(
                                            'overview',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <Field
                                label="Admission note"
                                error={form.errors.admission_note}
                            >
                                <textarea
                                    className={inputClass}
                                    rows={3}
                                    value={form.data.admission_note}
                                    onChange={(event) =>
                                        form.setData(
                                            'admission_note',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>
                        </div>
                    </section>
                </div>

                {/* Sidebar Column */}
                <div className="space-y-6">
                    {/* Theme & Branding */}
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex items-center gap-2.5 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                                <Palette className="size-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                    Theme & Logo
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Website theme and school branding.
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-4">
                            <Field label="Theme" error={form.errors.theme_key}>
                                <select
                                    className={inputClass}
                                    value={form.data.theme_key}
                                    onChange={(event) =>
                                        form.setData(
                                            'theme_key',
                                            event.target.value,
                                        )
                                    }
                                >
                                    {Object.entries(themes).map(
                                        ([id, label]) => (
                                            <option key={id} value={id}>
                                                {label}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </Field>

                            <div>
                                <span className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                                    School logo
                                </span>
                                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-5 text-center transition hover:border-violet-400">
                                    <ImagePlus className="size-6 text-violet-600 dark:text-violet-400" />
                                    <span className="mt-2 text-xs font-semibold text-[var(--dashboard-heading)]">
                                        {form.data.logo
                                            ? form.data.logo.name
                                            : 'Click to upload new logo'}
                                    </span>
                                    <span className="mt-1 text-[11px] text-[var(--dashboard-muted)]">
                                        PNG, JPG, or WEBP
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/jpg,image/webp"
                                        className="hidden"
                                        onChange={(event) =>
                                            form.setData(
                                                'logo',
                                                event.target.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                </label>
                                {tenant.logo_url ? (
                                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-2.5">
                                        <img
                                            src={tenant.logo_url}
                                            alt={tenant.name}
                                            className="h-12 w-12 rounded-lg border border-[var(--dashboard-line)] bg-white object-contain p-1"
                                        />
                                        <span className="text-xs text-[var(--dashboard-muted)]">
                                            Current school logo
                                        </span>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </section>

                    {/* Database & Actions */}
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex items-center gap-2.5 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                                <Database className="size-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                    Infrastructure & Save
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Tenant database and slider management.
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-4">
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-3.5 py-2.5">
                                <div className="text-[11px] font-semibold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                    Database name
                                </div>
                                <div className="mt-1 font-mono text-xs font-semibold text-[var(--dashboard-heading)]">
                                    {tenant.database_name ??
                                        'Not generated yet'}
                                </div>
                            </div>

                            <Link
                                href={`/admin/tenants/${tenant.id}/home-slider`}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-xs font-semibold text-[var(--dashboard-heading)] no-underline transition hover:border-violet-400"
                            >
                                <Images className="size-4" />
                                Manage homepage slider
                            </Link>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            >
                                <Save className="size-4" />
                                {form.processing ? 'Saving...' : 'Save changes'}
                            </button>

                            <Link
                                href={admin.tenants.index().url}
                                className="inline-flex w-full items-center justify-center rounded-2xl border border-[var(--dashboard-line)] px-5 py-2.5 text-sm font-semibold text-[var(--dashboard-heading)] no-underline transition hover:bg-[var(--dashboard-chip)]"
                            >
                                Cancel
                            </Link>
                        </div>
                    </section>
                </div>
            </form>
        </div>
    );
}

function Field({
    label,
    error,
    className,
    children,
}: {
    label: string;
    error?: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <label className={`!block w-full ${className ?? ''}`}>
            <span className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                {label}
            </span>
            {children}
            {error ? (
                <span className="mt-1 block text-xs text-rose-600">
                    {error}
                </span>
            ) : null}
        </label>
    );
}

TenantEdit.layout = (page: React.ReactNode) => (
    <AdminLayout title="Edit tenant">{page}</AdminLayout>
);
