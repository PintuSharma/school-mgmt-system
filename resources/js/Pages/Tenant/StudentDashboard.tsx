import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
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
    Sparkles,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    LineTrendChart,
    MetricCard,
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
        'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    late: 'bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    absent: 'bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    leave: 'bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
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

    return (
        <div className="space-y-6">
            <section className="dashboard-animate-in relative overflow-hidden rounded-2xl border border-white/15 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.34),transparent_36%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.28),transparent_42%),linear-gradient(135deg,#0f172a_0%,#164e63_48%,#b45309_100%)] p-6 text-white shadow-xl sm:p-7">
                <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl" />
                <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_330px] lg:items-end">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-amber-200 uppercase backdrop-blur-md">
                                <Sparkles className="size-3" />
                                Student Portal
                            </span>
                            {student.admission_number && (
                                <span className="rounded-full border border-white/15 bg-black/15 px-3 py-1 text-[11px] font-medium text-white/80">
                                    ID: {student.admission_number}
                                </span>
                            )}
                        </div>

                        <h1 className="dashboard-display mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">
                            Welcome back, {student.first_name}
                        </h1>
                        <p className="mt-2.5 max-w-2xl text-sm leading-6 text-white/80">
                            Stay on top of daily attendance, subject resources,
                            revision goals, and exam practice from one focused
                            learning workspace.
                        </p>

                        <div className="mt-5 grid gap-3 sm:grid-cols-3">
                            <QuickFact
                                label="Class"
                                value={student.class_name || 'Not assigned'}
                            />
                            <QuickFact
                                label="Session"
                                value={summary.session_name}
                            />
                            <QuickFact
                                label="Class Teacher"
                                value={student.class_teacher || 'Not assigned'}
                            />
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2.5">
                            <Link
                                href={routes.ai_study_assistant}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-amber-50"
                            >
                                <BrainCircuit className="size-3.5 text-orange-600" />
                                AI Speaking Agent
                            </Link>
                            <Link
                                href={routes.previous_papers}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                            >
                                <ScrollText className="size-3.5" />
                                Previous Papers
                            </Link>
                            {routes.exams && (
                                <Link
                                    href={routes.exams}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                                >
                                    Exams
                                </Link>
                            )}
                            {routes.marks && (
                                <Link
                                    href={routes.marks}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                                >
                                    Marks
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                        <div className="text-[11px] font-semibold tracking-[0.16em] text-white/70 uppercase">
                            Learning Snapshot
                        </div>
                        <div className="dashboard-display dashboard-tabular mt-2 text-4xl font-semibold tracking-tight text-white">
                            {summary.available_content}
                        </div>
                        <div className="mt-1 text-xs text-white/75">
                            learning resources available for your class
                        </div>
                        <div className="mt-5 space-y-2.5">
                            {[
                                [
                                    'Attendance Rate',
                                    `${attendance.attendance_rate}%`,
                                ],
                                ['Present Days', `${attendance.present_days}`],
                                ['Class Videos', `${videoCount}`],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex items-center justify-between rounded-xl border border-white/10 bg-black/15 px-3.5 py-2.5"
                                >
                                    <span className="text-xs text-white/75">
                                        {label}
                                    </span>
                                    <span className="dashboard-tabular text-xs font-semibold text-white">
                                        {value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Attendance Rate"
                    value={`${attendance.attendance_rate}%`}
                    helper="Your current recorded attendance percentage."
                    accent="bg-gradient-to-br from-amber-500 to-orange-600"
                    trend={`${attendance.working_days} working days recorded`}
                    sparkValues={[
                        72,
                        78,
                        80,
                        84,
                        82,
                        Math.max(20, attendance.attendance_rate),
                    ]}
                    icon={CalendarCheck2}
                />
                <MetricCard
                    label="Present Days"
                    value={attendance.present_days}
                    helper="Days marked present or late in the active session."
                    accent="bg-gradient-to-br from-emerald-500 to-teal-600"
                    trend={`${attendance.absent_days} absent days`}
                    sparkValues={[45, 58, 62, 70, 74, 85]}
                    icon={GraduationCap}
                />
                <MetricCard
                    label="Class Library"
                    value={summary.available_content}
                    helper="Approved lessons, notes, and videos for your class."
                    accent="bg-gradient-to-br from-sky-500 to-indigo-600"
                    trend={`${videoCount} video lessons ready`}
                    sparkValues={[30, 42, 55, 64, 78, 88]}
                    icon={BookOpen}
                />
                <MetricCard
                    label="Fee Status"
                    value={
                        summary.pending_fees === 0
                            ? 'All Clear'
                            : `${summary.pending_fees} Due`
                    }
                    helper="Current fee clearance status for this session."
                    accent={
                        summary.pending_fees === 0
                            ? 'bg-gradient-to-br from-emerald-500 to-cyan-600'
                            : 'bg-gradient-to-br from-rose-500 to-orange-500'
                    }
                    trend={
                        summary.pending_fees === 0
                            ? 'No pending dues'
                            : 'Review pending fee entries'
                    }
                    sparkValues={[
                        60,
                        60,
                        75,
                        80,
                        90,
                        summary.pending_fees === 0 ? 100 : 45,
                    ]}
                    icon={CreditCard}
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.3fr_0.95fr]">
                <div id="study-support">
                    <DashboardSection
                        title="Study Support & Goals"
                        subtitle="What deserves attention now and your progress toward session targets."
                    >
                        <div className="space-y-4">
                            {study_support.attention_items.length > 0 ? (
                                study_support.attention_items.map((item) => (
                                    <div
                                        key={item.title}
                                        className={`rounded-xl border px-4 py-3.5 ${
                                            item.tone === 'alert'
                                                ? 'border-rose-500/25 bg-rose-500/10'
                                                : item.tone === 'warning'
                                                  ? 'border-amber-500/25 bg-amber-500/10'
                                                  : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--dashboard-card)] shadow-2xs">
                                                <AlertTriangle className="size-4 text-amber-500" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {item.title}
                                                </div>
                                                <p className="mt-0.5 text-xs leading-5 text-[var(--dashboard-muted)]">
                                                    {item.detail}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3.5 text-sm text-emerald-700 dark:text-emerald-300">
                                    <CheckCircle2 className="size-4 shrink-0" />
                                    <span>
                                        Everything looks on track. Keep using
                                        class lessons and practice papers
                                        consistently.
                                    </span>
                                </div>
                            )}

                            {study_support.recommended_paper && (
                                <div className="rounded-xl border border-orange-500/25 bg-gradient-to-r from-orange-500/10 via-rose-500/5 to-transparent p-4">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-start gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-sm">
                                                <FileQuestion className="size-4" />
                                            </div>
                                            <div>
                                                <div className="text-[11px] font-semibold tracking-[0.14em] text-orange-600 uppercase dark:text-orange-400">
                                                    Recommended Practice Paper
                                                </div>
                                                <div className="mt-1 text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {
                                                        study_support
                                                            .recommended_paper
                                                            .title
                                                    }
                                                </div>
                                                <p className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                                                    {study_support
                                                        .recommended_paper
                                                        .subject_name ||
                                                        'General subject'}{' '}
                                                    ·{' '}
                                                    {
                                                        study_support
                                                            .recommended_paper
                                                            .board
                                                    }{' '}
                                                    ·{' '}
                                                    {
                                                        study_support
                                                            .recommended_paper
                                                            .exam_year
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                        <Link
                                            href={
                                                study_support.recommended_paper
                                                    .show_url
                                            }
                                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--dashboard-button)] px-3.5 py-2 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-xs transition hover:opacity-90"
                                        >
                                            Start Practicing
                                            <ArrowUpRight className="size-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            )}

                            <div className="grid gap-3">
                                {study_support.goals.map((goal) => (
                                    <div
                                        key={goal.id}
                                        className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-4 transition hover:bg-[var(--dashboard-chip)]/60"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {goal.title}
                                                </div>
                                                <p className="mt-0.5 text-xs leading-5 text-[var(--dashboard-muted)]">
                                                    {goal.description}
                                                </p>
                                            </div>
                                            <span className="dashboard-tabular rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 py-1 text-xs font-semibold text-[var(--dashboard-heading)]">
                                                {goal.progress}%
                                            </span>
                                        </div>
                                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--dashboard-line)]">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 transition-all duration-500"
                                                style={{
                                                    width: `${goal.progress}%`,
                                                }}
                                            />
                                        </div>
                                        <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] font-medium text-[var(--dashboard-muted)]">
                                            <span>{goal.current_label}</span>
                                            <span>{goal.target_label}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </DashboardSection>
                </div>

                <div className="space-y-6">
                    <DashboardSection
                        title="Subject Library"
                        subtitle="Available lessons and video resources grouped by subject."
                        action={
                            routes.e_content ? (
                                <Link
                                    href={routes.e_content}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400"
                                >
                                    Browse All
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                            ) : undefined
                        }
                    >
                        {study_support.subject_buckets.length > 0 ? (
                            <div className="space-y-3">
                                {study_support.subject_buckets.map((bucket) => (
                                    <div
                                        key={bucket.subject}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-3 transition hover:bg-[var(--dashboard-chip)]/70"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-orange-600 dark:text-orange-400">
                                                <BookOpen className="size-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {bucket.subject}
                                                </div>
                                                <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--dashboard-muted)]">
                                                    <span className="inline-flex items-center gap-1">
                                                        <PlayCircle className="size-3" />
                                                        {bucket.videos} videos
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className="dashboard-tabular shrink-0 rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 py-1 text-xs font-semibold text-[var(--dashboard-heading)]">
                                            {bucket.total} items
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-[var(--dashboard-line)] px-4 py-8 text-center text-xs text-[var(--dashboard-muted)]">
                                Subject-wise learning materials will appear here
                                once published for your class.
                            </div>
                        )}
                    </DashboardSection>

                    <DashboardSection
                        title="Attendance Trend"
                        subtitle="Recent attendance consistency across marked days."
                    >
                        <LineTrendChart
                            values={chartValues}
                            labels={chartLabels}
                            stroke="#f59e0b"
                            secondaryStroke="#10b981"
                            unit="%"
                        />
                    </DashboardSection>
                </div>
            </div>

            <div id="recent-attendance">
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
        </div>
    );
}

function QuickFact({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-white/12 bg-black/15 px-4 py-3 backdrop-blur-sm">
            <div className="text-[10px] font-semibold tracking-[0.16em] text-white/65 uppercase">
                {label}
            </div>
            <div className="mt-1 truncate text-sm font-semibold text-white">
                {value}
            </div>
        </div>
    );
}

StudentDashboard.layout = (page: React.ReactNode) => (
    <StudentLayout title="Student Dashboard">{page}</StudentLayout>
);
