import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    BookOpen,
    BrainCircuit,
    CalendarCheck2,
    CheckCircle2,
    CreditCard,
    FileQuestion,
    GraduationCap,
    PlayCircle,
    ScrollText,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    DonutRingChart,
    LineTrendChart,
    ModernBarChart,
} from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import StudentLayout from '@/Layouts/StudentLayout';

type EContentItem = {
    id: number;
    content_type: string;
};

type Props = {
    student: {
        name: string;
        first_name: string;
        email: string;
        admission_number: string | null;
        class_name: string | null;
        class_teacher: string | null;
    };
    attendance: {
        working_days: number;
        present_days: number;
        absent_days: number;
        attendance_rate: number;
        recent: Array<{
            date: string | null;
            status: string;
            notes: string | null;
        }>;
    };
    e_contents: EContentItem[];
    summary: {
        pending_fees: number;
        available_content: number;
        session_name: string;
    };
    study_support: {
        goals: Array<{
            id: string;
            title: string;
            description: string;
            progress: number;
            target: number;
            current_label: string;
            target_label: string;
        }>;
        attention_items: Array<{
            title: string;
            detail: string;
            tone: 'warning' | 'alert' | 'muted';
        }>;
        subject_buckets: Array<{
            subject: string;
            total: number;
            videos: number;
        }>;
        recommended_paper: {
            title: string;
            board: string;
            exam_year: number;
            exam_session: string;
            subject_name: string | null;
            show_url: string;
        } | null;
    };
    routes: {
        dashboard: string;
        e_content?: string;
        fees: string;
        previous_papers: string;
        ai_study_assistant: string;
        chat: string;
        blogs: string;
        gallery: string;
        board_results: string;
        exams: string | null;
        marks: string | null;
    };
};

const statusTone: Record<string, string> = {
    present:
        'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    late: 'bg-amber-500/12 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    absent: 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    leave: 'bg-sky-500/12 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
};

const statusScore: Record<string, number> = {
    present: 100,
    late: 80,
    leave: 60,
    absent: 0,
};

export default function StudentDashboard({
    student,
    attendance,
    e_contents,
    summary,
    study_support,
    routes,
}: Props) {
    const videoCount = e_contents.filter(
        (item) => item.content_type === 'video',
    ).length;

    const recentTrendPoints = [...attendance.recent].reverse();
    const chartValues =
        recentTrendPoints.length >= 2
            ? recentTrendPoints.map(
                  (row) =>
                      statusScore[row.status] ?? attendance.attendance_rate,
              )
            : [
                  Math.max(50, Math.round(attendance.attendance_rate) - 8),
                  Math.max(60, Math.round(attendance.attendance_rate) - 3),
                  Math.round(attendance.attendance_rate),
              ];
    const chartLabels =
        recentTrendPoints.length >= 2
            ? recentTrendPoints.map((row) => row.date ?? 'Day')
            : ['Start', 'Mid', 'Current'];

    const subjectBarItems = study_support.subject_buckets.map((bucket) => ({
        label: bucket.subject,
        value: bucket.total,
    }));

    const statCards = [
        {
            label: 'Attendance Rate',
            value: `${attendance.attendance_rate}%`,
            delta: `${attendance.working_days} days`,
            positive: attendance.attendance_rate >= 75,
            icon: CalendarCheck2,
            iconBg: 'from-indigo-500 to-violet-600',
        },
        {
            label: 'Present Days',
            value: attendance.present_days.toLocaleString(),
            delta: `${attendance.absent_days} absent`,
            positive: attendance.absent_days <= 3,
            icon: GraduationCap,
            iconBg: 'from-emerald-500 to-teal-600',
        },
        {
            label: 'Class Library',
            value: summary.available_content.toLocaleString(),
            delta: `${videoCount} videos`,
            positive: summary.available_content > 0,
            icon: BookOpen,
            iconBg: 'from-sky-500 to-indigo-600',
        },
        {
            label: 'Fee Status',
            value:
                summary.pending_fees === 0
                    ? 'All Clear'
                    : `${summary.pending_fees} Due`,
            delta: summary.pending_fees === 0 ? 'Cleared' : 'Pending',
            positive: summary.pending_fees === 0,
            icon: CreditCard,
            iconBg: 'from-amber-500 to-orange-600',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Metis-Style Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="dashboard-display text-2xl font-bold tracking-tight text-[var(--dashboard-heading)]">
                        Welcome back, {student.first_name}
                    </h1>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--dashboard-muted)] sm:text-sm">
                        <span className="inline-block size-2 rounded-full bg-emerald-500" />
                        <span>{student.class_name || 'Class Unassigned'}</span>
                        <span>·</span>
                        <span>{summary.session_name}</span>
                        {student.admission_number && (
                            <>
                                <span>·</span>
                                <span className="dashboard-mono text-xs">
                                    ID: {student.admission_number}
                                </span>
                            </>
                        )}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                        href={routes.previous_papers}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] shadow-2xs transition hover:bg-[var(--dashboard-chip)]"
                    >
                        <ScrollText className="size-3.5 text-[var(--dashboard-muted)]" />
                        Previous Papers
                    </Link>
                    {routes.exams && (
                        <Link
                            href={routes.exams}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] shadow-2xs transition hover:bg-[var(--dashboard-chip)]"
                        >
                            Exams
                        </Link>
                    )}
                    {routes.marks && (
                        <Link
                            href={routes.marks}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-heading)] shadow-2xs transition hover:bg-[var(--dashboard-chip)]"
                        >
                            Marks
                        </Link>
                    )}
                    <Link
                        href={routes.ai_study_assistant}
                        className="brand-gradient-bg dashboard-3d-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
                    >
                        <BrainCircuit className="size-3.5" />
                        AI Speaking Agent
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
                                active session
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Row 2: 8-Col Attendance Trend + 4-Col Study Alerts & Recommended Paper */}
            <div className="grid gap-6 xl:grid-cols-12">
                <div className="xl:col-span-8">
                    <DashboardSection
                        title="Attendance Trend"
                        subtitle="Your recent attendance consistency across marked school days."
                    >
                        <LineTrendChart
                            values={chartValues}
                            labels={chartLabels}
                            unit="%"
                        />
                    </DashboardSection>
                </div>

                <div id="study-support" className="xl:col-span-4">
                    <DashboardSection
                        title="Study Focus & Alerts"
                        subtitle="Important reminders and next recommended practice."
                        className="h-full"
                    >
                        <div className="space-y-3.5">
                            {study_support.attention_items.length > 0 ? (
                                study_support.attention_items.map((item) => (
                                    <div
                                        key={item.title}
                                        className={`rounded-xl border px-3.5 py-3 ${
                                            item.tone === 'alert'
                                                ? 'border-rose-500/25 bg-rose-500/10'
                                                : item.tone === 'warning'
                                                  ? 'border-amber-500/25 bg-amber-500/10'
                                                  : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60'
                                        }`}
                                    >
                                        <div className="flex items-start gap-2.5">
                                            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" />
                                            <div>
                                                <div className="text-xs font-semibold text-[var(--dashboard-heading)]">
                                                    {item.title}
                                                </div>
                                                <p className="mt-0.5 text-[11px] leading-4 text-[var(--dashboard-muted)]">
                                                    {item.detail}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                    <CheckCircle2 className="size-4 shrink-0" />
                                    <span>
                                        All caught up! Keep practicing lessons
                                        consistently.
                                    </span>
                                </div>
                            )}

                            {study_support.recommended_paper && (
                                <div className="rounded-xl border border-[var(--dashboard-accent-start)]/25 bg-[var(--dashboard-brand-soft)] p-4">
                                    <div className="flex items-start gap-3">
                                        <div className="brand-gradient-bg dashboard-3d-icon flex size-9 shrink-0 items-center justify-center rounded-lg text-white">
                                            <FileQuestion className="size-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-[10px] font-bold tracking-[0.14em] text-[var(--dashboard-accent-start)] uppercase">
                                                Recommended Paper
                                            </div>
                                            <div className="mt-1 truncate text-xs font-semibold text-[var(--dashboard-heading)]">
                                                {
                                                    study_support
                                                        .recommended_paper.title
                                                }
                                            </div>
                                            <div className="mt-0.5 text-[11px] text-[var(--dashboard-muted)]">
                                                {study_support.recommended_paper
                                                    .subject_name ||
                                                    'General'}{' '}
                                                ·{' '}
                                                {
                                                    study_support
                                                        .recommended_paper.board
                                                }{' '}
                                                ·{' '}
                                                {
                                                    study_support
                                                        .recommended_paper
                                                        .exam_year
                                                }
                                            </div>
                                            <Link
                                                href={
                                                    study_support
                                                        .recommended_paper
                                                        .show_url
                                                }
                                                className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--dashboard-accent-start)] hover:opacity-80"
                                            >
                                                Start Practicing
                                                <ArrowUpRight className="size-3.5" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </DashboardSection>
                </div>
            </div>

            {/* Row 3: 6-Col Subject Library Bar Chart + 6-Col Goals & Attendance Ring */}
            <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-6">
                    <DashboardSection
                        title="Subject Library Breakdown"
                        subtitle="Available lessons and videos across your subjects."
                        action={
                            routes.e_content ? (
                                <Link
                                    href={routes.e_content}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dashboard-accent-start)] hover:opacity-80"
                                >
                                    Browse All
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                            ) : undefined
                        }
                    >
                        {study_support.subject_buckets.length > 0 ? (
                            <div className="space-y-4">
                                <ModernBarChart items={subjectBarItems} />
                                <div className="grid gap-2 sm:grid-cols-2">
                                    {study_support.subject_buckets.map(
                                        (bucket) => (
                                            <div
                                                key={bucket.subject}
                                                className="flex items-center justify-between rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3 py-2 text-xs"
                                            >
                                                <span className="truncate font-semibold text-[var(--dashboard-heading)]">
                                                    {bucket.subject}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-[var(--dashboard-muted)]">
                                                    <PlayCircle className="size-3" />
                                                    {bucket.videos}v ·{' '}
                                                    {bucket.total}
                                                </span>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-[var(--dashboard-line)] px-4 py-10 text-center text-xs text-[var(--dashboard-muted)]">
                                Subject-wise learning materials will appear here
                                once published for your class.
                            </div>
                        )}
                    </DashboardSection>
                </div>

                <div className="lg:col-span-6">
                    <DashboardSection
                        title="Session Goals Distribution"
                        subtitle="Progress toward attendance, library, and fee milestones."
                    >
                        <div className="grid items-center gap-6 sm:grid-cols-[170px_minmax(0,1fr)]">
                            <DonutRingChart
                                percent={Math.round(attendance.attendance_rate)}
                                label="Attendance"
                                sublabel={`${attendance.present_days} of ${attendance.working_days} days`}
                            />
                            <div className="space-y-3">
                                {study_support.goals.map((goal) => (
                                    <div
                                        key={goal.id}
                                        className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-3.5 py-2.5"
                                    >
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <span className="font-semibold text-[var(--dashboard-heading)]">
                                                {goal.title}
                                            </span>
                                            <span className="dashboard-tabular font-semibold text-[var(--dashboard-muted)]">
                                                {goal.progress}%
                                            </span>
                                        </div>
                                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--dashboard-line)]">
                                            <div
                                                className="brand-gradient-bg h-full rounded-full transition-all duration-500"
                                                style={{
                                                    width: `${goal.progress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </DashboardSection>
                </div>
            </div>

            {/* Row 4: 8-Col Recent Attendance Table + 4-Col Student Profile Snapshot */}
            <div className="grid gap-6 xl:grid-cols-12">
                <div id="recent-attendance" className="xl:col-span-8">
                    <DashboardSection
                        title="Recent Attendance"
                        subtitle="Your latest attendance records from the current academic session."
                    >
                        <DataTable
                            columns={[
                                {
                                    label: 'Date',
                                    key: 'date',
                                    render: (row) => (
                                        <span className="dashboard-tabular font-semibold">
                                            {row.date || 'N/A'}
                                        </span>
                                    ),
                                },
                                {
                                    label: 'Status',
                                    key: 'status',
                                    render: (row) => (
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                                                statusTone[row.status] ||
                                                'bg-slate-500/10 text-slate-600 dark:text-slate-300'
                                            }`}
                                        >
                                            {row.status}
                                        </span>
                                    ),
                                },
                                {
                                    label: 'Notes',
                                    key: 'notes',
                                    render: (row) => (
                                        <span className="text-[var(--dashboard-muted)]">
                                            {row.notes ||
                                                'No notes added for this day.'}
                                        </span>
                                    ),
                                },
                            ]}
                            rows={attendance.recent}
                        />
                    </DashboardSection>
                </div>

                <div className="xl:col-span-4">
                    <DashboardSection
                        title="Student Profile"
                        subtitle="Academic enrollment details."
                        className="flex h-full flex-col justify-between"
                    >
                        <div className="space-y-2.5">
                            {[
                                ['Student Name', student.name],
                                ['Class', student.class_name || 'Not assigned'],
                                [
                                    'Class Teacher',
                                    student.class_teacher || 'Not assigned',
                                ],
                                ['Academic Session', summary.session_name],
                                [
                                    'Admission ID',
                                    student.admission_number || 'N/A',
                                ],
                            ].map(([label, val]) => (
                                <div
                                    key={label}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-2.5 text-xs"
                                >
                                    <span className="font-medium text-[var(--dashboard-muted)]">
                                        {label}
                                    </span>
                                    <span className="truncate font-semibold text-[var(--dashboard-heading)]">
                                        {val}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="size-4 shrink-0" />
                            <span>Student portal active</span>
                        </div>
                    </DashboardSection>
                </div>
            </div>
        </div>
    );
}

StudentDashboard.layout = (page: React.ReactNode) => (
    <StudentLayout title="Student Dashboard">{page}</StudentLayout>
);
