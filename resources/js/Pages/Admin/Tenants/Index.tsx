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
        <div className="row">
            <div className="col-12">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="d-flex justify-content-between mb-4 flex-wrap gap-3">
                            <div>
                                <h1 className="h3 mb-1">Tenants</h1>
                                <p className="mb-0 text-muted">
                                    Manage schools, their domains, plans, and
                                    database provisioning.
                                </p>
                            </div>
                            <div>
                                <Link
                                    href={admin.tenants.create().url}
                                    className="btn btn-primary"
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
                                        <div className="d-flex gap-2">
                                            <Link
                                                href={
                                                    admin.tenants.edit({
                                                        tenant: tenant.id,
                                                    }).url
                                                }
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                Edit
                                            </Link>
                                            <Link
                                                href={
                                                    admin.tenants.destroy({
                                                        tenant: tenant.id,
                                                    }).url
                                                }
                                                method="delete"
                                                as="button"
                                                className="btn btn-sm btn-outline-danger"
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
