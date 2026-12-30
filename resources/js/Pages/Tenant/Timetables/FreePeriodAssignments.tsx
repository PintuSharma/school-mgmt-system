import { router } from '@inertiajs/react';
import {
    CheckCircle2,
    MessageCircle,
    Printer,
    Sparkles,
    Trash2,
} from 'lucide-react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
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
    subject: string | null;
    mobile_no: string | null;
    regular_periods: number;
};

type FreeTeacherOption = {
    id: number;
    name: string;
    subject: string | null;
    mobile_no: string | null;
    total_load: number;
    subject_match: boolean;
};

type AffectedPeriod = {
    entry_id: number;
    class_id: number | null;
    class_label: string;
    period_number: number;
    period_label: string;
    time_range: string;
    subject_label: string;
    absent_teacher_id: number;
    absent_teacher_label: string;
    assigned_substitution: {
        id: number;
        substitute_teacher_id: number;
        substitute_teacher_label: string | null;
        substitute_mobile: string | null;
        whatsapp_url: string | null;
        notify_url: string;
        delete_url: string;
    } | null;
    free_teachers: FreeTeacherOption[];
};

type MonthlyRow = {
    id: number;
    substitution_date: string;
    raw_date: string;
    period_number: number;
    period_label: string;
    class_label: string;
    subject_label: string;
    absent_teacher_label: string;
    substitute_teacher_label: string;
    reason: string;
    whatsapp_url: string | null;
    notify_url: string;
    delete_url: string;
};

type Props = {
    school_name: string;
    date: string;
    month: string;
    month_label: string;
    day_key: string;
    timetable_id: number | null;
    timetables: TimetableOption[];
    days: DayOption[];
    teachers: TeacherOption[];
    absent_teacher_ids: number[];
    affected_periods: AffectedPeriod[];
    monthly_substitutions: MonthlyRow[];
    monthly_teacher_summary: { teacher_name: string; count: number }[];
    whatsapp_configured: boolean;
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
    school_name,
    date,
    month,
    month_label,
    day_key,
    timetable_id,
    timetables,
    teachers,
    absent_teacher_ids,
    affected_periods,
    monthly_substitutions,
    monthly_teacher_summary,
    whatsapp_configured,
    can_manage,
    table_ready,
    routes,
}: Props) {
    const [sendWhatsapp, setSendWhatsapp] = React.useState(true);
    const [reason, setReason] = React.useState('On Leave');
    const [busyId, setBusyId] = React.useState<number | null>(null);
    const [autoBusy, setAutoBusy] = React.useState(false);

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
        month?: string;
        timetable_id?: number | null;
        absent_teacher_ids?: number[];
    }) => {
        const nextAbsent = overrides.absent_teacher_ids ?? absent_teacher_ids;
        router.get(
            routes.index,
            {
                date: overrides.date ?? date,
                month: overrides.month ?? month,
                timetable_id: overrides.timetable_id ?? timetable_id ?? undefined,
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

        setBusyId(period.entry_id);
        router.post(
            routes.store,
            {
                substitution_date: date,
                timetable_id,
                timetable_entry_id: period.entry_id,
                substitute_teacher_id: Number(subId),
                reason,
                send_whatsapp: sendWhatsapp,
            },
            {
                preserveScroll: true,
                onFinish: () => setBusyId(null),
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
                send_whatsapp: sendWhatsapp,
            },
            {
                preserveScroll: true,
                onFinish: () => setAutoBusy(false),
            },
        );
    };

    const handleSendWhatsapp = (row: {
        notify_url: string;
        whatsapp_url: string | null;
    }) => {
        if (whatsapp_configured) {
            router.post(row.notify_url, {}, { preserveScroll: true });
            return;
        }
        if (row.whatsapp_url) {
            window.open(row.whatsapp_url, '_blank', 'noopener,noreferrer');
        }
    };

    const handleRemove = (deleteUrl: string) => {
        router.delete(deleteUrl, { preserveScroll: true });
    };

    const handlePrintMonthlyReport = () => {
        const escapeHtml = (value: string) =>
            value
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');

        const summaryHtml = monthly_teacher_summary
            .map(
                (item) =>
                    `<span class="chip">${escapeHtml(item.teacher_name)}: <b>${item.count}</b></span>`,
            )
            .join('');

        const rowsHtml =
            monthly_substitutions.length === 0
                ? `<tr><td colspan="8" style="text-align:center;padding:8px;color:#64748b;">No assignments recorded for ${escapeHtml(month_label)}.</td></tr>`
                : monthly_substitutions
                      .map(
                          (row, index) => `<tr>
                            <td class="c">${index + 1}</td>
                            <td class="nw">${escapeHtml(row.substitution_date)}</td>
                            <td class="nw">${escapeHtml(row.period_label.replace('Period ', 'P'))}</td>
                            <td class="nw">${escapeHtml(row.class_label)}</td>
                            <td>${escapeHtml(row.subject_label)}</td>
                            <td>${escapeHtml(row.absent_teacher_label)}</td>
                            <td><b>${escapeHtml(row.substitute_teacher_label)}</b></td>
                            <td class="nw">${escapeHtml(row.reason)}</td>
                        </tr>`,
                      )
                      .join('');

        const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(school_name)} - ${escapeHtml(month_label)}</title>
<style>
  @page { size: A4 portrait; margin: 7mm 8mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #0f172a; font-size: 10px; line-height: 1.25; }
  .head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.5px solid #0f172a; padding-bottom: 4px; margin-bottom: 5px; }
  .head h1 { margin: 0; font-size: 13px; font-weight: 800; text-transform: uppercase; }
  .head .sub { font-size: 10px; font-weight: 700; color: #334155; }
  .summary { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 6px; }
  .chip { border: 1px solid #cbd5e1; border-radius: 3px; padding: 1px 5px; font-size: 9px; background: #f8fafc; }
  table { width: 100%; border-collapse: collapse; font-size: 9.5px; }
  th, td { border: 1px solid #cbd5e1; padding: 2.5px 5px; text-align: left; vertical-align: middle; }
  th { background: #f1f5f9; font-weight: 700; font-size: 9px; text-transform: uppercase; }
  tr:nth-child(even) td { background: #fafafa; }
  .nw { white-space: nowrap; }
  .c { text-align: center; width: 22px; }
</style>
</head>
<body>
  <div class="head">
    <h1>${escapeHtml(school_name)}</h1>
    <div class="sub">Free Period Register — ${escapeHtml(month_label)} (${monthly_substitutions.length})</div>
  </div>
  ${summaryHtml ? `<div class="summary">${summaryHtml}</div>` : ''}
  <table>
    <thead>
      <tr>
        <th class="c">#</th>
        <th>Date</th>
        <th>Per.</th>
        <th>Class</th>
        <th>Subject</th>
        <th>On Leave</th>
        <th>Assigned Teacher</th>
        <th>Reason</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;

        const win = window.open('', '_blank', 'width=960,height=720');
        if (!win) {
            window.print();
            return;
        }
        win.document.open();
        win.document.write(html);
        win.document.close();
        win.focus();
        setTimeout(() => {
            win.print();
            win.close();
        }, 250);
    };

    const uncoveredCount = affected_periods.filter(
        (p) => p.assigned_substitution === null,
    ).length;

    return (
        <div className="space-y-6">
            {/* Screen View (Hidden when printing monthly report) */}
            <div className="space-y-6 print:hidden">
                {!table_ready && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3 text-sm text-amber-900">
                        Please run database migrations (`php artisan migrate`) to
                        enable saving assignments.
                    </div>
                )}

                {/* 1. Simple Free Period Assignment */}
                <DashboardSection
                    title="Assign Free Teacher"
                    subtitle="Pick a date, click the teacher(s) on leave, and assign a free teacher from the table below."
                    action={
                        can_manage && uncoveredCount > 0 ? (
                            <button
                                type="button"
                                disabled={autoBusy}
                                onClick={handleAutoAssign}
                                className="inline-flex items-center rounded-[14px] bg-[var(--dashboard-button)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-md disabled:opacity-60"
                            >
                                <Sparkles className="mr-2 size-4" />
                                {autoBusy
                                    ? 'Assigning...'
                                    : `Auto-Assign All (${uncoveredCount})`}
                            </button>
                        ) : null
                    }
                >
                    <div className="grid gap-4 md:grid-cols-4">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[var(--dashboard-muted)] uppercase">
                                Date
                            </label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) =>
                                    navigateWithFilters({ date: e.target.value })
                                }
                                className="h-10 w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3 text-sm font-medium text-[var(--dashboard-heading)] outline-none"
                            />
                        </div>

                        {timetables.length > 1 && (
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[var(--dashboard-muted)] uppercase">
                                    Timetable
                                </label>
                                <select
                                    value={timetable_id ?? ''}
                                    onChange={(e) =>
                                        navigateWithFilters({
                                            timetable_id: Number(e.target.value),
                                        })
                                    }
                                    className="h-10 w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3 text-sm font-medium text-[var(--dashboard-heading)] outline-none"
                                >
                                    {timetables.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[var(--dashboard-muted)] uppercase">
                                Reason
                            </label>
                            <select
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="h-10 w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3 text-sm font-medium text-[var(--dashboard-heading)] outline-none"
                            >
                                <option value="On Leave">On Leave</option>
                                <option value="Medical Leave">Medical Leave</option>
                                <option value="Official Duty">Official Duty</option>
                            </select>
                        </div>

                        <div className="flex items-end">
                            <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[var(--dashboard-line)] bg-emerald-50/50 px-3 text-xs font-semibold text-emerald-900">
                                <input
                                    type="checkbox"
                                    checked={sendWhatsapp}
                                    onChange={(e) =>
                                        setSendWhatsapp(e.target.checked)
                                    }
                                    className="size-4 accent-emerald-600"
                                />
                                Send WhatsApp on Assign
                            </label>
                        </div>
                    </div>

                    {/* Simple Teacher on Leave Chips */}
                    <div className="mt-5">
                        <div className="mb-2 text-xs font-bold text-[var(--dashboard-muted)] uppercase">
                            Click Teacher(s) on Leave:
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {teachers.map((t) => {
                                const active = absent_teacher_ids.includes(t.id);
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => toggleAbsentTeacher(t.id)}
                                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                                            active
                                                ? 'border-rose-400 bg-rose-50 text-rose-800 shadow-2xs'
                                                : 'border-[var(--dashboard-line)] bg-white text-[var(--dashboard-heading)] hover:border-sky-300'
                                        }`}
                                    >
                                        {t.name}
                                        {t.subject ? ` (${t.subject})` : ''}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Simple Affected Periods DataTable */}
                    <div className="mt-6">
                        <DataTable
                            columns={[
                                {
                                    label: 'Period',
                                    key: 'period_label',
                                    render: (row: AffectedPeriod) => (
                                        <div>
                                            <div className="font-bold text-[var(--dashboard-heading)]">
                                                {row.period_label}
                                            </div>
                                            {row.time_range && (
                                                <div className="text-[11px] text-[var(--dashboard-muted)]">
                                                    {row.time_range}
                                                </div>
                                            )}
                                        </div>
                                    ),
                                },
                                { label: 'Class', key: 'class_label' },
                                { label: 'Subject', key: 'subject_label' },
                                {
                                    label: 'Teacher on Leave',
                                    key: 'absent_teacher_label',
                                },
                                {
                                    label: 'Assign Free Teacher',
                                    key: 'free_teachers',
                                    orderable: false,
                                    searchable: false,
                                    render: (row: AffectedPeriod) => (
                                        <select
                                            value={
                                                selectedSubstitutes[
                                                    row.entry_id
                                                ] ?? ''
                                            }
                                            onChange={(e) =>
                                                setSelectedSubstitutes(
                                                    (prev) => ({
                                                        ...prev,
                                                        [row.entry_id]:
                                                            e.target.value,
                                                    }),
                                                )
                                            }
                                            disabled={
                                                !can_manage ||
                                                row.free_teachers.length === 0
                                            }
                                            className="h-9 min-w-[200px] rounded-xl border border-[var(--dashboard-line)] bg-white px-2.5 text-xs font-medium text-[var(--dashboard-heading)] outline-none"
                                        >
                                            {row.free_teachers.length === 0 ? (
                                                <option value="">
                                                    No free teacher available
                                                </option>
                                            ) : (
                                                row.free_teachers.map((ft) => (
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
                                                    </option>
                                                ))
                                            )}
                                        </select>
                                    ),
                                },
                                {
                                    label: 'Action',
                                    key: 'actions',
                                    render: (row: AffectedPeriod) => {
                                        const assigned =
                                            row.assigned_substitution;
                                        const isBusy = busyId === row.entry_id;
                                        return (
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {can_manage && (
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            isBusy ||
                                                            !selectedSubstitutes[
                                                                row.entry_id
                                                            ]
                                                        }
                                                        onClick={() =>
                                                            handleAssign(row)
                                                        }
                                                        className="inline-flex h-8 items-center rounded-lg bg-[var(--dashboard-button)] px-3 text-xs font-bold text-[var(--dashboard-button-foreground)] disabled:opacity-50"
                                                    >
                                                        {isBusy
                                                            ? '...'
                                                            : assigned
                                                              ? 'Update'
                                                              : 'Assign'}
                                                    </button>
                                                )}

                                                {assigned && (
                                                    <>
                                                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700">
                                                            <CheckCircle2 className="size-3" />
                                                            {
                                                                assigned.substitute_teacher_label
                                                            }
                                                        </span>

                                                        {(whatsapp_configured ||
                                                            assigned.whatsapp_url) && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleSendWhatsapp(
                                                                        assigned,
                                                                    )
                                                                }
                                                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                                                title="Send WhatsApp notification"
                                                            >
                                                                <MessageCircle className="size-3.5" />
                                                                WhatsApp
                                                            </button>
                                                        )}

                                                        {can_manage && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleRemove(
                                                                        assigned.delete_url,
                                                                    )
                                                                }
                                                                className="inline-flex h-8 items-center rounded-lg border border-rose-200 bg-rose-50 px-2 text-xs text-rose-700 hover:bg-rose-100"
                                                                title="Remove"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        );
                                    },
                                },
                            ]}
                            rows={affected_periods}
                        />
                    </div>
                </DashboardSection>

                {/* 2. Monthly Assignment Check & Print */}
                <DashboardSection
                    title={`Monthly Assignment Report (${month_label})`}
                    subtitle="Check all free-period assignments for any month and print the monthly register."
                    action={
                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                type="month"
                                value={month}
                                onChange={(e) =>
                                    navigateWithFilters({
                                        month: e.target.value,
                                    })
                                }
                                className="h-10 rounded-xl border border-[var(--dashboard-line)] bg-white px-3 text-sm font-semibold text-[var(--dashboard-heading)] outline-none"
                            />
                            <button
                                type="button"
                                onClick={handlePrintMonthlyReport}
                                className="inline-flex h-10 items-center rounded-xl bg-[var(--dashboard-button)] px-4 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-sm"
                            >
                                <Printer className="mr-2 size-4" />
                                Print Monthly Report
                            </button>
                        </div>
                    }
                >
                    {monthly_teacher_summary.length > 0 && (
                        <div className="mb-5 flex flex-wrap gap-2">
                            {monthly_teacher_summary.map((item) => (
                                <span
                                    key={item.teacher_name}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1.5 text-xs font-semibold text-[var(--dashboard-heading)]"
                                >
                                    <span>{item.teacher_name}</span>
                                    <span className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-bold">
                                        {item.count} period
                                        {item.count === 1 ? '' : 's'}
                                    </span>
                                </span>
                            ))}
                        </div>
                    )}

                    <DataTable
                        columns={[
                            { label: 'Date', key: 'substitution_date' },
                            { label: 'Period', key: 'period_label' },
                            { label: 'Class', key: 'class_label' },
                            { label: 'Subject', key: 'subject_label' },
                            {
                                label: 'Teacher on Leave',
                                key: 'absent_teacher_label',
                            },
                            {
                                label: 'Assigned Teacher',
                                key: 'substitute_teacher_label',
                            },
                            { label: 'Reason', key: 'reason' },
                            {
                                label: 'Action',
                                key: 'actions',
                                render: (row: MonthlyRow) => (
                                    <div className="flex items-center gap-1.5">
                                        {(whatsapp_configured ||
                                            row.whatsapp_url) && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleSendWhatsapp(row)
                                                }
                                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                            >
                                                <MessageCircle className="size-3.5" />
                                                WhatsApp
                                            </button>
                                        )}
                                        {can_manage && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemove(row.delete_url)
                                                }
                                                className="inline-flex h-8 items-center rounded-lg border border-rose-200 bg-rose-50 px-2 text-xs text-rose-700 hover:bg-rose-100"
                                                title="Remove"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        )}
                                    </div>
                                ),
                            },
                        ]}
                        rows={monthly_substitutions}
                    />
                </DashboardSection>
            </div>

            {/* Clean Printable Monthly Report (Visible only when printing) */}
            <div className="hidden bg-white p-6 text-slate-900 print:block">
                <div className="border-b-2 border-slate-800 pb-3 text-center">
                    <h1 className="text-xl font-bold uppercase">
                        {school_name}
                    </h1>
                    <p className="mt-1 text-sm font-semibold">
                        Monthly Free-Period Teacher Assignment Register —{' '}
                        {month_label}
                    </p>
                </div>

                {monthly_teacher_summary.length > 0 && (
                    <div className="mt-4">
                        <h2 className="mb-2 text-xs font-bold uppercase">
                            Teacher-wise Monthly Summary
                        </h2>
                        <div className="flex flex-wrap gap-2 text-xs">
                            {monthly_teacher_summary.map((item) => (
                                <span
                                    key={item.teacher_name}
                                    className="rounded border border-slate-300 px-2.5 py-1"
                                >
                                    {item.teacher_name}:{' '}
                                    <strong>{item.count}</strong>
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                <table className="mt-5 w-full border-collapse text-left text-xs">
                    <thead>
                        <tr className="border-y border-slate-400 bg-slate-100">
                            <th className="border border-slate-300 px-2.5 py-2">
                                #
                            </th>
                            <th className="border border-slate-300 px-2.5 py-2">
                                Date
                            </th>
                            <th className="border border-slate-300 px-2.5 py-2">
                                Period
                            </th>
                            <th className="border border-slate-300 px-2.5 py-2">
                                Class
                            </th>
                            <th className="border border-slate-300 px-2.5 py-2">
                                Subject
                            </th>
                            <th className="border border-slate-300 px-2.5 py-2">
                                Teacher on Leave
                            </th>
                            <th className="border border-slate-300 px-2.5 py-2">
                                Assigned Free Teacher
                            </th>
                            <th className="border border-slate-300 px-2.5 py-2">
                                Reason
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {monthly_substitutions.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="border border-slate-300 px-3 py-4 text-center text-slate-500"
                                >
                                    No assignments recorded for {month_label}.
                                </td>
                            </tr>
                        ) : (
                            monthly_substitutions.map((row, index) => (
                                <tr key={row.id}>
                                    <td className="border border-slate-300 px-2.5 py-1.5">
                                        {index + 1}
                                    </td>
                                    <td className="border border-slate-300 px-2.5 py-1.5">
                                        {row.substitution_date}
                                    </td>
                                    <td className="border border-slate-300 px-2.5 py-1.5">
                                        {row.period_label}
                                    </td>
                                    <td className="border border-slate-300 px-2.5 py-1.5">
                                        {row.class_label}
                                    </td>
                                    <td className="border border-slate-300 px-2.5 py-1.5">
                                        {row.subject_label}
                                    </td>
                                    <td className="border border-slate-300 px-2.5 py-1.5">
                                        {row.absent_teacher_label}
                                    </td>
                                    <td className="border border-slate-300 px-2.5 py-1.5 font-semibold">
                                        {row.substitute_teacher_label}
                                    </td>
                                    <td className="border border-slate-300 px-2.5 py-1.5">
                                        {row.reason}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

FreePeriodAssignments.layout = (page: React.ReactNode) => (
    <TenantLayout title="Free Period Assignment">{page}</TenantLayout>
);
