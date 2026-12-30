import { Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    Printer,
    Sparkles,
    Trash2,
    UserCheck,
    UserMinus,
    Users,
} from 'lucide-react';
import React from 'react';
import {
    DashboardSection,
    MetricCard,
} from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type TimetableOption = {
    id: number;
    title: string;
    academic_session: string | null;
};

type DayOption = {
    key: string;
    label: string;
};

type TeacherOption = {
    id: number;
    name: string;
    post: string | null;
    subject: string | null;
    regular_periods: number;
};

type FreeTeacherOption = {
    id: number;
    name: string;
    post: string | null;
    subject: string | null;
    mobile_no: string | null;
    regular_periods: number;
    substitution_periods: number;
    total_load: number;
    subject_match: boolean;
};

type AffectedPeriod = {
    entry_id: number;
    class_id: number | null;
    class_label: string;
    period_number: number;
    period_label: string;
    start_time: string | null;
    end_time: string | null;
    subject_id: number | null;
    subject_label: string;
    absent_teacher_id: number;
    absent_teacher_label: string;
    assigned_substitution: {
        id: number;
        substitute_teacher_id: number;
        substitute_teacher_label: string | null;
        reason: string | null;
        delete_url: string;
    } | null;
    free_teachers: FreeTeacherOption[];
};

type PeriodFreeOverview = {
    number: number;
    label: string;
    start_time: string | null;
    end_time: string | null;
    free_teachers: FreeTeacherOption[];
};

type SavedSubstitutionRow = {
    id: number;
    substitution_date: string | null;
    period_number: number;
    period_label: string;
    start_time: string | null;
    end_time: string | null;
    class_label: string | null;
    subject_label: string | null;
    absent_teacher_label: string | null;
    substitute_teacher_label: string | null;
    reason: string | null;
    delete_url: string;
};

type Props = {
    date: string;
    day_key: string;
    timetable_id: number | null;
    timetables: TimetableOption[];
    days: DayOption[];
    teachers: TeacherOption[];
    absent_teacher_ids: number[];
    affected_periods: AffectedPeriod[];
    period_free_overview: PeriodFreeOverview[];
    saved_substitutions: SavedSubstitutionRow[];
    can_manage: boolean;
    table_ready: boolean;
    routes: {
        index: string;
        store: string;
        auto_assign: string;
        timetables: string;
    };
};

export default function FreePeriodAssignments({
    date,
    day_key,
    timetable_id,
    timetables,
    days,
    teachers,
    absent_teacher_ids,
    affected_periods,
    period_free_overview,
    saved_substitutions,
    can_manage,
    table_ready,
    routes,
}: Props) {
    const [teacherSearch, setTeacherSearch] = React.useState('');
    const [selectedSubstitutes, setSelectedSubstitutes] = React.useState<
        Record<number, string>
    >(() => {
        const initial: Record<number, string> = {};
        affected_periods.forEach((p) => {
            if (p.assigned_substitution) {
                initial[p.entry_id] = String(
                    p.assigned_substitution.substitute_teacher_id,
                );
            } else if (p.free_teachers.length > 0) {
                initial[p.entry_id] = String(p.free_teachers[0].id);
            }
        });
        return initial;
    });
    const [reason, setReason] = React.useState('On Leave');
    const [busyEntryId, setBusyEntryId] = React.useState<number | null>(null);
    const [autoBusy, setAutoBusy] = React.useState(false);

    React.useEffect(() => {
        setSelectedSubstitutes((prev) => {
            const next: Record<number, string> = { ...prev };
            affected_periods.forEach((p) => {
                if (p.assigned_substitution) {
                    next[p.entry_id] = String(
                        p.assigned_substitution.substitute_teacher_id,
                    );
                } else if (!next[p.entry_id] && p.free_teachers.length > 0) {
                    next[p.entry_id] = String(p.free_teachers[0].id);
                }
            });
            return next;
        });
    }, [affected_periods]);

    const navigateWithFilters = (overrides: {
        date?: string;
        timetable_id?: number | null;
        day_key?: string;
        absent_teacher_ids?: number[];
    }) => {
        const nextAbsent = overrides.absent_teacher_ids ?? absent_teacher_ids;
        router.get(
            routes.index,
            {
                date: overrides.date ?? date,
                timetable_id: overrides.timetable_id ?? timetable_id ?? undefined,
                day_key: overrides.day_key ?? (overrides.date ? undefined : day_key),
                absent_teacher_ids:
                    nextAbsent.length > 0 ? nextAbsent.join(',') : undefined,
            },
            { preserveScroll: true, preserveState: false },
        );
    };

    const toggleAbsentTeacher = (teacherId: number) => {
        const exists = absent_teacher_ids.includes(teacherId);
        const nextIds = exists
            ? absent_teacher_ids.filter((id) => id !== teacherId)
            : [...absent_teacher_ids, teacherId];
        navigateWithFilters({ absent_teacher_ids: nextIds });
    };

    const handleAssign = (period: AffectedPeriod) => {
        const subId = selectedSubstitutes[period.entry_id];
        if (!subId || !timetable_id) return;

        setBusyEntryId(period.entry_id);
        router.post(
            routes.store,
            {
                substitution_date: date,
                timetable_id,
                timetable_entry_id: period.entry_id,
                substitute_teacher_id: Number(subId),
                reason,
            },
            {
                preserveScroll: true,
                onFinish: () => setBusyEntryId(null),
            },
        );
    };

    const handleAutoAssign = () => {
        if (!timetable_id || absent_teacher_ids.length === 0) return;
        setAutoBusy(true);
        router.post(
            routes.auto_assign,
            {
                substitution_date: date,
                timetable_id,
                day_key,
                absent_teacher_ids,
                reason,
            },
            {
                preserveScroll: true,
                onFinish: () => setAutoBusy(false),
            },
        );
    };

    const handleRemove = (deleteUrl: string) => {
        router.delete(deleteUrl, { preserveScroll: true });
    };

    const coveredCount = affected_periods.filter(
        (p) => p.assigned_substitution !== null,
    ).length;
    const uncoveredCount = affected_periods.length - coveredCount;

    const filteredTeachers = teachers.filter((t) => {
        const q = teacherSearch.trim().toLowerCase();
        if (!q) return true;
        return (
            t.name.toLowerCase().includes(q) ||
            (t.subject ?? '').toLowerCase().includes(q) ||
            (t.post ?? '').toLowerCase().includes(q)
        );
    });

    return (
        <div className="space-y-6">
            {!table_ready && (
                <div className="flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
                    <AlertCircle className="size-5 shrink-0 text-amber-600" />
                    <span>
                        Database migration for{' '}
                        <strong>teacher_substitutions</strong> has not been run
                        on this tenant yet. Run migrations to save assignments.
                    </span>
                </div>
            )}

            {/* Summary Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                    label="Teachers on Leave"
                    value={absent_teacher_ids.length}
                    helper="Marked absent for this date"
                    icon={UserMinus}
                />
                <MetricCard
                    label="Affected Periods"
                    value={affected_periods.length}
                    helper="Scheduled classes needing cover"
                    icon={Clock}
                />
                <MetricCard
                    label="Assigned / Covered"
                    value={coveredCount}
                    helper="Covered by free teachers"
                    icon={UserCheck}
                />
                <MetricCard
                    label="Needs Substitute"
                    value={uncoveredCount}
                    helper="Awaiting free-teacher assignment"
                    icon={AlertCircle}
                />
            </div>

            {/* Step 1: Date, Timetable & Leave Teachers */}
            <DashboardSection
                title="Free Period Teacher Assignment"
                subtitle="Select a date and mark teachers who are on leave. Only teachers who are free in each affected period can be assigned."
                action={
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={routes.timetables}
                            className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            <ArrowLeft className="mr-2 size-4" />
                            Timetables
                        </Link>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-heading)]"
                        >
                            <Printer className="mr-2 size-4" />
                            Print Sheet
                        </button>
                        {can_manage && uncoveredCount > 0 && (
                            <button
                                type="button"
                                disabled={autoBusy}
                                onClick={handleAutoAssign}
                                className="inline-flex items-center rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-md disabled:opacity-60"
                            >
                                <Sparkles className="mr-2 size-4" />
                                {autoBusy
                                    ? 'Assigning...'
                                    : `Auto-Assign (${uncoveredCount})`}
                            </button>
                        )}
                    </div>
                }
            >
                <div className="grid gap-4 md:grid-cols-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-muted)] uppercase">
                            Date
                        </label>
                        <div className="relative">
                            <input
                                type="date"
                                value={date}
                                onChange={(e) =>
                                    navigateWithFilters({ date: e.target.value })
                                }
                                className="h-11 w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white px-3.5 text-sm font-medium text-[var(--dashboard-heading)] outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-muted)] uppercase">
                            Timetable
                        </label>
                        <select
                            value={timetable_id ?? ''}
                            onChange={(e) =>
                                navigateWithFilters({
                                    timetable_id: Number(e.target.value),
                                })
                            }
                            className="h-11 w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white px-3.5 text-sm font-medium text-[var(--dashboard-heading)] outline-none"
                        >
                            {timetables.length === 0 && (
                                <option value="">No timetables found</option>
                            )}
                            {timetables.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.title}
                                    {t.academic_session
                                        ? ` (${t.academic_session})`
                                        : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-muted)] uppercase">
                            Day Schedule
                        </label>
                        <select
                            value={day_key}
                            onChange={(e) =>
                                navigateWithFilters({ day_key: e.target.value })
                            }
                            className="h-11 w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white px-3.5 text-sm font-medium text-[var(--dashboard-heading)] outline-none"
                        >
                            {days.map((d) => (
                                <option key={d.key} value={d.key}>
                                    {d.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-muted)] uppercase">
                            Leave Reason
                        </label>
                        <select
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="h-11 w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white px-3.5 text-sm font-medium text-[var(--dashboard-heading)] outline-none"
                        >
                            <option value="On Leave">On Leave</option>
                            <option value="Medical Leave">Medical Leave</option>
                            <option value="Official Duty">Official Duty</option>
                            <option value="Training / Exam Duty">
                                Training / Exam Duty
                            </option>
                        </select>
                    </div>
                </div>

                {/* Mark Teachers on Leave */}
                <div className="mt-6 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="text-sm font-bold text-[var(--dashboard-heading)]">
                                Step 1: Select Teacher(s) on Leave
                            </h3>
                            <p className="text-xs text-[var(--dashboard-muted)]">
                                Click any teacher below to mark them on leave and
                                view their periods needing coverage.
                            </p>
                        </div>
                        <input
                            type="text"
                            value={teacherSearch}
                            onChange={(e) => setTeacherSearch(e.target.value)}
                            placeholder="Filter teachers..."
                            className="h-9 w-56 rounded-xl border border-[var(--dashboard-line)] bg-white px-3 text-xs outline-none"
                        />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                        {filteredTeachers.map((teacher) => {
                            const isAbsent = absent_teacher_ids.includes(
                                teacher.id,
                            );
                            return (
                                <button
                                    key={teacher.id}
                                    type="button"
                                    onClick={() =>
                                        toggleAbsentTeacher(teacher.id)
                                    }
                                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                                        isAbsent
                                            ? 'border-rose-400 bg-rose-50 text-rose-800 shadow-xs'
                                            : 'border-[var(--dashboard-line)] bg-white text-[var(--dashboard-heading)] hover:border-sky-300'
                                    }`}
                                >
                                    <span>{teacher.name}</span>
                                    {teacher.subject && (
                                        <span className="rounded bg-black/5 px-1.5 py-0.5 text-[10px]">
                                            {teacher.subject}
                                        </span>
                                    )}
                                    <span className="text-[10px] opacity-70">
                                        {teacher.regular_periods}p
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </DashboardSection>

            {/* Step 2: Affected Periods & Free Teacher Assignment */}
            <DashboardSection
                title="Step 2: Assign Free Teachers to Affected Periods"
                subtitle={
                    absent_teacher_ids.length === 0
                        ? 'Select one or more teachers on leave above to see their scheduled periods.'
                        : `Showing ${affected_periods.length} scheduled period(s) for teachers on leave.`
                }
            >
                {absent_teacher_ids.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[var(--dashboard-line)] p-8 text-center text-sm text-[var(--dashboard-muted)]">
                        <Users className="mx-auto mb-2 size-8 opacity-50" />
                        No teacher marked on leave for {date}. Select a teacher
                        above to assign free-period substitutes.
                    </div>
                ) : affected_periods.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[var(--dashboard-line)] p-8 text-center text-sm text-[var(--dashboard-muted)]">
                        Selected teacher(s) have no scheduled classes on{' '}
                        <strong className="capitalize">{day_key}</strong>.
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {affected_periods.map((period) => {
                            const assigned = period.assigned_substitution;
                            const currentVal =
                                selectedSubstitutes[period.entry_id] ?? '';
                            const isBusy = busyEntryId === period.entry_id;

                            return (
                                <div
                                    key={period.entry_id}
                                    className={`rounded-2xl border p-5 transition ${
                                        assigned
                                            ? 'border-emerald-200 bg-emerald-50/40'
                                            : 'border-amber-200 bg-amber-50/30'
                                    }`}
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="rounded-lg bg-[var(--dashboard-button)] px-2.5 py-1 text-xs font-bold text-[var(--dashboard-button-foreground)]">
                                                    {period.period_label}
                                                </span>
                                                {(period.start_time ||
                                                    period.end_time) && (
                                                    <span className="text-xs font-medium text-[var(--dashboard-muted)]">
                                                        {period.start_time} –{' '}
                                                        {period.end_time}
                                                    </span>
                                                )}
                                            </div>
                                            <h4 className="mt-2 text-base font-bold text-[var(--dashboard-heading)]">
                                                {period.class_label} •{' '}
                                                {period.subject_label}
                                            </h4>
                                            <p className="mt-0.5 text-xs text-rose-700">
                                                On Leave:{' '}
                                                <strong>
                                                    {period.absent_teacher_label}
                                                </strong>
                                            </p>
                                        </div>

                                        {assigned ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                                                <CheckCircle2 className="size-3.5" />
                                                Assigned:{' '}
                                                {
                                                    assigned.substitute_teacher_label
                                                }
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                                                <AlertCircle className="size-3.5" />
                                                {period.free_teachers.length}{' '}
                                                free teacher(s)
                                            </span>
                                        )}
                                    </div>

                                    {can_manage && (
                                        <div className="mt-4 flex flex-wrap items-center gap-2">
                                            <select
                                                value={currentVal}
                                                onChange={(e) =>
                                                    setSelectedSubstitutes(
                                                        (prev) => ({
                                                            ...prev,
                                                            [period.entry_id]:
                                                                e.target.value,
                                                        }),
                                                    )
                                                }
                                                disabled={
                                                    period.free_teachers
                                                        .length === 0
                                                }
                                                className="h-10 min-w-[220px] flex-1 rounded-xl border border-[var(--dashboard-line)] bg-white px-3 text-xs font-medium text-[var(--dashboard-heading)] outline-none"
                                            >
                                                {period.free_teachers.length ===
                                                0 ? (
                                                    <option value="">
                                                        No free teachers in this
                                                        period
                                                    </option>
                                                ) : (
                                                    period.free_teachers.map(
                                                        (ft) => (
                                                            <option
                                                                key={ft.id}
                                                                value={ft.id}
                                                            >
                                                                {ft.subject_match
                                                                    ? '★ '
                                                                    : ''}
                                                                {ft.name}
                                                                {ft.subject
                                                                    ? ` (${ft.subject})`
                                                                    : ''}
                                                                {` — Load: ${ft.total_load}p`}
                                                            </option>
                                                        ),
                                                    )
                                                )}
                                            </select>

                                            <button
                                                type="button"
                                                disabled={
                                                    !currentVal ||
                                                    isBusy ||
                                                    period.free_teachers
                                                        .length === 0
                                                }
                                                onClick={() =>
                                                    handleAssign(period)
                                                }
                                                className="inline-flex h-10 items-center rounded-xl bg-[var(--dashboard-button)] px-4 text-xs font-bold text-[var(--dashboard-button-foreground)] transition hover:opacity-90 disabled:opacity-50"
                                            >
                                                {isBusy
                                                    ? 'Saving...'
                                                    : assigned
                                                      ? 'Reassign'
                                                      : 'Assign'}
                                            </button>

                                            {assigned && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemove(
                                                            assigned.delete_url,
                                                        )
                                                    }
                                                    className="inline-flex h-10 items-center rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                                    title="Remove assignment"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </DashboardSection>

            {/* Saved Substitutions Register */}
            <DashboardSection
                title="Daily Substitution Register"
                subtitle={`All assigned free-period substitutions for ${date}.`}
            >
                <DataTable
                    columns={[
                        { label: 'Period', key: 'period_label' },
                        { label: 'Class', key: 'class_label' },
                        { label: 'Subject', key: 'subject_label' },
                        { label: 'On Leave', key: 'absent_teacher_label' },
                        {
                            label: 'Assigned Free Teacher',
                            key: 'substitute_teacher_label',
                        },
                        { label: 'Reason', key: 'reason' },
                        ...(can_manage
                            ? [
                                  {
                                      label: 'Action',
                                      key: 'delete_url',
                                      render: (row: SavedSubstitutionRow) => (
                                          <button
                                              type="button"
                                              onClick={() =>
                                                  handleRemove(row.delete_url)
                                              }
                                              className="inline-flex items-center rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                          >
                                              <Trash2 className="mr-1 size-3.5" />
                                              Remove
                                          </button>
                                      ),
                                  },
                              ]
                            : []),
                    ]}
                    rows={saved_substitutions}
                />
            </DashboardSection>

            {/* Period-by-Period Free Teachers Overview */}
            {period_free_overview.length > 0 && (
                <DashboardSection
                    title="Free Teachers Availability by Period"
                    subtitle={`Overview of teachers with free periods on ${day_key.toUpperCase()} (${date}).`}
                >
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {period_free_overview.map((p) => (
                            <div
                                key={p.number}
                                className="rounded-2xl border border-[var(--dashboard-line)] bg-white p-4"
                            >
                                <div className="flex items-center justify-between border-b border-[var(--dashboard-line)] pb-2">
                                    <span className="text-sm font-bold text-[var(--dashboard-heading)]">
                                        {p.label}
                                    </span>
                                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                                        {p.free_teachers.length} free
                                    </span>
                                </div>
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    {p.free_teachers.length === 0 ? (
                                        <span className="text-xs text-[var(--dashboard-muted)]">
                                            All teachers busy
                                        </span>
                                    ) : (
                                        p.free_teachers.map((ft) => (
                                            <span
                                                key={ft.id}
                                                className="inline-flex items-center gap-1 rounded-lg bg-[var(--dashboard-chip)] px-2 py-1 text-[11px] font-medium text-[var(--dashboard-heading)]"
                                            >
                                                {ft.name}
                                                <span className="opacity-60">
                                                    ({ft.total_load}p)
                                                </span>
                                            </span>
                                        ))
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </DashboardSection>
            )}
        </div>
    );
}

FreePeriodAssignments.layout = (page: React.ReactNode) => (
    <TenantLayout title="Free Period Assignment">{page}</TenantLayout>
);
