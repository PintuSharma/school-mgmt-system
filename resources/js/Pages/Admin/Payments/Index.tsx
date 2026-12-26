import { Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowUpRight,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    CreditCard,
    IndianRupee,
    Package,
    Search,
    ShieldCheck,
    Sparkles,
    XCircle,
} from 'lucide-react';
import React from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {
    DashboardSection,
    FilterTabs,
    MetricCard,
} from '@/Components/DashboardPrimitives';
import AdminLayout from '@/Layouts/AdminLayout';

type Product = {
    id: number;
    code: string;
    name: string;
    description: string | null;
    price: string;
    currency: string;
    is_active: boolean;
    settings: Record<string, string>;
};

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
    products: Product[];
    transactions: Transaction[];
    gateway: {
        name: string;
        configured: boolean;
        supports: string[];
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

export default function AdminPaymentsIndex({
    products,
    transactions,
    gateway,
}: Props) {
    const [statusFilter, setStatusFilter] = React.useState('All');
    const [search, setSearch] = React.useState('');
    const [page, setPage] = React.useState(1);
    const pageSize = 10;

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
        const fulfillmentRate = paidTx.length
            ? Math.round((fulfilledTx.length / paidTx.length) * 100)
            : 100;
        const activeProducts = products.filter((p) => p.is_active).length;

        const planRevenue = paidTx
            .filter(
                (tx) =>
                    tx.purpose_type === 'school_plan' || Boolean(tx.plan_name),
            )
            .reduce((sum, tx) => sum + (Number.parseFloat(tx.amount) || 0), 0);
        const productRevenue = totalCollected - planRevenue;

        return {
            totalCollected,
            primaryCurrency,
            paidCount: paidTx.length,
            pendingCount: pendingTx.length,
            failedCount: failedTx.length,
            fulfilledCount: fulfilledTx.length,
            fulfillmentRate,
            attentionCount: attentionTx.length,
            activeProducts,
            planRevenue,
            productRevenue,
        };
    }, [transactions, products]);

    const chartData = React.useMemo(() => {
        const grouped = new Map<
            string,
            { date: string; revenue: number; count: number }
        >();
        const sorted = [...transactions].reverse();

        for (const tx of sorted) {
            const rawDate = (tx.paid_at || tx.created_at || '').slice(0, 10);

            if (!rawDate) {
                continue;
            }

            const current = grouped.get(rawDate) ?? {
                date: rawDate.slice(5),
                revenue: 0,
                count: 0,
            };

            if (tx.status.toLowerCase() === 'paid') {
                current.revenue += Number.parseFloat(tx.amount) || 0;
            }

            current.count += 1;
            grouped.set(rawDate, current);
        }

        return Array.from(grouped.values()).slice(-14);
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
            {/* Executive Hero + Gateway Card */}
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)]">
                <section className="relative overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#24104f_0%,#4f46e5_48%,#7c3aed_100%)] px-6 py-7 text-white shadow-[0_28px_70px_rgba(76,29,149,0.28)]">
                    <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl" />
                    <div className="relative flex h-full flex-col justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.22em] text-white/80 uppercase">
                                <Sparkles className="size-3.5" />
                                Common Payment System
                            </div>
                            <h1 className="mt-4 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                                Shared checkout for paid modules & school plan
                                launches
                            </h1>
                            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-white/80">
                                Monitor platform revenue, Razorpay order
                                settlements, automated website provisioning, and
                                reusable paid add-on products from one super
                                admin console.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                                <div className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">
                                    Total Collected
                                </div>
                                <div className="mt-1 text-xl font-bold">
                                    {formatCurrency(
                                        metrics.totalCollected,
                                        metrics.primaryCurrency,
                                    )}
                                </div>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                                <div className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">
                                    Settled Orders
                                </div>
                                <div className="mt-1 text-xl font-bold">
                                    {metrics.paidCount}{' '}
                                    <span className="text-xs font-medium text-white/75">
                                        / {transactions.length} total
                                    </span>
                                </div>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                                <div className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">
                                    Fulfillment Rate
                                </div>
                                <div className="mt-1 text-xl font-bold">
                                    {metrics.fulfillmentRate}%
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="dashboard-3d-card flex flex-col justify-between rounded-[28px] p-6">
                    <div>
                        <div className="flex items-center justify-between gap-3">
                            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                                <CreditCard className="size-4 text-violet-600 dark:text-violet-400" />
                                Payment Gateway
                            </div>
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                                    gateway.configured
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                        : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                                }`}
                            >
                                {gateway.configured ? (
                                    <CheckCircle2 className="size-3.5" />
                                ) : (
                                    <AlertCircle className="size-3.5" />
                                )}
                                {gateway.configured
                                    ? 'Live Configured'
                                    : 'Keys Missing'}
                            </span>
                        </div>

                        <div className="mt-3 text-2xl font-bold text-[var(--dashboard-heading)]">
                            {gateway.name}
                        </div>
                        <p className="mt-1.5 text-sm leading-6 text-[var(--dashboard-muted)]">
                            {gateway.configured
                                ? 'Environment credentials are active and ready to process central plan and module checkouts.'
                                : 'Add Razorpay key ID and secret to your environment configuration before collecting live payments.'}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                            {gateway.supports.map((method) => (
                                <span
                                    key={method}
                                    className="rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-heading)]"
                                >
                                    {method}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dashboard-line)] pt-4">
                        <Link
                            href="/admin/reports/transactions"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 no-underline hover:text-violet-700 dark:text-violet-400"
                        >
                            Transaction reports
                            <ArrowUpRight className="size-3.5" />
                        </Link>
                        <Link
                            href="/admin/plans"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dashboard-muted)] no-underline hover:text-[var(--dashboard-heading)]"
                        >
                            Manage subscription plans
                            <ArrowUpRight className="size-3.5" />
                        </Link>
                    </div>
                </section>
            </div>

            {/* KPI Metrics Row */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Collected Revenue"
                    value={formatCurrency(
                        metrics.totalCollected,
                        metrics.primaryCurrency,
                    )}
                    helper={`${metrics.paidCount} successful checkout${metrics.paidCount === 1 ? '' : 's'}`}
                    accent="from-violet-600 to-indigo-600"
                    icon={IndianRupee}
                    trend={metrics.paidCount > 0 ? 'Active' : undefined}
                />
                <MetricCard
                    label="Fulfilled Orders"
                    value={metrics.fulfilledCount}
                    helper={`${metrics.fulfillmentRate}% automated provisioning rate`}
                    accent="from-emerald-500 to-teal-600"
                    icon={ShieldCheck}
                />
                <MetricCard
                    label="Needs Attention"
                    value={metrics.attentionCount}
                    helper={`${metrics.pendingCount} pending • ${metrics.failedCount} failed`}
                    accent="from-amber-500 to-orange-600"
                    icon={Clock}
                />
                <MetricCard
                    label="Payment Products"
                    value={`${metrics.activeProducts} / ${products.length}`}
                    helper="Active reusable checkout products"
                    accent="from-sky-500 to-blue-600"
                    icon={Package}
                />
            </div>

            {/* Analytics & Revenue Split */}
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)]">
                <DashboardSection
                    title="Collection Trend"
                    subtitle="Recent settled payment volume grouped by date."
                >
                    {chartData.length === 0 ? (
                        <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-[var(--dashboard-line)] text-sm text-[var(--dashboard-muted)]">
                            No payment transactions recorded yet.
                        </div>
                    ) : (
                        <div className="h-60 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={chartData}
                                    margin={{
                                        top: 10,
                                        right: 12,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <defs>
                                        <linearGradient
                                            id="paymentsRevenueFill"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#6d28d9"
                                                stopOpacity={0.32}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#6d28d9"
                                                stopOpacity={0.02}
                                            />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="rgba(148,163,184,0.22)"
                                    />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 11, fill: '#64748b' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 11, fill: '#64748b' }}
                                        axisLine={false}
                                        tickLine={false}
                                        width={52}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: '14px',
                                            border: '1px solid rgba(148,163,184,0.25)',
                                            fontSize: '12px',
                                        }}
                                        formatter={(value) => [
                                            formatCurrency(
                                                Number(value ?? 0),
                                                metrics.primaryCurrency,
                                            ),
                                            'Collected',
                                        ]}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#6d28d9"
                                        strokeWidth={2.5}
                                        fill="url(#paymentsRevenueFill)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </DashboardSection>

                <DashboardSection
                    title="Revenue & Order Breakdown"
                    subtitle="Split between school plan launches and paid add-on modules."
                >
                    <div className="space-y-4">
                        <BreakdownBar
                            label="School Plan Purchases"
                            amount={formatCurrency(
                                metrics.planRevenue,
                                metrics.primaryCurrency,
                            )}
                            percent={
                                metrics.totalCollected > 0
                                    ? Math.round(
                                          (metrics.planRevenue /
                                              metrics.totalCollected) *
                                              100,
                                      )
                                    : 0
                            }
                            barClass="bg-gradient-to-r from-violet-600 to-indigo-600"
                        />
                        <BreakdownBar
                            label="Paid Modules & Products"
                            amount={formatCurrency(
                                metrics.productRevenue,
                                metrics.primaryCurrency,
                            )}
                            percent={
                                metrics.totalCollected > 0
                                    ? Math.round(
                                          (metrics.productRevenue /
                                              metrics.totalCollected) *
                                              100,
                                      )
                                    : 0
                            }
                            barClass="bg-gradient-to-r from-emerald-500 to-teal-500"
                        />

                        <div className="grid grid-cols-3 gap-2.5 pt-2">
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-3 text-center">
                                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                    {metrics.paidCount}
                                </div>
                                <div className="text-[11px] font-semibold text-[var(--dashboard-muted)]">
                                    Paid
                                </div>
                            </div>
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-3 text-center">
                                <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                                    {metrics.pendingCount}
                                </div>
                                <div className="text-[11px] font-semibold text-[var(--dashboard-muted)]">
                                    Pending
                                </div>
                            </div>
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-3 text-center">
                                <div className="text-lg font-bold text-rose-600 dark:text-rose-400">
                                    {metrics.failedCount}
                                </div>
                                <div className="text-[11px] font-semibold text-[var(--dashboard-muted)]">
                                    Failed
                                </div>
                            </div>
                        </div>
                    </div>
                </DashboardSection>
            </div>

            {/* Payment Transactions Ledger */}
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
                        <Link
                            href="/admin/payments/transactions"
                            className="inline-flex items-center gap-1 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold whitespace-nowrap text-[var(--dashboard-heading)] no-underline hover:opacity-90"
                        >
                            Full ledger
                            <ArrowUpRight className="size-3.5" />
                        </Link>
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

            {/* Payment Products Catalog */}
            <DashboardSection
                title="Reusable Payment Products"
                subtitle="Configure pricing, currency, and availability for standalone paid modules."
                action={
                    <Link
                        href="/admin/plans"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline hover:opacity-90"
                    >
                        Review Subscription Plans
                        <ArrowUpRight className="size-3.5" />
                    </Link>
                }
            >
                {products.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[var(--dashboard-line)] p-8 text-center text-sm text-[var(--dashboard-muted)]">
                        No payment products configured.
                    </div>
                ) : (
                    <div className="grid gap-5 lg:grid-cols-2">
                        {products.map((product) => (
                            <ProductEditor key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </DashboardSection>
        </div>
    );
}

function BreakdownBar({
    label,
    amount,
    percent,
    barClass,
}: {
    label: string;
    amount: string;
    percent: number;
    barClass: string;
}) {
    return (
        <div>
            <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--dashboard-heading)]">
                    {label}
                </span>
                <span className="font-bold text-[var(--dashboard-heading)]">
                    {amount}{' '}
                    <span className="font-medium text-[var(--dashboard-muted)]">
                        ({percent}%)
                    </span>
                </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--dashboard-chip)]">
                <div
                    className={`h-full rounded-full transition-all ${barClass}`}
                    style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
                />
            </div>
        </div>
    );
}

function ProductEditor({ product }: { product: Product }) {
    const form = useForm({
        name: product.name,
        description: product.description ?? '',
        price: product.price,
        currency: product.currency,
        is_active: product.is_active,
    });

    return (
        <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="text-[11px] font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                        {product.code}
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[var(--dashboard-heading)]">
                        {product.name}
                    </h3>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            form.data.is_active
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                    >
                        {form.data.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <span className="rounded-full border border-[var(--dashboard-line)] bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dashboard-heading)] dark:bg-white/5">
                        {product.settings.badge || 'Reusable product'}
                    </span>
                </div>
            </div>

            <form
                className="mt-4 grid gap-3.5"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.patch(`/admin/payments/products/${product.id}`, {
                        preserveScroll: true,
                    });
                }}
            >
                <label className="!block w-full">
                    <span className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                        Product name
                    </span>
                    <input
                        className="block w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-violet-500 dark:bg-white/5"
                        value={form.data.name}
                        onChange={(event) =>
                            form.setData('name', event.target.value)
                        }
                    />
                    {form.errors.name ? (
                        <span className="mt-1 block text-xs text-rose-600">
                            {form.errors.name}
                        </span>
                    ) : null}
                </label>

                <label className="!block w-full">
                    <span className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                        Description
                    </span>
                    <textarea
                        className="block w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-violet-500 dark:bg-white/5"
                        rows={2}
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                    />
                </label>

                <div className="grid gap-3.5 sm:grid-cols-2">
                    <label className="!block w-full">
                        <span className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                            Price
                        </span>
                        <input
                            className="block w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] transition outline-none focus:border-violet-500 dark:bg-white/5"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.data.price}
                            onChange={(event) =>
                                form.setData('price', event.target.value)
                            }
                        />
                    </label>
                    <label className="!block w-full">
                        <span className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                            Currency
                        </span>
                        <input
                            className="block w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] uppercase transition outline-none focus:border-violet-500 dark:bg-white/5"
                            maxLength={3}
                            value={form.data.currency}
                            onChange={(event) =>
                                form.setData(
                                    'currency',
                                    event.target.value.toUpperCase(),
                                )
                            }
                        />
                    </label>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-[var(--dashboard-heading)] dark:bg-white/5">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(event) =>
                            form.setData('is_active', event.target.checked)
                        }
                    />
                    Product is active and purchasable
                </label>

                <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                        type="submit"
                        className="inline-flex items-center justify-center rounded-xl bg-[var(--dashboard-button)] px-4 py-2.5 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-sm transition hover:opacity-95 disabled:opacity-60"
                        disabled={form.processing}
                    >
                        {form.processing ? 'Saving...' : 'Save product'}
                    </button>
                    {form.recentlySuccessful ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-3.5" />
                            Saved
                        </span>
                    ) : null}
                </div>
            </form>
        </div>
    );
}

AdminPaymentsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Payments">{page}</AdminLayout>
);
