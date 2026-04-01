import { Link, router } from '@inertiajs/react';
import { Download, Pencil, Plus, Presentation, Sparkles, Trash2 } from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type PosterRow = {
    id: number;
    category: string;
    template_name: string;
    title: string;
    subtitle: string | null;
    status: string;
    language_mode: string;
    updated_at: string | null;
    show_url: string;
    edit_url: string | null;
    delete_url: string | null;
    pdf_url: string;
};

type Props = {
    posters: {
        data: PosterRow[];
        total: number;
    };
    can_manage: boolean;
    routes: {
        create: string | null;
    };
    templates_by_category: Record<string, { key: string }[]>;
};

function labelize(value: string) {
    return value.replaceAll('-', ' ').replace(/\b\w/g, (character) => character.toUpperCase());
}

export default function PosterIndex({ posters, can_manage, routes, templates_by_category }: Props) {
    const categoryCount = Object.keys(templates_by_category).length;
    const templateCount = Object.values(templates_by_category).reduce((sum, templates) => sum + templates.length, 0);

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Poster Studio"
                subtitle="Create polished multilingual school posters for results, meetings, events, and achievements, then download them as printable PDFs."
                action={can_manage && routes.create ? (
                    <Link
                        href={routes.create}
                        className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg sm:w-auto"
                    >
                        <Plus className="mr-2 size-4" />
                        Create poster
                    </Link>
                ) : null}
            >
                <div className="grid gap-4 md:grid-cols-4">
                    <MetricCard label="Saved Posters" value={posters.total} helper="Every poster draft and published design." accent="bg-gradient-to-br from-violet-500 to-indigo-600" icon={Presentation} />
                    <MetricCard label="Categories" value={categoryCount} helper="Result, achievement, event, and meeting." accent="bg-gradient-to-br from-emerald-500 to-teal-600" icon={Sparkles} />
                    <MetricCard label="Templates" value={templateCount} helper="Template options available inside the studio." accent="bg-gradient-to-br from-amber-500 to-orange-600" icon={Presentation} />
                    <MetricCard label="Downloads" value="PDF" helper="Every poster includes a printable download view." accent="bg-gradient-to-br from-sky-500 to-cyan-600" icon={Download} />
                </div>
            </DashboardSection>

            <DashboardSection
                title="Poster Library"
                subtitle={`${posters.total} poster${posters.total === 1 ? '' : 's'} created for this school.`}
            >
                <DataTable
                    columns={[
                        { label: 'Title', key: 'title' },
                        {
                            label: 'Category / Template',
                            key: 'category',
                            render: (poster: PosterRow) => `${labelize(poster.category)} / ${poster.template_name}`,
                        },
                        {
                            label: 'Language',
                            key: 'language_mode',
                            render: (poster: PosterRow) => labelize(poster.language_mode),
                        },
                        {
                            label: 'Status',
                            key: 'status',
                            render: (poster: PosterRow) => labelize(poster.status),
                        },
                        { label: 'Updated', key: 'updated_at' },
                        {
                            label: 'Actions',
                            key: 'show_url',
                            render: (poster: PosterRow) => (
                                <div className="flex flex-wrap gap-2">
                                    <Link href={poster.show_url} className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline">
                                        Open
                                    </Link>
                                    <a href={poster.pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-[12px] border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 no-underline">
                                        <Download className="mr-1 size-3.5" />
                                        PDF
                                    </a>
                                    {can_manage && poster.edit_url ? (
                                        <Link href={poster.edit_url} className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline">
                                            <Pencil className="mr-1 size-3.5" />
                                            Edit
                                        </Link>
                                    ) : null}
                                    {can_manage && poster.delete_url ? (
                                        <button
                                            type="button"
                                            className="inline-flex items-center rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                            onClick={() => {
                                                if (window.confirm(`Delete ${poster.title}?`)) {
                                                    router.delete(poster.delete_url || '');
                                                }
                                            }}
                                        >
                                            <Trash2 className="mr-1 size-3.5" />
                                            Delete
                                        </button>
                                    ) : null}
                                </div>
                            ),
                        },
                    ]}
                    rows={posters.data}
                />
            </DashboardSection>
        </div>
    );
}

PosterIndex.layout = (page: React.ReactNode) => <TenantLayout title="Poster Studio">{page}</TenantLayout>;
