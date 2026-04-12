import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, router, useForm } from '@inertiajs/react';
import { BellRing, CalendarDays, CheckCheck, Search, UserX, Users } from 'lucide-react';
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
    serial_number: number;
    sr_no: string;
    name: string;
    father_name: string;
    contact_number: string | null;
    status: 'present' | 'absent' | 'late' | 'leave';
    notes: string;
    is_marked: boolean;
};

type AttendancePageProps = {
    filters: {
        session_id: string;
        class_id: string;
        class_name: string;
        section: string;
        date: string;
        absence_days: string;
    };
    session_options: SessionOption[];
    class_name_options: Option[];
    section_options: Option[];
    class_section_map: Record<string, string>;
    student_rows: StudentRow[];
    summary: {
        total_students: number;
        present_count: number;
        absent_count: number;
        late_count: number;
        marked_count: number;
    };
    communication: {
        whatsapp_enabled: boolean;
    };
    routes: {
        index: string;
        reports: string;
        save: string;
        send_absence_alerts: string;
    };
};

const inputClassName =
    'block h-11 w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/85 px-4 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400';

const statusClassNames: Record<StudentRow['status'], string> = {
    present: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    absent: 'border-rose-200 bg-rose-50 text-rose-700',
    late: 'border-amber-200 bg-amber-50 text-amber-700',
    leave: 'border-sky-200 bg-sky-50 text-sky-700',
};

function statusButtonClass(active: boolean, tone: StudentRow['status']) {
    const tones = {
        present: active ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white text-emerald-700',
        absent: active ? 'bg-rose-600 text-white shadow-lg' : 'bg-white text-rose-700',
        late: active ? 'bg-amber-500 text-white shadow-lg' : 'bg-white text-amber-700',
        leave: active ? 'bg-sky-600 text-white shadow-lg' : 'bg-white text-sky-700',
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
    summary,
    communication,
    routes,
}: AttendancePageProps) {
    const filterForm = useForm({
        session_id: filters.session_id,
        class_name: filters.class_name,
        section: filters.section,
        class_id: filters.class_id,
        date: filters.date,
    });
    const saveForm = useForm<{
        session_id: string;
        class_id: string;
        date: string;
        absence_days: string;
        send_absence_alerts: boolean;
        entries: {
            student_id: number;
            status: StudentRow['status'];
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

                return [row.name, row.father_name, row.sr_no, row.contact_number ?? '']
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
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const updateStatus = (studentId: number, status: StudentRow['status']) => {
        saveForm.setData(
            'entries',
            saveForm.data.entries.map((entry) =>
                entry.student_id === studentId ? { ...entry, status } : entry,
            ),
        );
    };

    const bulkUpdateVisible = (status: StudentRow['status']) => {
        saveForm.setData(
            'entries',
            saveForm.data.entries.map((entry) =>
                visibleStudentIds.includes(entry.student_id) ? { ...entry, status } : entry,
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
                    className="grid gap-3 lg:grid-cols-5"
                    onSubmit={(event) => {
                        event.preventDefault();
                        applyFilters();
                    }}
                >
                    <select
                        className={inputClassName}
                        value={filterForm.data.session_id}
                        onChange={(event) => filterForm.setData('session_id', event.target.value)}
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
                        onChange={(event) => filterForm.setData('section', event.target.value)}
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
                        onChange={(event) => filterForm.setData('date', event.target.value)}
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
                            <div className="flex min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-center">
                                <div className="relative min-w-0 flex-1">
                                    <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                                    <input
                                        className={`${inputClassName} pl-11`}
                                        type="search"
                                        placeholder="Search by student, father name, SR no., or mobile"
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                    />
                                </div>

                                <Link
                                    href={routes.reports}
                                    className="inline-flex h-11 items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] px-4 text-sm font-semibold text-[var(--dashboard-heading)] whitespace-nowrap"
                                >
                                    All attendance
                                </Link>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-lg"
                                    onClick={() => bulkUpdateVisible('present')}
                                >
                                    All present
                                </button>
                                <button
                                    type="button"
                                    className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-lg"
                                    onClick={() => bulkUpdateVisible('absent')}
                                >
                                    All absent
                                </button>
                                <button
                                    type="button"
                                    className="rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-lg"
                                    onClick={() => bulkUpdateVisible('late')}
                                >
                                    All late
                                </button>
                                <button
                                    type="button"
                                    className="rounded-full bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-lg"
                                    onClick={() => bulkUpdateVisible('leave')}
                                >
                                    All leave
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
                            <div className="space-y-3">
                                {visibleRows.length === 0 ? (
                                    <div className="rounded-[20px] border border-dashed border-[var(--dashboard-line)] px-5 py-12 text-center text-sm text-[var(--dashboard-muted)]">
                                        No students match the current search.
                                    </div>
                                ) : (
                                    visibleRows.map((row) => {
                                        const entry = saveForm.data.entries.find((item) => item.student_id === row.id);
                                        const currentStatus = entry?.status ?? 'present';

                                        return (
                                            <div
                                                key={row.id}
                                                className="rounded-[22px] border border-[var(--dashboard-line)] bg-white/75 p-4 shadow-sm"
                                            >
                                                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-1 text-[11px] font-semibold text-[var(--dashboard-muted)]">
                                                                #{row.serial_number}
                                                            </span>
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
                                                            Father: {row.father_name} | SR No.: {row.sr_no}
                                                        </p>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            type="button"
                                                            className={statusButtonClass(currentStatus === 'present', 'present')}
                                                            onClick={() => updateStatus(row.id, 'present')}
                                                        >
                                                            Present
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={statusButtonClass(currentStatus === 'absent', 'absent')}
                                                            onClick={() => updateStatus(row.id, 'absent')}
                                                        >
                                                            Absent
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={statusButtonClass(currentStatus === 'late', 'late')}
                                                            onClick={() => updateStatus(row.id, 'late')}
                                                        >
                                                            Late
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={statusButtonClass(currentStatus === 'leave', 'leave')}
                                                            onClick={() => updateStatus(row.id, 'leave')}
                                                        >
                                                            On leave
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <div className="grid gap-4 rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-4 lg:grid-cols-[1fr,220px]">
                                <label className="flex items-center gap-3 text-sm text-[var(--dashboard-heading)]">
                                    <input
                                        type="checkbox"
                                        checked={saveForm.data.send_absence_alerts}
                                        onChange={(event) =>
                                            saveForm.setData('send_absence_alerts', event.target.checked)
                                        }
                                    />
                                    Send WhatsApp alert for continuous absentees after save
                                </label>

                                <button
                                    type="submit"
                                    className="rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:opacity-60"
                                    disabled={saveForm.processing || !saveForm.data.class_id}
                                >
                                    {saveForm.processing ? 'Saving attendance...' : 'Save attendance'}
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
                                    alertForm.post(routes.send_absence_alerts, {
                                        preserveScroll: true,
                                    });
                                }}
                            >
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
                                            alertForm.setData('absence_days', event.target.value)
                                        }
                                    />
                                </div>
                                <InputError className="mt-1" message={alertForm.errors.absence_days} />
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
                                    {alertForm.processing ? 'Sending alerts...' : 'Send absence alerts'}
                                </button>
                                {!communication.whatsapp_enabled ? (
                                    <p className="text-sm text-rose-600">
                                        WhatsApp is not enabled in school communication settings.
                                    </p>
                                ) : null}
                            </form>
                        </DashboardSection>
                    </div>
                </div>
            </DashboardSection>
        </div>
    );
}

AttendanceIndex.layout = (page: React.ReactNode) => <TenantLayout>{page}</TenantLayout>;
