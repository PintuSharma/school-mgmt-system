import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Building2,
    Globe2,
    IndianRupee,
    MessageSquare,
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
import {
    DashboardSection,
    FilterTabs,
    ProgressList,
} from '@/Components/DashboardPrimitives';
import AdminLayout from '@/Layouts/AdminLayout';

type AdminDashboardProps = {
    totalTenants: number;
    activeSubscriptions: number;
    totalRequests: number;
    approvedRequests: number;
    pendingRequests: number;
    paidTransactions: number;
    totalRevenue: number;
    unreadChats: number;
    plans: { name: string; slug: string; price: string }[];
    planTotals: Record<string, number>;
    monthlySeries: {
        month: string;
        schools: number;
        requests: number;
        paid_orders: number;
        revenue: number;
    }[];
    dailyRevenue: {
        date: string;
        orders: number;
        revenue: number;
    }[];
    requestStatuses: Record<string, number>;
    recentSchools: {
        id: string;
        name: string;
        domain: string | null;
        plan: string | null;
        created_at: string | null;
    }[];
};

const CHART_COLORS = ['#7c3aed', '#10b981', '#0ea5e9', '#f59e0b', '#ef4444'];

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function AdminDashboard({
    totalTenants,
    activeSubscriptions,
    totalRequests,
    approvedRequests,
    pendingRequests,
    paidTransactions,
    totalRevenue,
    unreadChats,
    plans,
    planTotals,
    monthlySeries,
    dailyRevenue,
    requestStatuses,
    recentSchools,
}: AdminDashboardProps) {
    const [growthMode, setGrowthMode] = React.useState<'Activity' | 'Revenue'>(
        'Activity',
    );
    const [dailyMode, setDailyMode] = React.useState<'Revenue' | 'Orders'>(
        'Revenue',
    );

    const conversionRate =
        totalTenants > 0
            ? Math.round((activeSubscriptions / totalTenants) * 100)
            : 0;
    const approvalRate =
        totalRequests > 0
            ? Math.round((approvedRequests / totalRequests) * 100)
            : 0;

    const planChartData = React.useMemo(
        () =>
            plans.map((plan) => ({
                name: plan.name,
                slug: plan.slug,
                price: Number.parseFloat(plan.price) || 0,
                count: planTotals[plan.slug] ?? 0,
            })),
        [plans, planTotals],
    );

    const totalPlanSubscriptions = React.useMemo(
        () => planChartData.reduce((sum, item) => sum + item.count, 0),
        [planChartData],
    );

    const requestPieData = React.useMemo(
        () =>
            Object.entries(requestStatuses).map(([status, total]) => ({
                name: status.replaceAll('-', ' '),
                value: total,
            })),
        [requestStatuses],
    );

    const kpiTiles = [
        {
            label: 'Provisioned Schools',
            value: totalTenants,
            helper: `${conversionRate}% active subscription ratio`,
            icon: Building2,
            iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
            borderBottom: 'border-b-4 border-b-violet-600',
        },
        {
            label: 'Active Subscriptions',
            value: activeSubscriptions,
            helper: `${plans.length} published pricing plans`,
            icon: ShieldCheck,
            iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
            borderBottom: 'border-b-4 border-b-emerald-500',
        },
        {
            label: 'Collected Revenue',
            value: formatCurrency(totalRevenue),
            helper: `${paidTransactions} settled payment${paidTransactions === 1 ? '' : 's'}`,
            icon: IndianRupee,
            iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
            borderBottom: 'border-b-4 border-b-amber-500',
        },
        {
            label: 'Website Requests',
            value: totalRequests,
            helper: `${pendingRequests} pending • ${approvalRate}% approved`,
            icon: Globe2,
            iconBg: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
            borderBottom: 'border-b-4 border-b-sky-500',
        },
    ];

    return (
        <div className="space-y-6 lg:space-y-7">
            {/* Row 1: Centered KPI Tiles with Icons & Bottom Border Line */}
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

            {/* Row 2: 6-Month Platform Growth + 14-Day Daily Collection Trend */}
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                <DashboardSection
                    title="Platform Growth Velocity"
                    subtitle="6-month trend of schools provisioned, website requests, and revenue."
                    action={
                        <FilterTabs
                            items={['Activity', 'Revenue']}
                            active={growthMode}
                            onChange={(val) =>
                                setGrowthMode(val as 'Activity' | 'Revenue')
                            }
                        />
                    }
                >
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            {growthMode === 'Activity' ? (
                                <BarChart
                                    data={monthlySeries}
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
                                        width={34}
                                        allowDecimals={false}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: '14px',
                                            border: '1px solid rgba(148,163,184,0.25)',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Legend
                                        wrapperStyle={{ fontSize: '12px' }}
                                    />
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
                            ) : (
                                <AreaChart
                                    data={monthlySeries}
                                    margin={{
                                        top: 10,
                                        right: 12,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <defs>
                                        <linearGradient
                                            id="dashMonthlyRev"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#4f46e5"
                                                stopOpacity={0.35}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#4f46e5"
                                                stopOpacity={0.02}
                                            />
                                        </linearGradient>
                                    </defs>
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
                                        width={50}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: '14px',
                                            border: '1px solid rgba(148,163,184,0.25)',
                                            fontSize: '12px',
                                        }}
                                        formatter={(value) => [
                                            formatCurrency(Number(value ?? 0)),
                                            'Revenue',
                                        ]}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#4f46e5"
                                        strokeWidth={2.5}
                                        fill="url(#dashMonthlyRev)"
                                    />
                                </AreaChart>
                            )}
                        </ResponsiveContainer>
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Daily Collections (14 Days)"
                    subtitle="Recent central checkout volume and settled revenue."
                    action={
                        <FilterTabs
                            items={['Revenue', 'Orders']}
                            active={dailyMode}
                            onChange={(val) =>
                                setDailyMode(val as 'Revenue' | 'Orders')
                            }
                        />
                    }
                >
                    {dailyRevenue.length === 0 ? (
                        <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-[var(--dashboard-line)] text-sm text-[var(--dashboard-muted)]">
                            No payment transactions recorded yet.
                        </div>
                    ) : (
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={dailyRevenue}
                                    margin={{
                                        top: 10,
                                        right: 12,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <defs>
                                        <linearGradient
                                            id="dashDailyRev"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#10b981"
                                                stopOpacity={0.34}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#10b981"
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
                                        width={48}
                                        allowDecimals={dailyMode === 'Revenue'}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: '14px',
                                            border: '1px solid rgba(148,163,184,0.25)',
                                            fontSize: '12px',
                                        }}
                                        formatter={(value) => [
                                            dailyMode === 'Revenue'
                                                ? formatCurrency(
                                                      Number(value ?? 0),
                                                  )
                                                : Number(value ?? 0),
                                            dailyMode,
                                        ]}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey={
                                            dailyMode === 'Revenue'
                                                ? 'revenue'
                                                : 'orders'
                                        }
                                        stroke="#10b981"
                                        strokeWidth={2.5}
                                        fill="url(#dashDailyRev)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </DashboardSection>
            </div>

            {/* Row 3: Plan Mix Donut + Request Funnel + Control Tower & Quick Actions */}
            <div className="grid gap-5 lg:grid-cols-3">
                <DashboardSection
                    title="Plan Mix"
                    subtitle="Active subscription distribution across plans."
                >
                    <div className="space-y-4">
                        <div className="relative h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={
                                            totalPlanSubscriptions > 0
                                                ? planChartData
                                                : [
                                                      {
                                                          name: 'No plans',
                                                          count: 1,
                                                      },
                                                  ]
                                        }
                                        dataKey="count"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={52}
                                        outerRadius={76}
                                        paddingAngle={
                                            totalPlanSubscriptions > 0 ? 3 : 0
                                        }
                                    >
                                        {(totalPlanSubscriptions > 0
                                            ? planChartData
                                            : [{ name: 'No plans', count: 1 }]
                                        ).map((_, idx) => (
                                            <Cell
                                                key={`plan-slice-${idx}`}
                                                fill={
                                                    totalPlanSubscriptions > 0
                                                        ? CHART_COLORS[
                                                              idx %
                                                                  CHART_COLORS.length
                                                          ]
                                                        : 'rgba(148,163,184,0.22)'
                                                }
                                            />
                                        ))}
                                    </Pie>
                                    {totalPlanSubscriptions > 0 ? (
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
                                    {totalPlanSubscriptions}
                                </span>
                                <span className="text-[11px] font-medium text-[var(--dashboard-muted)]">
                                    Subscribed
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            {planChartData.map((plan, idx) => (
                                <div
                                    key={plan.slug}
                                    className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-3 py-2 text-xs"
                                >
                                    <span className="flex items-center gap-2 font-semibold text-[var(--dashboard-heading)]">
                                        <span
                                            className="size-2.5 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    CHART_COLORS[
                                                        idx %
                                                            CHART_COLORS.length
                                                    ],
                                            }}
                                        />
                                        {plan.name}
                                    </span>
                                    <span className="font-bold text-[var(--dashboard-heading)] tabular-nums">
                                        {plan.count}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Request Funnel"
                    subtitle="Public school website onboarding pipeline."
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
                                                        ? CHART_COLORS[
                                                              idx %
                                                                  CHART_COLORS.length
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
                                    {totalRequests}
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
                                                    CHART_COLORS[
                                                        idx %
                                                            CHART_COLORS.length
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
                    title="Control Tower Health"
                    subtitle="Platform adoption ratios & live support queue."
                >
                    <ProgressList
                        items={[
                            {
                                label: 'Subscription adoption',
                                value: `${activeSubscriptions} / ${totalTenants} schools`,
                                percent: conversionRate,
                                toneClassName:
                                    'bg-gradient-to-r from-violet-600 to-indigo-500',
                            },
                            {
                                label: 'Request approval rate',
                                value: `${approvedRequests} / ${totalRequests} approved`,
                                percent: approvalRate,
                                toneClassName:
                                    'bg-gradient-to-r from-emerald-500 to-teal-500',
                            },
                            {
                                label: 'Catalog utilization',
                                value: `${plans.length} published plans`,
                                percent: Math.min(100, plans.length * 25),
                                toneClassName:
                                    'bg-gradient-to-r from-sky-500 to-blue-500',
                            },
                        ]}
                    />

                    <div className="mt-5 space-y-2.5 border-t border-[var(--dashboard-line)] pt-4">
                        <Link
                            href="/admin/school-website-requests"
                            className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5 text-xs font-semibold text-[var(--dashboard-heading)] no-underline transition hover:border-violet-400"
                        >
                            <span>
                                Review Website Requests ({pendingRequests})
                            </span>
                            <ArrowUpRight className="size-3.5 text-violet-600 dark:text-violet-400" />
                        </Link>
                        <Link
                            href="/admin/chat"
                            className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5 text-xs font-semibold text-[var(--dashboard-heading)] no-underline transition hover:border-violet-400"
                        >
                            <span className="flex items-center gap-2">
                                <MessageSquare className="size-3.5 text-violet-600 dark:text-violet-400" />
                                School Support Chat ({unreadChats} unread)
                            </span>
                            <ArrowUpRight className="size-3.5 text-violet-600 dark:text-violet-400" />
                        </Link>
                    </div>
                </DashboardSection>
            </div>

            {/* Row 4: Plan Catalog Comparison Bar + Recently Provisioned Schools */}
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
                <DashboardSection
                    title="Plan Catalog Comparison"
                    subtitle="Subscribers per plan across the pricing catalog."
                >
                    <div className="h-60 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={planChartData}
                                margin={{
                                    top: 10,
                                    right: 16,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="rgba(148,163,184,0.22)"
                                />
                                <XAxis
                                    dataKey="name"
                                    tick={{ fontSize: 12, fill: '#64748b' }}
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
                                <Bar
                                    dataKey="count"
                                    name="Subscribers"
                                    fill="#6d28d9"
                                    barSize={36}
                                    radius={[8, 8, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Recently Provisioned Schools"
                    subtitle="Latest tenant workspaces launched on the platform."
                >
                    <div className="space-y-3">
                        {recentSchools.length > 0 ? (
                            recentSchools.map((school) => {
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

AdminDashboard.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
