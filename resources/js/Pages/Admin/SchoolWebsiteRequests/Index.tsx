import { Link, router } from '@inertiajs/react';
import { Eye, Network, Server, Trash2 } from 'lucide-react';
import React from 'react';
import DataTable from '@/Components/DataTable';
import AdminLayout from '@/Layouts/AdminLayout';

type WebsiteRequest = {
    id: number;
    status: string;
    payment_status: string;
    requester_name: string;
    requester_email: string;
    school_name: string;
    logo_url: string | null;
    location: string | null;
    desired_domain: string | null;
    domain_request_type: string;
    domain_request_type_label: string;
    plan_name: string | null;
    tenant_id: string | null;
    tenant_domain: string | null;
};

type Props = {
    requests: WebsiteRequest[];
};

export default function SchoolWebsiteRequestIndex({ requests }: Props) {
    return (
        <div className="row">
            <div className="col-12">
                <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="px-4 py-4 sm:px-6 sm:py-5">
                        <div className="mb-5">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                Launch Requests
                            </div>
                            <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                                School website requests
                            </h1>
                            <p className="mt-2 mb-0 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                                Review public requests, approve schools, and
                                provision separate databases for each school
                                website.
                            </p>
                        </div>

                        <DataTable
                            columns={[
                                {
                                    label: 'School',
                                    key: 'school_name',
                                    render: (request: WebsiteRequest) => (
                                        <div className="flex items-center gap-3">
                                            {request.logo_url ? (
                                                <img
                                                    src={request.logo_url}
                                                    alt={request.school_name}
                                                    className="size-10 rounded-xl border border-[var(--dashboard-line)] bg-white object-contain p-1"
                                                />
                                            ) : null}
                                            <div className="font-medium text-[var(--dashboard-heading)]">
                                                {request.school_name}
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    label: 'Requester',
                                    key: 'requester_name',
                                    render: (request: WebsiteRequest) => (
                                        <div>
                                            <div className="font-medium text-[var(--dashboard-heading)]">
                                                {request.requester_name}
                                            </div>
                                            <div className="text-xs text-[var(--dashboard-muted)]">
                                                {request.requester_email}
                                            </div>
                                        </div>
                                    ),
                                },
                                { label: 'Location', key: 'location' },
                                {
                                    label: 'Preferred domain',
                                    key: 'desired_domain',
                                    render: (request: WebsiteRequest) => {
                                        const domain = request.desired_domain?.trim();
                                        const href = domain
                                            ? /^https?:\/\//i.test(domain)
                                                ? domain
                                                : `${
                                                      domain.endsWith('.test') ||
                                                      domain.endsWith('.local') ||
                                                      (typeof window !== 'undefined' &&
                                                          window.location.protocol === 'http:')
                                                          ? 'http'
                                                          : 'https'
                                                  }://${domain}`
                                            : null;

                                        return (
                                            <div>
                                                {href && domain ? (
                                                    <a
                                                        href={href}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 font-medium !text-violet-700 !no-underline transition hover:!underline dark:!text-violet-300"
                                                    >
                                                        <span>{domain}</span>
                                                        <ExternalLink className="size-3 shrink-0" />
                                                    </a>
                                                ) : (
                                                    <div className="font-medium text-[var(--dashboard-heading)]">
                                                        Not provided
                                                    </div>
                                                )}
                                                <div className="text-xs text-[var(--dashboard-muted)]">
                                                    {
                                                        request.domain_request_type_label
                                                    }
                                                </div>
                                            </div>
                                        );
                                    },
                                },
                                {
                                    label: 'Plan / payment',
                                    key: 'plan_name',
                                    render: (request: WebsiteRequest) => (
                                        <div>
                                            <div className="font-medium text-[var(--dashboard-heading)]">
                                                {request.plan_name ||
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
                                    render: (request: WebsiteRequest) => (
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                                request.status === 'approved'
                                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200'
                                                    : request.status ===
                                                        'declined'
                                                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200'
                                                      : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200'
                                            }`}
                                        >
                                            {request.status.replace(/-/g, ' ')}
                                        </span>
                                    ),
                                },
                                {
                                    label: 'Tenant',
                                    key: 'tenant_id',
                                    render: (request: WebsiteRequest) =>
                                        request.tenant_id
                                            ? `${request.tenant_id} (${request.tenant_domain ?? 'No domain'})`
                                            : 'Pending',
                                },
                                {
                                    label: 'Actions',
                                    key: 'actions',
                                    render: (request: WebsiteRequest) => {
                                        const resolvedDomain =
                                            request.tenant_domain ??
                                            request.desired_domain;
                                        const isOwnedDomain =
                                            request.domain_request_type ===
                                            'owned_domain';

                                        return (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Link
                                                    href={`/admin/school-website-requests/${request.id}/edit`}
                                                    className="inline-flex items-center gap-1.5 !rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] !px-3 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-[var(--dashboard-heading)] !no-underline transition hover:opacity-85"
                                                >
                                                    <Eye className="size-3.5" />
                                                    <span>View</span>
                                                </Link>
                                                {isOwnedDomain &&
                                                resolvedDomain ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            router.post(
                                                                `/admin/school-website-requests/${request.id}/create-virtual-host`,
                                                                {},
                                                                {
                                                                    preserveScroll: true,
                                                                },
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-1.5 !rounded-xl border border-violet-300 bg-violet-50 !px-3 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-violet-700 transition hover:bg-violet-100 dark:border-violet-500/30 dark:bg-violet-500/10 dark:!text-violet-200"
                                                    >
                                                        <Server className="size-3.5" />
                                                        <span>
                                                            Create Virtual Host
                                                        </span>
                                                    </button>
                                                ) : null}
                                                {resolvedDomain ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            router.post(
                                                                `/admin/school-website-requests/${request.id}/add-hosts-entry`,
                                                                {},
                                                                {
                                                                    preserveScroll: true,
                                                                },
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-1.5 !rounded-xl border border-sky-300 bg-sky-50 !px-3 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-sky-700 transition hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:!text-sky-200"
                                                    >
                                                        <Network className="size-3.5" />
                                                        <span>
                                                            Add to /etc/hosts
                                                        </span>
                                                    </button>
                                                ) : null}
                                                {!request.tenant_id ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (
                                                                window.confirm(
                                                                    `Delete request for "${request.school_name}"?`,
                                                                )
                                                            ) {
                                                                router.delete(
                                                                    `/admin/school-website-requests/${request.id}`,
                                                                );
                                                            }
                                                        }}
                                                        className="inline-flex items-center gap-1.5 !rounded-xl border border-rose-300/70 bg-rose-50 !px-3 !py-1.5 !text-xs !font-semibold whitespace-nowrap !text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:!text-rose-200"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                        <span>Delete</span>
                                                    </button>
                                                ) : null}
                                            </div>
                                        );
                                    },
                                },
                            ]}
                            rows={requests}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

SchoolWebsiteRequestIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="School Website Requests">{page}</AdminLayout>
);
