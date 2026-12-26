import {
    Building2,
    CheckCircle2,
    CreditCard,
    Globe2,
    IndianRupee,
    ShieldCheck,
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
import { DashboardSection, FilterTabs } from '@/Components/DashboardPrimitives';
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

    const kpiTiles = [
        {
            label: 'Provisioned Schools',
            value: summary.total_tenants,
            helper: 'Total tenant spaces active on platform',
            icon: Building2,
            iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
            borderBottom: 'border-b-4 border-b-violet-600',
        },
        {
            label: 'Active Subscriptions',
            value: summary.active_subscriptions,
            helper: 'Schools on an active billing plan',
            icon: ShieldCheck,
            iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
            borderBottom: 'border-b-4 border-b-emerald-500',
        },
        {
            label: 'Website Requests',
            value: summary.website_requests,
            helper: `${summary.approved_requests} approved (${approvalRate}%)`,
            icon: Globe2,
            iconBg: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
            borderBottom: 'border-b-4 border-b-sky-500',
        },
        {
            label: 'Paid Transactions',
            value: summary.paid_transactions,
            helper: `Total ${formatCurrency(Number.parseFloat(summary.total_revenue) || 0)}`,
            icon: IndianRupee,
            iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
            borderBottom: 'border-b-4 border-b-amber-500',
        },
    ];

    return (
        <div className="space-y-6 lg:space-y-7">
            {/* KPI Row */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kpiTiles.map((tile) => {
                    const Icon = tile.icon;

                    return (
                        <div
                            key={tile.label}
                            className={`dashboard-3d-card flex flex-col items-center rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-5 py-6 text-center shadow-sm ${tile.borderBottom}`}
                        >
                            <div
                                className={`flex size-11 items-center justify-center rounded-2xl ${tile.iconBg}`}
                            >
                                <Icon className="size-5" />
                            </div>
                            <div className="mt-3 text-xs font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                {tile.label}
                            </div>
                            <div className="mt-2 text-3xl font-bold tracking-tight text-[var(--dashboard-heading)]">
                                {tile.value}
                            </div>
                            <div className="mt-1.5 text-xs text-[var(--dashboard-muted)]">
                                {tile.helper}
                            </div>
                        </div>
                    );
                })}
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

            {/* Row 2: Request Funnel Donut + Plan Adoption Bar + Checkout Revenue */}
            <div className="grid gap-5 lg:grid-cols-3">
                <DashboardSection
                    title="Request Funnel"
                    subtitle="Status distribution across public applications."
                >
                    <div className="space-y-4">
                        <div className="relative h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={
                                            requestPieData.length > 0
                                                ? requestPieData
                                                : [
                                                      {
                                                          name: 'No requests',
                                                          value: 1,
                                                      },
                                                  ]
                                        }
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={52}
                                        outerRadius={76}
                                        paddingAngle={
                                            requestPieData.length > 0 ? 3 : 0
                                        }
                                    >
                                        {(requestPieData.length > 0
                                            ? requestPieData
                                            : [
                                                  {
                                                      name: 'No requests',
                                                      value: 1,
                                                  },
                                              ]
                                        ).map((_, idx) => (
                                            <Cell
                                                key={`req-slice-${idx}`}
                                                fill={
                                                    requestPieData.length > 0
                                                        ? PIE_COLORS[
                                                              idx %
                                                                  PIE_COLORS.length
                                                          ]
                                                        : 'rgba(148,163,184,0.22)'
                                                }
                                            />
                                        ))}
                                    </Pie>
                                    {requestPieData.length > 0 ? (
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                            }}
                                        />
                                    ) : null}
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-bold text-[var(--dashboard-heading)]">
                                    {summary.website_requests}
                                </span>
                                <span className="text-[11px] font-medium text-[var(--dashboard-muted)]">
                                    Requests
                                </span>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {(requestPieData.length > 0
                                ? requestPieData
                                : [
                                      { name: 'approved', value: 0 },
                                      { name: 'pending', value: 0 },
                                  ]
                            ).map((item, idx) => (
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
                                                        idx % PIE_COLORS.length
                                                    ],
                                            }}
                                        />
                                        {item.name}
                                    </span>
                                    <span className="font-bold text-[var(--dashboard-heading)] tabular-nums">
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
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
                                            top: 8,
                                            right: 20,
                                            left: 8,
                                            bottom: 8,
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
                                            width={88}
                                            tick={{
                                                fontSize: 12,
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
                                            barSize={22}
                                            radius={[0, 8, 8, 0]}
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
                    title="Checkout Revenue"
                    subtitle="Share of settled revenue across plans & modules."
                >
                    <div className="space-y-3.5">
                        {(paymentPurposeBreakdown.length > 0
                            ? paymentPurposeBreakdown
                            : [
                                  {
                                      purpose: 'school_plan',
                                      orders: 0,
                                      revenue: 0,
                                  },
                                  {
                                      purpose: 'paid_module',
                                      orders: 0,
                                      revenue: 0,
                                  },
                              ]
                        ).map((item, idx) => {
                            const pct =
                                totalPurposeRevenue > 0
                                    ? Math.round(
                                          (item.revenue / totalPurposeRevenue) *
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
                                            {item.purpose.replaceAll('_', ' ')}
                                        </span>
                                        <span className="font-bold text-[var(--dashboard-heading)] tabular-nums">
                                            {formatCurrency(item.revenue)}{' '}
                                            <span className="font-medium text-[var(--dashboard-muted)]">
                                                ({pct}%)
                                            </span>
                                        </span>
                                    </div>
                                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white dark:bg-white/10">
                                        <div
                                            className="h-full rounded-full transition-all"
                                            style={{
                                                width: `${pct}%`,
                                                backgroundColor:
                                                    PIE_COLORS[
                                                        idx % PIE_COLORS.length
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

                        <div className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/30 px-3.5 py-2.5 text-xs">
                            <span className="font-semibold text-[var(--dashboard-muted)]">
                                Total Settled
                            </span>
                            <span className="font-bold text-[var(--dashboard-heading)] tabular-nums">
                                {formatCurrency(totalPurposeRevenue)}
                            </span>
                        </div>
                    </div>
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
                            <thead className="bg-[var(--dashboard-chip)]">
                                <tr className="text-left text-[11px] font-bold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3">Transactions</th>
                                    <th className="px-4 py-3 text-right">
                                        Revenue
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--dashboard-line)] bg-white/80 dark:bg-transparent">
                                {recentTransactions.length > 0 ? (
                                    recentTransactions.map((row) => (
                                        <tr
                                            key={row.date}
                                            className="transition hover:bg-[var(--dashboard-chip)]/40"
                                        >
                                            <td className="px-4 py-3 text-xs font-semibold text-[var(--dashboard-heading)]">
                                                {row.date}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-0.5 text-xs font-semibold text-[var(--dashboard-heading)] tabular-nums">
                                                    {row.transactions}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right text-xs font-bold text-[var(--dashboard-heading)] tabular-nums">
                                                {formatCurrency(row.revenue)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-4 py-8 text-center text-xs text-[var(--dashboard-muted)]"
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
                            latestSchools.map((school) => {
                                const schoolInitials = school.name
                                    .split(/\s+/)
                                    .filter(Boolean)
                                    .slice(0, 2)
                                    .map((part) => part[0]?.toUpperCase() ?? '')
                                    .join('');

                                return (
                                    <div
                                        key={school.id}
                                        className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-4 py-3 transition hover:border-violet-300"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-bold text-white shadow-sm">
                                                {schoolInitials || 'SC'}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {school.name}
                                                </div>
                                                <div className="mt-0.5 truncate text-xs text-violet-600 dark:text-violet-400">
                                                    {school.domain ??
                                                        'No domain assigned'}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <span className="inline-flex rounded-full border border-[var(--dashboard-line)] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dashboard-heading)] dark:bg-white/10">
                                                {school.plan ?? 'Standard'}
                                            </span>
                                            <div className="mt-1 text-[11px] text-[var(--dashboard-muted)] tabular-nums">
                                                {school.created_at ?? 'NA'}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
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
