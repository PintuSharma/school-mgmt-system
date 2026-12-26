import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    IndianRupee,
    ShieldCheck,
    XCircle,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    FilterTabs,
    MetricCard,
} from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import type { DataTableColumn } from '@/Components/DataTable';
import AdminLayout from '@/Layouts/AdminLayout';

type Transaction = {
    id: number;
    uuid: string;
    purpose_type: string;
    purpose_reference: string | null;
    subject_name: string;
    status: string;
    fulfillment_status: string;
    amount: string;
    currency: string;
    gateway: string;
    tenant_name: string | null;
    tenant_domain: string | null;
    school_name: string | null;
    plan_name: string | null;
    product_name: string | null;
    purchaser_name: string | null;
    purchaser_email: string | null;
    gateway_order_id: string | null;
    gateway_payment_id: string | null;
    paid_at: string | null;
    fulfilled_at: string | null;
    created_at: string | null;
    fulfillment_error: string | null;
};

type Props = {
    stats: {
        total_collected: number;
        primary_currency: string;
        paid_count: number;
        pending_count: number;
        failed_count: number;
        fulfilled_count: number;
        attention_count: number;
    };
};

function formatCurrency(amount: number, currency = 'INR') {
    try {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency,
            maximumFractionDigits: 2,
        }).format(amount);
    } catch {
        return `${currency} ${amount.toLocaleString('en-IN')}`;
    }
}

function statusBadgeClass(status: string) {
    const normalized = status.toLowerCase();

    if (
        normalized === 'paid' ||
        normalized === 'fulfilled' ||
        normalized === 'captured'
    ) {
        return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300';
    }

    if (
        normalized === 'pending' ||
        normalized === 'created' ||
        normalized === 'processing'
    ) {
        return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300';
    }

    return 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300';
}

export default function AdminPaymentTransactions({ stats }: Props) {
    const [statusFilter, setStatusFilter] = React.useState('All');

    const columns: DataTableColumn<Transaction>[] = [
        {
            label: 'Order & Gateway',
            key: 'subject_name',
            render: (transaction) => (
                <div>
                    <div className="font-semibold text-[var(--dashboard-heading)]">
                        {transaction.subject_name}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-[var(--dashboard-muted)]">
                        {transaction.gateway_order_id || transaction.uuid}
                    </div>
                    {transaction.gateway_payment_id ? (
                        <div className="mt-0.5 font-mono text-[11px] text-[var(--dashboard-muted)]">
                            Pay: {transaction.gateway_payment_id}
                        </div>
                    ) : null}
                </div>
            ),
        },
        {
            label: 'Buyer',
            key: 'purchaser_name',
            render: (transaction) => (
                <div>
                    <div className="font-semibold text-[var(--dashboard-heading)]">
                        {transaction.purchaser_name ||
                            transaction.tenant_name ||
                            'Unknown'}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                        {transaction.purchaser_email ||
                            transaction.tenant_domain ||
                            'No email'}
                    </div>
                </div>
            ),
        },
        {
            label: 'Plan / Product',
            key: 'purpose_type',
            render: (transaction) => (
                <div>
                    <div className="font-semibold text-[var(--dashboard-heading)]">
                        {transaction.product_name ||
                            transaction.plan_name ||
                            transaction.purpose_type}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                        {transaction.school_name ||
                            transaction.tenant_name ||
                            transaction.purpose_reference ||
                            'Common checkout'}
                    </div>
                </div>
            ),
        },
        {
            label: 'Amount',
            key: 'amount',
            render: (transaction) => (
                <span className="font-bold whitespace-nowrap text-[var(--dashboard-heading)]">
                    {transaction.currency} {transaction.amount}
                </span>
            ),
        },
        {
            label: 'Status',
            key: 'status',
            filterType: 'select',
            filterOptions: ['paid', 'pending', 'created', 'failed'],
            render: (transaction) => (
                <div>
                    <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusBadgeClass(transaction.status)}`}
                    >
                        {transaction.status.toLowerCase() === 'paid' ? (
                            <CheckCircle2 className="size-3" />
                        ) : transaction.status.toLowerCase() === 'failed' ? (
                            <XCircle className="size-3" />
                        ) : (
                            <Clock className="size-3" />
                        )}
                        {transaction.status}
                    </span>
                    <div className="mt-1.5 text-[11px] text-[var(--dashboard-muted)]">
                        Fulfillment:{' '}
                        <span className="font-semibold text-[var(--dashboard-heading)] capitalize">
                            {transaction.fulfillment_status}
                        </span>
                    </div>
                    {transaction.fulfillment_error ? (
                        <div className="mt-1 max-w-xs rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                            {transaction.fulfillment_error}
                        </div>
                    ) : null}
                </div>
            ),
        },
        {
            label: 'Timeline',
            key: 'created_at',
            searchable: false,
            render: (transaction) => (
                <div className="text-xs whitespace-nowrap text-[var(--dashboard-muted)]">
                    <div>Created: {transaction.created_at || 'NA'}</div>
                    <div className="mt-0.5">
                        Paid: {transaction.paid_at || 'Pending'}
                    </div>
                    <div className="mt-0.5">
                        Fulfilled: {transaction.fulfilled_at || 'Pending'}
                    </div>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6 lg:space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/admin/payments"
                    className="inline-flex items-center gap-2 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-xs font-semibold text-[var(--dashboard-heading)] no-underline transition hover:opacity-90"
                >
                    <ArrowLeft className="size-4" />
                    Back to Payments Overview
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Collected Revenue"
                    value={formatCurrency(
                        stats.total_collected,
                        stats.primary_currency,
                    )}
                    helper={`${stats.paid_count} settled transaction${stats.paid_count === 1 ? '' : 's'}`}
                    accent="from-violet-600 to-indigo-600"
                    icon={IndianRupee}
                />
                <MetricCard
                    label="Fulfilled Orders"
                    value={stats.fulfilled_count}
                    helper="Provisioned & completed"
                    accent="from-emerald-500 to-teal-600"
                    icon={ShieldCheck}
                />
                <MetricCard
                    label="Pending Orders"
                    value={stats.pending_count}
                    helper="Awaiting gateway confirmation"
                    accent="from-amber-500 to-orange-600"
                    icon={Clock}
                />
                <MetricCard
                    label="Needs Attention"
                    value={stats.attention_count}
                    helper={`${stats.failed_count} failed checkout${stats.failed_count === 1 ? '' : 's'}`}
                    accent="from-rose-500 to-pink-600"
                    icon={XCircle}
                />
            </div>

            <DashboardSection
                title="Payment Transactions"
                subtitle="Server-side searchable, sortable, and filterable ledger of all central payment transactions."
                action={
                    <FilterTabs
                        items={[
                            'All',
                            'Paid',
                            'Pending',
                            'Failed',
                            'Needs Attention',
                        ]}
                        active={statusFilter}
                        onChange={setStatusFilter}
                    />
                }
            >
                <DataTable
                    columns={columns}
                    ajaxUrl={
                        typeof window !== 'undefined'
                            ? window.location.pathname
                            : '/admin/payments/transactions'
                    }
                    ajaxParams={{ status_filter: statusFilter }}
                    defaultOrder={{ key: 'created_at', dir: 'desc' }}
                    defaultPageLength={10}
                />
            </DashboardSection>
        </div>
    );
}

AdminPaymentTransactions.layout = (page: React.ReactNode) => (
    <AdminLayout title="Payment Transactions">{page}</AdminLayout>
);
