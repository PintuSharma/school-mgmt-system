import { ArrowDown, ArrowUp, ArrowUpDown, Loader2 } from 'lucide-react';
import React from 'react';

export type DataTableColumn<T> = {
    label: string;
    header?: React.ReactNode;
    key: keyof T | string;
    /** Optional SQL/Yajra column name for server-side sorting & filtering (defaults to `key`). */
    name?: string;
    render?: (row: T) => React.ReactNode;
    /** Set false to disable sorting on this column (auto-disabled for action/preview columns). */
    orderable?: boolean;
    /** Set false to disable global & column search on this column (auto-disabled for action/preview columns). */
    searchable?: boolean;
    /** Per-column filter UI type: 'text' (default) or 'select'. */
    filterType?: 'text' | 'select';
    /** Options for 'select' filterType. If omitted in client mode, distinct values are derived automatically. */
    filterOptions?: string[];
    /** Optional custom string extractor for client-side search & sorting when `render` is used. */
    sortValue?: (row: T) => string | number;
};

type DataTableProps<T> = {
    columns: DataTableColumn<T>[];
    rows?: T[];
    /** Optional Yajra DataTables server-side endpoint URL (e.g. window.location.pathname). */
    ajaxUrl?: string;
    /** Extra query params sent to the Yajra DataTables endpoint. */
    ajaxParams?: Record<string, string | number | boolean | null | undefined>;
    /** Default entries per page (defaults to 10, matching DataTables). */
    defaultPageLength?: 10 | 25 | 50 | 100;
    /** Optional initial sort column key & direction. */
    defaultOrder?: { key: string; dir: 'asc' | 'desc' };
    /** Optional external reload trigger key for server-side mode. */
    reloadKey?: number | string;
};

type YajraResponse<T> = {
    draw?: number;
    recordsTotal?: number;
    recordsFiltered?: number;
    data?: T[];
};

const PAGE_LENGTH_OPTIONS = [10, 25, 50, 100] as const;

const NON_INTERACTIVE_KEYS = new Set([
    'actions',
    'action',
    'edit_url',
    'show_url',
    'destroy_url',
    'delete_url',
    'pdf_url',
    'photo',
    'image',
    'image_url',
    'avatar',
    'thumbnail',
]);

function isColumnInteractive<T>(column: DataTableColumn<T>): boolean {
    const keyLower = String(column.key).toLowerCase();
    const labelLower = column.label.trim().toLowerCase();

    if (
        NON_INTERACTIVE_KEYS.has(keyLower) ||
        labelLower === 'action' ||
        labelLower === 'actions' ||
        labelLower === 'photo' ||
        labelLower === 'preview'
    ) {
        return false;
    }

    return true;
}

function getRawValue<T extends Record<string, unknown>>(
    row: T,
    column: DataTableColumn<T>,
): string {
    if (column.sortValue) {
        return String(column.sortValue(row) ?? '');
    }

    const raw = row[column.key as keyof T];

    if (raw === null || raw === undefined) {
        return '';
    }

    if (typeof raw === 'object') {
        return JSON.stringify(raw);
    }

    return String(raw);
}

export default function DataTable<T extends Record<string, unknown>>({
    columns,
    rows = [],
    ajaxUrl,
    ajaxParams,
    defaultPageLength = 10,
    defaultOrder,
    reloadKey,
}: DataTableProps<T>) {
    const isServerSide = Boolean(ajaxUrl);

    const [pageLength, setPageLength] =
        React.useState<number>(defaultPageLength);
    const [currentPage, setCurrentPage] = React.useState<number>(1);
    const [globalSearch, setGlobalSearch] = React.useState<string>('');
    const [debouncedGlobalSearch, setDebouncedGlobalSearch] =
        React.useState<string>('');
    const [columnFilters, setColumnFilters] = React.useState<
        Record<string, string>
    >({});
    const [debouncedColumnFilters, setDebouncedColumnFilters] = React.useState<
        Record<string, string>
    >({});
    const [sortState, setSortState] = React.useState<{
        key: string;
        dir: 'asc' | 'desc';
    } | null>(defaultOrder ?? null);

    const [serverRows, setServerRows] = React.useState<T[]>(rows);
    const [serverTotal, setServerTotal] = React.useState<number>(rows.length);
    const [serverFiltered, setServerFiltered] = React.useState<number>(
        rows.length,
    );
    const [loading, setLoading] = React.useState<boolean>(false);
    const drawRef = React.useRef<number>(0);

    React.useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedGlobalSearch(globalSearch);
        }, 220);

        return () => window.clearTimeout(timer);
    }, [globalSearch]);

    React.useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedColumnFilters(columnFilters);
        }, 220);

        return () => window.clearTimeout(timer);
    }, [columnFilters]);

    const normalizedColumns = React.useMemo(
        () =>
            columns.map((col) => {
                const interactiveDefault = isColumnInteractive(col);

                return {
                    ...col,
                    isOrderable: col.orderable ?? interactiveDefault,
                    isSearchable: col.searchable ?? interactiveDefault,
                };
            }),
        [columns],
    );

    const columnsRef = React.useRef(normalizedColumns);
    columnsRef.current = normalizedColumns;

    const ajaxParamsRef = React.useRef(ajaxParams);
    ajaxParamsRef.current = ajaxParams;

    const serializedAjaxParams = JSON.stringify(ajaxParams ?? {});
    const serializedColumnFilters = JSON.stringify(debouncedColumnFilters);
    const columnSchemaKey = normalizedColumns
        .map(
            (col) =>
                `${String(col.key)}:${col.name ?? ''}:${col.isSearchable}:${col.isOrderable}`,
        )
        .join('|');
    const sortStateKey = sortState ? `${sortState.key}:${sortState.dir}` : '';

    React.useEffect(() => {
        if (!ajaxUrl) {
            return;
        }

        const controller = new AbortController();
        drawRef.current += 1;
        const currentDraw = drawRef.current;
        const cols = columnsRef.current;
        const extraParams = ajaxParamsRef.current;

        const params = new URLSearchParams();
        params.set('draw', String(currentDraw));
        params.set('start', String((currentPage - 1) * pageLength));
        params.set('length', String(pageLength));
        params.set('search[value]', debouncedGlobalSearch);
        params.set('search[regex]', 'false');

        cols.forEach((col, index) => {
            const colKey = String(col.key);
            const colName = col.name ?? colKey;
            params.set(`columns[${index}][data]`, colKey);
            params.set(`columns[${index}][name]`, colName);
            params.set(
                `columns[${index}][searchable]`,
                col.isSearchable ? 'true' : 'false',
            );
            params.set(
                `columns[${index}][orderable]`,
                col.isOrderable ? 'true' : 'false',
            );
            params.set(
                `columns[${index}][search][value]`,
                debouncedColumnFilters[colKey] ?? '',
            );
            params.set(`columns[${index}][search][regex]`, 'false');
        });

        if (sortState) {
            const orderColIndex = cols.findIndex(
                (col) => String(col.key) === sortState.key,
            );

            if (orderColIndex >= 0) {
                params.set('order[0][column]', String(orderColIndex));
                params.set('order[0][dir]', sortState.dir);
            }
        }

        if (extraParams) {
            Object.entries(extraParams).forEach(([k, v]) => {
                if (v !== null && v !== undefined && v !== '') {
                    params.set(k, String(v));
                }
            });
        }

        setLoading(true);

        const separator = ajaxUrl.includes('?') ? '&' : '?';

        fetch(`${ajaxUrl}${separator}${params.toString()}`, {
            method: 'GET',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
            signal: controller.signal,
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`);
                }

                return res.json() as Promise<YajraResponse<T>>;
            })
            .then((payload) => {
                if (payload.draw && payload.draw < drawRef.current) {
                    return;
                }

                setServerRows(Array.isArray(payload.data) ? payload.data : []);
                setServerTotal(Number(payload.recordsTotal ?? 0));
                setServerFiltered(Number(payload.recordsFiltered ?? 0));
            })
            .catch((err: unknown) => {
                if (err instanceof DOMException && err.name === 'AbortError') {
                    return;
                }
            })
            .finally(() => {
                setLoading(false);
            });

        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        ajaxUrl,
        currentPage,
        pageLength,
        debouncedGlobalSearch,
        serializedColumnFilters,
        sortStateKey,
        serializedAjaxParams,
        columnSchemaKey,
        reloadKey,
    ]);

    const clientFilteredAndSorted = React.useMemo(() => {
        if (isServerSide) {
            return [];
        }

        const globalNeedle = globalSearch.trim().toLowerCase();

        const filtered = rows.filter((row) => {
            if (globalNeedle) {
                const matchesGlobal = normalizedColumns.some((col) => {
                    if (!col.isSearchable) {
                        return false;
                    }

                    return getRawValue(row, col)
                        .toLowerCase()
                        .includes(globalNeedle);
                });

                if (!matchesGlobal) {
                    return false;
                }
            }

            return normalizedColumns.every((col) => {
                if (!col.isSearchable) {
                    return true;
                }

                const colKey = String(col.key);
                const filterVal = (columnFilters[colKey] ?? '')
                    .trim()
                    .toLowerCase();

                if (!filterVal) {
                    return true;
                }

                const cellVal = getRawValue(row, col).toLowerCase();

                if (col.filterType === 'select') {
                    return cellVal === filterVal;
                }

                return cellVal.includes(filterVal);
            });
        });

        if (!sortState) {
            return filtered;
        }

        const targetCol = normalizedColumns.find(
            (col) => String(col.key) === sortState.key,
        );

        if (!targetCol) {
            return filtered;
        }

        return [...filtered].sort((a, b) => {
            const aVal = getRawValue(a, targetCol);
            const bVal = getRawValue(b, targetCol);
            const aNum = Number(aVal);
            const bNum = Number(bVal);

            let cmp = 0;

            if (
                aVal !== '' &&
                bVal !== '' &&
                !Number.isNaN(aNum) &&
                !Number.isNaN(bNum)
            ) {
                cmp = aNum - bNum;
            } else {
                cmp = aVal.localeCompare(bVal, undefined, {
                    numeric: true,
                    sensitivity: 'base',
                });
            }

            return sortState.dir === 'asc' ? cmp : -cmp;
        });
    }, [
        isServerSide,
        rows,
        globalSearch,
        columnFilters,
        sortState,
        normalizedColumns,
    ]);

    const totalRecords = isServerSide ? serverTotal : rows.length;
    const filteredRecords = isServerSide
        ? serverFiltered
        : clientFilteredAndSorted.length;
    const totalPages = Math.max(1, Math.ceil(filteredRecords / pageLength));
    const safePage = Math.min(currentPage, totalPages);

    const displayRows = React.useMemo(() => {
        if (isServerSide) {
            return serverRows;
        }

        const start = (safePage - 1) * pageLength;

        return clientFilteredAndSorted.slice(start, start + pageLength);
    }, [
        isServerSide,
        serverRows,
        clientFilteredAndSorted,
        safePage,
        pageLength,
    ]);

    const startEntry =
        filteredRecords === 0 ? 0 : (safePage - 1) * pageLength + 1;
    const endEntry = Math.min(safePage * pageLength, filteredRecords);

    const handleSortToggle = (columnKey: string, isOrderable: boolean) => {
        if (!isOrderable) {
            return;
        }

        setCurrentPage(1);
        setSortState((prev) => {
            if (!prev || prev.key !== columnKey) {
                return { key: columnKey, dir: 'asc' };
            }

            if (prev.dir === 'asc') {
                return { key: columnKey, dir: 'desc' };
            }

            return null;
        });
    };

    const handleColumnFilterChange = (columnKey: string, value: string) => {
        setCurrentPage(1);
        setColumnFilters((prev) => ({
            ...prev,
            [columnKey]: value,
        }));
    };

    const getSelectOptions = (column: DataTableColumn<T>): string[] => {
        if (column.filterOptions && column.filterOptions.length > 0) {
            return column.filterOptions;
        }

        const source = isServerSide ? serverRows : rows;
        const distinct = new Set<string>();
        source.forEach((row) => {
            const val = getRawValue(row, column).trim();

            if (val) {
                distinct.add(val);
            }
        });

        return Array.from(distinct).sort((a, b) => a.localeCompare(b));
    };

    const renderCell = (row: T, column: DataTableColumn<T>) =>
        column.render
            ? column.render(row)
            : (row[column.key as keyof T] as React.ReactNode);

    const pageNumbers = React.useMemo(() => {
        const pages: (number | 'ellipsis')[] = [];

        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i += 1) {
                pages.push(i);
            }

            return pages;
        }

        pages.push(1);

        if (safePage > 3) {
            pages.push('ellipsis');
        }

        const start = Math.max(2, safePage - 1);
        const end = Math.min(totalPages - 1, safePage + 1);

        for (let i = start; i <= end; i += 1) {
            pages.push(i);
        }

        if (safePage < totalPages - 2) {
            pages.push('ellipsis');
        }

        pages.push(totalPages);

        return pages;
    }, [totalPages, safePage]);

    return (
        <div className="overflow-hidden rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] shadow-[var(--dashboard-shadow)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dashboard-line)] px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--dashboard-muted)]">
                    <span>Show</span>
                    <select
                        value={pageLength}
                        onChange={(event) => {
                            setPageLength(Number(event.target.value));
                            setCurrentPage(1);
                        }}
                        aria-label="Entries per page"
                        className="h-8 rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2 text-xs font-semibold text-[var(--dashboard-heading)] outline-none focus:border-[var(--dashboard-accent-start)]"
                    >
                        {PAGE_LENGTH_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                                {opt}
                            </option>
                        ))}
                    </select>
                    <span>entries</span>
                    {loading ? (
                        <Loader2 className="ml-1 size-3.5 animate-spin text-[var(--dashboard-accent-start)]" />
                    ) : null}
                </div>

                <div className="flex items-center gap-2 text-xs font-medium text-[var(--dashboard-muted)]">
                    <label
                        htmlFor="datatable-global-search"
                        className="mb-0 shrink-0"
                    >
                        Search:
                    </label>
                    <input
                        id="datatable-global-search"
                        type="search"
                        value={globalSearch}
                        onChange={(event) => {
                            setGlobalSearch(event.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Global search..."
                        className="h-8 w-44 rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 text-xs text-[var(--dashboard-heading)] outline-none placeholder:text-[var(--dashboard-muted)]/70 focus:border-[var(--dashboard-accent-start)] sm:w-56"
                    />
                </div>
            </div>

            <div className="divide-y divide-[var(--dashboard-line)] md:hidden">
                {displayRows.length === 0 ? (
                    <div className="px-4 py-10 text-center text-sm text-[var(--dashboard-muted)]">
                        No matching records found.
                    </div>
                ) : (
                    displayRows.map((row, index) => (
                        <div key={index} className="space-y-2.5 px-4 py-4">
                            {normalizedColumns.map((column) => (
                                <div
                                    key={String(column.key)}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-3.5 py-2.5"
                                >
                                    <div className="text-[11px] font-semibold tracking-wider text-[var(--dashboard-muted)] uppercase">
                                        {column.label}
                                    </div>
                                    <div className="text-right text-sm font-medium text-[var(--dashboard-heading)]">
                                        {renderCell(row, column)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))
                )}
            </div>

            <div className="hidden overflow-x-auto md:block">
                <table className="dataTable stripe hover mb-0 min-w-full align-middle">
                    <thead
                        style={{
                            background: 'var(--dashboard-table-header)',
                            color: 'var(--dashboard-table-header-foreground)',
                        }}
                    >
                        <tr className="border-b-2 border-[var(--dashboard-line)]">
                            {normalizedColumns.map((column) => {
                                const colKey = String(column.key);
                                const isSorted = sortState?.key === colKey;

                                return (
                                    <th
                                        scope="col"
                                        key={colKey}
                                        onClick={() =>
                                            handleSortToggle(
                                                colKey,
                                                column.isOrderable,
                                            )
                                        }
                                        className={`px-3.5 py-3 text-left text-[11px] font-semibold tracking-[0.1em] whitespace-nowrap uppercase lg:px-4 ${
                                            column.isOrderable
                                                ? 'cursor-pointer select-none hover:opacity-90'
                                                : ''
                                        }`}
                                        style={{
                                            color: 'var(--dashboard-table-header-foreground)',
                                        }}
                                    >
                                        <span className="inline-flex items-center gap-1.5">
                                            <span>
                                                {column.header ?? column.label}
                                            </span>
                                            {column.isOrderable ? (
                                                isSorted ? (
                                                    sortState?.dir === 'asc' ? (
                                                        <ArrowUp className="size-3 opacity-95" />
                                                    ) : (
                                                        <ArrowDown className="size-3 opacity-95" />
                                                    )
                                                ) : (
                                                    <ArrowUpDown className="size-3 opacity-45" />
                                                )
                                            ) : null}
                                        </span>
                                    </th>
                                );
                            })}
                        </tr>
                        <tr className="border-b border-[var(--dashboard-line)] bg-[var(--dashboard-card)]">
                            {normalizedColumns.map((column) => {
                                const colKey = String(column.key);

                                return (
                                    <th
                                        key={`filter-${colKey}`}
                                        className="px-2.5 py-2 font-normal lg:px-3"
                                    >
                                        {column.isSearchable ? (
                                            column.filterType === 'select' ? (
                                                <select
                                                    value={
                                                        columnFilters[colKey] ??
                                                        ''
                                                    }
                                                    onChange={(event) =>
                                                        handleColumnFilterChange(
                                                            colKey,
                                                            event.target.value,
                                                        )
                                                    }
                                                    aria-label={`Filter by ${column.label}`}
                                                    className="h-8 w-full min-w-[85px] rounded-md border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2 text-xs text-[var(--dashboard-heading)] outline-none focus:border-[var(--dashboard-accent-start)]"
                                                >
                                                    <option value="">
                                                        All
                                                    </option>
                                                    {getSelectOptions(
                                                        column,
                                                    ).map((opt) => (
                                                        <option
                                                            key={opt}
                                                            value={opt}
                                                        >
                                                            {opt}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <input
                                                    type="text"
                                                    value={
                                                        columnFilters[colKey] ??
                                                        ''
                                                    }
                                                    onChange={(event) =>
                                                        handleColumnFilterChange(
                                                            colKey,
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder={column.label}
                                                    aria-label={`Search ${column.label}`}
                                                    className="h-8 w-full min-w-[75px] rounded-md border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 text-xs text-[var(--dashboard-heading)] outline-none placeholder:text-[var(--dashboard-muted)]/70 focus:border-[var(--dashboard-accent-start)]"
                                                />
                                            )
                                        ) : null}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--dashboard-line)]/80">
                        {displayRows.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={normalizedColumns.length}
                                    className="px-4 py-10 text-center text-sm text-[var(--dashboard-muted)]"
                                >
                                    No matching records found.
                                </td>
                            </tr>
                        ) : (
                            displayRows.map((row, index) => (
                                <tr
                                    key={index}
                                    className="transition-colors odd:bg-[var(--dashboard-card)] even:bg-[var(--dashboard-chip)]/35 hover:bg-[var(--dashboard-chip)]/75"
                                >
                                    {normalizedColumns.map((column) => (
                                        <td
                                            key={String(column.key)}
                                            className="px-3.5 py-3 text-sm text-[var(--dashboard-heading)] lg:px-4"
                                        >
                                            {renderCell(row, column)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dashboard-line)] px-4 py-3 text-xs text-[var(--dashboard-muted)]">
                <div>
                    Showing{' '}
                    <span className="font-semibold text-[var(--dashboard-heading)]">
                        {startEntry}
                    </span>{' '}
                    to{' '}
                    <span className="font-semibold text-[var(--dashboard-heading)]">
                        {endEntry}
                    </span>{' '}
                    of{' '}
                    <span className="font-semibold text-[var(--dashboard-heading)]">
                        {filteredRecords}
                    </span>{' '}
                    entries
                    {filteredRecords !== totalRecords
                        ? ` (filtered from ${totalRecords} total entries)`
                        : ''}
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() =>
                            setCurrentPage((prev) => Math.max(1, prev - 1))
                        }
                        disabled={safePage <= 1}
                        className="rounded-md border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 py-1 text-xs font-medium text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                        Previous
                    </button>

                    {pageNumbers.map((page, idx) =>
                        page === 'ellipsis' ? (
                            <span
                                key={`ellipsis-${idx}`}
                                className="px-1.5 text-xs text-[var(--dashboard-muted)]"
                            >
                                ...
                            </span>
                        ) : (
                            <button
                                key={page}
                                type="button"
                                onClick={() => setCurrentPage(page)}
                                className={`min-w-[28px] rounded-md border px-2 py-1 text-xs font-semibold transition ${
                                    page === safePage
                                        ? 'border-[var(--dashboard-accent-start)] bg-[var(--dashboard-accent-start)] text-white'
                                        : 'border-[var(--dashboard-line)] bg-[var(--dashboard-card)] text-[var(--dashboard-heading)] hover:bg-[var(--dashboard-chip)]'
                                }`}
                            >
                                {page}
                            </button>
                        ),
                    )}

                    <button
                        type="button"
                        onClick={() =>
                            setCurrentPage((prev) =>
                                Math.min(totalPages, prev + 1),
                            )
                        }
                        disabled={safePage >= totalPages}
                        className="rounded-md border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 py-1 text-xs font-medium text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}
