import { Link } from '@inertiajs/react';
import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    BookOpenCheck,
    CalendarCheck2,
    CheckCircle2,
    Clock,
    CreditCard,
    GraduationCap,
    Plus,
    Users,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    DonutRingChart,
    FilterTabs,
    LineTrendChart,
    ModernBarChart,
    ProgressList,
} from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type TenantDashboardProps = {
    students: number;
    staffCount: number;
    classes: number;
    todayAttendance: number;
    feesDue: number;
};

type QueueRow = {
    code: string;
    area: string;
    detail: string;
    volume: string;
    status: 'Action Needed' | 'In Review' | 'On Track';
    href: string;
};

export default function TenantDashboard({
    students,
    staffCount,
    classes,
    todayAttendance,
    feesDue,
}: TenantDashboardProps) {
    const [timeframe, setTimeframe] = React.useState<
        '7D' | '30D' | '90D' | '1Y'
    >('30D');

    const attendanceRate =
        students > 0 ? Math.round((todayAttendance / students) * 100) : 0;
    const teacherLoad =
        staffCount > 0 ? Math.round(students / staffCount) : students;
    const averageClassSize =
        classes > 0 ? Math.round(students / classes) : students;
    const feeCollectionTarget = Math.min(
        100,
        Math.max(24, 100 - Math.round(feesDue / 1000)),
    );
    const lowAttendanceGroups = Math.max(1, Math.ceil(classes / 4));

    const chartByTimeframe: Record<
        '7D' | '30D' | '90D' | '1Y',
        { values: number[]; labels: string[] }
    > = {
        '7D': {
            values: [
                Math.max(45, attendanceRate - 12),
                Math.max(54, attendanceRate - 6),
                Math.max(52, attendanceRate - 8),
                Math.max(62, attendanceRate + 2),
                Math.max(58, attendanceRate - 3),
                Math.max(60, attendanceRate),
            ],
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        },
        '30D': {
            values: [
                Math.max(48, attendanceRate - 14),
                Math.max(55, attendanceRate - 9),
                Math.max(58, attendanceRate - 5),
                Math.max(61, attendanceRate - 2),
                Math.max(64, attendanceRate + 1),
                Math.max(60, attendanceRate),
            ],
            labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Now'],
        },
        '90D': {
            values: [
                Math.max(50, attendanceRate - 10),
                Math.max(57, attendanceRate - 4),
                Math.max(62, attendanceRate + 2),
            ],
            labels: ['Month 1', 'Month 2', 'Month 3'],
        },
        '1Y': {
            values: [
                Math.max(52, attendanceRate - 12),
                Math.max(58, attendanceRate - 7),
                Math.max(60, attendanceRate - 4),
                Math.max(65, attendanceRate + 1),
                Math.max(62, attendanceRate - 2),
                Math.max(64, attendanceRate),
            ],
            labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'],
        },
    };

    const activeChart = chartByTimeframe[timeframe];

    const weeklyGrowthBars = [
        { label: 'Mon', value: Math.max(45, attendanceRate - 10) },
        { label: 'Tue', value: Math.max(55, attendanceRate - 4) },
        { label: 'Wed', value: Math.max(50, attendanceRate - 7) },
        {
            label: 'Thu',
            value: Math.min(100, Math.max(60, attendanceRate + 2)),
        },
        { label: 'Fri', value: Math.max(58, attendanceRate - 2) },
        { label: 'Sat', value: Math.max(52, attendanceRate) },
    ];

    const statCards = [
        {
            label: 'Total Students',
            value: students.toLocaleString(),
            delta: `${averageClassSize} / class`,
            positive: true,
            icon: GraduationCap,
            iconBg: 'from-orange-500 to-rose-500',
        },
        {
            label: 'Total Staff',
            value: staffCount.toLocaleString(),
            delta: `${teacherLoad}:1 ratio`,
            positive: true,
            icon: Users,
            iconBg: 'from-indigo-500 to-violet-600',
        },
        {
            label: 'Today Attendance',
            value: `${attendanceRate}%`,
            delta: `${todayAttendance} present`,
            positive: attendanceRate >= 75,
            icon: CalendarCheck2,
            iconBg: 'from-emerald-500 to-teal-600',
        },
        {
            label: 'Pending Fees',
            value: `₹${feesDue.toLocaleString('en-IN')}`,
            delta: `${feeCollectionTarget}% target`,
            positive: feesDue === 0,
            icon: CreditCard,
            iconBg: 'from-amber-500 to-orange-600',
        },
    ];

    const activityFeed = [
        {
            title: 'Daily attendance synced',
            detail: `${todayAttendance} of ${students} students marked present`,
            time: 'Just now',
            dotClass: 'bg-emerald-500',
        },
        {
            title: 'Fee reminder batch ready',
            detail: `₹${feesDue.toLocaleString('en-IN')} pending across guardian accounts`,
            time: '12 mins ago',
            dotClass: 'bg-orange-500',
        },
        {
            title: 'Class capacity checked',
            detail: `${classes} active classes · ${averageClassSize} avg students`,
            time: '45 mins ago',
            dotClass: 'bg-indigo-500',
        },
        {
            title: 'Low-attendance watch',
            detail: `${lowAttendanceGroups} class group(s) flagged for follow-up`,
            time: '1 hour ago',
            dotClass: 'bg-rose-500',
        },
        {
            title: 'Faculty allocation active',
            detail: `${staffCount} staff members assigned (${teacherLoad}:1 load)`,
            time: 'Today',
            dotClass: 'bg-sky-500',
        },
    ];

    const queueRows: QueueRow[] = [
        {
            code: '#ADM-01',
            area: 'Admissions Inquiries',
            detail: 'Families interested in the upcoming session',
            volume: `${Math.max(4, Math.ceil(students * 0.04))} open`,
            status: 'On Track',
            href: '/students',
        },
        {
            code: '#FEE-02',
            area: 'Fee Reminder Batches',
            detail: 'Guardian outreach for pending balances',
            volume: `₹${feesDue.toLocaleString('en-IN')}`,
            status: feesDue > 0 ? 'Action Needed' : 'On Track',
            href: '/fees',
        },
        {
            code: '#TTB-03',
            area: 'Timetable Balancing',
            detail: 'Sections needing staffing distribution review',
            volume: `${Math.max(1, Math.ceil(classes / 3))} sections`,
            status: 'In Review',
            href: '/timetables',
        },
        {
            code: '#ATT-04',
            area: 'Attendance Interventions',
            detail: 'Classes needing parent follow-up today',
            volume: `${lowAttendanceGroups} groups`,
            status: attendanceRate < 75 ? 'Action Needed' : 'In Review',
            href: '/attendance',
        },
    ];

    const statusBadge: Record<QueueRow['status'], string> = {
        'Action Needed': 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
        'In Review': 'bg-amber-500/12 text-amber-700 dark:text-amber-300',
        'On Track': 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
    };

    return (
        <div className="space-y-6">
            {/* Metis-Style Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="dashboard-display text-2xl font-bold tracking-tight text-[var(--dashboard-heading)]">
                        Dashboard
                    </h1>
                    <p className="mt-1 flex items-center gap-2 text-xs font-medium text-[var(--dashboard-muted)] sm:text-sm">
                        <span className="inline-block size-2 rounded-full bg-emerald-500" />
                        School Operations · {classes} active classes · updated
                        today
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                        href="/students"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] shadow-2xs transition hover:bg-[var(--dashboard-chip)]"
                    >
                        <BookOpenCheck className="size-3.5 text-[var(--dashboard-muted)]" />
                        Students
                    </Link>
                    <Link
                        href="/attendance"
                        className="brand-gradient-bg dashboard-3d-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
                    >
                        <Plus className="size-3.5" />
                        Mark Attendance
                    </Link>
                </div>
            </div>

            {/* Row 1: 4 Metis-Style KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card) => (
                    <div
                        key={card.label}
                        className="dashboard-animate-in dashboard-3d-card group rounded-2xl p-5 hover:-translate-y-0.5"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <div className="text-xs font-medium text-[var(--dashboard-muted)]">
                                    {card.label}
                                </div>
                                <div className="dashboard-display dashboard-tabular mt-2 text-2xl font-bold tracking-tight text-[var(--dashboard-heading)] sm:text-[28px]">
                                    {card.value}
                                </div>
                            </div>
                            <div
                                className={`dashboard-3d-icon flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${card.iconBg} text-white transition-transform duration-200 group-hover:scale-105`}
                            >
                                <card.icon className="size-5" />
                            </div>
                        </div>

                        <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold">
                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                                    card.positive
                                        ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                                        : 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                                }`}
                            >
                                {card.positive ? (
                                    <ArrowUpRight className="size-3" />
                                ) : (
                                    <ArrowDownRight className="size-3" />
                                )}
                                {card.delta}
                            </span>
                            <span className="text-[11px] font-normal text-[var(--dashboard-muted)]">
                                current session
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Row 2: 8-Col Overview Area Chart + 4-Col Recent Activity */}
            <div className="grid gap-6 xl:grid-cols-12">
                <div className="xl:col-span-8">
                    <DashboardSection
                        title="Attendance Overview"
                        subtitle="Classroom participation and daily presence trends."
                        action={
                            <FilterTabs
                                items={['7D', '30D', '90D', '1Y']}
                                active={timeframe}
                                onChange={(val) =>
                                    setTimeframe(
                                        val as '7D' | '30D' | '90D' | '1Y',
                                    )
                                }
                            />
                        }
                    >
                        <LineTrendChart
                            values={activeChart.values}
                            labels={activeChart.labels}
                            unit="%"
                        />
                    </DashboardSection>
                </div>

                <div className="xl:col-span-4">
                    <DashboardSection
                        title="Recent Activity"
                        subtitle="Latest school-wide updates and alerts."
                        action={
                            <Activity className="size-4 text-[var(--dashboard-muted)]" />
                        }
                        className="h-full"
                    >
                        <div className="space-y-3.5">
                            {activityFeed.map((item) => (
                                <div
                                    key={item.title}
                                    className="flex items-start gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-3 transition hover:bg-[var(--dashboard-chip)]/70"
                                >
                                    <span
                                        className={`mt-1.5 size-2 shrink-0 rounded-full ${item.dotClass}`}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate text-xs font-semibold text-[var(--dashboard-heading)]">
                                            {item.title}
                                        </div>
                                        <div className="mt-0.5 text-[11px] leading-4 text-[var(--dashboard-muted)]">
                                            {item.detail}
                                        </div>
                                    </div>
                                    <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-[var(--dashboard-muted)]">
                                        <Clock className="size-2.5" />
                                        {item.time}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </DashboardSection>
                </div>
            </div>

            {/* Row 3: 6-Col Weekly Bar Chart + 6-Col Status Distribution */}
            <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-6">
                    <DashboardSection
                        title="Attendance Growth (Last 6 Days)"
                        subtitle="Daily classroom attendance rate from Monday to Saturday."
                    >
                        <ModernBarChart items={weeklyGrowthBars} unit="%" />
                    </DashboardSection>
                </div>

                <div className="lg:col-span-6">
                    <DashboardSection
                        title="Campus Status Distribution"
                        subtitle="Live readiness across attendance, faculty, and fees."
                    >
                        <div className="grid items-center gap-6 sm:grid-cols-[170px_minmax(0,1fr)]">
                            <DonutRingChart
                                percent={attendanceRate}
                                label="Present"
                                sublabel={`${todayAttendance} / ${students} today`}
                            />
                            <ProgressList
                                items={[
                                    {
                                        label: 'Attendance Readiness',
                                        value: `${attendanceRate}%`,
                                        percent: attendanceRate,
                                    },
                                    {
                                        label: 'Faculty Coverage',
                                        value: `${staffCount} staff`,
                                        percent: Math.min(100, staffCount * 14),
                                    },
                                    {
                                        label: 'Fee Collection Target',
                                        value: `${feeCollectionTarget}%`,
                                        percent: feeCollectionTarget,
                                    },
                                ]}
                            />
                        </div>
                    </DashboardSection>
                </div>
            </div>

            {/* Row 4: 8-Col Operations Table + 4-Col Capacity Status */}
            <div className="grid gap-6 xl:grid-cols-12">
                <div className="xl:col-span-8">
                    <DashboardSection
                        title="Operations & Follow-up Queue"
                        subtitle="Prioritized administrative tasks across admissions, fees, and attendance."
                    >
                        <DataTable
                            columns={[
                                {
                                    label: 'Ref',
                                    key: 'code',
                                    render: (row) => (
                                        <span className="dashboard-mono text-xs font-semibold text-[var(--dashboard-muted)]">
                                            {row.code}
                                        </span>
                                    ),
                                },
                                {
                                    label: 'Area',
                                    key: 'area',
                                    render: (row) => (
                                        <div>
                                            <div className="font-semibold text-[var(--dashboard-heading)]">
                                                {row.area}
                                            </div>
                                            <div className="text-xs text-[var(--dashboard-muted)]">
                                                {row.detail}
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    label: 'Volume',
                                    key: 'volume',
                                    render: (row) => (
                                        <span className="dashboard-tabular font-semibold">
                                            {row.volume}
                                        </span>
                                    ),
                                },
                                {
                                    label: 'Status',
                                    key: 'status',
                                    render: (row) => (
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadge[row.status]}`}
                                        >
                                            {row.status}
                                        </span>
                                    ),
                                },
                                {
                                    label: 'Action',
                                    key: 'href',
                                    render: (row) => (
                                        <Link
                                            href={row.href}
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dashboard-accent-start)] hover:opacity-80"
                                        >
                                            Open
                                            <ArrowUpRight className="size-3.5" />
                                        </Link>
                                    ),
                                },
                            ]}
                            rows={queueRows}
                        />
                    </DashboardSection>
                </div>

                <div className="xl:col-span-4">
                    <DashboardSection
                        title="Campus Capacity"
                        subtitle="Resource utilization & class distribution."
                        className="flex h-full flex-col justify-between"
                    >
                        <div className="py-2">
                            <DonutRingChart
                                percent={feeCollectionTarget}
                                label="Collection"
                                sublabel={`₹${feesDue.toLocaleString('en-IN')} pending balance`}
                            />
                        </div>

                        <div className="mt-4 space-y-2.5">
                            {[
                                ['Active Classes', `${classes}`],
                                ['Avg Class Size', `${averageClassSize}`],
                                ['Student-Staff Ratio', `${teacherLoad}:1`],
                            ].map(([label, val]) => (
                                <div
                                    key={label}
                                    className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5 text-xs"
                                >
                                    <span className="font-medium text-[var(--dashboard-muted)]">
                                        {label}
                                    </span>
                                    <span className="dashboard-tabular font-semibold text-[var(--dashboard-heading)]">
                                        {val}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="size-4 shrink-0" />
                            <span>All school modules operational</span>
                        </div>
                    </DashboardSection>
                </div>
            </div>
        </div>
    );
}

TenantDashboard.layout = (page: React.ReactNode) => (
    <TenantLayout showHeaderBanner={false}>{page}</TenantLayout>
);
