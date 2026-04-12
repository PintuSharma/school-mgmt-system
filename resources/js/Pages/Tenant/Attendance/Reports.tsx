import DataTable from '@/Components/DataTable';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import { router, useForm } from '@inertiajs/react';
import { Send } from 'lucide-react';
import React from 'react';

type Option = {
    value: string;
    label: string;
};

type StudentReport = {
    student_id: number;
    student_name: string;
    class_label: string;
    working_days: number;
    present_days: number;
    absent_days: number;
    late_days: number;
    attendance_percentage: number;
} | null;

type YearlyReport = {
    year: number;
    present_days: number;
    absent_days: number;
    late_days: number;
    working_days: number;
    attendance_percentage: number;
} | null;

type ClassReportRow = {
    student_id: number;
    sr_no: string;
    name: string;
    father_name: string;
    month_present: number;
    month_absent: number;
    month_percentage: number;
    year_present: number;
    year_absent: number;
    year_percentage: number;
};

type NotificationRow = {
    id: number;
    type: string;
    student_name: string;
    recipient_phone: string | null;
    status: string;
    attendance_date: string | null;
    report_label: string | null;
    created_at: string | null;
};

type ReportsPageProps = {
    filters: {
        session_id: string;
        class_id: string;
        class_name: string;
        section: string;
        month: string;
        year: string;
        report_student_id: string;
    };
    student_options: Option[];
    monthly_report: StudentReport;
    yearly_report: YearlyReport;
    class_report_rows: ClassReportRow[];
    recent_notifications: NotificationRow[];
    communication: {
        whatsapp_enabled: boolean;
    };
    routes: {
        reports: string;
        send_report: string;
    };
};

const inputClassName =
    'block h-11 w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/85 px-4 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400';

export default function AttendanceReports({
    filters,
    student_options,
    monthly_report,
    yearly_report,
    class_report_rows,
    recent_notifications,
    communication,
    routes,
}: ReportsPageProps) {
    const reportForm = useForm({
        session_id: filters.session_id,
        student_id: filters.report_student_id,
        month: filters.month,
        year: filters.year,
    });

    const applyFilters = () => {
        router.get(
            routes.reports,
            {
                session_id: filters.session_id,
                class_id: filters.class_id,
                class_name: filters.class_name,
                section: filters.section,
                month: reportForm.data.month,
                year: reportForm.data.year,
                report_student_id: reportForm.data.student_id,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Attendance Reports"
                subtitle="View monthly and yearly attendance reports and share student summaries through WhatsApp."
            >
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr),140px,140px,180px]">
                    <select
                        className={inputClassName}
                        value={reportForm.data.student_id}
                        onChange={(event) =>
                            reportForm.setData('student_id', event.target.value)
                        }
                    >
                        <option value="">Select student</option>
                        {student_options.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <select
                        className={inputClassName}
                        value={reportForm.data.month}
                        onChange={(event) =>
                            reportForm.setData('month', event.target.value)
                        }
                    >
                        {Array.from({ length: 12 }, (_, index) => (
                            <option key={index + 1} value={String(index + 1)}>
                                {new Date(2026, index, 1).toLocaleString('en-US', {
                                    month: 'short',
                                })}
                            </option>
                        ))}
                    </select>

                    <input
                        className={inputClassName}
                        type="number"
                        min={2020}
                        max={2100}
                        value={reportForm.data.year}
                        onChange={(event) =>
                            reportForm.setData('year', event.target.value)
                        }
                    />

                    <div className="flex gap-2">
                        <button
                            type="button"
                            className="flex-1 rounded-[16px] border border-[var(--dashboard-line)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                            onClick={applyFilters}
                        >
                            View report
                        </button>
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:opacity-60"
                            disabled={
                                reportForm.processing ||
                                !communication.whatsapp_enabled ||
                                !reportForm.data.student_id
                            }
                            onClick={() =>
                                reportForm.post(routes.send_report, {
                                    preserveScroll: true,
                                })
                            }
                        >
                            <Send className="size-4" />
                        </button>
                    </div>
                </div>

                {monthly_report ? (
                    <div className="mt-5 grid gap-4 lg:grid-cols-3">
                        <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-white/80 p-4">
                            <div className="text-xs font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                                Student
                            </div>
                            <h3 className="mt-2 text-lg font-semibold text-[var(--dashboard-heading)]">
                                {monthly_report.student_name}
                            </h3>
                            <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                {monthly_report.class_label}
                            </p>
                        </div>
                        <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-white/80 p-4">
                            <div className="text-xs font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                                Monthly Summary
                            </div>
                            <p className="mt-2 text-sm text-[var(--dashboard-heading)]">
                                Working days: {monthly_report.working_days}
                            </p>
                            <p className="mt-1 text-sm text-[var(--dashboard-heading)]">
                                Present: {monthly_report.present_days} | Absent:{' '}
                                {monthly_report.absent_days} | Late:{' '}
                                {monthly_report.late_days}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-emerald-700">
                                Attendance: {monthly_report.attendance_percentage}%
                            </p>
                        </div>
                        <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-white/80 p-4">
                            <div className="text-xs font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                                Yearly Summary
                            </div>
                            <p className="mt-2 text-sm text-[var(--dashboard-heading)]">
                                Working days: {yearly_report?.working_days ?? 0}
                            </p>
                            <p className="mt-1 text-sm text-[var(--dashboard-heading)]">
                                Present: {yearly_report?.present_days ?? 0} | Absent:{' '}
                                {yearly_report?.absent_days ?? 0}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-sky-700">
                                Attendance: {yearly_report?.attendance_percentage ?? 0}%
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="mt-5 rounded-[20px] border border-dashed border-[var(--dashboard-line)] px-5 py-10 text-center text-sm text-[var(--dashboard-muted)]">
                        Select a student to view monthly and yearly attendance details.
                    </div>
                )}

                <div className="mt-5">
                    <DataTable
                        columns={[
                            { label: 'SR No.', key: 'sr_no' },
                            { label: 'Student', key: 'name' },
                            { label: 'Father Name', key: 'father_name' },
                            { label: 'Month Present', key: 'month_present' },
                            { label: 'Month Absent', key: 'month_absent' },
                            {
                                label: 'Month %',
                                key: 'month_percentage',
                                render: (row: ClassReportRow) =>
                                    `${row.month_percentage}%`,
                            },
                            { label: 'Year Present', key: 'year_present' },
                            { label: 'Year Absent', key: 'year_absent' },
                            {
                                label: 'Year %',
                                key: 'year_percentage',
                                render: (row: ClassReportRow) =>
                                    `${row.year_percentage}%`,
                            },
                        ]}
                        rows={class_report_rows}
                    />
                </div>
            </DashboardSection>

            <DashboardSection
                title="Attendance Logs"
                subtitle="Recent continuous-absence alerts and shared student reports."
            >
                <DataTable
                    columns={[
                        { label: 'Student', key: 'student_name' },
                        {
                            label: 'Type',
                            key: 'type',
                            render: (row: NotificationRow) =>
                                row.type === 'continuous_absence'
                                    ? 'Continuous absence'
                                    : 'Student report',
                        },
                        { label: 'Phone', key: 'recipient_phone' },
                        { label: 'Status', key: 'status' },
                        {
                            label: 'Reference',
                            key: 'reference',
                            render: (row: NotificationRow) =>
                                row.attendance_date || row.report_label || 'N/A',
                        },
                        { label: 'Sent At', key: 'created_at' },
                    ]}
                    rows={recent_notifications}
                />
            </DashboardSection>
        </div>
    );
}

AttendanceReports.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
