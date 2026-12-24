import { Link, router } from '@inertiajs/react';
import {
    CalendarRange,
    Download,
    Edit3,
    Eye,
    Plus,
    Trash2,
} from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type TimetableRow = {
    id: number;
    title: string;
    academic_session: string | null;
    language_mode: string;
    days_count: number;
    periods_count: number;
    entries_count: number;
    updated_at: string | null;
    show_url: string;
    edit_url: string | null;
    delete_url: string | null;
    pdf_url: string;
};

type Props = {
    timetables: {
        data: TimetableRow[];
        total: number;
    };
    can_manage: boolean;
    routes: {
        create: string | null;
    };
};

function labelize(value: string) {
    return value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function TimetableIndex({
    timetables,
    can_manage,
    routes,
}: Props) {
    return (
        <div className="space-y-6">
            <DashboardSection
                title="Timetables Listing"
                subtitle="View saved school timetable cards and open printable class-wise or teacher-wise layouts."
                action={
                    can_manage && routes.create ? (
                        <Link
                            href={routes.create}
                            className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg sm:w-auto"
                        >
                            <Plus className="mr-2 size-4" />
                            Generate timetable
                        </Link>
                    ) : null
                }
            >
                <div className="grid gap-4 md:grid-cols-4">
                    <MetricCard
                        label="Saved Timetables"
                        value={timetables.total}
                        helper="Every generated timetable stored for this school."
                        accent="bg-gradient-to-br from-sky-500 to-indigo-600"
                        icon={CalendarRange}
                    />
                    <MetricCard
                        label="Print Ready"
                        value="PDF"
                        helper="Open and print with the built-in PDF view."
                        accent="bg-gradient-to-br from-emerald-500 to-teal-600"
                        icon={Download}
                    />
                    <MetricCard
                        label="Languages"
                        value="3"
                        helper="English, Hindi, or bilingual output."
                        accent="bg-gradient-to-br from-amber-500 to-orange-600"
                        icon={CalendarRange}
                    />
                    <MetricCard
                        label="Layout"
                        value="Grid"
                        helper="Day-wise class and period table similar to school wall charts."
                        accent="bg-gradient-to-br from-fuchsia-500 to-rose-600"
                        icon={Eye}
                    />
                </div>
            </DashboardSection>

            <DashboardSection
                title="Saved Timetables"
                subtitle={`${timetables.total} timetable${timetables.total === 1 ? '' : 's'} available for this school.`}
            >
                <DataTable
                    ajaxUrl={window.location.pathname}
                    defaultPageLength={25}
                    columns={[
                        { label: 'Title', key: 'title' },
                        { label: 'Session', key: 'academic_session' },
                        {
                            label: 'Language',
                            key: 'language_mode',
                            render: (row: TimetableRow) =>
                                labelize(row.language_mode),
                        },
                        {
                            label: 'Structure',
                            key: 'days_count',
                            orderable: false,
                            searchable: false,
                            render: (row: TimetableRow) =>
                                `${row.days_count} days / ${row.periods_count} periods`,
                        },
                        {
                            label: 'Entries',
                            key: 'entries_count',
                            searchable: false,
                        },
                        { label: 'Updated', key: 'updated_at' },
                        {
                            label: 'Actions',
                            key: 'show_url',
                            orderable: false,
                            searchable: false,
                            render: (row: TimetableRow) => (
                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href={row.show_url}
                                        className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                    >
                                        <Eye className="mr-1 size-3.5" />
                                        Open
                                    </Link>
                                    {can_manage && row.edit_url ? (
                                        <Link
                                            href={row.edit_url}
                                            className="inline-flex items-center rounded-[12px] border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 no-underline"
                                        >
                                            <Edit3 className="mr-1 size-3.5" />
                                            Edit
                                        </Link>
                                    ) : null}
                                    {can_manage && row.delete_url ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (
                                                    window.confirm(
                                                        'Delete this timetable and all its entries?',
                                                    )
                                                ) {
                                                    router.delete(
                                                        row.delete_url!,
                                                    );
                                                }
                                            }}
                                            className="inline-flex items-center rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                        >
                                            <Trash2 className="mr-1 size-3.5" />
                                            Delete
                                        </button>
                                    ) : null}
                                    <a
                                        href={row.pdf_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center rounded-[12px] border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 no-underline"
                                    >
                                        <Download className="mr-1 size-3.5" />
                                        Print
                                    </a>
                                </div>
                            ),
                        },
                    ]}
                    rows={timetables.data}
                />
            </DashboardSection>
        </div>
    );
}

TimetableIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Timetables">{page}</TenantLayout>
);
