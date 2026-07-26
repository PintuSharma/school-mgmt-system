import { Link } from '@inertiajs/react';
import { ArrowLeft, Download, Eye, Plus } from 'lucide-react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type Row = { id: number; title: string; academic_session: string | null; entries_count: number; updated_at: string | null; show_url: string; pdf_url: string };
type Props = { timetables: { data: Row[]; total: number }; can_manage: boolean; routes: { create: string | null; timetables: string; teacher: string } };

export default function ClasswiseIndex({ timetables, can_manage, routes }: Props) {
    return <div className="space-y-6"><DashboardSection title="Class-wise Timetable Entries" subtitle="Add or update subjects and teachers for each class in a saved timetable." action={can_manage && routes.create ? <Link href={routes.create} className="inline-flex items-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline"><Plus className="mr-2 size-4" /> Enter class-wise entries</Link> : null}><div className="mb-5 flex flex-wrap gap-3"><Link href={routes.timetables} className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"><ArrowLeft className="mr-2 size-4" /> Timetables listing</Link><Link href={routes.teacher} className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline">Time-wise entries</Link></div><DataTable columns={[{ label: 'Timetable', key: 'title' }, { label: 'Session', key: 'academic_session' }, { label: 'Entries', key: 'entries_count' }, { label: 'Updated', key: 'updated_at' }, { label: 'Actions', key: 'show_url', render: (row: Row) => <div className="flex flex-wrap gap-2"><Link href={row.show_url} className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] px-3 py-2 text-xs font-semibold no-underline"><Eye className="mr-1 size-3.5" /> Open</Link><a href={row.pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-[12px] border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 no-underline"><Download className="mr-1 size-3.5" /> Print class-wise</a></div> }]} rows={timetables.data} /></DashboardSection></div>;
}
ClasswiseIndex.layout = (page: React.ReactNode) => <TenantLayout title="Class-wise Entries">{page}</TenantLayout>;
