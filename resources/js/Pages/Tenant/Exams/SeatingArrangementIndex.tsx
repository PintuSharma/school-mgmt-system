import { Link, router } from '@inertiajs/react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type ArrangementRow = {
    id: number;
    school_name: string;
    exam_name: string;
    rooms_count: number;
    total_seats: number;
    filled_seats: number;
    created_at: string | null;
    show_url: string;
    edit_url: string;
    delete_url: string;
};

type Props = {
    arrangements: ArrangementRow[];
    create_url: string;
};

export default function SeatingArrangementIndex({
    arrangements,
    create_url,
}: Props) {
    const handleDelete = (row: ArrangementRow) => {
        if (
            !window.confirm(
                `Delete seating arrangement "${row.exam_name}" (${row.school_name})?`,
            )
        ) {
            return;
        }

        router.delete(row.delete_url, { preserveScroll: true });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="text-[11px] font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                        Exam Seating Studio
                    </div>
                    <h1 className="mt-1 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        Seating Arrangements
                    </h1>
                    <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                        Manage saved exam seating plans, open A4 print previews, edit room layouts, or remove old plans.
                    </p>
                </div>
                <Link
                    href={create_url}
                    className="inline-flex items-center justify-center rounded-xl bg-[var(--dashboard-button)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-md"
                >
                    <Plus className="mr-2 size-4" />
                    Create Seating Arrangement
                </Link>
            </div>

            <DashboardSection
                title="Saved Seating Arrangements"
                subtitle={`${arrangements.length} arrangement${arrangements.length === 1 ? '' : 's'} saved.`}
            >
                {arrangements.length === 0 ? (
                    <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-5 py-8 text-center text-sm text-[var(--dashboard-muted)]">
                        No seating arrangement has been created yet. Click{' '}
                        <Link
                            href={create_url}
                            className="font-semibold text-[var(--dashboard-heading)] underline"
                        >
                            Create Seating Arrangement
                        </Link>{' '}
                        to get started.
                    </div>
                ) : (
                    <DataTable
                        columns={[
                            { label: 'Exam Name', key: 'exam_name' },
                            { label: 'School', key: 'school_name' },
                            {
                                label: 'Rooms',
                                key: 'rooms_count',
                                render: (row: ArrangementRow) =>
                                    `${row.rooms_count} room${row.rooms_count === 1 ? '' : 's'}`,
                            },
                            {
                                label: 'Seats',
                                key: 'filled_seats',
                                render: (row: ArrangementRow) =>
                                    `${row.filled_seats} / ${row.total_seats}`,
                            },
                            {
                                label: 'Created',
                                key: 'created_at',
                                render: (row: ArrangementRow) =>
                                    row.created_at ?? '-',
                            },
                            {
                                label: 'Actions',
                                key: 'actions',
                                orderable: false,
                                render: (row: ArrangementRow) => (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link
                                            href={row.show_url}
                                            className="inline-flex items-center rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-1.5 text-xs font-semibold text-[var(--dashboard-heading)] no-underline hover:opacity-90"
                                        >
                                            <Eye className="mr-1 size-3.5" />
                                            View / Print
                                        </Link>
                                        <Link
                                            href={row.edit_url}
                                            className="inline-flex items-center rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 no-underline hover:bg-sky-100"
                                        >
                                            <Pencil className="mr-1 size-3.5" />
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(row)}
                                            className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                        >
                                            <Trash2 className="mr-1 size-3.5" />
                                            Delete
                                        </button>
                                    </div>
                                ),
                            },
                        ]}
                        rows={arrangements}
                    />
                )}
            </DashboardSection>
        </div>
    );
}

SeatingArrangementIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Seating Arrangements">{page}</TenantLayout>
);
