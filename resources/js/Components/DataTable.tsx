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
        <div className="overflow-hidden rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] shadow-[var(--dashboard-shadow)]">
            <div className="divide-y divide-[var(--dashboard-line)] md:hidden">
                {rows.length === 0 ? (
                    <div className="px-4 py-10 text-center text-sm text-[var(--dashboard-muted)]">
                        No records available right now.
                    </div>
                ) : (
                    rows.map((row, index) => (
                        <div key={index} className="space-y-2.5 px-4 py-4">
                            {columns.map((column) => (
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
                <table className="mb-0 min-w-full align-middle">
                    <thead className="bg-[var(--dashboard-chip)]/65">
                        <tr className="border-b border-[var(--dashboard-line)]">
                            {columns.map((column) => (
                                <th
                                    scope="col"
                                    key={String(column.key)}
                                    className="px-3.5 py-3 text-left text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-[var(--dashboard-muted)] uppercase lg:px-4"
                                >
                                    {column.header ?? column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--dashboard-line)]/80">
                        {rows.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-10 text-center text-sm text-[var(--dashboard-muted)]"
                                >
                                    No records available right now.
                                </td>
                            </tr>
                        ) : (
                            rows.map((row, index) => (
                                <tr
                                    key={index}
                                    className="transition-colors hover:bg-[var(--dashboard-chip)]/45"
                                >
                                    {columns.map((column) => (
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
        </div>
    );
}
