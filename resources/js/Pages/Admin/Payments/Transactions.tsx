import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    IndianRupee,
    Search,
    ShieldCheck,
    XCircle,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    FilterTabs,
    MetricCard,
} from '@/Components/DashboardPrimitives';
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
    transactions: Transaction[];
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

export default function AdminPaymentTransactions({ transactions }: Props) {
    const [statusFilter, setStatusFilter] = React.useState('All');
    const [search, setSearch] = React.useState('');
    const [page, setPage] = React.useState(1);
    const pageSize = 15;

    const metrics = React.useMemo(() => {
        const paidTx = transactions.filter(
            (tx) => tx.status.toLowerCase() === 'paid',
        );
        const pendingTx = transactions.filter(
            (tx) =>
                tx.status.toLowerCase() === 'pending' ||
                tx.status.toLowerCase() === 'created',
        );
        const failedTx = transactions.filter(
            (tx) => tx.status.toLowerCase() === 'failed',
        );
        const fulfilledTx = paidTx.filter(
            (tx) => tx.fulfillment_status.toLowerCase() === 'fulfilled',
        );
        const attentionTx = transactions.filter(
            (tx) =>
                tx.status.toLowerCase() === 'failed' ||
                tx.fulfillment_status.toLowerCase() === 'failed' ||
                (tx.status.toLowerCase() === 'paid' &&
                    tx.fulfillment_status.toLowerCase() !== 'fulfilled'),
        );

        const totalCollected = paidTx.reduce(
            (sum, tx) => sum + (Number.parseFloat(tx.amount) || 0),
            0,
        );
        const primaryCurrency =
            paidTx[0]?.currency || transactions[0]?.currency || 'INR';

        return {
            totalCollected,
            primaryCurrency,
            paidCount: paidTx.length,
            pendingCount: pendingTx.length,
            failedCount: failedTx.length,
            fulfilledCount: fulfilledTx.length,
            attentionCount: attentionTx.length,
        };
    }, [transactions]);

    const filteredTransactions = React.useMemo(() => {
        const query = search.trim().toLowerCase();

        return transactions.filter((tx) => {
            if (statusFilter === 'Paid' && tx.status.toLowerCase() !== 'paid') {
                return false;
            }

            if (
                statusFilter === 'Pending' &&
                tx.status.toLowerCase() !== 'pending' &&
                tx.status.toLowerCase() !== 'created'
            ) {
                return false;
            }

            if (
                statusFilter === 'Failed' &&
                tx.status.toLowerCase() !== 'failed'
            ) {
                return false;
            }

            if (
                statusFilter === 'Needs Attention' &&
                tx.status.toLowerCase() !== 'failed' &&
                tx.fulfillment_status.toLowerCase() !== 'failed' &&
                !(
                    tx.status.toLowerCase() === 'paid' &&
                    tx.fulfillment_status.toLowerCase() !== 'fulfilled'
                )
            ) {
                return false;
            }

            if (!query) {
                return true;
            }

            const haystack = [
                tx.subject_name,
                tx.gateway_order_id,
                tx.gateway_payment_id,
                tx.uuid,
                tx.purchaser_name,
                tx.purchaser_email,
                tx.tenant_name,
                tx.tenant_domain,
                tx.school_name,
                tx.plan_name,
                tx.product_name,
                tx.purpose_type,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return haystack.includes(query);
        });
    }, [transactions, statusFilter, search]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredTransactions.length / pageSize),
    );
    const paginatedTransactions = filteredTransactions.slice(
        (page - 1) * pageSize,
        page * pageSize,
    );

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
                        metrics.totalCollected,
                        metrics.primaryCurrency,
                    )}
                    helper={`${metrics.paidCount} settled transaction${metrics.paidCount === 1 ? '' : 's'}`}
                    accent="from-violet-600 to-indigo-600"
                    icon={IndianRupee}
                />
                <MetricCard
                    label="Fulfilled Orders"
                    value={metrics.fulfilledCount}
                    helper="Provisioned & completed"
                    accent="from-emerald-500 to-teal-600"
                    icon={ShieldCheck}
                />
                <MetricCard
                    label="Pending Orders"
                    value={metrics.pendingCount}
                    helper="Awaiting gateway confirmation"
                    accent="from-amber-500 to-orange-600"
                    icon={Clock}
                />
                <MetricCard
                    label="Needs Attention"
                    value={metrics.attentionCount}
                    helper={`${metrics.failedCount} failed checkout${metrics.failedCount === 1 ? '' : 's'}`}
                    accent="from-rose-500 to-pink-600"
                    icon={XCircle}
                />
            </div>

            <DashboardSection
                title="Recent Transactions"
                subtitle={`${filteredTransactions.length} matching record${filteredTransactions.length === 1 ? '' : 's'} out of ${transactions.length} loaded.`}
                action={
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search order, school, buyer..."
                                className="w-full rounded-xl border border-[var(--dashboard-line)] bg-white/80 py-2 pr-3 pl-9 text-xs text-[var(--dashboard-heading)] transition outline-none focus:border-violet-500 sm:w-56 dark:bg-white/5"
                            />
                        </div>
                        <FilterTabs
                            items={[
                                'All',
                                'Paid',
                                'Pending',
                                'Failed',
                                'Needs Attention',
                            ]}
                            active={statusFilter}
                            onChange={(value) => {
                                setStatusFilter(value);
                                setPage(1);
                            }}
                        />
                    </div>
                }
            >
                <div className="overflow-x-auto rounded-2xl border border-[var(--dashboard-line)]">
                    <table className="min-w-full divide-y divide-[var(--dashboard-line)] text-sm">
                        <thead className="bg-[var(--dashboard-chip)]/75">
                            <tr className="text-left text-xs font-bold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                <th className="px-4 py-3.5">Order & Gateway</th>
                                <th className="px-4 py-3.5">Buyer</th>
                                <th className="px-4 py-3.5">Plan / Product</th>
                                <th className="px-4 py-3.5">Amount</th>
                                <th className="px-4 py-3.5">Status</th>
                                <th className="px-4 py-3.5">Timeline</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--dashboard-line)] bg-white/80 dark:bg-transparent">
                            {paginatedTransactions.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-12 text-center text-sm text-[var(--dashboard-muted)]"
                                    >
                                        No transactions match the current
                                        filter.
                                    </td>
                                </tr>
                            ) : (
                                paginatedTransactions.map((transaction) => (
                                    <tr
                                        key={transaction.id}
                                        className="transition hover:bg-[var(--dashboard-chip)]/35"
                                    >
                                        <td className="px-4 py-3.5 align-top">
                                            <div className="font-semibold text-[var(--dashboard-heading)]">
                                                {transaction.subject_name}
                                            </div>
                                            <div className="mt-0.5 font-mono text-[11px] text-[var(--dashboard-muted)]">
                                                {transaction.gateway_order_id ||
                                                    transaction.uuid}
                                            </div>
                                            {transaction.gateway_payment_id ? (
                                                <div className="mt-0.5 font-mono text-[11px] text-[var(--dashboard-muted)]">
                                                    Pay:{' '}
                                                    {
                                                        transaction.gateway_payment_id
                                                    }
                                                </div>
                                            ) : null}
                                        </td>
                                        <td className="px-4 py-3.5 align-top">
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
                                        </td>
                                        <td className="px-4 py-3.5 align-top">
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
                                        </td>
                                        <td className="px-4 py-3.5 align-top font-bold whitespace-nowrap text-[var(--dashboard-heading)]">
                                            {transaction.currency}{' '}
                                            {transaction.amount}
                                        </td>
                                        <td className="px-4 py-3.5 align-top">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusBadgeClass(transaction.status)}`}
                                            >
                                                {transaction.status.toLowerCase() ===
                                                'paid' ? (
                                                    <CheckCircle2 className="size-3" />
                                                ) : transaction.status.toLowerCase() ===
                                                  'failed' ? (
                                                    <XCircle className="size-3" />
                                                ) : (
                                                    <Clock className="size-3" />
                                                )}
                                                {transaction.status}
                                            </span>
                                            <div className="mt-1.5 text-[11px] text-[var(--dashboard-muted)]">
                                                Fulfillment:{' '}
                                                <span className="font-semibold text-[var(--dashboard-heading)] capitalize">
                                                    {
                                                        transaction.fulfillment_status
                                                    }
                                                </span>
                                            </div>
                                            {transaction.fulfillment_error ? (
                                                <div className="mt-1 max-w-xs rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                                                    {
                                                        transaction.fulfillment_error
                                                    }
                                                </div>
                                            ) : null}
                                        </td>
                                        <td className="px-4 py-3.5 align-top text-xs whitespace-nowrap text-[var(--dashboard-muted)]">
                                            <div>
                                                Created:{' '}
                                                {transaction.created_at || 'NA'}
                                            </div>
                                            <div className="mt-0.5">
                                                Paid:{' '}
                                                {transaction.paid_at ||
                                                    'Pending'}
                                            </div>
                                            <div className="mt-0.5">
                                                Fulfilled:{' '}
                                                {transaction.fulfilled_at ||
                                                    'Pending'}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {totalPages > 1 ? (
                    <div className="mt-4 flex items-center justify-between gap-3">
                        <div className="text-xs text-[var(--dashboard-muted)]">
                            Page {page} of {totalPages}
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() =>
                                    setPage((p) => Math.max(1, p - 1))
                                }
                                className="inline-flex items-center gap-1 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1.5 text-xs font-semibold text-[var(--dashboard-heading)] disabled:opacity-45"
                            >
                                <ChevronLeft className="size-3.5" />
                                Previous
                            </button>
                            <button
                                type="button"
                                disabled={page >= totalPages}
                                onClick={() =>
                                    setPage((p) => Math.min(totalPages, p + 1))
                                }
                                className="inline-flex items-center gap-1 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1.5 text-xs font-semibold text-[var(--dashboard-heading)] disabled:opacity-45"
                            >
                                Next
                                <ChevronRight className="size-3.5" />
                            </button>
                        </div>
                    </div>
                ) : null}
            </DashboardSection>
        </div>
    );
}

AdminPaymentTransactions.layout = (page: React.ReactNode) => (
    <AdminLayout title="Payment Transactions">{page}</AdminLayout>
);
