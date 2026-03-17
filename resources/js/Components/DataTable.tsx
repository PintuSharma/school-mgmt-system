import React from 'react';

type Column<T> = {
    label: string;
    key: keyof T | string;
    render?: (row: T) => React.ReactNode;
};

type DataTableProps<T> = {
    columns: Column<T>[];
    rows: T[];
};

export default function DataTable<T extends Record<string, unknown>>({ columns, rows }: DataTableProps<T>) {
    return (
        <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th scope="col" key={String(column.key)}>
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => (
                        <tr key={index}>
                            {columns.map((column) => (
                                <td key={String(column.key)}>
                                    {column.render
                                        ? column.render(row)
                                        : (row[column.key as keyof T] as React.ReactNode)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
