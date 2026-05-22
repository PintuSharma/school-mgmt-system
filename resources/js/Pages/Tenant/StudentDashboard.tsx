import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    CalendarCheck2,
    FileQuestion,
    GraduationCap,
} from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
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
    present: 'bg-emerald-100 text-emerald-700',
    late: 'bg-amber-100 text-amber-700',
    absent: 'bg-rose-100 text-rose-700',
    leave: 'bg-sky-100 text-sky-700',
};

export default function StudentDashboard({
    student,
    attendance,
    e_contents,
    summary,
    study_support,
}: Props) {
    const videoCount = e_contents.filter((item) => item.content_type === 'video').length;

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_left,rgba(250,204,21,0.26),transparent_28%),linear-gradient(135deg,#082f49_0%,#0f766e_42%,#166534_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(8,145,178,0.28)] sm:px-6 lg:px-7">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_320px] lg:items-end">
                    <div>
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            Student Panel
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            Welcome back, {student.first_name}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-[15px]">
                            Stay on top of attendance, revision goals, and class updates from one clear student dashboard.
                        </p>
                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                            <QuickFact label="Class" value={student.class_name || 'Not assigned'} />
                            <QuickFact label="Session" value={summary.session_name} />
                            <QuickFact label="Teacher" value={student.class_teacher || 'Not assigned'} />
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/62">
                            Learning Snapshot
                        </div>
                        <div className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-white">
                            {summary.available_content}
                        </div>
                        <div className="mt-2 text-sm text-white/75">
                            learning resources available
                        </div>
                        <div className="mt-6 space-y-3">
                            {[
                                ['Attendance', `${attendance.attendance_rate}%`],
                                ['Present days', `${attendance.present_days}`],
                                ['Class videos', `${videoCount}`],
                            ].map(([label, value]) => (
                                <div key={label} className="flex items-center justify-between rounded-[16px] border border-white/10 bg-black/10 px-4 py-3">
                                    <span className="text-sm text-white/72">{label}</span>
                                    <span className="text-sm font-semibold text-white">{value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid gap-4 md:grid-cols-2">
                <MetricCard label="Attendance" value={`${attendance.attendance_rate}%`} helper="Your current recorded attendance percentage." accent="bg-gradient-to-br from-sky-500 to-cyan-600" icon={CalendarCheck2} />
                <MetricCard label="Present Days" value={attendance.present_days} helper="Days marked present or late in the active session." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={GraduationCap} />
            </div>

            <div id="study-support">
                <DashboardSection
                    title="Study Support"
                    subtitle="A quick overview of what deserves attention and what to revise next."
                >
                    <div className="space-y-4">
                        {study_support.attention_items.length > 0 ? (
                            study_support.attention_items.map((item) => (
                                <div
                                    key={item.title}
                                    className={`rounded-[20px] border px-4 py-4 ${
                                        item.tone === 'alert'
                                            ? 'border-rose-200 bg-rose-50'
                                            : item.tone === 'warning'
                                              ? 'border-amber-200 bg-amber-50'
                                              : 'border-slate-200 bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex size-10 items-center justify-center rounded-[14px] bg-white">
                                            <AlertTriangle className="size-4 text-amber-600" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {item.title}
                                            </div>
                                            <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                {item.detail}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="rounded-[20px] border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-6 text-emerald-800">
                                Your dashboard looks healthy right now. Keep using lessons and papers consistently.
                            </div>
                        )}

                        {study_support.recommended_paper ? (
                            <div className="rounded-[22px] border border-sky-200 bg-sky-50 px-4 py-4">
                                <div className="flex items-start gap-3">
                                    <div className="flex size-11 items-center justify-center rounded-[16px] bg-sky-600 text-white">
                                        <FileQuestion className="size-4" />
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700">
                                            Recommended paper
                                        </div>
                                        <div className="mt-2 text-base font-semibold text-[var(--dashboard-heading)]">
                                            {study_support.recommended_paper.title}
                                        </div>
                                        <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                            {study_support.recommended_paper.subject_name || 'General subject'} | {study_support.recommended_paper.board} | {study_support.recommended_paper.exam_year}
                                        </p>
                                        <Link
                                            href={study_support.recommended_paper.show_url}
                                            className="mt-3 inline-flex text-sm font-semibold text-sky-700 no-underline"
                                        >
                                            Start practicing
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ) : null}

                        <div className="grid gap-3">
                            {study_support.goals.map((goal) => (
                                <div key={goal.id} className="rounded-[20px] border border-[var(--dashboard-line)] bg-white px-4 py-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {goal.title}
                                            </div>
                                            <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                {goal.description}
                                            </p>
                                        </div>
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {goal.progress}%
                                        </div>
                                    </div>
                                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--dashboard-chip)]">
                                        <div
                                            className="h-full rounded-full bg-[linear-gradient(90deg,#38bdf8_0%,#34d399_100%)]"
                                            style={{ width: `${goal.progress}%` }}
                                        />
                                    </div>
                                    <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-[var(--dashboard-muted)]">
                                        <span>{goal.current_label}</span>
                                        <span>{goal.target_label}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </DashboardSection>
            </div>

            <div id="recent-attendance">
                <DashboardSection
                    title="Recent Attendance"
                    subtitle="Your latest attendance records from the current academic session."
                >
                <div className="space-y-3">
                    {attendance.recent.length > 0 ? (
                        attendance.recent.map((row, index) => (
                            <div key={`${row.date}-${index}`} className="flex flex-col gap-2 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        {row.date || 'N/A'}
                                    </div>
                                    <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                        {row.notes || 'No notes added for this day.'}
                                    </div>
                                </div>
                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusTone[row.status] || 'bg-slate-100 text-slate-700'}`}>
                                    {row.status}
                                </span>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-[var(--dashboard-muted)]">
                            Attendance records will appear here once the school starts marking your class.
                        </p>
                    )}
                </div>
                </DashboardSection>
            </div>
        </div>
    );
}

function QuickFact({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[18px] border border-white/12 bg-black/10 px-4 py-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/58">{label}</div>
            <div className="mt-2 text-sm font-semibold text-white">{value}</div>
        </div>
    );
}

StudentDashboard.layout = (page: React.ReactNode) => (
    <StudentLayout title="Student Dashboard">{page}</StudentLayout>
);
