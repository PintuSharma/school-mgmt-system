import { Link, useForm } from '@inertiajs/react';
import {
    ExternalLink,
    FileSpreadsheet,
    FileText,
    Image,
    Search,
    Trophy,
} from 'lucide-react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type RecordRow = {
    id: number;
    board: string;
    year: number;
    class_name: string;
    school_name: string;
    school_code: string | null;
    roll_number: string;
    student_name: string;
    percentage: string | null;
    result_status: string | null;
    updated_at: string | null;
};

type ResultSet = {
    board: string;
    year: number;
    class_name: string;
    school_code: string | null;
    school_name: string;
    students_count: number;
    last_imported_at: string | null;
    public_url: string;
    export_urls: {
        pdf: string;
        csv: string;
        excel: string;
        jpg: string;
        poster: string;
    };
};

type BoardResultsIndexProps = {
    routes: {
        import: string | null;
        public_lookup: string;
    };
    can_manage: boolean;
    fetch_form: {
        board: string;
        year: string;
        class: string;
        roll_ranges: string;
    };
    fetch_options: {
        boards: string[];
        years: string[];
        classes: string[];
    };
    fetch_url: string | null;
    records: {
        data: RecordRow[];
        total: number;
        from: number | null;
        to: number | null;
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    result_sets: ResultSet[];
    expected_headers: string[];
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function BoardResultsIndex({
    routes,
    can_manage,
    fetch_form,
    fetch_options,
    fetch_url,
    records,
    result_sets,
    expected_headers,
}: BoardResultsIndexProps) {
    const importForm = useForm<{ result_file: File | null }>({
        result_file: null,
    });
    const rangeForm = useForm(fetch_form);

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Board Result Module"
                subtitle="Upload board-result spreadsheets once, then let visitors search school-wise results from the public website using board, year, class, and one roll number."
                action={
                    <Link
                        href={routes.public_lookup}
                        className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                    >
                        <Search className="mr-2 size-4" />
                        Open public lookup
                    </Link>
                }
            >
                {can_manage && routes.import ? (
                    <div className="grid gap-5 lg:grid-cols-2">
                        <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-5">
                            <form
                                className="space-y-4"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    importForm.post(routes.import!, {
                                        forceFormData: true,
                                        onSuccess: () => importForm.reset(),
                                    });
                                }}
                            >
                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Board result spreadsheet
                                </label>
                                <input
                                    className={inputClassName}
                                    type="file"
                                    accept=".xlsx,.csv,text/csv"
                                    onChange={(event) =>
                                        importForm.setData(
                                            'result_file',
                                            event.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <InputError
                                    className="mt-2"
                                    message={importForm.errors.result_file}
                                />

                                <button
                                    type="submit"
                                    className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                    disabled={importForm.processing}
                                >
                                    <FileSpreadsheet className="mr-2 size-4" />
                                    Import board results
                                </button>
                            </form>
                        </div>

                        <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-white/70 p-5">
                            <form
                                className="space-y-4"
                                onSubmit={(event) => {
                                    event.preventDefault();

                                    if (fetch_url) {
                                        rangeForm.post(fetch_url, {
                                            preserveScroll: true,
                                        });
                                    }
                                }}
                            >
                                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    <Trophy className="size-4" />
                                    Fetch all results from RBSE
                                </div>
                                <div className="grid gap-4 md:grid-cols-3">
                                    <select
                                        className={inputClassName}
                                        value={rangeForm.data.board}
                                        onChange={(event) =>
                                            rangeForm.setData(
                                                'board',
                                                event.target.value,
                                            )
                                        }
                                    >
                                        {fetch_options.boards.map((board) => (
                                            <option key={board} value={board}>
                                                {board}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        className={inputClassName}
                                        value={rangeForm.data.year}
                                        onChange={(event) =>
                                            rangeForm.setData(
                                                'year',
                                                event.target.value,
                                            )
                                        }
                                    >
                                        {fetch_options.years.map((year) => (
                                            <option key={year} value={year}>
                                                {year}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        className={inputClassName}
                                        value={rangeForm.data.class}
                                        onChange={(event) =>
                                            rangeForm.setData(
                                                'class',
                                                event.target.value,
                                            )
                                        }
                                    >
                                        {fetch_options.classes.map(
                                            (className) => (
                                                <option
                                                    key={className}
                                                    value={className}
                                                >
                                                    {className}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>
                                <InputError
                                    className="mt-2"
                                    message={rangeForm.errors.board}
                                />
                                <InputError
                                    className="mt-2"
                                    message={rangeForm.errors.year}
                                />
                                <InputError
                                    className="mt-2"
                                    message={rangeForm.errors.class}
                                />
                                <textarea
                                    className={`${inputClassName} min-h-32`}
                                    value={rangeForm.data.roll_ranges}
                                    onChange={(event) =>
                                        rangeForm.setData(
                                            'roll_ranges',
                                            event.target.value,
                                        )
                                    }
                                    placeholder={`Enter one range per line\n1833680-1833718\n2291217-2291255`}
                                />
                                <InputError
                                    className="mt-2"
                                    message={rangeForm.errors.roll_ranges}
                                />
                                <button
                                    type="submit"
                                    className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                    disabled={
                                        rangeForm.processing || !fetch_url
                                    }
                                >
                                    <Search className="mr-2 size-4" />
                                    Fetch all range results
                                </button>
                            </form>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-5 text-sm leading-6 text-[var(--dashboard-muted)]">
                        You can review uploaded board-result records here.
                        Import access is limited to users with board-result
                        management permission.
                    </div>
                )}
            </DashboardSection>

            <DashboardSection
                title="Expected Headers"
                subtitle="Use spreadsheet import when you already have result data. Use range fetch when you want to pull all official RBSE results directly."
            >
                <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-white/70 p-5">
                    <p className="text-sm leading-6 text-[var(--dashboard-muted)]">
                        {expected_headers.join(', ')}
                    </p>
                </div>
            </DashboardSection>

            <DashboardSection
                title="Result Sets"
                subtitle="These school-wise board-result groups are already available on the public result page."
            >
                <div className="grid gap-4 lg:grid-cols-2">
                    {result_sets.length === 0 ? (
                        <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-5 text-sm text-[var(--dashboard-muted)]">
                            No board-result sets have been imported yet.
                        </div>
                    ) : (
                        result_sets.map((resultSet) => (
                            <div
                                key={`${resultSet.board}-${resultSet.year}-${resultSet.class_name}-${resultSet.school_name}`}
                                className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-5"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <div className="text-xs font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                            {resultSet.board} • {resultSet.year}
                                        </div>
                                        <h3 className="mt-2 text-lg font-semibold text-[var(--dashboard-heading)]">
                                            {resultSet.school_name ||
                                                'School name not fetched yet'}
                                        </h3>
                                        <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                            Class {resultSet.class_name}
                                            {resultSet.school_code &&
                                            !resultSet.school_code.startsWith(
                                                'roll:',
                                            )
                                                ? ` • School Code ${resultSet.school_code}`
                                                : ''}
                                        </p>
                                    </div>

                                    <Link
                                        href={resultSet.public_url}
                                        className="inline-flex items-center gap-2 rounded-[12px] border border-[var(--dashboard-line)] bg-white/75 px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                    >
                                        <ExternalLink className="size-3.5" />
                                        Open
                                    </Link>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-3 text-sm text-[var(--dashboard-muted)]">
                                    <span>
                                        {resultSet.students_count} students
                                    </span>
                                    <span>
                                        {resultSet.last_imported_at
                                            ? `Last imported ${resultSet.last_imported_at}`
                                            : 'Recently imported'}
                                    </span>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    <a
                                        href={resultSet.export_urls.pdf}
                                        className="inline-flex items-center gap-2 rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 no-underline"
                                    >
                                        <FileText className="size-3.5" />
                                        PDF
                                    </a>
                                    <a
                                        href={resultSet.export_urls.csv}
                                        className="inline-flex items-center gap-2 rounded-[12px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 no-underline"
                                    >
                                        <FileSpreadsheet className="size-3.5" />
                                        CSV
                                    </a>
                                    <a
                                        href={resultSet.export_urls.excel}
                                        className="inline-flex items-center gap-2 rounded-[12px] border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 no-underline"
                                    >
                                        <FileSpreadsheet className="size-3.5" />
                                        Excel
                                    </a>
                                    <a
                                        href={resultSet.export_urls.jpg}
                                        className="inline-flex items-center gap-2 rounded-[12px] border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 no-underline"
                                    >
                                        <Image className="size-3.5" />
                                        JPG
                                    </a>
                                    <a
                                        href={resultSet.export_urls.poster}
                                        className="inline-flex items-center gap-2 rounded-[12px] border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 no-underline"
                                    >
                                        <Trophy className="size-3.5" />
                                        Poster
                                    </a>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </DashboardSection>

            <DashboardSection
                title="Imported Rows"
                subtitle={`${records.total} board-result record${records.total === 1 ? '' : 's'} currently stored for this school.`}
            >
                <div className="space-y-4">
                    <DataTable
                        ajaxUrl={window.location.pathname}
                        defaultPageLength={25}
                        columns={[
                            { label: 'Board', key: 'board' },
                            { label: 'Year', key: 'year', name: 'result_year' },
                            { label: 'Class', key: 'class_name' },
                            {
                                label: 'School',
                                key: 'school_name',
                                render: (row: RecordRow) =>
                                    row.school_code
                                        ? `(${row.school_code}) ${row.school_name}`
                                        : row.school_name,
                            },
                            { label: 'Roll No.', key: 'roll_number' },
                            { label: 'Student', key: 'student_name' },
                            {
                                label: 'Percentage',
                                key: 'percentage',
                                render: (row: RecordRow) =>
                                    row.percentage || '-',
                            },
                            {
                                label: 'Result',
                                key: 'result_status',
                                render: (row: RecordRow) =>
                                    row.result_status || '-',
                            },
                            {
                                label: 'Updated',
                                key: 'updated_at',
                                render: (row: RecordRow) =>
                                    row.updated_at || '-',
                            },
                        ]}
                        rows={records.data}
                    />

                    {records.last_page > 1 ? (
                        <div className="flex flex-col gap-3 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-[var(--dashboard-muted)]">
                                Showing {records.from ?? 0} to {records.to ?? 0}{' '}
                                of {records.total} records
                            </p>

                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href={records.prev_page_url || '#'}
                                    preserveScroll
                                    className={`inline-flex items-center justify-center rounded-[12px] px-4 py-2 text-sm font-semibold no-underline ${
                                        records.prev_page_url
                                            ? 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]'
                                            : 'pointer-events-none cursor-not-allowed border border-[var(--dashboard-line)]/60 bg-[var(--dashboard-chip)]/40 text-[var(--dashboard-muted)]'
                                    }`}
                                >
                                    Previous
                                </Link>

                                <div className="rounded-[12px] border border-[var(--dashboard-line)] bg-white/70 px-4 py-2 text-center text-sm font-semibold text-[var(--dashboard-heading)] dark:bg-white/5">
                                    Page {records.current_page} of{' '}
                                    {records.last_page}
                                </div>

                                <Link
                                    href={records.next_page_url || '#'}
                                    preserveScroll
                                    className={`inline-flex items-center justify-center rounded-[12px] px-4 py-2 text-sm font-semibold no-underline ${
                                        records.next_page_url
                                            ? 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]'
                                            : 'pointer-events-none cursor-not-allowed border border-[var(--dashboard-line)]/60 bg-[var(--dashboard-chip)]/40 text-[var(--dashboard-muted)]'
                                    }`}
                                >
                                    Next
                                </Link>
                            </div>
                        </div>
                    ) : null}
                </div>
            </DashboardSection>
        </div>
    );
}

BoardResultsIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Board Results">{page}</TenantLayout>
);
