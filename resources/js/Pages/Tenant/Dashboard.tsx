import {
    BookOpenCheck,
    CalendarCheck2,
    CreditCard,
    GraduationCap,
    School,
    Users,
} from 'lucide-react';
import {
    DashboardSection,
    DataList,
    FilterTabs,
    LineTrendChart,
    MetricCard,
    ProgressList,
} from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import React from 'react';

type TenantDashboardProps = {
    students: number;
    staffCount: number;
    classes: number;
    todayAttendance: number;
    feesDue: number;
};

export default function TenantDashboard({
    students,
    staffCount,
    classes,
    todayAttendance,
    feesDue,
}: TenantDashboardProps) {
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

    return (
        <div className="space-y-6 lg:space-y-7">
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)]">
                <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#24104f_0%,#4f46e5_45%,#8b5cf6_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(76,29,149,0.3)] sm:px-6 lg:px-7">
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-end">
                        <div>
                            <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] text-white/75 uppercase">
                                School Pulse
                            </div>
                            <h2 className="mt-4 max-w-xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Keep attendance, academics, staffing, and fee
                                follow-up aligned every day.
                            </h2>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-[15px]">
                                This upgraded dashboard gives school admins a
                                cleaner view of what needs attention first,
                                especially on mobile.
                            </p>
                            <div className="mt-6 grid gap-3 sm:grid-cols-3">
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
                                        className="rounded-[20px] border border-white/12 bg-white/10 px-4 py-4 backdrop-blur"
                                    >
                                        <div className="text-[11px] font-bold tracking-[0.22em] text-white/62 uppercase">
                                            {item.label}
                                        </div>
                                        <div className="mt-2 text-2xl font-semibold text-white">
                                            {item.value}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-white/62 uppercase">
                                Today
                            </div>
                            <div className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-white">
                                {todayAttendance}
                            </div>
                            <div className="mt-2 text-sm text-white/75">
                                students marked present
                            </div>
                            <div className="mt-6 space-y-3">
                                {[
                                    [
                                        'Pending fees',
                                        `$${feesDue.toLocaleString()}`,
                                    ],
                                    [
                                        'Low-attendance groups',
                                        `${lowAttendanceGroups}`,
                                    ],
                                    ['Active classes', `${classes}`],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="flex items-center justify-between gap-3 rounded-[16px] border border-white/10 bg-black/10 px-4 py-3"
                                    >
                                        <span className="text-sm text-white/72">
                                            {label}
                                        </span>
                                        <span className="text-sm font-semibold text-white">
                                            {value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <DashboardSection
                    title="School Admin Focus"
                    subtitle="High-value tasks that keep the school day smooth and parent-facing communication clear."
                >
                    <div className="space-y-4">
                        {[
                            {
                                title: 'Stabilize daily attendance',
                                description:
                                    'Review low-attendance classes before the afternoon follow-up window.',
                            },
                            {
                                title: 'Protect fee collection rhythm',
                                description:
                                    'Stay ahead of overdue balances with structured reminders and callbacks.',
                            },
                            {
                                title: 'Balance faculty load',
                                description:
                                    'Move support to sections where student density is rising fastest.',
                            },
                        ].map((item, index) => (
                            <div
                                key={item.title}
                                className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-4"
                            >
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Priority 0{index + 1}
                                </div>
                                <div className="mt-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    {item.title}
                                </div>
                                <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </DashboardSection>
            </div>

            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
                <MetricCard
                    label="Students"
                    value={students}
                    helper="Currently active learners across the school."
                    accent="bg-gradient-to-br from-violet-500 to-indigo-600"
                    trend="Enrollment remains healthy"
                    sparkValues={[72, 78, 76, 84, 88, 92]}
                    icon={GraduationCap}
                />
                <MetricCard
                    label="Staff"
                    value={staffCount}
                    helper="Combined teaching and support capacity available for school operations."
                    accent="bg-gradient-to-br from-indigo-500 to-purple-600"
                    trend={`${teacherLoad}:1 student-staff load`}
                    sparkValues={[40, 46, 44, 50, 54, 57]}
                    icon={Users}
                />
                <MetricCard
                    label="Classes"
                    value={classes}
                    helper="Programs running in the current academic flow."
                    accent="bg-gradient-to-br from-fuchsia-500 to-violet-600"
                    trend={`${averageClassSize} average students per class`}
                    sparkValues={[34, 39, 42, 45, 48, 50]}
                    icon={BookOpenCheck}
                />
                <MetricCard
                    label="Attendance"
                    value={`${attendanceRate}%`}
                    helper="Daily classroom attendance based on today’s records."
                    accent="bg-gradient-to-br from-purple-500 to-fuchsia-500"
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
                    subtitle="How classroom participation is trending through the active school week."
                    action={
                        <FilterTabs
                            items={['Day', 'Week', 'Month']}
                            active="Week"
                        />
                    }
                >
                    <LineTrendChart
                        values={[
                            Math.max(45, attendanceRate - 18),
                            Math.max(55, attendanceRate - 6),
                            Math.max(52, attendanceRate - 10),
                            Math.max(63, attendanceRate + 2),
                            Math.max(58, attendanceRate - 7),
                            Math.max(60, attendanceRate - 3),
                        ]}
                        labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']}
                        stroke="#6d28d9"
                    />
                </DashboardSection>

                <DashboardSection
                    title="Office Updates"
                    subtitle="The latest school-office actions and follow-ups."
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
                                subtitle: `${todayAttendance} students present and ready for classroom review`,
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
                                    'Website highlights and communication still need fresh updates',
                                value: 'Open',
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
                                    'bg-gradient-to-r from-violet-600 to-indigo-500',
                            },
                            {
                                label: 'Faculty coverage',
                                value: `${staffCount} staff available`,
                                percent: Math.min(100, staffCount * 14),
                                toneClassName:
                                    'bg-gradient-to-r from-indigo-500 to-purple-500',
                            },
                            {
                                label: 'Fee collection confidence',
                                value: `${feeCollectionTarget}% target status`,
                                percent: feeCollectionTarget,
                                toneClassName:
                                    'bg-gradient-to-r from-fuchsia-500 to-violet-500',
                            },
                        ]}
                    />
                </DashboardSection>

                <DashboardSection
                    title="Quick Action Plan"
                    subtitle="Useful next steps for school admins and office staff."
                >
                    <div className="space-y-4">
                        {[
                            'Call guardians for the lowest-attendance sections before the school day closes.',
                            'Send pending fee reminders in batches so finance follow-up stays organized.',
                            'Check teacher allocation for classes where student density has increased.',
                            'Refresh admissions and event highlights on the website to improve parent trust.',
                        ].map((item) => (
                            <div
                                key={item}
                                className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-4 text-sm leading-6 text-[var(--dashboard-heading)]"
                            >
                                {item}
                            </div>
                        ))}
                    </div>
                </DashboardSection>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
                <DashboardSection
                    title="School Snapshot"
                    subtitle="A premium overview card for leadership, academics, and operations."
                >
                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            {
                                icon: School,
                                label: 'Learning environment',
                                value: `${classes} active class groups`,
                            },
                            {
                                icon: GraduationCap,
                                label: 'Student body',
                                value: `${students} enrolled learners`,
                            },
                            {
                                icon: Users,
                                label: 'School team',
                                value: `${staffCount} staff members`,
                            },
                            {
                                icon: CreditCard,
                                label: 'Pending fee balance',
                                value: `$${feesDue.toLocaleString()}`,
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 p-4"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex size-11 items-center justify-center rounded-[16px] bg-[linear-gradient(135deg,#6d28d9,#8b5cf6)] text-white">
                                        <item.icon className="size-5" />
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                            {item.label}
                                        </div>
                                        <div className="mt-1 text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {item.value}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Front Desk Queue"
                    subtitle="Day-to-day admin items that benefit from consistent follow-up."
                >
                    <DataList
                        items={[
                            {
                                title: 'Admissions inquiries',
                                subtitle:
                                    'Families interested in the next academic session',
                                value: `${Math.max(4, Math.ceil(students * 0.04))}`,
                                avatars: ['IN', 'AD'],
                            },
                            {
                                title: 'Fee reminder batches',
                                subtitle:
                                    'Grouped guardian outreach to keep collection efficient',
                                value: `${Math.max(2, Math.ceil(feesDue / 5000))}`,
                                avatars: ['FN', 'CL'],
                            },
                            {
                                title: 'Timetable balancing',
                                subtitle:
                                    'Sections needing staffing or class distribution review',
                                value: `${Math.max(1, Math.ceil(classes / 3))}`,
                                avatars: ['TT'],
                            },
                            {
                                title: 'Attendance interventions',
                                subtitle:
                                    'Students or classes needing additional parent follow-up',
                                value: `${lowAttendanceGroups}`,
                                avatars: ['AT', 'WF'],
                            },
                        ]}
                    />
                </DashboardSection>
            </div>
        </div>
    );
}

TenantDashboard.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
