import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    BookOpenCheck,
    CalendarCheck2,
    CheckCircle2,
    CreditCard,
    GraduationCap,
    School,
    Sparkles,
    Users,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    DataList,
    FilterTabs,
    LineTrendChart,
    MetricCard,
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
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.9fr)]">
                <section className="dashboard-animate-in relative overflow-hidden rounded-2xl border border-white/15 bg-[radial-gradient(circle_at_top_right,rgba(251,146,60,0.42),transparent_38%),radial-gradient(circle_at_bottom_left,rgba(236,72,153,0.28),transparent_42%),linear-gradient(135deg,#0f172a_0%,#311042_48%,#9a3412_100%)] p-6 text-white shadow-xl sm:p-7">
                    <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl" />
                    <div className="relative flex h-full flex-col justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-amber-200 uppercase backdrop-blur-md">
                                <Sparkles className="size-3" />
                                School Command Center
                            </div>
                            <h1 className="dashboard-display mt-4 max-w-2xl text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-[34px] lg:leading-[1.15]">
                                Keep attendance, academics, staffing, and fee
                                operations aligned every day.
                            </h1>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
                                Real-time visibility across daily classroom
                                participation, faculty capacity, and pending
                                finance follow-ups.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="grid gap-3 sm:grid-cols-3">
                                {[
                                    {
                                        label: 'Attendance rate',
                                        value: `${attendanceRate}%`,
                                    },
                                    {
                                        label: 'Avg class size',
                                        value: `${averageClassSize}`,
                                    },
                                    {
                                        label: 'Teacher load',
                                        value: `${teacherLoad}:1`,
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-xl border border-white/12 bg-white/10 px-4 py-3.5 backdrop-blur-md"
                                    >
                                        <div className="text-[11px] font-semibold tracking-[0.14em] text-white/65 uppercase">
                                            {item.label}
                                        </div>
                                        <div className="dashboard-display dashboard-tabular mt-1.5 text-2xl font-semibold text-white">
                                            {item.value}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                <Link
                                    href="/attendance"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-amber-50"
                                >
                                    Mark Attendance
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                                <Link
                                    href="/students"
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                                >
                                    Manage Students
                                </Link>
                                <Link
                                    href="/fees"
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                                >
                                    Fee Collection
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                <DashboardSection
                    title="Today's Operational Pulse"
                    subtitle="Live snapshot of classroom presence and priority actions."
                >
                    <div className="space-y-4">
                        <div className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-4">
                            <div>
                                <div className="text-[11px] font-semibold tracking-[0.14em] text-[var(--dashboard-muted)] uppercase">
                                    Present Today
                                </div>
                                <div className="dashboard-display dashboard-tabular mt-1 text-3xl font-semibold text-[var(--dashboard-heading)]">
                                    {todayAttendance}
                                </div>
                                <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                                    of {students} enrolled students
                                </div>
                            </div>
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-md">
                                <span className="dashboard-display dashboard-tabular text-sm font-bold">
                                    {attendanceRate}%
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            {[
                                {
                                    title: 'Stabilize daily attendance',
                                    description:
                                        'Review low-attendance classes before afternoon follow-up.',
                                },
                                {
                                    title: 'Protect fee collection rhythm',
                                    description: `Follow up on $${feesDue.toLocaleString()} in pending balances.`,
                                },
                                {
                                    title: 'Balance faculty load',
                                    description:
                                        'Support sections where student density is highest.',
                                },
                            ].map((item, index) => (
                                <div
                                    key={item.title}
                                    className="flex items-start gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-3.5 py-3 transition hover:bg-[var(--dashboard-chip)]/65"
                                >
                                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-orange-500/12 text-[10px] font-bold text-orange-600 dark:text-orange-400">
                                        0{index + 1}
                                    </span>
                                    <div className="min-w-0">
                                        <div className="text-xs font-semibold text-[var(--dashboard-heading)]">
                                            {item.title}
                                        </div>
                                        <p className="mt-0.5 text-xs leading-5 text-[var(--dashboard-muted)]">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </DashboardSection>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Students"
                    value={students.toLocaleString()}
                    helper="Currently active learners across the school."
                    accent="bg-gradient-to-br from-orange-500 to-rose-500"
                    trend="Enrollment remains healthy"
                    sparkValues={[72, 78, 76, 84, 88, 92]}
                    icon={GraduationCap}
                />
                <MetricCard
                    label="Staff"
                    value={staffCount.toLocaleString()}
                    helper="Combined teaching and support capacity."
                    accent="bg-gradient-to-br from-amber-500 to-orange-600"
                    trend={`${teacherLoad}:1 student-staff ratio`}
                    sparkValues={[40, 46, 44, 50, 54, 57]}
                    icon={Users}
                />
                <MetricCard
                    label="Classes"
                    value={classes.toLocaleString()}
                    helper="Active class groups in current academic flow."
                    accent="bg-gradient-to-br from-rose-500 to-indigo-600"
                    trend={`${averageClassSize} avg students per class`}
                    sparkValues={[34, 39, 42, 45, 48, 50]}
                    icon={BookOpenCheck}
                />
                <MetricCard
                    label="Attendance"
                    value={`${attendanceRate}%`}
                    helper="Daily classroom attendance from today's records."
                    accent="bg-gradient-to-br from-emerald-500 to-teal-600"
                    trend={`${todayAttendance} students present today`}
                    sparkValues={[
                        65,
                        72,
                        70,
                        78,
                        81,
                        Math.max(attendanceRate, 20),
                    ]}
                    icon={CalendarCheck2}
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.5fr_0.95fr]">
                <DashboardSection
                    title="Attendance Rhythm"
                    subtitle="Interactive classroom participation trend. Hover any point for exact figures."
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
                    <LineTrendChart
                        values={activeChart.values}
                        labels={activeChart.labels}
                        stroke="#f97316"
                        secondaryStroke="#ec4899"
                        unit="%"
                    />
                </DashboardSection>

                <DashboardSection
                    title="Office Updates"
                    subtitle="Latest school-office actions and follow-up items."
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

            <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                <DashboardSection
                    title="Campus Health"
                    subtitle="Operational readiness across attendance, faculty, and fee collection."
                >
                    <ProgressList
                        items={[
                            {
                                label: 'Attendance readiness',
                                value: `${todayAttendance}/${students || 0} present`,
                                percent: attendanceRate,
                                toneClassName:
                                    'bg-gradient-to-r from-orange-500 to-rose-500',
                            },
                            {
                                label: 'Faculty coverage',
                                value: `${staffCount} staff available`,
                                percent: Math.min(100, staffCount * 14),
                                toneClassName:
                                    'bg-gradient-to-r from-amber-500 to-orange-500',
                            },
                            {
                                label: 'Fee collection confidence',
                                value: `${feeCollectionTarget}% target status`,
                                percent: feeCollectionTarget,
                                toneClassName:
                                    'bg-gradient-to-r from-rose-500 to-indigo-500',
                            },
                        ]}
                    />
                </DashboardSection>

                <DashboardSection
                    title="School Snapshot"
                    subtitle="Core capacity and financial overview at a glance."
                >
                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            {
                                icon: School,
                                label: 'Learning environment',
                                value: `${classes} active class groups`,
                                tone: 'from-orange-500 to-rose-500',
                            },
                            {
                                icon: GraduationCap,
                                label: 'Student body',
                                value: `${students} enrolled learners`,
                                tone: 'from-amber-500 to-orange-600',
                            },
                            {
                                icon: Users,
                                label: 'School team',
                                value: `${staffCount} staff members`,
                                tone: 'from-rose-500 to-indigo-600',
                            },
                            {
                                icon: CreditCard,
                                label: 'Pending fee balance',
                                value: `$${feesDue.toLocaleString()}`,
                                tone: 'from-emerald-500 to-teal-600',
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-4 transition hover:bg-[var(--dashboard-chip)]/75"
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.tone} text-white shadow-xs`}
                                    >
                                        <item.icon className="size-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-[11px] font-semibold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                            {item.label}
                                        </div>
                                        <div className="dashboard-tabular mt-0.5 truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {item.value}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-3 text-xs text-[var(--dashboard-muted)]">
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                        <span>
                            Tip: Press{' '}
                            <kbd className="rounded border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-1.5 py-0.5 font-mono text-[10px]">
                                ⌘K
                            </kbd>{' '}
                            anytime to jump directly to Students, Fees, or
                            Timetables.
                        </span>
                    </div>
                </DashboardSection>
            </div>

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
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 transition hover:text-orange-700 dark:text-orange-400"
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
