import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Award,
    BookOpenCheck,
    CalendarCheck2,
    CheckCircle2,
    Clock,
    CreditCard,
    FileSpreadsheet,
    GraduationCap,
    IndianRupee,
    Megaphone,
    Plus,
    Search,
    Sparkles,
    TrendingUp,
    Wallet,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    DualSeriesAreaChart,
    FilterTabs,
    ProgressList,
    SegmentedDonutChart,
    StackedBarReportChart,
} from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type AttendanceTrendPoint = {
    label: string;
    present: number;
    absent: number;
    rate: number;
};

type FeeMonthlyPoint = {
    month: string;
    collected: number;
    pending: number;
};

type FeeStatusItem = {
    status: string;
    label: string;
    count: number;
    amount: number;
    color: string;
};

type PaymentMethodItem = {
    method: string;
    count: number;
    amount: number;
};

type GenderItem = {
    label: string;
    count: number;
    percent: number;
    color: string;
};

type ClassReportRow = {
    id: number;
    name: string;
    studentsCount: number;
    boys: number;
    girls: number;
    todayPresent: number;
    todayMarked: number;
    attendanceRate: number;
    pendingFees: number;
    classTeacher: string;
};

type UpcomingExamItem = {
    id: number;
    name: string;
    type: string;
    className: string;
    subjectName: string;
    date: string;
    maxScore: number;
};

type AnnouncementItem = {
    id: number;
    title: string;
    channel: string;
    audience: string;
    recipientCount: number;
    status: string;
    createdAt: string;
};

type TenantDashboardProps = {
    students: number;
    staffCount: number;
    classes: number;
    todayAttendance: number;
    feesDue: number;
    overview: {
        sessionName: string;
        newAdmissionsThisMonth: number;
        todayPresent: number;
        todayLate: number;
        todayAbsent: number;
        todayMarked: number;
        todayUnmarked: number;
        attendanceRate: number;
        assignedClassTeachers: number;
        feesTotalBilled: number;
        feesCollected: number;
        feesCollectedThisMonth: number;
        feesOverdueCount: number;
        feesOverdueAmount: number;
        collectionRate: number;
    };
    attendanceTrend: Record<
        '7D' | '30D' | '90D' | '1Y',
        AttendanceTrendPoint[]
    >;
    feeMonthlyReport: FeeMonthlyPoint[];
    feeStatusBreakdown: FeeStatusItem[];
    paymentMethodBreakdown: PaymentMethodItem[];
    genderBreakdown: GenderItem[];
    classReport: ClassReportRow[];
    upcomingExams: UpcomingExamItem[];
    recentAnnouncements: AnnouncementItem[];
};

const formatInr = (amount: number) =>
    `₹${Math.round(amount).toLocaleString('en-IN')}`;

const formatCompactInr = (amount: number) => {
    if (amount >= 10000000) {
        return `₹${(amount / 10000000).toFixed(2)}Cr`;
    }

    if (amount >= 100000) {
        return `₹${(amount / 100000).toFixed(2)}L`;
    }

    if (amount >= 1000) {
        return `₹${(amount / 1000).toFixed(1)}k`;
    }

    return formatInr(amount);
};

export default function TenantDashboard({
    students,
    staffCount,
    classes,
    todayAttendance,
    feesDue,
    overview,
    attendanceTrend,
    feeMonthlyReport,
    feeStatusBreakdown,
    paymentMethodBreakdown,
    genderBreakdown,
    classReport,
    upcomingExams,
    recentAnnouncements,
}: TenantDashboardProps) {
    const [timeframe, setTimeframe] = React.useState<
        '7D' | '30D' | '90D' | '1Y'
    >('7D');
    const [attendanceChartMode, setAttendanceChartMode] = React.useState<
        'Rate %' | 'Headcount'
    >('Rate %');
    const [classSearch, setClassSearch] = React.useState('');

    const teacherLoad =
        staffCount > 0 ? Math.round(students / staffCount) : students;
    const averageClassSize =
        classes > 0 ? Math.round(students / classes) : students;
    const classTeacherCoverage =
        classes > 0
            ? Math.round((overview.assignedClassTeachers / classes) * 100)
            : 0;

    const activeTrend = React.useMemo(
        () => attendanceTrend[timeframe] ?? [],
        [attendanceTrend, timeframe],
    );
    const avgTrendRate = React.useMemo(() => {
        const nonZero = activeTrend.filter((d) => d.present + d.absent > 0);

        if (nonZero.length === 0) {
            return overview.attendanceRate;
        }

        const sum = nonZero.reduce((acc, d) => acc + d.rate, 0);

        return Math.round((sum / nonZero.length) * 10) / 10;
    }, [activeTrend, overview.attendanceRate]);

    const filteredClasses = React.useMemo(() => {
        const q = classSearch.trim().toLowerCase();

        if (!q) {
            return classReport;
        }

        return classReport.filter(
            (row) =>
                row.name.toLowerCase().includes(q) ||
                row.classTeacher.toLowerCase().includes(q),
        );
    }, [classReport, classSearch]);

    const topClassesChartData = React.useMemo(
        () =>
            classReport.slice(0, 8).map((c) => ({
                name: c.name,
                boys: c.boys,
                girls: c.girls,
            })),
        [classReport],
    );

    const todayAttendanceSegments = [
        {
            label: 'Present',
            value: overview.todayPresent,
            color: '#10b981',
        },
        {
            label: 'Late',
            value: overview.todayLate,
            color: '#f59e0b',
        },
        {
            label: 'Absent',
            value: overview.todayAbsent,
            color: '#f43f5e',
        },
        {
            label: 'Unmarked',
            value: overview.todayUnmarked,
            color: '#94a3b8',
        },
    ];

    const feeStatusSegments = feeStatusBreakdown.map((item) => ({
        label: item.label,
        value: item.amount > 0 ? item.amount : item.count,
        color: item.color,
    }));

    const statCards = [
        {
            label: 'Total Students',
            value: students.toLocaleString('en-IN'),
            badge:
                overview.newAdmissionsThisMonth > 0
                    ? `+${overview.newAdmissionsThisMonth} this month`
                    : `${classes} active classes`,
            positive: true,
            subtext: `${averageClassSize} avg per class · ${staffCount} staff`,
            icon: GraduationCap,
            iconBg: 'from-indigo-500 via-violet-500 to-purple-600',
            accentBorder: 'from-indigo-500/70 via-violet-500/70 to-transparent',
        },
        {
            label: "Today's Attendance",
            value: `${overview.attendanceRate}%`,
            badge: `${todayAttendance} present`,
            positive: overview.attendanceRate >= 75,
            subtext:
                overview.todayMarked > 0
                    ? `${overview.todayAbsent} absent · ${overview.todayUnmarked} unmarked`
                    : 'No attendance marked yet today',
            icon: CalendarCheck2,
            iconBg: 'from-emerald-500 to-teal-600',
            accentBorder: 'from-emerald-500/70 via-teal-500/70 to-transparent',
        },
        {
            label: 'Fee Collection',
            value: formatCompactInr(overview.feesCollected),
            badge: `${overview.collectionRate}% collected`,
            positive: overview.collectionRate >= 60,
            subtext: `${formatInr(overview.feesCollectedThisMonth)} collected this month`,
            icon: IndianRupee,
            iconBg: 'from-sky-500 to-blue-600',
            accentBorder: 'from-sky-500/70 via-blue-500/70 to-transparent',
        },
        {
            label: 'Pending & Overdue',
            value: formatCompactInr(feesDue),
            badge:
                overview.feesOverdueCount > 0
                    ? `${overview.feesOverdueCount} overdue`
                    : 'On schedule',
            positive: overview.feesOverdueCount === 0,
            subtext:
                overview.feesOverdueAmount > 0
                    ? `${formatInr(overview.feesOverdueAmount)} past due date`
                    : `Teacher ratio ${teacherLoad}:1`,
            icon: Wallet,
            iconBg: 'from-amber-500 via-orange-500 to-rose-500',
            accentBorder: 'from-amber-500/70 via-rose-500/70 to-transparent',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Executive Header */}
            <div className="dashboard-animate-in dashboard-3d-card relative overflow-hidden rounded-2xl p-5 sm:p-6">
                <div className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-gradient-to-br from-[var(--dashboard-accent-start)]/15 via-[var(--dashboard-accent-mid)]/10 to-transparent blur-2xl" />
                <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                                Live Campus Pulse
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dashboard-muted)]">
                                <Sparkles className="size-3 text-[var(--dashboard-accent-start)]" />
                                {overview.sessionName}
                            </span>
                        </div>
                        <h1 className="dashboard-display mt-2.5 text-2xl font-bold tracking-tight text-[var(--dashboard-heading)] sm:text-[28px]">
                            School Executive Dashboard
                        </h1>
                        <p className="mt-1 text-xs font-medium text-[var(--dashboard-muted)] sm:text-sm">
                            Real-time insights across{' '}
                            {students.toLocaleString('en-IN')} students,{' '}
                            {staffCount} staff members, and {classes} classes.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/students"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/80 px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]"
                        >
                            <BookOpenCheck className="size-3.5 text-[var(--dashboard-muted)]" />
                            Students
                        </Link>
                        <Link
                            href="/fees"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/80 px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]"
                        >
                            <CreditCard className="size-3.5 text-[var(--dashboard-muted)]" />
                            Fee Ledger
                        </Link>
                        <Link
                            href="/announcements"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/80 px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]"
                        >
                            <Megaphone className="size-3.5 text-[var(--dashboard-muted)]" />
                            Notice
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
            </div>

            {/* Row 1: 4 Executive KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card) => (
                    <div
                        key={card.label}
                        className="dashboard-animate-in dashboard-3d-card group relative overflow-hidden rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5"
                    >
                        <div
                            className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${card.accentBorder}`}
                        />
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <div className="text-xs font-semibold tracking-wide text-[var(--dashboard-muted)] uppercase">
                                    {card.label}
                                </div>
                                <div className="dashboard-display dashboard-tabular mt-2 text-2xl font-bold tracking-tight text-[var(--dashboard-heading)] sm:text-[30px]">
                                    {card.value}
                                </div>
                            </div>
                            <div
                                className={`dashboard-3d-icon flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${card.iconBg} text-white transition-transform duration-200 group-hover:scale-105`}
                            >
                                <card.icon className="size-5" />
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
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
                                {card.badge}
                            </span>
                            <span className="truncate text-[11px] font-medium text-[var(--dashboard-muted)]">
                                {card.subtext}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Row 2: Attendance Trend Analytics (8 cols) + Today's Pulse & Demographics (4 cols) */}
            <div className="grid gap-6 xl:grid-cols-12">
                <div className="xl:col-span-8">
                    <DashboardSection
                        title="Attendance & Participation Analytics"
                        subtitle="Historical daily and monthly student presence across the active session."
                        action={
                            <div className="flex flex-wrap items-center gap-2">
                                <FilterTabs
                                    items={['Rate %', 'Headcount']}
                                    active={attendanceChartMode}
                                    onChange={(val) =>
                                        setAttendanceChartMode(
                                            val as 'Rate %' | 'Headcount',
                                        )
                                    }
                                />
                                <FilterTabs
                                    items={['7D', '30D', '90D', '1Y']}
                                    active={timeframe}
                                    onChange={(val) =>
                                        setTimeframe(
                                            val as '7D' | '30D' | '90D' | '1Y',
                                        )
                                    }
                                />
                            </div>
                        }
                    >
                        <div className="mb-4 grid grid-cols-3 gap-3">
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5">
                                <div className="text-[11px] font-medium text-[var(--dashboard-muted)]">
                                    Period Avg Rate
                                </div>
                                <div className="dashboard-display dashboard-tabular mt-0.5 text-lg font-bold text-[var(--dashboard-heading)]">
                                    {avgTrendRate}%
                                </div>
                            </div>
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5">
                                <div className="text-[11px] font-medium text-[var(--dashboard-muted)]">
                                    Present Today
                                </div>
                                <div className="dashboard-display dashboard-tabular mt-0.5 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                    {todayAttendance}
                                </div>
                            </div>
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5">
                                <div className="text-[11px] font-medium text-[var(--dashboard-muted)]">
                                    Absent Today
                                </div>
                                <div className="dashboard-display dashboard-tabular mt-0.5 text-lg font-bold text-rose-600 dark:text-rose-400">
                                    {overview.todayAbsent}
                                </div>
                            </div>
                        </div>

                        {attendanceChartMode === 'Rate %' ? (
                            <DualSeriesAreaChart
                                data={activeTrend}
                                primaryKey="rate"
                                primaryLabel="Attendance Rate"
                                primaryColor="#6366f1"
                                unit="%"
                            />
                        ) : (
                            <DualSeriesAreaChart
                                data={activeTrend}
                                primaryKey="present"
                                primaryLabel="Present"
                                secondaryKey="absent"
                                secondaryLabel="Absent"
                                primaryColor="#10b981"
                                secondaryColor="#f43f5e"
                            />
                        )}
                    </DashboardSection>
                </div>

                <div className="xl:col-span-4">
                    <DashboardSection
                        title="Today's Campus Pulse"
                        subtitle="Live attendance split and student demographics."
                        className="flex h-full flex-col justify-between"
                    >
                        <div className="flex flex-col items-center gap-4 sm:flex-row xl:flex-col">
                            <SegmentedDonutChart
                                segments={todayAttendanceSegments}
                                centerValue={`${overview.attendanceRate}%`}
                                centerLabel="Present"
                                size={156}
                            />
                            <div className="grid w-full grid-cols-2 gap-2">
                                {todayAttendanceSegments.map((seg) => (
                                    <div
                                        key={seg.label}
                                        className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3 py-2 text-xs"
                                    >
                                        <span className="flex items-center gap-1.5 font-medium text-[var(--dashboard-muted)]">
                                            <span
                                                className="size-2 rounded-full"
                                                style={{
                                                    backgroundColor: seg.color,
                                                }}
                                            />
                                            {seg.label}
                                        </span>
                                        <span className="dashboard-tabular font-bold text-[var(--dashboard-heading)]">
                                            {seg.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 space-y-3 border-t border-[var(--dashboard-line)] pt-4">
                            <div className="flex items-center justify-between text-xs font-semibold text-[var(--dashboard-heading)]">
                                <span>Student Gender Mix</span>
                                <span className="dashboard-tabular text-[var(--dashboard-muted)]">
                                    {students} total
                                </span>
                            </div>
                            <div className="flex h-2.5 overflow-hidden rounded-full bg-[var(--dashboard-line)]">
                                {genderBreakdown.map((g) => (
                                    <div
                                        key={g.label}
                                        style={{
                                            width: `${g.percent}%`,
                                            backgroundColor: g.color,
                                        }}
                                        title={`${g.label}: ${g.count} (${g.percent}%)`}
                                    />
                                ))}
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[var(--dashboard-muted)]">
                                {genderBreakdown.map((g) => (
                                    <span
                                        key={g.label}
                                        className="flex items-center gap-1.5"
                                    >
                                        <span
                                            className="size-2 rounded-full"
                                            style={{ backgroundColor: g.color }}
                                        />
                                        {g.label}:{' '}
                                        <strong className="dashboard-tabular text-[var(--dashboard-heading)]">
                                            {g.count}
                                        </strong>{' '}
                                        ({g.percent}%)
                                    </span>
                                ))}
                            </div>

                            <div className="pt-1">
                                <ProgressList
                                    items={[
                                        {
                                            label: 'Class Teacher Coverage',
                                            value: `${overview.assignedClassTeachers} / ${classes} classes`,
                                            percent: classTeacherCoverage,
                                        },
                                    ]}
                                />
                            </div>
                        </div>
                    </DashboardSection>
                </div>
            </div>

            {/* Row 3: Financial Intelligence (7 cols) + Fee Status & Payment Methods (5 cols) */}
            <div className="grid gap-6 xl:grid-cols-12">
                <div className="xl:col-span-7">
                    <DashboardSection
                        title="Fee Collection & Revenue Report"
                        subtitle="6-month comparison of collected revenue versus pending balances."
                        action={
                            <Link
                                href="/fees"
                                className="inline-flex items-center gap-1 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1.5 text-xs font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-card)]"
                            >
                                Full Fee Report
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                        }
                    >
                        <div className="mb-4 grid grid-cols-3 gap-3">
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5">
                                <div className="text-[11px] font-medium text-[var(--dashboard-muted)]">
                                    Total Billed
                                </div>
                                <div className="dashboard-display dashboard-tabular mt-0.5 text-base font-bold text-[var(--dashboard-heading)] sm:text-lg">
                                    {formatCompactInr(overview.feesTotalBilled)}
                                </div>
                            </div>
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5">
                                <div className="text-[11px] font-medium text-[var(--dashboard-muted)]">
                                    Collected
                                </div>
                                <div className="dashboard-display dashboard-tabular mt-0.5 text-base font-bold text-emerald-600 sm:text-lg dark:text-emerald-400">
                                    {formatCompactInr(overview.feesCollected)}
                                </div>
                            </div>
                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5">
                                <div className="text-[11px] font-medium text-[var(--dashboard-muted)]">
                                    Pending Balance
                                </div>
                                <div className="dashboard-display dashboard-tabular mt-0.5 text-base font-bold text-amber-600 sm:text-lg dark:text-amber-400">
                                    {formatCompactInr(feesDue)}
                                </div>
                            </div>
                        </div>

                        <StackedBarReportChart
                            data={feeMonthlyReport}
                            xKey="month"
                            valuePrefix="₹"
                            bars={[
                                {
                                    key: 'collected',
                                    label: 'Collected',
                                    color: '#10b981',
                                },
                                {
                                    key: 'pending',
                                    label: 'Pending',
                                    color: '#f59e0b',
                                },
                            ]}
                        />
                    </DashboardSection>
                </div>

                <div className="xl:col-span-5">
                    <DashboardSection
                        title="Fee Status & Payment Channels"
                        subtitle="Invoice distribution and collection modes for the current session."
                        className="flex h-full flex-col justify-between"
                    >
                        <div className="flex flex-col items-center gap-5 sm:flex-row">
                            <SegmentedDonutChart
                                segments={feeStatusSegments}
                                centerValue={`${overview.collectionRate}%`}
                                centerLabel="Collected"
                                size={148}
                            />
                            <div className="w-full flex-1 space-y-2">
                                {feeStatusBreakdown.map((item) => (
                                    <div
                                        key={item.status}
                                        className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3 py-2 text-xs"
                                    >
                                        <span className="flex items-center gap-2 font-semibold text-[var(--dashboard-heading)]">
                                            <span
                                                className="size-2.5 rounded-full"
                                                style={{
                                                    backgroundColor: item.color,
                                                }}
                                            />
                                            {item.label}
                                            <span className="text-[11px] font-normal text-[var(--dashboard-muted)]">
                                                ({item.count})
                                            </span>
                                        </span>
                                        <span className="dashboard-tabular font-bold text-[var(--dashboard-heading)]">
                                            {formatCompactInr(item.amount)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-5 border-t border-[var(--dashboard-line)] pt-4">
                            <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-[var(--dashboard-heading)]">
                                <span>Collections by Payment Method</span>
                                <TrendingUp className="size-3.5 text-[var(--dashboard-muted)]" />
                            </div>
                            {paymentMethodBreakdown.length > 0 ? (
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {paymentMethodBreakdown
                                        .slice(0, 6)
                                        .map((pm) => (
                                            <div
                                                key={pm.method}
                                                className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-3 py-2"
                                            >
                                                <div className="truncate text-[11px] font-medium text-[var(--dashboard-muted)]">
                                                    {pm.method}
                                                </div>
                                                <div className="dashboard-tabular mt-0.5 text-xs font-bold text-[var(--dashboard-heading)]">
                                                    {formatCompactInr(
                                                        pm.amount,
                                                    )}
                                                </div>
                                                <div className="text-[10px] text-[var(--dashboard-muted)]">
                                                    {pm.count} receipts
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-[var(--dashboard-line)] px-3 py-3 text-center text-xs text-[var(--dashboard-muted)]">
                                    No fee receipts recorded yet for this
                                    session.
                                </div>
                            )}
                        </div>
                    </DashboardSection>
                </div>
            </div>

            {/* Row 4: Class-Wise Strength Chart + Comprehensive Class Report Table */}
            <div className="grid gap-6 xl:grid-cols-12">
                <div className="xl:col-span-5">
                    <DashboardSection
                        title="Class-Wise Enrollment Split"
                        subtitle="Boys vs Girls distribution across top active classes."
                        action={
                            <Link
                                href="/classes"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dashboard-accent-start)] hover:opacity-80"
                            >
                                Manage Classes
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                        }
                        className="h-full"
                    >
                        {topClassesChartData.length > 0 ? (
                            <StackedBarReportChart
                                data={topClassesChartData}
                                xKey="name"
                                bars={[
                                    {
                                        key: 'boys',
                                        label: 'Boys',
                                        color: '#6366f1',
                                    },
                                    {
                                        key: 'girls',
                                        label: 'Girls',
                                        color: '#ec4899',
                                    },
                                ]}
                            />
                        ) : (
                            <div className="flex h-[250px] items-center justify-center rounded-xl border border-dashed border-[var(--dashboard-line)] text-xs text-[var(--dashboard-muted)]">
                                No classes configured yet.
                            </div>
                        )}
                    </DashboardSection>
                </div>

                <div className="xl:col-span-7">
                    <DashboardSection
                        title="Class-Wise Attendance & Fee Report"
                        subtitle="Live class strength, today's attendance percentage, and pending dues."
                        action={
                            <div className="relative w-full sm:w-56">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                                <input
                                    type="text"
                                    value={classSearch}
                                    onChange={(e) =>
                                        setClassSearch(e.target.value)
                                    }
                                    placeholder="Filter class or teacher..."
                                    className="w-full rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 py-1.5 pr-3 pl-8 text-xs text-[var(--dashboard-heading)] transition outline-none focus:border-[var(--dashboard-accent-start)]"
                                />
                            </div>
                        }
                    >
                        <DataTable
                            columns={[
                                {
                                    label: 'Class',
                                    key: 'name',
                                    render: (row) => (
                                        <div>
                                            <div className="font-semibold text-[var(--dashboard-heading)]">
                                                {row.name}
                                            </div>
                                            <div className="text-[11px] text-[var(--dashboard-muted)]">
                                                {row.classTeacher}
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    label: 'Strength',
                                    key: 'studentsCount',
                                    render: (row) => (
                                        <div>
                                            <div className="dashboard-tabular font-semibold text-[var(--dashboard-heading)]">
                                                {row.studentsCount}
                                            </div>
                                            <div className="text-[10px] text-[var(--dashboard-muted)]">
                                                {row.boys}B · {row.girls}G
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    label: 'Today Att.',
                                    key: 'attendanceRate',
                                    render: (row) => (
                                        <div className="min-w-[96px]">
                                            <div className="flex items-center justify-between text-[11px] font-semibold">
                                                <span className="dashboard-tabular text-[var(--dashboard-heading)]">
                                                    {row.todayMarked > 0
                                                        ? `${row.attendanceRate}%`
                                                        : '—'}
                                                </span>
                                                <span className="text-[10px] font-normal text-[var(--dashboard-muted)]">
                                                    {row.todayPresent}/
                                                    {row.todayMarked}
                                                </span>
                                            </div>
                                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--dashboard-line)]">
                                                <div
                                                    className="h-full rounded-full bg-emerald-500"
                                                    style={{
                                                        width: `${row.attendanceRate}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    label: 'Pending Fees',
                                    key: 'pendingFees',
                                    render: (row) => (
                                        <span
                                            className={`dashboard-tabular text-xs font-semibold ${
                                                row.pendingFees > 0
                                                    ? 'text-amber-600 dark:text-amber-400'
                                                    : 'text-emerald-600 dark:text-emerald-400'
                                            }`}
                                        >
                                            {row.pendingFees > 0
                                                ? formatInr(row.pendingFees)
                                                : 'Clear'}
                                        </span>
                                    ),
                                },
                            ]}
                            rows={filteredClasses}
                        />
                    </DashboardSection>
                </div>
            </div>

            {/* Row 5: Upcoming Exams + Announcements & Actionable Alerts */}
            <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-6">
                    <DashboardSection
                        title="Upcoming Exams & Assessments"
                        subtitle="Scheduled tests and evaluations across classes."
                        action={
                            <Link
                                href="/exams"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dashboard-accent-start)] hover:opacity-80"
                            >
                                Exam Schedule
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                        }
                        className="h-full"
                    >
                        {upcomingExams.length > 0 ? (
                            <div className="space-y-2.5">
                                {upcomingExams.map((exam) => (
                                    <div
                                        key={exam.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-3 transition hover:bg-[var(--dashboard-chip)]/75"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                                                <Award className="size-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="truncate text-xs font-semibold text-[var(--dashboard-heading)]">
                                                    {exam.name} ·{' '}
                                                    {exam.subjectName}
                                                </div>
                                                <div className="mt-0.5 text-[11px] text-[var(--dashboard-muted)]">
                                                    {exam.className} ·{' '}
                                                    {exam.type} · Max{' '}
                                                    {exam.maxScore}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--dashboard-heading)]">
                                            {exam.date}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--dashboard-line)] px-4 py-8 text-center">
                                <FileSpreadsheet className="size-7 text-[var(--dashboard-muted)]" />
                                <div className="mt-2 text-xs font-semibold text-[var(--dashboard-heading)]">
                                    No upcoming exams scheduled
                                </div>
                                <p className="mt-1 text-[11px] text-[var(--dashboard-muted)]">
                                    Create an exam schedule to track marks and
                                    assessments.
                                </p>
                            </div>
                        )}
                    </DashboardSection>
                </div>

                <div className="lg:col-span-6">
                    <DashboardSection
                        title="Announcements & Action Alerts"
                        subtitle="Recent broadcasts and items requiring administrative attention."
                        action={
                            <Link
                                href="/announcements"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dashboard-accent-start)] hover:opacity-80"
                            >
                                Broadcasts
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                        }
                        className="h-full"
                    >
                        <div className="space-y-2.5">
                            {overview.feesOverdueCount > 0 && (
                                <Link
                                    href="/fees"
                                    className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/8 px-4 py-2.5 text-xs transition hover:bg-rose-500/12"
                                >
                                    <div className="flex items-center gap-2.5 font-semibold text-rose-700 dark:text-rose-300">
                                        <AlertTriangle className="size-4 shrink-0" />
                                        <span>
                                            {overview.feesOverdueCount} overdue
                                            fee entries (
                                            {formatInr(
                                                overview.feesOverdueAmount,
                                            )}
                                            )
                                        </span>
                                    </div>
                                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                                        Review →
                                    </span>
                                </Link>
                            )}

                            {overview.todayUnmarked > 0 && (
                                <Link
                                    href="/attendance"
                                    className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-2.5 text-xs transition hover:bg-amber-500/12"
                                >
                                    <div className="flex items-center gap-2.5 font-semibold text-amber-800 dark:text-amber-300">
                                        <Clock className="size-4 shrink-0" />
                                        <span>
                                            {overview.todayUnmarked} students
                                            unmarked for today&apos;s attendance
                                        </span>
                                    </div>
                                    <span className="font-semibold text-amber-700 dark:text-amber-300">
                                        Mark →
                                    </span>
                                </Link>
                            )}

                            {recentAnnouncements.length > 0 ? (
                                recentAnnouncements.map((notice) => (
                                    <div
                                        key={notice.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-2.5"
                                    >
                                        <div className="min-w-0">
                                            <div className="truncate text-xs font-semibold text-[var(--dashboard-heading)]">
                                                {notice.title}
                                            </div>
                                            <div className="mt-0.5 text-[11px] text-[var(--dashboard-muted)]">
                                                {notice.channel} ·{' '}
                                                {notice.audience} ·{' '}
                                                {notice.recipientCount}{' '}
                                                recipients
                                            </div>
                                        </div>
                                        <span className="shrink-0 text-[10px] font-medium text-[var(--dashboard-muted)]">
                                            {notice.createdAt}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                    <CheckCircle2 className="size-4 shrink-0" />
                                    <span>
                                        No recent announcements. All campus
                                        modules are operational.
                                    </span>
                                </div>
                            )}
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
