import { Link } from '@inertiajs/react';
import { Globe, Images, LogIn, Network, Pencil, Server, Trash2 } from 'lucide-react';
import React from 'react';
import DataTable from '@/Components/DataTable';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import AdminLayout from '@/Layouts/AdminLayout';
import admin from '@/routes/admin';

type Tenant = {
    id: string;
    name: string;
    logo_url: string | null;
    created_at: string;
    domains: string[];
    plan: string | null;
    theme: string;
    database_name: string | null;
    has_approved_request: boolean;
    uses_custom_domain: boolean;
};

type WebsiteRequest = {
    id: number;
    school_name: string;
    logo_url: string | null;
    requester_name: string;
    desired_domain: string | null;
    plan_name: string | null;
    status: string;
    payment_status: string;
    created_at: string | null;
};

type IndexProps = {
    tenants: Tenant[];
    websiteRequests: WebsiteRequest[];
    auth: {
        user?: {
            roles?: string[];
            permissions?: string[];
        };
    };
};

export default function TenantIndex({
    tenants,
    websiteRequests,
    auth,
}: IndexProps) {
    const permissions = auth.user?.permissions ?? [];
    const roles = auth.user?.roles ?? [];
    const canManageTenants = permissions.includes('admin.tenants.manage');
    const canLoginToSchools = permissions.includes('admin.tenants.login');
    const canManageWebsiteRequests =
        permissions.includes('admin.school-website-requests.manage') ||
        roles.includes('super-admin');

    return (
        <div className="row g-4">
            <div className="col-12">
                <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="px-4 py-4 sm:px-6 sm:py-5">
                        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                            <div className="max-w-2xl">
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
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
                            {canManageTenants ? (
                                <div>
                                    <Link
                                        href={admin.tenants.create().url}
                                        className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg transition hover:opacity-95 sm:w-auto"
                                    >
                                        Create tenant
                                    </Link>
                                </div>
                            ) : null}
                        </div>

                        {canManageWebsiteRequests &&
                        websiteRequests.length > 0 ? (
                            <div className="mb-5 rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 p-4 sm:p-5">
                                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                            Incoming requests
                                        </div>
                                        <div className="mt-2 text-lg font-semibold text-[var(--dashboard-heading)]">
                                            Website requests waiting before
                                            tenant provisioning
                                        </div>
                                    </div>
                                    <Link
                                        href="/admin/school-website-requests"
                                        className="inline-flex rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                                    >
                                        Open request queue
                                    </Link>
                                </div>

                                <DataTable
                                    columns={[
                                        {
                                            label: 'School',
                                            key: 'school_name',
                                            render: (
                                                request: WebsiteRequest,
                                            ) => (
                                                <div className="flex items-center gap-3">
                                                    {request.logo_url ? (
                                                        <img
                                                            src={
                                                                request.logo_url
                                                            }
                                                            alt={
                                                                request.school_name
                                                            }
                                                            className="size-10 rounded-xl border border-[var(--dashboard-line)] bg-white object-contain p-1"
                                                        />
                                                    ) : null}
                                                    <div>
                                                        <div className="font-medium text-[var(--dashboard-heading)]">
                                                            {
                                                                request.school_name
                                                            }
                                                        </div>
                                                        <div className="text-xs text-[var(--dashboard-muted)]">
                                                            {
                                                                request.requester_name
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                            ),
                                        },
                                        {
                                            label: 'Domain',
                                            key: 'desired_domain',
                                            render: (request: WebsiteRequest) =>
                                                request.desired_domain ??
                                                'Not provided',
                                        },
                                        {
                                            label: 'Plan / payment',
                                            key: 'plan_name',
                                            render: (
                                                request: WebsiteRequest,
                                            ) => (
                                                <div>
                                                    <div className="font-medium text-[var(--dashboard-heading)]">
                                                        {request.plan_name ??
                                                            'Not selected'}
                                                    </div>
                                                    <div className="text-xs text-[var(--dashboard-muted)]">
                                                        Payment:{' '}
                                                        {request.payment_status}
                                                    </div>
                                                </div>
                                            ),
                                        },
                                        {
                                            label: 'Status',
                                            key: 'status',
                                            render: (
                                                request: WebsiteRequest,
                                            ) => (
                                                <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 capitalize dark:bg-amber-500/15 dark:text-amber-200">
                                                    {request.status}
                                                </span>
                                            ),
                                        },
                                        {
                                            label: 'Actions',
                                            key: 'actions',
                                            render: (
                                                request: WebsiteRequest,
                                            ) => (
                                                <Link
                                                    href={`/admin/school-website-requests/${request.id}/edit`}
                                                    className="inline-flex rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                                >
                                                    Review request
                                                </Link>
                                            ),
                                        },
                                    ]}
                                    rows={websiteRequests}
                                />
                            </div>
                        ) : null}

                        <DataTable
                            columns={[
                                {
                                    label: 'School',
                                    key: 'name',
                                    render: (tenant: Tenant) => (
                                        <div className="flex items-center gap-3">
                                            {tenant.logo_url ? (
                                                <img
                                                    src={tenant.logo_url}
                                                    alt={tenant.name}
                                                    className="size-10 rounded-xl border border-[var(--dashboard-line)] bg-white object-contain p-1"
                                                />
                                            ) : null}
                                            <div className="font-medium text-[var(--dashboard-heading)]">
                                                {tenant.name}
                                            </div>
                                        </div>
                                    ),
                                },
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
                                        <TooltipProvider delayDuration={100}>
                                            <div className="flex flex-nowrap items-center gap-1.5 whitespace-nowrap">
                                                {canManageTenants ? (
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Link
                                                                href={
                                                                    admin.tenants.edit(
                                                                        {
                                                                            tenant: tenant.id,
                                                                        },
                                                                    ).url
                                                                }
                                                                aria-label="Edit tenant"
                                                                title="Edit tenant"
                                                                className="inline-flex size-8 shrink-0 items-center justify-center !rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)] no-underline transition hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700 dark:hover:bg-violet-500/20"
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Link>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            Edit tenant
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ) : null}
                                                {canLoginToSchools ? (
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <a
                                                                href={`/admin/tenants/${tenant.id}/login`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                aria-label="School login"
                                                                title="School login"
                                                                className="inline-flex size-8 shrink-0 items-center justify-center !rounded-xl border border-emerald-300/70 bg-emerald-50 text-emerald-700 no-underline transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
                                                            >
                                                                <LogIn className="size-4" />
                                                            </a>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            School login
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ) : null}
                                                {canManageTenants ? (
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Link
                                                                href={`/admin/tenants/${tenant.id}/home-slider`}
                                                                aria-label="Manage slider"
                                                                title="Manage slider"
                                                                className="inline-flex size-8 shrink-0 items-center justify-center !rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)] no-underline transition hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700 dark:hover:bg-violet-500/20"
                                                            >
                                                                <Images className="size-4" />
                                                            </Link>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            Manage slider
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ) : null}
                                                {canManageTenants &&
                                                tenant.uses_custom_domain &&
                                                tenant.domains.length > 0 ? (
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Link
                                                                href={`/admin/tenants/${tenant.id}/create-virtual-host`}
                                                                method="post"
                                                                as="button"
                                                                type="button"
                                                                aria-label="Create virtual host"
                                                                title="Create virtual host"
                                                                className="inline-flex size-8 shrink-0 items-center justify-center !rounded-xl border border-sky-300/70 bg-sky-50 text-sky-700 no-underline transition hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200"
                                                            >
                                                                <Server className="size-4" />
                                                            </Link>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            Create virtual host
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ) : null}
                                                {canManageTenants &&
                                                tenant.domains.length > 0 ? (
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Link
                                                                href={`/admin/tenants/${tenant.id}/add-hosts-entry`}
                                                                method="post"
                                                                as="button"
                                                                type="button"
                                                                aria-label="Add to /etc/hosts"
                                                                title="Add to /etc/hosts"
                                                                className="inline-flex size-8 shrink-0 items-center justify-center !rounded-xl border border-violet-300/70 bg-violet-50 text-violet-700 no-underline transition hover:bg-violet-100 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-200"
                                                            >
                                                                <Network className="size-4" />
                                                            </Link>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            Add to /etc/hosts
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ) : null}
                                                {canManageTenants &&
                                                tenant.has_approved_request &&
                                                tenant.uses_custom_domain ? (
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Link
                                                                href={`/admin/tenants/${tenant.id}/domain-pointing`}
                                                                method="post"
                                                                as="button"
                                                                type="button"
                                                                aria-label="Domain pointing"
                                                                title="Domain pointing"
                                                                className="inline-flex size-8 shrink-0 items-center justify-center !rounded-xl border border-amber-300/70 bg-amber-50 text-amber-700 no-underline transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
                                                            >
                                                                <Globe className="size-4" />
                                                            </Link>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            Domain pointing
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ) : null}
                                                {canManageTenants ? (
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Link
                                                                href={
                                                                    admin.tenants.destroy(
                                                                        {
                                                                            tenant: tenant.id,
                                                                        },
                                                                    ).url
                                                                }
                                                                method="delete"
                                                                as="button"
                                                                aria-label="Delete tenant"
                                                                title="Delete tenant"
                                                                className="inline-flex size-8 shrink-0 items-center justify-center !rounded-xl border border-rose-300/70 bg-rose-50 text-rose-700 no-underline transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                                                type="button"
                                                                onClick={(
                                                                    event,
                                                                ) => {
                                                                    if (
                                                                        !confirm(
                                                                            `Delete tenant "${tenant.name}"?`,
                                                                        )
                                                                    ) {
                                                                        event.preventDefault();
                                                                    }
                                                                }}
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </Link>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            Delete tenant
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ) : null}
                                            </div>
                                        </TooltipProvider>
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
