import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ChevronDown,
    Download,
    Edit3,
    FileSpreadsheet,
    FileText,
    Printer,
} from 'lucide-react';
import React from 'react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import TenantLayout from '@/Layouts/TenantLayout';

type Period = {
    number: number;
    label_en: string;
    label_hi: string | null;
    time_range: string | null;
};
type Interval = {
    after_period: number;
    label_en: string;
    label_hi: string | null;
    start_time: string | null;
    end_time: string | null;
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

type PeriodEntry = {
    day_en: string;
    day_hi: string | null;
    subject_en: string | null;
    subject_hi: string | null;
    teacher_en: string | null;
    teacher_hi: string | null;
};

type ClassRow = {
    class_en: string | null;
    class_hi: string | null;
    cells: {
        period_number: number;
        entries: PeriodEntry[];
    }[];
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
    school_name_en: string | null;
    school_name_hi: string | null;
    academic_session: string | null;
    effective_date: string | null;
    language_mode: string;
    periods: Period[];
    intervals: Interval[];
    day_tables: DayTable[];
    class_rows: ClassRow[];
    created_at: string | null;
};

type Props = {
    timetable: Timetable;
    index_url: string;
    edit_url: string | null;
    pdf_url: string;
    excel_url: string;
    word_url: string;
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
    excel_url,
    word_url,
}: Props) {
    const [printLanguage, setPrintLanguage] = React.useState(
        timetable.language_mode,
    );
    const [printType, setPrintType] = React.useState('class');
    const [printOrientation, setPrintOrientation] = React.useState('landscape');
    const [printPaper, setPrintPaper] = React.useState('A4');
    const exportQuery = React.useMemo(() => {
        const params = new URLSearchParams({
            language: printLanguage,
            type:
                printType === 'class_legal'
                    ? 'class_legal'
                    : printType === 'teacher_legal'
                      ? 'teacher_legal'
                      : printType,
            orientation: printOrientation,
            paper:
                printType === 'class_legal' || printType === 'teacher_legal'
                    ? 'Legal'
                    : printPaper,
        });

        return params.toString();
    }, [printLanguage, printType, printOrientation, printPaper]);

    const printUrl = `${pdf_url}?${exportQuery}`;
    const excelExportUrl = `${excel_url}?${exportQuery}`;
    const wordExportUrl = `${word_url}?${exportQuery}`;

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
                        <option value="class_legal">
                            One-page Legal — Class-wise
                        </option>
                        <option value="teacher_legal">
                            One-page Legal — Teacher-wise
                        </option>
                        <option value="class_per_page">
                            One page per class
                        </option>
                        <option value="teacher">Teacher-wise</option>
                    </select>
                    <select
                        value={printOrientation}
                        onChange={(event) =>
                            setPrintOrientation(event.target.value)
                        }
                        className="rounded-[10px] border border-[var(--dashboard-line)] bg-white px-2 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                        aria-label="Print orientation"
                    >
                        <option value="landscape">Landscape</option>
                        <option value="portrait">Portrait</option>
                    </select>
                    <select
                        value={printPaper}
                        onChange={(event) => setPrintPaper(event.target.value)}
                        className="rounded-[10px] border border-[var(--dashboard-line)] bg-white px-2 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                        aria-label="Print paper size"
                    >
                        <option value="A4">A4</option>
                        <option value="Legal">Legal</option>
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
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-white px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] shadow-sm transition hover:bg-slate-50"
                            >
                                <Download className="mr-1.5 size-3.5" />
                                Export
                                <ChevronDown className="ml-1 size-3.5 opacity-70" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem asChild>
                                <a
                                    href={excelExportUrl}
                                    className="flex w-full cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                >
                                    <FileSpreadsheet className="size-4 text-emerald-600" />
                                    Export as Excel (.xlsx)
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a
                                    href={wordExportUrl}
                                    className="flex w-full cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                >
                                    <FileText className="size-4 text-blue-600" />
                                    Export as Word (.docx)
                                </a>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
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
                        <span>
                            {timetable.school_name_en || timetable.school_name}
                        </span>
                        {timetable.language_mode === 'bilingual' &&
                        timetable.school_name_hi ? (
                            <span>{timetable.school_name_hi}</span>
                        ) : null}
                        {timetable.academic_session ? (
                            <span>Session {timetable.academic_session}</span>
                        ) : null}
                        {timetable.effective_date ? (
                            <span>
                                प्रभावित तिथि: {timetable.effective_date} /
                                Effective Date: {timetable.effective_date}
                            </span>
                        ) : null}
                    </div>
                </div>
            </section>

            {timetable.intervals?.length ? (
                <section className="rounded-[24px] border border-amber-200 bg-amber-50/70 p-5 dark:bg-amber-950/20">
                    <div className="text-sm font-bold text-amber-900 dark:text-amber-100">
                        Lunch break
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3">
                        {timetable.intervals.map((interval, index) => (
                            <div
                                key={`interval-${index}`}
                                className="rounded-[14px] border border-amber-200 bg-white/80 px-4 py-3 text-sm dark:bg-white/5"
                            >
                                <span className="font-semibold">
                                    {interval.label_hi || interval.label_en}
                                </span>
                                {timetable.language_mode === 'bilingual' &&
                                interval.label_hi ? (
                                    <span className="ml-2 text-[var(--dashboard-muted)]">
                                        ({interval.label_en})
                                    </span>
                                ) : null}
                                <span className="ml-3 text-amber-700">
                                    After period {interval.after_period}
                                </span>
                                {interval.start_time || interval.end_time ? (
                                    <span className="ml-3 font-semibold text-sky-700">
                                        {interval.start_time || '--:--'} -{' '}
                                        {interval.end_time || '--:--'}
                                    </span>
                                ) : null}
                            </div>
                        ))}
                    </div>
                </section>
            ) : null}

            <section className="overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-white shadow-[var(--dashboard-shadow)] dark:bg-slate-950">
                <div className="border-b border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-5 py-4">
                    <div className="text-lg font-bold text-[var(--dashboard-heading)]">
                        Period-wise timetable
                    </div>
                    <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                        Days with the same assignment are grouped into ranges
                        such as Mon - Sat.
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse">
                        <thead>
                            <tr className="bg-[var(--dashboard-chip)]/40">
                                <th className="min-w-[140px] border-r border-b border-[var(--dashboard-line)] px-4 py-3 text-left text-xs font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                                    Class
                                </th>
                                {timetable.periods.map((period) => (
                                    <React.Fragment
                                        key={`period-${period.number}`}
                                    >
                                        <th className="min-w-[170px] border-r border-b border-[var(--dashboard-line)] px-3 py-3 text-center text-xs font-bold tracking-[0.16em] text-[var(--dashboard-muted)] uppercase">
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
                                        {timetable.intervals
                                            .filter(
                                                (interval) =>
                                                    interval.after_period ===
                                                    period.number,
                                            )
                                            .map((interval, index) => (
                                                <th
                                                    key={`lunch-${period.number}-${index}`}
                                                    className="min-w-[90px] border-r border-b border-amber-300 bg-amber-100 px-2 py-3 text-center text-[10px] font-bold text-amber-900 dark:bg-amber-950/40 dark:text-amber-100"
                                                >
                                                    <div>
                                                        {interval.label_hi ||
                                                            interval.label_en}
                                                    </div>
                                                    {interval.start_time ||
                                                    interval.end_time ? (
                                                        <div className="mt-1 font-medium">
                                                            {interval.start_time ||
                                                                '--:--'}{' '}
                                                            -{' '}
                                                            {interval.end_time ||
                                                                '--:--'}
                                                        </div>
                                                    ) : null}
                                                </th>
                                            ))}
                                    </React.Fragment>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {timetable.class_rows.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={
                                            timetable.periods.length +
                                            timetable.intervals.length +
                                            1
                                        }
                                        className="px-4 py-10 text-center text-sm text-[var(--dashboard-muted)]"
                                    >
                                        No entries saved.
                                    </td>
                                </tr>
                            ) : (
                                timetable.class_rows.map((row, rowIndex) => (
                                    <tr
                                        key={`class-row-${rowIndex}`}
                                        className="align-top"
                                    >
                                        <td className="border-r border-b border-[var(--dashboard-line)] px-4 py-4 font-semibold text-[var(--dashboard-heading)]">
                                            <div>
                                                {row.class_hi || row.class_en}
                                            </div>
                                            {timetable.language_mode ===
                                                'bilingual' && row.class_hi ? (
                                                <div className="mt-1 text-xs font-medium text-[var(--dashboard-muted)]">
                                                    {row.class_en}
                                                </div>
                                            ) : null}
                                        </td>
                                        {row.cells.map((cell) => (
                                            <React.Fragment
                                                key={`class-${rowIndex}-period-${cell.period_number}`}
                                            >
                                                <td className="border-r border-b border-[var(--dashboard-line)] px-3 py-3 text-center">
                                                    {cell.entries.length ? (
                                                        cell.entries.map(
                                                            (
                                                                entry,
                                                                entryIndex,
                                                            ) => (
                                                                <div
                                                                    key={`${entry.day_en}-${entryIndex}`}
                                                                    className={
                                                                        entryIndex
                                                                            ? 'mt-3 border-t border-dashed border-[var(--dashboard-line)] pt-3'
                                                                            : ''
                                                                    }
                                                                >
                                                                    <div className="text-xs font-bold text-violet-700">
                                                                        {timetable.language_mode ===
                                                                        'hindi'
                                                                            ? entry.day_hi ||
                                                                              entry.day_en
                                                                            : entry.day_en}
                                                                    </div>
                                                                    <div className="mt-1 text-sm font-semibold whitespace-pre-line text-[var(--dashboard-heading)]">
                                                                        {displayText(
                                                                            entry.subject_en,
                                                                            entry.subject_hi,
                                                                            timetable.language_mode,
                                                                        )}
                                                                    </div>
                                                                    {entry.teacher_en ||
                                                                    entry.teacher_hi ? (
                                                                        <div className="mt-1 text-xs whitespace-pre-line text-sky-700">
                                                                            {displayText(
                                                                                entry.teacher_en,
                                                                                entry.teacher_hi,
                                                                                timetable.language_mode,
                                                                            )}
                                                                        </div>
                                                                    ) : null}
                                                                </div>
                                                            ),
                                                        )
                                                    ) : (
                                                        <span className="text-xs text-[var(--dashboard-muted)]">
                                                            -
                                                        </span>
                                                    )}
                                                </td>
                                                {timetable.intervals
                                                    .filter(
                                                        (interval) =>
                                                            interval.after_period ===
                                                            cell.period_number,
                                                    )
                                                    .map((interval, index) => (
                                                        <td
                                                            key={`class-${rowIndex}-lunch-${cell.period_number}-${index}`}
                                                            className="border-r border-b border-amber-200 bg-amber-50 px-2 py-3 text-center text-[10px] font-semibold text-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
                                                        >
                                                            {interval.label_hi ||
                                                                interval.label_en}
                                                        </td>
                                                    ))}
                                            </React.Fragment>
                                        ))}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

TimetableShow.layout = (page: React.ReactNode) => (
    <TenantLayout title="Timetable Preview">{page}</TenantLayout>
);
