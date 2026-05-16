import React from 'react';

type Column<T> = {
    label: string;
    header?: React.ReactNode;
    key: keyof T | string;
    render?: (row: T) => React.ReactNode;
};

type DataTableProps<T> = {
    columns: Column<T>[];
    rows: T[];
};

export default function DataTable<T extends Record<string, unknown>>({
    columns,
    rows,
}: DataTableProps<T>) {
    const renderCell = (row: T, column: Column<T>) =>
        column.render
            ? column.render(row)
            : (row[column.key as keyof T] as React.ReactNode);

    return (
        <div className="overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
            <div className="divide-y divide-[var(--dashboard-line)] md:hidden">
                {rows.length === 0 ? (
                    <div className="px-4 py-10 text-center text-sm text-[var(--dashboard-muted)]">
                        No records available right now.
                    </div>
                ) : (
                    rows.map((row, index) => (
                        <div key={index} className="space-y-3 px-4 py-4">
                            {columns.map((column) => (
                                <div
                                    key={String(column.key)}
                                    className="rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-3.5 py-3"
                                >
                                    <div className="text-[10px] font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                        {column.label}
                                    </div>
                                    <div className="mt-2 text-sm text-[var(--dashboard-heading)]">
                                        {renderCell(row, column)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))
                )}
            </div>

            <div className="hidden overflow-x-auto md:block">
                <table className="mb-0 min-w-full align-middle">
                    <thead className="bg-[var(--dashboard-chip)]/80">
                        <tr className="border-b border-[var(--dashboard-line)]">
                            {columns.map((column) => (
                                <th
                                    scope="col"
                                    key={String(column.key)}
                                    className="px-4 py-4 text-left text-[11px] font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase sm:px-5"
                                >
                                    {column.header ?? column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-10 text-center text-sm text-[var(--dashboard-muted)] sm:px-5"
                                >
                                    No records available right now.
                                </td>
                            </tr>
                        ) : (
                            rows.map((row, index) => (
                                <tr
                                    key={index}
                                    className="border-b border-[var(--dashboard-line)]/80 transition last:border-b-0 hover:bg-white/35 dark:hover:bg-white/5"
                                >
                                    {columns.map((column) => (
                                        <td
                                            key={String(column.key)}
                                            className="px-4 py-4 text-sm text-[var(--dashboard-heading)] sm:px-5"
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
        </div>
    );
}
