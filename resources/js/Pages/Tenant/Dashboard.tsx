import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    BookOpenCheck,
    CalendarCheck2,
    CreditCard,
    GraduationCap,
    Sparkles,
    Users,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    DataList,
    DonutRingChart,
    FilterTabs,
    LineTrendChart,
    MetricCard,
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
    area: string;
    detail: string;
    volume: string;
    priority: 'High' | 'Medium' | 'Normal';
    href: string;
};

export default function TenantDashboard({
    students,
    staffCount,
    classes,
    todayAttendance,
    feesDue,
}: TenantDashboardProps) {
    const [period, setPeriod] = React.useState<'Day' | 'Week' | 'Month'>(
        'Week',
    );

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

    const chartDataByPeriod: Record<
        'Day' | 'Week' | 'Month',
        { values: number[]; labels: string[] }
    > = {
        Day: {
            values: [
                Math.max(40, attendanceRate - 12),
                Math.max(52, attendanceRate - 4),
                Math.max(58, attendanceRate + 1),
                Math.max(60, attendanceRate + 3),
                Math.max(55, attendanceRate),
            ],
            labels: ['08:00', '10:00', '12:00', '14:00', '16:00'],
        },
        Week: {
            values: [
                Math.max(45, attendanceRate - 14),
                Math.max(55, attendanceRate - 6),
                Math.max(52, attendanceRate - 9),
                Math.max(63, attendanceRate + 2),
                Math.max(58, attendanceRate - 4),
                Math.max(60, attendanceRate),
            ],
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        },
        Month: {
            values: [
                Math.max(48, attendanceRate - 10),
                Math.max(56, attendanceRate - 5),
                Math.max(61, attendanceRate + 1),
                Math.max(59, attendanceRate - 2),
            ],
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        },
    };

    const activeChart = chartDataByPeriod[period];
    const peakValue = Math.max(...activeChart.values, 0);
    const avgValue = Math.round(
        activeChart.values.reduce((acc, v) => acc + v, 0) /
            Math.max(activeChart.values.length, 1),
    );

    const weeklyBarItems = [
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

    const queueRows: QueueRow[] = [
        {
            area: 'Admissions Inquiries',
            detail: 'Families interested in the upcoming academic session',
            volume: `${Math.max(4, Math.ceil(students * 0.04))} open`,
            priority: 'Normal',
            href: '/students',
        },
        {
            area: 'Fee Reminder Batches',
            detail: 'Grouped guardian outreach to keep collection on schedule',
            volume: `${Math.max(2, Math.ceil(feesDue / 5000))} batches`,
            priority: feesDue > 0 ? 'High' : 'Normal',
            href: '/fees',
        },
        {
            area: 'Timetable Balancing',
            detail: 'Sections needing staffing or class distribution review',
            volume: `${Math.max(1, Math.ceil(classes / 3))} sections`,
            priority: 'Medium',
            href: '/timetables',
        },
        {
            area: 'Attendance Interventions',
            detail: 'Classes needing additional guardian follow-up today',
            volume: `${lowAttendanceGroups} groups`,
            priority: attendanceRate < 75 ? 'High' : 'Medium',
            href: '/attendance',
        },
    ];

    const priorityTone: Record<QueueRow['priority'], string> = {
        High: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
        Medium: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        Normal: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    };

    return (
        <div className="space-y-6">
            {/* Editorial Top Header */}
            <section className="dashboard-animate-in relative overflow-hidden rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-5 shadow-[var(--dashboard-shadow)] sm:p-6">
                <div className="pointer-events-none absolute -top-24 -right-20 h-60 w-60 rounded-full bg-[var(--dashboard-brand-soft)] blur-3xl" />
                <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[var(--dashboard-muted)] uppercase">
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                            <Sparkles className="size-3 text-[var(--dashboard-accent-start)]" />
                            Live School Overview
                        </div>
                        <h1 className="dashboard-display mt-3 text-2xl font-semibold tracking-tight text-[var(--dashboard-heading)] sm:text-3xl">
                            School Operations Command Center
                        </h1>
                        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                            Monitor daily attendance, faculty ratios, classroom
                            capacity, and pending fee collections in real time.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/attendance"
                                className="brand-gradient-bg inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                            >
                                Mark Attendance
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                            <Link
                                href="/students"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-2.5 text-xs font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]"
                            >
                                Students
                            </Link>
                            <Link
                                href="/fees"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-2.5 text-xs font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]"
                            >
                                Fee Ledger
                            </Link>
                        </div>
                    </div>

                    <div className="group relative hidden overflow-hidden rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] lg:block">
                        <img
                            src="/images/dashboard/admin-campus-art.jpg"
                            alt="School command center visual"
                            className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 rounded-xl border border-white/20 bg-black/35 px-3 py-2 text-white backdrop-blur-md">
                            <span className="text-[11px] font-semibold tracking-wide">
                                Campus Pulse
                            </span>
                            <span className="dashboard-mono text-[11px] font-semibold text-emerald-300">
                                {attendanceRate}% active
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4 Bento KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Active Students"
                    value={students.toLocaleString()}
                    helper="Enrolled learners in the current session."
                    trend="Enrollment healthy"
                    sparkValues={[72, 78, 76, 84, 88, 92]}
                    icon={GraduationCap}
                />
                <MetricCard
                    label="Faculty & Staff"
                    value={staffCount.toLocaleString()}
                    helper="Teaching and administrative staff."
                    trend={`${teacherLoad}:1 student-staff ratio`}
                    sparkValues={[40, 46, 44, 50, 54, 57]}
                    icon={Users}
                />
                <MetricCard
                    label="Active Classes"
                    value={classes.toLocaleString()}
                    helper="Classrooms running in current flow."
                    trend={`${averageClassSize} avg learners/class`}
                    sparkValues={[34, 39, 42, 45, 48, 50]}
                    icon={BookOpenCheck}
                />
                <MetricCard
                    label="Pending Fees"
                    value={`$${feesDue.toLocaleString()}`}
                    helper="Outstanding balance across students."
                    trend={`${feeCollectionTarget}% collection target`}
                    sparkValues={[
                        65,
                        58,
                        52,
                        48,
                        44,
                        Math.max(20, 100 - feeCollectionTarget),
                    ]}
                    icon={CreditCard}
                />
            </div>

            {/* 12-Col Analytics Row */}
            <div className="grid gap-6 xl:grid-cols-12">
                <div className="xl:col-span-8">
                    <DashboardSection
                        title="Attendance Rhythm"
                        subtitle="Interactive participation curve across the selected timeframe."
                        action={
                            <FilterTabs
                                items={['Day', 'Week', 'Month']}
                                active={period}
                                onChange={(val) =>
                                    setPeriod(val as 'Day' | 'Week' | 'Month')
                                }
                            />
                        }
                    >
                        <div className="mb-4 grid grid-cols-3 gap-3">
                            {[
                                {
                                    label: 'Present Today',
                                    val: `${todayAttendance}`,
                                },
                                { label: 'Period Peak', val: `${peakValue}%` },
                                { label: 'Period Avg', val: `${avgValue}%` },
                            ].map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5"
                                >
                                    <div className="text-[10px] font-semibold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                        {stat.label}
                                    </div>
                                    <div className="dashboard-display dashboard-tabular mt-0.5 text-lg font-semibold text-[var(--dashboard-heading)]">
                                        {stat.val}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <LineTrendChart
                            values={activeChart.values}
                            labels={activeChart.labels}
                            unit="%"
                        />
                    </DashboardSection>
                </div>

                <div className="xl:col-span-4">
                    <DashboardSection
                        title="Campus Readiness"
                        subtitle="Today's live attendance & operational health."
                        className="flex h-full flex-col justify-between"
                    >
                        <div className="py-2">
                            <DonutRingChart
                                percent={attendanceRate}
                                label="Present"
                                sublabel={`${todayAttendance} of ${students} students marked today`}
                            />
                        </div>

                        <div className="mt-5">
                            <ProgressList
                                items={[
                                    {
                                        label: 'Attendance readiness',
                                        value: `${attendanceRate}%`,
                                        percent: attendanceRate,
                                    },
                                    {
                                        label: 'Faculty coverage',
                                        value: `${staffCount} staff`,
                                        percent: Math.min(100, staffCount * 14),
                                    },
                                    {
                                        label: 'Fee collection target',
                                        value: `${feeCollectionTarget}%`,
                                        percent: feeCollectionTarget,
                                    },
                                ]}
                            />
                        </div>
                    </DashboardSection>
                </div>
            </div>

            {/* 12-Col Secondary Graph & Office Updates */}
            <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-6">
                    <DashboardSection
                        title="Weekly Classroom Participation"
                        subtitle="Daily attendance distribution from Monday to Saturday."
                        action={
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-1 text-xs font-medium text-[var(--dashboard-muted)]">
                                <CalendarCheck2 className="size-3.5 text-[var(--dashboard-accent-start)]" />
                                This Week
                            </span>
                        }
                    >
                        <ModernBarChart items={weeklyBarItems} unit="%" />
                    </DashboardSection>
                </div>

                <div className="lg:col-span-6">
                    <DashboardSection
                        title="Office Updates"
                        subtitle="Key administrative follow-ups and live status."
                    >
                        <DataList
                            items={[
                                {
                                    title: 'Fee follow-up',
                                    subtitle:
                                        'Guardians with pending balances needing reminders',
                                    value: `$${feesDue.toLocaleString()}`,
                                    avatars: ['RA', 'SM', 'KP'],
                                },
                                {
                                    title: 'Attendance review',
                                    subtitle: `${todayAttendance} students present for classroom review`,
                                    value: `${attendanceRate}%`,
                                    avatars: ['AN', 'TK', 'MR'],
                                },
                                {
                                    title: 'Faculty balancing',
                                    subtitle:
                                        'Sections that may need timetable support',
                                    value: `${lowAttendanceGroups}`,
                                    avatars: ['DS', 'PL'],
                                },
                                {
                                    title: 'Admissions visibility',
                                    subtitle:
                                        'Website highlights and announcements status',
                                    value: 'Active',
                                    avatars: ['AD'],
                                },
                            ]}
                        />
                    </DashboardSection>
                </div>
            </div>

            {/* Full-Width Operations Table */}
            <DashboardSection
                title="Front Desk & Operations Queue"
                subtitle="Day-to-day administrative items prioritized for consistent follow-up."
            >
                <DataTable
                    columns={[
                        {
                            label: 'Operational Area',
                            key: 'area',
                            render: (row) => (
                                <div>
                                    <div className="font-semibold text-[var(--dashboard-heading)]">
                                        {row.area}
                                    </div>
                                    <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                                        {row.detail}
                                    </div>
                                </div>
                            ),
                        },
                        {
                            label: 'Volume',
                            key: 'volume',
                            render: (row) => (
                                <span className="dashboard-tabular font-medium">
                                    {row.volume}
                                </span>
                            ),
                        },
                        {
                            label: 'Priority',
                            key: 'priority',
                            render: (row) => (
                                <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${priorityTone[row.priority]}`}
                                >
                                    {row.priority}
                                </span>
                            ),
                        },
                        {
                            label: 'Action',
                            key: 'href',
                            render: (row) => (
                                <Link
                                    href={row.href}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dashboard-accent-start)] transition hover:opacity-80"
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
    );
}

TenantDashboard.layout = (page: React.ReactNode) => (
    <TenantLayout showHeaderBanner={false}>{page}</TenantLayout>
);
