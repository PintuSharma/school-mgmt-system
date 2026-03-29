import { Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/DataTable';
import admin from '@/routes/admin';
import React from 'react';

type Tenant = {
    id: string;
    name: string;
    created_at: string;
    domains: string[];
    plan: string | null;
    theme: string;
    database_name: string | null;
};

type IndexProps = {
    tenants: Tenant[];
};

export default function TenantIndex({ tenants }: IndexProps) {
    return (
        <div className="row g-4">
            <div className="col-12">
                <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="px-4 py-4 sm:px-6 sm:py-5">
                        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                            <div className="max-w-2xl">
                                <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dashboard-muted)]">
                                    Tenant Management
                                </div>
                                <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                                    Tenants
                                </h1>
                                <p className="mt-2 mb-0 text-sm leading-6 text-[var(--dashboard-muted)]">
                                    Manage schools, their domains, plans, and
                                    database provisioning.
                                </p>
                            </div>
                            <div>
                                <Link
                                    href={admin.tenants.create().url}
                                    className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg transition hover:opacity-95 sm:w-auto"
                                >
                                    Create tenant
                                </Link>
                            </div>
                        </div>

                        <DataTable
                            columns={[
                                { label: 'School', key: 'name' },
                                {
                                    label: 'Domain',
                                    key: 'domains',
                                    render: (tenant: Tenant) =>
                                        tenant.domains.join(', '),
                                },
                                {
                                    label: 'Theme',
                                    key: 'theme',
                                },
                                {
                                    label: 'Database',
                                    key: 'database_name',
                                    render: (tenant: Tenant) =>
                                        tenant.database_name ?? 'Not generated',
                                },
                                {
                                    label: 'Plan',
                                    key: 'plan',
                                    render: (tenant: Tenant) =>
                                        tenant.plan ?? 'No plan',
                                },
                                { label: 'Created', key: 'created_at' },
                                {
                                    label: 'Actions',
                                    key: 'actions',
                                    render: (tenant: Tenant) => (
                                        <div className="flex flex-wrap gap-2">
                                            <Link
                                                href={
                                                    admin.tenants.edit({
                                                        tenant: tenant.id,
                                                    }).url
                                                }
                                                className="inline-flex rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                            >
                                                Edit
                                            </Link>
                                            <Link
                                                href={`/admin/tenants/${tenant.id}/home-slider`}
                                                className="inline-flex rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                            >
                                                Slider
                                            </Link>
                                            <Link
                                                href={
                                                    admin.tenants.destroy({
                                                        tenant: tenant.id,
                                                    }).url
                                                }
                                                method="delete"
                                                as="button"
                                                className="inline-flex rounded-[12px] border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 no-underline dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                                type="button"
                                                onClick={(event) => {
                                                    if (
                                                        !confirm(
                                                            `Delete tenant "${tenant.name}"?`,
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
                            rows={tenants}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

TenantIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Tenants">{page}</AdminLayout>
);
