import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import StudentLayout from '@/Layouts/StudentLayout';
import { Link } from '@inertiajs/react';
import { BookOpen, CalendarCheck2, CircleDollarSign, GraduationCap } from 'lucide-react';
import React from 'react';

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
    e_contents: Array<{
        key: string;
        id: number;
        title_en: string | null;
        title_hi: string | null;
        description_en: string | null;
        description_hi: string | null;
        content_type: string;
        class_name: string | null;
        file_url: string | null;
        file_name: string | null;
        external_url: string | null;
        published_at: string | null;
        uploaded_by: string | null;
        source_label: string;
    }>;
    summary: {
        pending_fees: number;
        available_content: number;
        session_name: string;
    };
    routes: {
        e_content: string;
        fees: string;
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
    routes,
}: Props) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#082f49_0%,#0891b2_48%,#10b981_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(8,145,178,0.28)] sm:px-6 lg:px-7">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_320px] lg:items-end">
                    <div>
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            Student Panel
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            Welcome back, {student.first_name}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-[15px]">
                            Check your attendance, pending fees, and approved multilingual e-content for {student.class_name || 'your class'}.
                        </p>
                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                            <QuickFact label="Class" value={student.class_name || 'Not assigned'} />
                            <QuickFact label="Session" value={summary.session_name} />
                            <QuickFact label="Class Teacher" value={student.class_teacher || 'Not assigned'} />
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/62">
                            Attendance Snapshot
                        </div>
                        <div className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-white">
                            {attendance.attendance_rate}%
                        </div>
                        <div className="mt-2 text-sm text-white/75">
                            attendance in the current session
                        </div>
                        <div className="mt-6 space-y-3">
                            {[
                                ['Present days', `${attendance.present_days}`],
                                ['Absent days', `${attendance.absent_days}`],
                                ['Working days', `${attendance.working_days}`],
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

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard label="Attendance" value={`${attendance.attendance_rate}%`} helper="Your current recorded attendance percentage." accent="bg-gradient-to-br from-sky-500 to-cyan-600" icon={CalendarCheck2} />
                <MetricCard label="Present Days" value={attendance.present_days} helper="Days marked present or late in the active session." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={GraduationCap} />
                <MetricCard label="Pending Fees" value={summary.pending_fees} helper="Fee items still waiting for payment." accent="bg-gradient-to-br from-amber-500 to-orange-600" icon={CircleDollarSign} />
                <MetricCard label="E-Content" value={summary.available_content} helper="Approved learning items available for your class." accent="bg-gradient-to-br from-indigo-500 to-blue-600" icon={BookOpen} />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.05fr_1.2fr]">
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

                <DashboardSection
                    title="Class E-Content"
                    subtitle="Open the latest study materials approved for your class."
                    action={
                        <div className="flex items-center gap-3">
                            <div className="inline-flex overflow-hidden rounded-[14px] border border-[var(--dashboard-line)] bg-white">
                                {[
                                    ['en', 'English'],
                                    ['hi', 'Hindi'],
                                ].map(([value, label]) => (
                                    <button
                                        key={value}
                                        type="button"
                                        className={`px-4 py-2 text-sm font-semibold ${language === value ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]' : 'text-[var(--dashboard-heading)]'}`}
                                        onClick={() => setLanguage(value as 'en' | 'hi')}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <Link href={routes.e_content} className="inline-flex items-center rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline">
                                View all content
                            </Link>
                        </div>
                    }
                >
                    <div className="grid gap-4 md:grid-cols-2">
                        {e_contents.length > 0 ? (
                            e_contents.map((content) => {
                                const actionUrl = content.file_url || content.external_url;
                                const title = language === 'hi' ? content.title_hi || content.title_en : content.title_en || content.title_hi;
                                const description = language === 'hi' ? content.description_hi || content.description_en : content.description_en || content.description_hi;

                                return (
                                    <div key={content.key} className="rounded-[22px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(240,249,255,0.92))] p-5">
                                        <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--dashboard-muted)]">
                                            {content.content_type}
                                        </div>
                                        <h3 className="mt-2 text-lg font-semibold text-[var(--dashboard-heading)]">
                                            {title || 'Untitled content'}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                                            {description || 'New class material uploaded for revision.'}
                                        </p>
                                        <div className="mt-4 text-xs text-[var(--dashboard-muted)]">
                                            {content.published_at || 'Recently added'}
                                        </div>
                                        <div className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                                            {content.source_label}
                                        </div>
                                        {actionUrl ? (
                                            <a href={actionUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
                                                Open content
                                            </a>
                                        ) : null}
                                    </div>
                                );
                            })
                        ) : (
                            <p className="text-sm text-[var(--dashboard-muted)]">
                                No e-content has been published for your class yet.
                            </p>
                        )}
                    </div>
                </DashboardSection>
            </div>

            <DashboardSection
                title="Quick Access"
                subtitle="Jump straight to the sections students use the most."
            >
                <div className="grid gap-4 md:grid-cols-2">
                    <Link href={routes.fees} className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-5 py-5 text-[var(--dashboard-heading)] no-underline">
                        <div className="text-lg font-semibold">Fee Panel</div>
                        <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                            Review pending fee items and payment receipts.
                        </p>
                    </Link>
                    <Link href={routes.e_content} className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-5 py-5 text-[var(--dashboard-heading)] no-underline">
                        <div className="text-lg font-semibold">Study Content</div>
                        <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                            Open class notes, worksheets, videos, and links from one central library.
                        </p>
                    </Link>
                </div>
            </DashboardSection>
        </div>
    );
}

function QuickFact({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[18px] border border-white/12 bg-black/10 px-4 py-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/58">
                {label}
            </div>
            <div className="mt-2 text-sm font-semibold text-white">{value}</div>
        </div>
    );
}

StudentDashboard.layout = (page: React.ReactNode) => (
    <StudentLayout title="Student Dashboard">{page}</StudentLayout>
);
