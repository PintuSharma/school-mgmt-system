import { Link } from '@inertiajs/react';
import { ArrowLeft, Edit3, Printer } from 'lucide-react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';

type Period = {
    number: number;
    label_en: string;
    label_hi: string | null;
    time_range: string | null;
};

type Cell = {
    period_number: number;
    subject_en: string | null;
    subject_hi: string | null;
    teacher_en: string | null;
    teacher_hi: string | null;
    notes_en: string | null;
    notes_hi: string | null;
    has_entry: boolean;
};

type DayTable = {
    key: string;
    label_en: string;
    label_hi: string | null;
    rows: {
        class_en: string | null;
        class_hi: string | null;
        cells: Cell[];
    }[];
};

type Timetable = {
    id: number;
    title: string | null;
    title_en: string | null;
    title_hi: string | null;
    school_name: string | null;
    academic_session: string | null;
    language_mode: string;
    periods: Period[];
    day_tables: DayTable[];
    created_at: string | null;
};

type Props = {
    timetable: Timetable;
    index_url: string;
    edit_url: string | null;
    pdf_url: string;
};

function displayText(
    primary: string | null,
    secondary: string | null,
    mode: string,
) {
    if (mode === 'english') {
        return primary || secondary || ' ';
    }

    if (mode === 'hindi') {
        return secondary || primary || ' ';
    }

    if (!primary && !secondary) {
        return ' ';
    }

    return [secondary, primary].filter(Boolean).join('\n');
}

export default function TimetableShow({
    timetable,
    index_url,
    edit_url,
    pdf_url,
}: Props) {
    const [printLanguage, setPrintLanguage] = React.useState(
        timetable.language_mode,
    );
    const [printType, setPrintType] = React.useState('class');
    const printUrl = React.useMemo(() => {
        const params = new URLSearchParams({
            language: printLanguage,
            type: printType,
        });

        return `${pdf_url}?${params.toString()}`;
    }, [pdf_url, printLanguage, printType]);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between gap-3">
                <Link
                    href={index_url}
                    className="inline-flex items-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                >
                    <ArrowLeft className="mr-2 size-4" />
                    Back to timetables
                </Link>
                {edit_url ? (
                    <Link
                        href={edit_url}
                        className="inline-flex items-center rounded-[16px] border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700 no-underline"
                    >
                        <Edit3 className="mr-2 size-4" />
                        Edit timetable
                    </Link>
                ) : null}
                <div className="flex flex-wrap items-center gap-2 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] p-2">
                    <select
                        value={printLanguage}
                        onChange={(event) =>
                            setPrintLanguage(event.target.value)
                        }
                        className="rounded-[10px] border border-[var(--dashboard-line)] bg-white px-2 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                        aria-label="Print language"
                    >
                        <option value="bilingual">Hindi + English</option>
                        <option value="hindi">Hindi</option>
                        <option value="english">English</option>
                    </select>
                    <select
                        value={printType}
                        onChange={(event) => setPrintType(event.target.value)}
                        className="rounded-[10px] border border-[var(--dashboard-line)] bg-white px-2 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                        aria-label="Print timetable type"
                    >
                        <option value="class">Class-wise</option>
                        <option value="teacher">Teacher-wise</option>
                    </select>
                    <a
                        href={printUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center rounded-[12px] bg-[var(--dashboard-button)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                    >
                        <Printer className="mr-1 size-3.5" />
                        Print
                    </a>
                </div>
            </div>

            <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,247,255,0.94))] p-6 shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                <div className="text-center">
                    <div className="text-xs font-bold tracking-[0.25em] text-[var(--dashboard-muted)] uppercase">
                        Stored timetable preview
                    </div>
                    <h1 className="mt-2 text-2xl font-black text-[var(--dashboard-heading)]">
                        {timetable.title_hi ||
                            timetable.title_en ||
                            timetable.title}
                    </h1>
                    {timetable.language_mode === 'bilingual' &&
                    timetable.title_en &&
                    timetable.title_hi ? (
                        <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                            {timetable.title_en}
                        </div>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-sm text-[var(--dashboard-muted)]">
                        <span>{timetable.school_name}</span>
                        {timetable.academic_session ? (
                            <span>Session {timetable.academic_session}</span>
                        ) : null}
                        {timetable.created_at ? (
                            <span>Saved {timetable.created_at}</span>
                        ) : null}
                    </div>
                </div>
            </section>

            <div className="space-y-6">
                {timetable.day_tables.map((day) => (
                    <section
                        key={day.key}
                        className="overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-white shadow-[var(--dashboard-shadow)] dark:bg-slate-950"
                    >
                        <div className="border-b border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-5 py-4">
                            <div className="text-lg font-bold text-[var(--dashboard-heading)]">
                                {day.label_hi || day.label_en}
                            </div>
                            {timetable.language_mode === 'bilingual' &&
                            day.label_hi ? (
                                <div className="text-sm text-[var(--dashboard-muted)]">
                                    {day.label_en}
                                </div>
                            ) : null}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full border-collapse">
                                <thead>
                                    <tr className="bg-[var(--dashboard-chip)]/40">
                                        <th className="min-w-[140px] border-r border-b border-[var(--dashboard-line)] px-4 py-3 text-left text-xs font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                                            Class
                                        </th>
                                        {timetable.periods.map((period) => (
                                            <th
                                                key={`${day.key}-period-${period.number}`}
                                                className="min-w-[150px] border-r border-b border-[var(--dashboard-line)] px-3 py-3 text-center text-xs font-bold tracking-[0.16em] text-[var(--dashboard-muted)] uppercase last:border-r-0"
                                            >
                                                <div>
                                                    {period.label_hi ||
                                                        period.label_en}
                                                </div>
                                                {timetable.language_mode ===
                                                    'bilingual' &&
                                                period.label_hi ? (
                                                    <div className="mt-1 text-[10px] font-medium tracking-normal text-[var(--dashboard-muted)] normal-case">
                                                        {period.label_en}
                                                    </div>
                                                ) : null}
                                                {period.time_range ? (
                                                    <div className="mt-1 text-[10px] font-medium tracking-normal text-sky-700 normal-case">
                                                        {period.time_range}
                                                    </div>
                                                ) : null}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {day.rows.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={
                                                    timetable.periods.length + 1
                                                }
                                                className="px-4 py-10 text-center text-sm text-[var(--dashboard-muted)]"
                                            >
                                                No entries saved for this day.
                                            </td>
                                        </tr>
                                    ) : (
                                        day.rows.map((row, rowIndex) => (
                                            <tr
                                                key={`${day.key}-row-${rowIndex}`}
                                                className="align-top"
                                            >
                                                <td className="border-r border-b border-[var(--dashboard-line)] px-4 py-4 font-semibold text-[var(--dashboard-heading)]">
                                                    <div>
                                                        {row.class_hi ||
                                                            row.class_en}
                                                    </div>
                                                    {timetable.language_mode ===
                                                        'bilingual' &&
                                                    row.class_hi ? (
                                                        <div className="mt-1 text-xs font-medium text-[var(--dashboard-muted)]">
                                                            {row.class_en}
                                                        </div>
                                                    ) : null}
                                                </td>
                                                {row.cells.map(
                                                    (cell, cellIndex) => (
                                                        <td
                                                            key={`${day.key}-row-${rowIndex}-cell-${cellIndex}`}
                                                            className="border-r border-b border-[var(--dashboard-line)] px-3 py-3 text-center last:border-r-0"
                                                        >
                                                            {cell.has_entry ? (
                                                                <div className="space-y-2">
                                                                    <div className="text-sm font-semibold whitespace-pre-line text-[var(--dashboard-heading)]">
                                                                        {displayText(
                                                                            cell.subject_en,
                                                                            cell.subject_hi,
                                                                            timetable.language_mode,
                                                                        )}
                                                                    </div>
                                                                    {cell.teacher_en ||
                                                                    cell.teacher_hi ? (
                                                                        <div className="text-xs whitespace-pre-line text-sky-700">
                                                                            {displayText(
                                                                                cell.teacher_en,
                                                                                cell.teacher_hi,
                                                                                timetable.language_mode,
                                                                            )}
                                                                        </div>
                                                                    ) : null}
                                                                    {cell.notes_en ||
                                                                    cell.notes_hi ? (
                                                                        <div className="text-[11px] whitespace-pre-line text-[var(--dashboard-muted)]">
                                                                            {displayText(
                                                                                cell.notes_en,
                                                                                cell.notes_hi,
                                                                                timetable.language_mode,
                                                                            )}
                                                                        </div>
                                                                    ) : null}
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-[var(--dashboard-muted)]">
                                                                    -
                                                                </span>
                                                            )}
                                                        </td>
                                                    ),
                                                )}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
}

TimetableShow.layout = (page: React.ReactNode) => (
    <TenantLayout title="Timetable Preview">{page}</TenantLayout>
);
