import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Building2,
    CheckCircle2,
    CreditCard,
    Globe2,
    IndianRupee,
    MessageSquare,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import React from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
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

type Summary = {
    total_tenants: number;
    active_subscriptions: number;
    website_requests: number;
    approved_requests: number;
    paid_transactions: number;
    total_revenue: string;
};

type Props = {
    summary: Summary;
    requestStatuses: Record<string, number>;
    subscriptionStatuses: Record<string, number>;
    recentTransactions: {
        date: string;
        transactions: number;
        revenue: number;
    }[];
    monthlyGrowth: {
        month: string;
        schools: number;
        requests: number;
        paid_orders: number;
        revenue: number;
    }[];
    paymentPurposeBreakdown: {
        purpose: string;
        orders: number;
        revenue: number;
    }[];
    topPlans: {
        name: string;
        slug: string;
        price: number;
        subscriptions: number;
    }[];
    latestSchools: {
        id: string;
        name: string;
        domain: string | null;
        created_at: string | null;
        plan: string | null;
    }[];
    chatSummary: {
        open_school_threads: number;
        unread_school_messages: number;
    };
};

const PIE_COLORS = ['#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9'];

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function AdminReportsIndex({
    summary,
    requestStatuses,
    subscriptionStatuses,
    recentTransactions,
    monthlyGrowth,
    paymentPurposeBreakdown,
    topPlans,
    latestSchools,
    chatSummary,
}: Props) {
    const [dailyMetric, setDailyMetric] = React.useState<'Revenue' | 'Orders'>(
        'Revenue',
    );

    const approvalRate =
        summary.website_requests > 0
            ? Math.round(
                  (summary.approved_requests / summary.website_requests) * 100,
              )
            : 0;

    const requestPieData = React.useMemo(
        () =>
            Object.entries(requestStatuses).map(([status, total]) => ({
                name: status.replaceAll('-', ' '),
                value: total,
            })),
        [requestStatuses],
    );

    const totalPurposeRevenue = React.useMemo(
        () =>
            paymentPurposeBreakdown.reduce(
                (sum, item) => sum + item.revenue,
                0,
            ),
        [paymentPurposeBreakdown],
    );

    return (
        <div className="space-y-6 lg:space-y-7">
            {/* Executive Hero + Snapshot */}
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)]">
                <section className="relative overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#24104f_0%,#4f46e5_48%,#7c3aed_100%)] px-6 py-7 text-white shadow-[0_28px_70px_rgba(76,29,149,0.28)]">
                    <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl" />
                    <div className="relative flex h-full flex-col justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.22em] text-white/80 uppercase">
                                <Sparkles className="size-3.5" />
                                Superadmin Analytics
                            </div>
                            <h1 className="mt-4 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                                Platform intelligence for school growth,
                                approvals & revenue
                            </h1>
                            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-white/80">
                                Track multi-month onboarding velocity, daily
                                Razorpay collections, website request funnels,
                                and subscription adoption from one analytics
                                suite.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                                <div className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">
                                    Total Revenue
                                </div>
                                <div className="mt-1 text-xl font-bold">
                                    {formatCurrency(
                                        Number.parseFloat(
                                            summary.total_revenue,
                                        ) || 0,
                                    )}
                                </div>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                                <div className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">
                                    Approval Rate
                                </div>
                                <div className="mt-1 text-xl font-bold">
                                    {approvalRate}%
                                </div>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                                <div className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">
                                    Unread Chats
                                </div>
                                <div className="mt-1 text-xl font-bold">
                                    {chatSummary.unread_school_messages}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="dashboard-3d-card flex flex-col justify-between rounded-[28px] p-6">
                    <div>
                        <div className="text-xs font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                            Operations Shortcuts
                        </div>
                        <div className="mt-4 space-y-3">
                            <Link
                                href="/admin/reports/transactions"
                                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-4 no-underline transition hover:border-violet-400"
                            >
                                <div>
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Refund Desk & School Ledger
                                    </div>
                                    <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                                        Review school-wise payments and process
                                        refunds
                                    </div>
                                </div>
                                <ArrowUpRight className="size-4 shrink-0 text-violet-600 dark:text-violet-400" />
                            </Link>
                            <Link
                                href="/admin/payments/transactions"
                                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-4 no-underline transition hover:border-violet-400"
                            >
                                <div>
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Yajra Payment Transactions
                                    </div>
                                    <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                                        Search and filter all central checkout
                                        records
                                    </div>
                                </div>
                                <ArrowUpRight className="size-4 shrink-0 text-violet-600 dark:text-violet-400" />
                            </Link>
                            <Link
                                href="/admin/chat"
                                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-4 no-underline transition hover:border-violet-400"
                            >
                                <div className="flex items-center gap-3">
                                    <MessageSquare className="size-4 text-violet-600 dark:text-violet-400" />
                                    <div>
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            Realtime School Support
                                        </div>
                                        <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                                            {chatSummary.open_school_threads}{' '}
                                            threads •{' '}
                                            {chatSummary.unread_school_messages}{' '}
                                            unread
                                        </div>
                                    </div>
                                </div>
                                <ArrowUpRight className="size-4 shrink-0 text-violet-600 dark:text-violet-400" />
                            </Link>
                        </div>
                    </div>
                </section>
            </div>

            {/* KPI Row */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Provisioned Schools"
                    value={summary.total_tenants}
                    helper="Total tenant spaces active on platform"
                    accent="from-violet-600 to-indigo-600"
                    icon={Building2}
                />
                <MetricCard
                    label="Active Subscriptions"
                    value={summary.active_subscriptions}
                    helper="Schools on an active billing plan"
                    accent="from-emerald-500 to-teal-600"
                    icon={ShieldCheck}
                />
                <MetricCard
                    label="Website Requests"
                    value={summary.website_requests}
                    helper={`${summary.approved_requests} approved (${approvalRate}%)`}
                    accent="from-sky-500 to-blue-600"
                    icon={Globe2}
                />
                <MetricCard
                    label="Paid Transactions"
                    value={summary.paid_transactions}
                    helper={`Total ${formatCurrency(Number.parseFloat(summary.total_revenue) || 0)}`}
                    accent="from-amber-500 to-orange-600"
                    icon={IndianRupee}
                />
            </div>

            {/* Row 1: Daily Revenue/Orders Trend + 6-Month Platform Growth */}
            <div className="grid gap-5 xl:grid-cols-2">
                <DashboardSection
                    title="Daily Collection & Order Trend"
                    subtitle="Last 14 reporting days of central payment activity."
                    action={
                        <FilterTabs
                            items={['Revenue', 'Orders']}
                            active={dailyMetric}
                            onChange={(val) =>
                                setDailyMetric(val as 'Revenue' | 'Orders')
                            }
                        />
                    }
                >
                    {recentTransactions.length === 0 ? (
                        <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-[var(--dashboard-line)] text-sm text-[var(--dashboard-muted)]">
                            No payment activity recorded yet.
                        </div>
                    ) : (
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={recentTransactions}
                                    margin={{
                                        top: 10,
                                        right: 12,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <defs>
                                        <linearGradient
                                            id="reportsAreaFill"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#6d28d9"
                                                stopOpacity={0.34}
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
                                        tickFormatter={(val) =>
                                            String(val).slice(5)
                                        }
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
                                            dailyMetric === 'Revenue'
                                                ? formatCurrency(
                                                      Number(value ?? 0),
                                                  )
                                                : Number(value ?? 0),
                                            dailyMetric,
                                        ]}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey={
                                            dailyMetric === 'Revenue'
                                                ? 'revenue'
                                                : 'transactions'
                                        }
                                        stroke="#6d28d9"
                                        strokeWidth={2.5}
                                        fill="url(#reportsAreaFill)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </DashboardSection>

                <DashboardSection
                    title="6-Month Platform Growth"
                    subtitle="Monthly schools provisioned, website requests, and paid orders."
                >
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={monthlyGrowth}
                                margin={{
                                    top: 10,
                                    right: 12,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="rgba(148,163,184,0.22)"
                                />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fontSize: 11, fill: '#64748b' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 11, fill: '#64748b' }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={36}
                                    allowDecimals={false}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '14px',
                                        border: '1px solid rgba(148,163,184,0.25)',
                                        fontSize: '12px',
                                    }}
                                />
                                <Legend wrapperStyle={{ fontSize: '12px' }} />
                                <Bar
                                    dataKey="schools"
                                    name="Schools"
                                    fill="#7c3aed"
                                    radius={[6, 6, 0, 0]}
                                />
                                <Bar
                                    dataKey="requests"
                                    name="Requests"
                                    fill="#0ea5e9"
                                    radius={[6, 6, 0, 0]}
                                />
                                <Bar
                                    dataKey="paid_orders"
                                    name="Paid Orders"
                                    fill="#10b981"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </DashboardSection>
            </div>

            {/* Row 2: Request Funnel Donut + Plan Adoption Bar + Payment Purpose Split */}
            <div className="grid gap-5 lg:grid-cols-3">
                <DashboardSection
                    title="Website Request Funnel"
                    subtitle="Status distribution across public school applications."
                >
                    {requestPieData.length === 0 ? (
                        <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-[var(--dashboard-line)] text-sm text-[var(--dashboard-muted)]">
                            No request records yet.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="h-48 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={requestPieData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={48}
                                            outerRadius={76}
                                            paddingAngle={3}
                                        >
                                            {requestPieData.map((_, idx) => (
                                                <Cell
                                                    key={`req-slice-${idx}`}
                                                    fill={
                                                        PIE_COLORS[
                                                            idx %
                                                                PIE_COLORS.length
                                                        ]
                                                    }
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                {requestPieData.map((item, idx) => (
                                    <div
                                        key={item.name}
                                        className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-3 py-2 text-xs"
                                    >
                                        <span className="flex items-center gap-2 font-semibold text-[var(--dashboard-heading)] capitalize">
                                            <span
                                                className="size-2.5 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        PIE_COLORS[
                                                            idx %
                                                                PIE_COLORS.length
                                                        ],
                                                }}
                                            />
                                            {item.name}
                                        </span>
                                        <span className="font-bold text-[var(--dashboard-heading)]">
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </DashboardSection>

                <DashboardSection
                    title="Plan Adoption"
                    subtitle="Subscriptions count per pricing plan."
                >
                    {topPlans.length === 0 ? (
                        <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-[var(--dashboard-line)] text-sm text-[var(--dashboard-muted)]">
                            No subscriptions recorded yet.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="h-48 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={topPlans}
                                        layout="vertical"
                                        margin={{
                                            top: 4,
                                            right: 16,
                                            left: 8,
                                            bottom: 4,
                                        }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="rgba(148,163,184,0.22)"
                                        />
                                        <XAxis
                                            type="number"
                                            allowDecimals={false}
                                            tick={{
                                                fontSize: 11,
                                                fill: '#64748b',
                                            }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            type="category"
                                            dataKey="name"
                                            width={92}
                                            tick={{
                                                fontSize: 11,
                                                fill: '#64748b',
                                            }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                            }}
                                        />
                                        <Bar
                                            dataKey="subscriptions"
                                            name="Subscriptions"
                                            fill="#4f46e5"
                                            radius={[0, 6, 6, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {Object.entries(subscriptionStatuses).map(
                                    ([status, count]) => (
                                        <span
                                            key={status}
                                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-heading)] capitalize"
                                        >
                                            <CheckCircle2 className="size-3 text-emerald-500" />
                                            {status}: {count}
                                        </span>
                                    ),
                                )}
                            </div>
                        </div>
                    )}
                </DashboardSection>

                <DashboardSection
                    title="Revenue by Checkout Purpose"
                    subtitle="Share of settled revenue across plans and modules."
                >
                    {paymentPurposeBreakdown.length === 0 ? (
                        <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-[var(--dashboard-line)] text-sm text-[var(--dashboard-muted)]">
                            No paid transactions yet.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {paymentPurposeBreakdown.map((item, idx) => {
                                const pct =
                                    totalPurposeRevenue > 0
                                        ? Math.round(
                                              (item.revenue /
                                                  totalPurposeRevenue) *
                                                  100,
                                          )
                                        : 0;

                                return (
                                    <div
                                        key={item.purpose}
                                        className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-3.5"
                                    >
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <span className="flex items-center gap-2 font-semibold text-[var(--dashboard-heading)] capitalize">
                                                <CreditCard className="size-3.5 text-violet-600 dark:text-violet-400" />
                                                {item.purpose.replaceAll(
                                                    '_',
                                                    ' ',
                                                )}
                                            </span>
                                            <span className="font-bold text-[var(--dashboard-heading)]">
                                                {formatCurrency(item.revenue)}{' '}
                                                <span className="font-medium text-[var(--dashboard-muted)]">
                                                    ({pct}%)
                                                </span>
                                            </span>
                                        </div>
                                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white dark:bg-white/10">
                                            <div
                                                className="h-full rounded-full transition-all"
                                                style={{
                                                    width: `${pct}%`,
                                                    backgroundColor:
                                                        PIE_COLORS[
                                                            idx %
                                                                PIE_COLORS.length
                                                        ],
                                                }}
                                            />
                                        </div>
                                        <div className="mt-1.5 text-[11px] text-[var(--dashboard-muted)]">
                                            {item.orders} settled order
                                            {item.orders === 1 ? '' : 's'}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </DashboardSection>
            </div>

            {/* Row 3: Daily Payment Table & Latest Schools */}
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                <DashboardSection
                    title="Daily Payment Summary"
                    subtitle="Breakdown of recent reporting days."
                >
                    <div className="overflow-x-auto rounded-2xl border border-[var(--dashboard-line)]">
                        <table className="min-w-full divide-y divide-[var(--dashboard-line)] text-sm">
                            <thead className="bg-[var(--dashboard-chip)]/75">
                                <tr className="text-left text-xs font-bold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3">Transactions</th>
                                    <th className="px-4 py-3">Revenue</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--dashboard-line)] bg-white/80 dark:bg-transparent">
                                {recentTransactions.length > 0 ? (
                                    recentTransactions.map((row) => (
                                        <tr
                                            key={row.date}
                                            className="transition hover:bg-[var(--dashboard-chip)]/35"
                                        >
                                            <td className="px-4 py-3 font-medium text-[var(--dashboard-heading)]">
                                                {row.date}
                                            </td>
                                            <td className="px-4 py-3 text-[var(--dashboard-heading)]">
                                                {row.transactions}
                                            </td>
                                            <td className="px-4 py-3 font-semibold text-[var(--dashboard-heading)]">
                                                {formatCurrency(row.revenue)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-4 py-8 text-center text-[var(--dashboard-muted)]"
                                        >
                                            No payment activity recorded yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Recently Provisioned Schools"
                    subtitle="Latest tenant workspaces created on the platform."
                >
                    <div className="space-y-3">
                        {latestSchools.length > 0 ? (
                            latestSchools.map((school) => (
                                <div
                                    key={school.id}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-4 py-3.5"
                                >
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {school.name}
                                        </div>
                                        <div className="mt-0.5 truncate text-xs text-[var(--dashboard-muted)]">
                                            {school.domain ??
                                                'No domain assigned'}
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <span className="inline-flex rounded-full border border-[var(--dashboard-line)] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dashboard-heading)] dark:bg-white/10">
                                            {school.plan ?? 'Standard'}
                                        </span>
                                        <div className="mt-1 text-[11px] text-[var(--dashboard-muted)]">
                                            {school.created_at ?? 'NA'}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="rounded-2xl border border-dashed border-[var(--dashboard-line)] px-4 py-8 text-center text-sm text-[var(--dashboard-muted)]">
                                No tenant records are available yet.
                            </div>
                        )}
                    </div>
                </DashboardSection>
            </div>
        </div>
    );
}

AdminReportsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Reports">{page}</AdminLayout>
);
