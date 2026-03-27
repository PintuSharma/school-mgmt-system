import {
    DashboardSection,
    MetricCard,
    MiniBarChart,
    ProgressList,
} from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import React from 'react';

type TenantDashboardProps = {
    students: number;
    teachers: number;
    classes: number;
    todayAttendance: number;
    feesDue: number;
};

export default function TenantDashboard({
    students,
    teachers,
    classes,
    todayAttendance,
    feesDue,
}: TenantDashboardProps) {
    const attendanceRate =
        students > 0 ? Math.round((todayAttendance / students) * 100) : 0;
    const teacherLoad =
        teachers > 0 ? Math.round(students / teachers) : students;
    const averageClassSize =
        classes > 0 ? Math.round(students / classes) : students;

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Students"
                    value={students}
                    helper="Currently active learners"
                    accent="bg-gradient-to-br from-emerald-400 to-cyan-500"
                    trend="+24 this term"
                />
                <MetricCard
                    label="Teachers"
                    value={teachers}
                    helper="Faculty available today"
                    accent="bg-gradient-to-br from-sky-400 to-indigo-500"
                    trend={`${teacherLoad}:1 load`}
                />
                <MetricCard
                    label="Classes"
                    value={classes}
                    helper="Programs running this week"
                    accent="bg-gradient-to-br from-fuchsia-400 to-rose-500"
                    trend={`${averageClassSize} avg/class`}
                />
                <MetricCard
                    label="Fees Due"
                    value={`$${feesDue}`}
                    helper="Pending fee collection"
                    accent="bg-gradient-to-br from-amber-300 to-orange-500"
                    trend="Review follow-up"
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.45fr_0.95fr]">
                <DashboardSection
                    title="Attendance Momentum"
                    subtitle="A lightweight visual snapshot for the current week."
                    action={
                        <span className="rounded-full bg-[var(--dashboard-chip)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-heading)]">
                            {attendanceRate}% present
                        </span>
                    }
                >
                    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                        <MiniBarChart
                            values={[
                                Math.max(45, attendanceRate - 8),
                                Math.max(48, attendanceRate - 4),
                                Math.max(50, attendanceRate - 2),
                                Math.max(52, attendanceRate + 1),
                                Math.max(55, attendanceRate),
                            ]}
                            barsClassName="bg-gradient-to-t from-emerald-500 via-teal-400 to-cyan-400"
                        />
                        <ProgressList
                            items={[
                                {
                                    label: 'Attendance rate',
                                    value: `${todayAttendance}/${students || 0}`,
                                    percent: attendanceRate,
                                    toneClassName:
                                        'bg-gradient-to-r from-emerald-500 to-cyan-500',
                                },
                                {
                                    label: 'Classroom readiness',
                                    value: `${classes} active classes`,
                                    percent: Math.min(100, classes * 12),
                                    toneClassName:
                                        'bg-gradient-to-r from-sky-500 to-indigo-500',
                                },
                                {
                                    label: 'Faculty coverage',
                                    value: `${teachers} teachers`,
                                    percent: Math.min(100, teachers * 14),
                                    toneClassName:
                                        'bg-gradient-to-r from-fuchsia-500 to-rose-500',
                                },
                            ]}
                        />
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Today Focus"
                    subtitle="Where the school office can move fastest right now."
                >
                    <div className="space-y-4">
                        {[
                            {
                                label: 'Students present',
                                value: todayAttendance,
                                note: 'Morning attendance sync completed for the latest session.',
                            },
                            {
                                label: 'Fee reminders to send',
                                value: Math.max(3, Math.ceil(feesDue / 400)),
                                note: 'Shortlist guardians with upcoming or overdue balances.',
                            },
                            {
                                label: 'Teacher support watch',
                                value: Math.max(1, Math.ceil(classes / 3)),
                                note: 'Sections that may need schedule balancing or backup coverage.',
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] p-4"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        {item.label}
                                    </div>
                                    <div className="text-2xl font-semibold text-[var(--dashboard-heading)]">
                                        {item.value}
                                    </div>
                                </div>
                                <p className="mt-2 text-sm text-[var(--dashboard-muted)]">
                                    {item.note}
                                </p>
                            </div>
                        ))}
                    </div>
                </DashboardSection>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <DashboardSection
                    title="School Health"
                    subtitle="Core operational indicators in one place."
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        {[
                            {
                                label: 'Attendance health',
                                value: `${attendanceRate}%`,
                                note:
                                    attendanceRate >= 90
                                        ? 'Excellent classroom participation.'
                                        : 'A few homerooms need follow-up.',
                            },
                            {
                                label: 'Average class size',
                                value: averageClassSize,
                                note: 'Useful for balancing sections and timetables.',
                            },
                            {
                                label: 'Teacher bandwidth',
                                value: teacherLoad,
                                note: 'Student-to-teacher ratio snapshot.',
                            },
                            {
                                label: 'Cashflow follow-up',
                                value: `$${feesDue}`,
                                note: 'Keep reminders and reconciliation moving.',
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] p-4"
                            >
                                <div className="text-xs tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    {item.label}
                                </div>
                                <div className="mt-3 text-3xl font-semibold text-[var(--dashboard-heading)]">
                                    {item.value}
                                </div>
                                <p className="mt-2 text-sm text-[var(--dashboard-muted)]">
                                    {item.note}
                                </p>
                            </div>
                        ))}
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Quick Wins"
                    subtitle="Suggested next actions for the school admin team."
                >
                    <div className="space-y-3">
                        {[
                            'Review low-attendance classrooms before midday follow-up calls.',
                            'Send fee reminders to guardians with pending balances.',
                            'Check teacher allocation for sections with higher student density.',
                            'Update the website highlights with current admissions and events.',
                        ].map((item) => (
                            <div
                                key={item}
                                className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm text-[var(--dashboard-heading)]"
                            >
                                {item}
                            </div>
                        ))}
                    </div>
                </DashboardSection>
            </div>
        </div>
    );
}

TenantDashboard.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
