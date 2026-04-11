import DataTable from '@/Components/DataTable';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { router, useForm } from '@inertiajs/react';
import {
    BellRing,
    CalendarDays,
    CheckCheck,
    Search,
    Send,
    UserX,
    Users,
} from 'lucide-react';
import React from 'react';

type Option = {
    value: string;
    label: string;
};

type SessionOption = {
    value: string;
    label: string;
    is_current: boolean;
};

type StudentRow = {
    id: number;
    sr_no: string;
    name: string;
    father_name: string;
    contact_number: string | null;
    status: 'present' | 'absent' | 'late';
    notes: string;
    is_marked: boolean;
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
    days: {
        date: string;
        status: string;
    }[];
} | null;

type YearlyReport = {
    year: number;
    present_days: number;
    absent_days: number;
    late_days: number;
    working_days: number;
    attendance_percentage: number;
    months: {
        label: string;
        present_days: number;
        absent_days: number;
        late_days: number;
        working_days: number;
    }[];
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

type AttendancePageProps = {
    filters: {
        session_id: string;
        class_id: string;
        class_name: string;
        section: string;
        date: string;
        month: string;
        year: string;
        absence_days: string;
        report_student_id: string;
    };
    session_options: SessionOption[];
    class_name_options: Option[];
    section_options: Option[];
    class_section_map: Record<string, string>;
    student_rows: StudentRow[];
    student_options: Option[];
    summary: {
        total_students: number;
        present_count: number;
        absent_count: number;
        late_count: number;
        marked_count: number;
    };
    monthly_report: StudentReport;
    yearly_report: YearlyReport;
    class_report_rows: ClassReportRow[];
    recent_notifications: NotificationRow[];
    communication: {
        whatsapp_enabled: boolean;
    };
    routes: {
        index: string;
        save: string;
        send_absence_alerts: string;
        send_report: string;
    };
};

const inputClassName =
    'block h-11 w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/85 px-4 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400';

const statusClassNames: Record<StudentRow['status'], string> = {
    present: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    absent: 'border-rose-200 bg-rose-50 text-rose-700',
    late: 'border-amber-200 bg-amber-50 text-amber-700',
};

function statusButtonClass(active: boolean, tone: 'present' | 'absent' | 'late') {
    const tones = {
        present: active
            ? 'bg-emerald-600 text-white shadow-lg'
            : 'bg-white text-emerald-700',
        absent: active
            ? 'bg-rose-600 text-white shadow-lg'
            : 'bg-white text-rose-700',
        late: active
            ? 'bg-amber-500 text-white shadow-lg'
            : 'bg-white text-amber-700',
    };

    return `rounded-full border px-3 py-1.5 text-xs font-semibold transition ${tones[tone]}`;
}

export default function AttendanceIndex({
    filters,
    session_options,
    class_name_options,
    section_options,
    class_section_map,
    student_rows,
    student_options,
    summary,
    monthly_report,
    yearly_report,
    class_report_rows,
    recent_notifications,
    communication,
    routes,
}: AttendancePageProps) {
    const filterForm = useForm({
        session_id: filters.session_id,
        class_name: filters.class_name,
        section: filters.section,
        class_id: filters.class_id,
        date: filters.date,
        month: filters.month,
        year: filters.year,
        absence_days: filters.absence_days,
        report_student_id: filters.report_student_id,
    });
    const saveForm = useForm<{
        session_id: string;
        class_id: string;
        date: string;
        absence_days: string;
        send_absence_alerts: boolean;
        entries: {
            student_id: number;
            status: 'present' | 'absent' | 'late';
            notes: string;
        }[];
    }>({
        session_id: filters.session_id,
        class_id: filters.class_id,
        date: filters.date,
        absence_days: filters.absence_days,
        send_absence_alerts: true,
        entries: student_rows.map((row) => ({
            student_id: row.id,
            status: row.status,
            notes: row.notes,
        })),
    });
    const alertForm = useForm({
        session_id: filters.session_id,
        class_id: filters.class_id,
        date: filters.date,
        absence_days: filters.absence_days,
    });
    const reportForm = useForm({
        session_id: filters.session_id,
        student_id: filters.report_student_id,
        month: filters.month,
        year: filters.year,
    });
    const [search, setSearch] = React.useState('');

    React.useEffect(() => {
        saveForm.setData({
            session_id: filters.session_id,
            class_id: filters.class_id,
            date: filters.date,
            absence_days: filters.absence_days,
            send_absence_alerts: saveForm.data.send_absence_alerts,
            entries: student_rows.map((row) => ({
                student_id: row.id,
                status: row.status,
                notes: row.notes,
            })),
        });
        alertForm.setData({
            session_id: filters.session_id,
            class_id: filters.class_id,
            date: filters.date,
            absence_days: filters.absence_days,
        });
        reportForm.setData({
            session_id: filters.session_id,
            student_id: filters.report_student_id,
            month: filters.month,
            year: filters.year,
        });
    }, [filters, student_rows]);

    React.useEffect(() => {
        const derivedClassId =
            filterForm.data.class_name && filterForm.data.section
                ? class_section_map[
                      `${filterForm.data.class_name}::${filterForm.data.section}`
                  ] ?? ''
                : filterForm.data.class_id;

        if (derivedClassId !== filterForm.data.class_id) {
            filterForm.setData('class_id', derivedClassId);
        }
    }, [
        class_section_map,
        filterForm,
        filterForm.data.class_id,
        filterForm.data.class_name,
        filterForm.data.section,
    ]);

    const visibleStudentIds = React.useMemo(() => {
        const term = search.trim().toLowerCase();

        return student_rows
            .filter((row) => {
                if (!term) return true;

                return [
                    row.name,
                    row.father_name,
                    row.sr_no,
                    row.contact_number ?? '',
                ]
                    .join(' ')
                    .toLowerCase()
                    .includes(term);
            })
            .map((row) => row.id);
    }, [search, student_rows]);

    const visibleRows = React.useMemo(
        () => student_rows.filter((row) => visibleStudentIds.includes(row.id)),
        [student_rows, visibleStudentIds],
    );

    const applyFilters = () => {
        router.get(
            routes.index,
            {
                session_id: filterForm.data.session_id,
                class_id: filterForm.data.class_id,
                class_name: filterForm.data.class_name,
                section: filterForm.data.section,
                date: filterForm.data.date,
                month: filterForm.data.month,
                year: filterForm.data.year,
                absence_days: filterForm.data.absence_days,
                report_student_id: filterForm.data.report_student_id,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const updateStatus = (
        studentId: number,
        status: 'present' | 'absent' | 'late',
    ) => {
        saveForm.setData(
            'entries',
            saveForm.data.entries.map((entry) =>
                entry.student_id === studentId ? { ...entry, status } : entry,
            ),
        );
    };

    const updateNotes = (studentId: number, notes: string) => {
        saveForm.setData(
            'entries',
            saveForm.data.entries.map((entry) =>
                entry.student_id === studentId ? { ...entry, notes } : entry,
            ),
        );
    };

    const bulkUpdateVisible = (status: 'present' | 'absent' | 'late') => {
        saveForm.setData(
            'entries',
            saveForm.data.entries.map((entry) =>
                visibleStudentIds.includes(entry.student_id)
                    ? { ...entry, status }
                    : entry,
            ),
        );
    };

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Students"
                    value={summary.total_students}
                    helper="Students loaded in the selected class and section."
                    accent="bg-gradient-to-br from-sky-500 to-cyan-500"
                    icon={Users}
                />
                <MetricCard
                    label="Present"
                    value={summary.present_count}
                    helper="Present count for the selected attendance date."
                    accent="bg-gradient-to-br from-emerald-500 to-teal-500"
                    icon={CheckCheck}
                />
                <MetricCard
                    label="Absent"
                    value={summary.absent_count}
                    helper="Quickly search and flip only the missing students."
                    accent="bg-gradient-to-br from-rose-500 to-pink-500"
                    icon={UserX}
                />
                <MetricCard
                    label="Marked"
                    value={summary.marked_count}
                    helper="Attendance records already stored for this date."
                    accent="bg-gradient-to-br from-violet-500 to-fuchsia-500"
                    icon={CalendarDays}
                />
            </div>

            <DashboardSection
                title="Daily Attendance"
                subtitle="Select session, class, section, and date first. The list defaults to present so staff can search and change only exceptions."
            >
                <form
                    className="grid gap-3 lg:grid-cols-7"
                    onSubmit={(event) => {
                        event.preventDefault();
                        applyFilters();
                    }}
                >
                    <select
                        className={inputClassName}
                        value={filterForm.data.session_id}
                        onChange={(event) =>
                            filterForm.setData('session_id', event.target.value)
                        }
                    >
                        {session_options.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                                {option.is_current ? ' (Current)' : ''}
                            </option>
                        ))}
                    </select>

                    <select
                        className={inputClassName}
                        value={filterForm.data.class_name}
                        onChange={(event) => {
                            filterForm.setData('class_name', event.target.value);
                            filterForm.setData('section', '');
                        }}
                    >
                        <option value="">Select class</option>
                        {class_name_options.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <select
                        className={inputClassName}
                        value={filterForm.data.section}
                        onChange={(event) =>
                            filterForm.setData('section', event.target.value)
                        }
                        disabled={!filterForm.data.class_name}
                    >
                        <option value="">Select section</option>
                        {section_options.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <input
                        className={inputClassName}
                        type="date"
                        value={filterForm.data.date}
                        onChange={(event) =>
                            filterForm.setData('date', event.target.value)
                        }
                    />

                    <select
                        className={inputClassName}
                        value={filterForm.data.month}
                        onChange={(event) =>
                            filterForm.setData('month', event.target.value)
                        }
                    >
                        {Array.from({ length: 12 }, (_, index) => (
                            <option key={index + 1} value={String(index + 1)}>
                                {new Date(2026, index, 1).toLocaleString(
                                    'en-US',
                                    { month: 'long' },
                                )}
                            </option>
                        ))}
                    </select>

                    <input
                        className={inputClassName}
                        type="number"
                        min={2020}
                        max={2100}
                        value={filterForm.data.year}
                        onChange={(event) =>
                            filterForm.setData('year', event.target.value)
                        }
                    />

                    <button
                        type="submit"
                        className="rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                    >
                        Load attendance
                    </button>
                </form>

                <div className="mt-5 flex flex-col gap-4 xl:flex-row">
                    <div className="flex-1 space-y-4">
                        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                            <div className="relative w-full xl:max-w-md">
                                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                                <input
                                    className={`${inputClassName} pl-11`}
                                    type="search"
                                    placeholder="Search by student, father name, SR no., or mobile"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-lg"
                                    onClick={() => bulkUpdateVisible('present')}
                                >
                                    Mark visible present
                                </button>
                                <button
                                    type="button"
                                    className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-lg"
                                    onClick={() => bulkUpdateVisible('absent')}
                                >
                                    Mark visible absent
                                </button>
                                <button
                                    type="button"
                                    className="rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-lg"
                                    onClick={() => bulkUpdateVisible('late')}
                                >
                                    Mark visible late
                                </button>
                            </div>
                        </div>

                        <form
                            className="space-y-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                saveForm.post(routes.save, {
                                    preserveScroll: true,
                                });
                            }}
                        >
                            <input
                                type="hidden"
                                name="session_id"
                                value={saveForm.data.session_id}
                            />
                            <input
                                type="hidden"
                                name="class_id"
                                value={saveForm.data.class_id}
                            />
                            <input
                                type="hidden"
                                name="date"
                                value={saveForm.data.date}
                            />

                            <div className="space-y-3">
                                {visibleRows.length === 0 ? (
                                    <div className="rounded-[20px] border border-dashed border-[var(--dashboard-line)] px-5 py-12 text-center text-sm text-[var(--dashboard-muted)]">
                                        No students match the current search.
                                    </div>
                                ) : (
                                    visibleRows.map((row) => {
                                        const entry = saveForm.data.entries.find(
                                            (item) =>
                                                item.student_id === row.id,
                                        );
                                        const currentStatus =
                                            entry?.status ?? 'present';

                                        return (
                                            <div
                                                key={row.id}
                                                className="rounded-[22px] border border-[var(--dashboard-line)] bg-white/75 p-4 shadow-sm"
                                            >
                                                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h3 className="text-base font-semibold text-[var(--dashboard-heading)]">
                                                                {row.name}
                                                            </h3>
                                                            <span
                                                                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClassNames[currentStatus]}`}
                                                            >
                                                                {currentStatus}
                                                            </span>
                                                        </div>
                                                        <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                                            Father: {row.father_name} | SR
                                                            No.: {row.sr_no}
                                                        </p>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            type="button"
                                                            className={statusButtonClass(
                                                                currentStatus ===
                                                                    'present',
                                                                'present',
                                                            )}
                                                            onClick={() =>
                                                                updateStatus(
                                                                    row.id,
                                                                    'present',
                                                                )
                                                            }
                                                        >
                                                            Present
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={statusButtonClass(
                                                                currentStatus ===
                                                                    'absent',
                                                                'absent',
                                                            )}
                                                            onClick={() =>
                                                                updateStatus(
                                                                    row.id,
                                                                    'absent',
                                                                )
                                                            }
                                                        >
                                                            Absent
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={statusButtonClass(
                                                                currentStatus ===
                                                                    'late',
                                                                'late',
                                                            )}
                                                            onClick={() =>
                                                                updateStatus(
                                                                    row.id,
                                                                    'late',
                                                                )
                                                            }
                                                        >
                                                            Late
                                                        </button>
                                                    </div>
                                                </div>

                                                <textarea
                                                    className="mt-3 block min-h-20 w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/90 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400"
                                                    placeholder="Optional note"
                                                    value={entry?.notes ?? ''}
                                                    onChange={(event) =>
                                                        updateNotes(
                                                            row.id,
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <div className="grid gap-4 rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-4 lg:grid-cols-[1fr,220px,220px]">
                                <label className="flex items-center gap-3 text-sm text-[var(--dashboard-heading)]">
                                    <input
                                        type="checkbox"
                                        checked={
                                            saveForm.data.send_absence_alerts
                                        }
                                        onChange={(event) =>
                                            saveForm.setData(
                                                'send_absence_alerts',
                                                event.target.checked,
                                            )
                                        }
                                    />
                                    Send WhatsApp alert for continuous absentees
                                    after save
                                </label>

                                <div>
                                    <input
                                        className={inputClassName}
                                        type="number"
                                        min={2}
                                        max={15}
                                        value={saveForm.data.absence_days}
                                        onChange={(event) =>
                                            saveForm.setData(
                                                'absence_days',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Alert after days"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={saveForm.errors.absence_days}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:opacity-60"
                                    disabled={
                                        saveForm.processing ||
                                        !saveForm.data.class_id
                                    }
                                >
                                    {saveForm.processing
                                        ? 'Saving attendance...'
                                        : 'Save attendance'}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="w-full space-y-4 xl:max-w-sm">
                        <DashboardSection
                            title="Absence Alerts"
                            subtitle="Send WhatsApp alerts again without editing attendance."
                            className="h-full"
                        >
                            <form
                                className="space-y-4"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    alertForm.post(
                                        routes.send_absence_alerts,
                                        {
                                            preserveScroll: true,
                                        },
                                    );
                                }}
                            >
                                <input
                                    type="hidden"
                                    name="session_id"
                                    value={alertForm.data.session_id}
                                />
                                <input
                                    type="hidden"
                                    name="class_id"
                                    value={alertForm.data.class_id}
                                />
                                <input
                                    type="hidden"
                                    name="date"
                                    value={alertForm.data.date}
                                />
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Continuous absence days
                                    </label>
                                    <input
                                        className={inputClassName}
                                        type="number"
                                        min={2}
                                        max={15}
                                        value={alertForm.data.absence_days}
                                        onChange={(event) =>
                                            alertForm.setData(
                                                'absence_days',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-lg disabled:opacity-60"
                                    disabled={
                                        alertForm.processing ||
                                        !communication.whatsapp_enabled ||
                                        !alertForm.data.class_id
                                    }
                                >
                                    <BellRing className="size-4" />
                                    {alertForm.processing
                                        ? 'Sending alerts...'
                                        : 'Send absence alerts'}
                                </button>
                                {!communication.whatsapp_enabled ? (
                                    <p className="text-sm text-rose-600">
                                        WhatsApp is not enabled in school
                                        communication settings.
                                    </p>
                                ) : null}
                            </form>
                        </DashboardSection>
                    </div>
                </div>
            </DashboardSection>

            <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
                <DashboardSection
                    title="Attendance Report"
                    subtitle="Monthly and yearly summary for each student, plus one-click WhatsApp sharing."
                >
                    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr),140px,140px,180px]">
                        <select
                            className={inputClassName}
                            value={reportForm.data.student_id}
                            onChange={(event) => {
                                reportForm.setData(
                                    'student_id',
                                    event.target.value,
                                );
                                filterForm.setData(
                                    'report_student_id',
                                    event.target.value,
                                );
                            }}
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
                            onChange={(event) => {
                                reportForm.setData('month', event.target.value);
                                filterForm.setData('month', event.target.value);
                            }}
                        >
                            {Array.from({ length: 12 }, (_, index) => (
                                <option key={index + 1} value={String(index + 1)}>
                                    {new Date(2026, index, 1).toLocaleString(
                                        'en-US',
                                        { month: 'short' },
                                    )}
                                </option>
                            ))}
                        </select>

                        <input
                            className={inputClassName}
                            type="number"
                            min={2020}
                            max={2100}
                            value={reportForm.data.year}
                            onChange={(event) => {
                                reportForm.setData('year', event.target.value);
                                filterForm.setData('year', event.target.value);
                            }}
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
                            Select a student to view monthly and yearly attendance
                            details.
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
                    title="Notification Log"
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
                                    row.attendance_date ||
                                    row.report_label ||
                                    'N/A',
                            },
                            { label: 'Sent At', key: 'created_at' },
                        ]}
                        rows={recent_notifications}
                    />
                </DashboardSection>
            </div>
        </div>
    );
}

AttendanceIndex.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
