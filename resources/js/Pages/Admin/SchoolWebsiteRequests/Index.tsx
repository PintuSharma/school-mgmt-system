import { Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type WebsiteRequest = {
    id: number;
    status: string;
    requester_name: string;
    requester_email: string;
    school_name: string;
    location: string | null;
    desired_domain: string | null;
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
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="mb-4">
                            <h1 className="h3 mb-1">School website requests</h1>
                            <p className="mb-0 text-muted">
                                Review public requests, approve schools, and
                                provision separate databases for each school
                                website.
                            </p>
                        </div>

                        <DataTable
                            columns={[
                                { label: 'School', key: 'school_name' },
                                {
                                    label: 'Requester',
                                    key: 'requester_name',
                                    render: (request: WebsiteRequest) => (
                                        <div>
                                            <div>{request.requester_name}</div>
                                            <div className="small text-muted">
                                                {request.requester_email}
                                            </div>
                                        </div>
                                    ),
                                },
                                { label: 'Location', key: 'location' },
                                {
                                    label: 'Preferred domain',
                                    key: 'desired_domain',
                                },
                                {
                                    label: 'Status',
                                    key: 'status',
                                    render: (request: WebsiteRequest) => (
                                        <span
                                            className={`badge ${request.status === 'approved' ? 'text-bg-success' : 'text-bg-warning'}`}
                                        >
                                            {request.status}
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
                                    render: (request: WebsiteRequest) => (
                                        <Link
                                            href={`/admin/school-website-requests/${request.id}/edit`}
                                            className="btn btn-sm btn-outline-primary"
                                        >
                                            {request.status === 'approved'
                                                ? 'View'
                                                : 'Approve'}
                                        </Link>
                                    ),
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
