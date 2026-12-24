import { Link, router } from '@inertiajs/react';
import {
    Building2,
    Pencil,
    Plus,
    Sparkles,
    Trash2,
    Trophy,
    Warehouse,
} from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type Facility = {
    id: number;
    title: string;
    category: string | null;
    icon: string | null;
    image_url: string | null;
    short_description: string;
    description: string | null;
    highlights: string[];
    sort_order: number;
    is_featured: boolean;
    is_active: boolean;
    edit_url: string;
    delete_url: string;
};

type Props = {
    facilities: Facility[];
    stats: {
        total: number;
        featured: number;
        active: number;
        categories: number;
    };
    routes: {
        create: string | null;
    };
    can_manage: boolean;
};

export default function FacilitiesIndex({
    facilities,
    stats,
    routes,
    can_manage,
}: Props) {
    const columns = [
        {
            label: 'Facility',
            key: 'title',
            render: (facility: Facility) => (
                <div>
                    <div className="font-semibold text-[var(--dashboard-heading)]">
                        {facility.title}
                    </div>
                    <div className="text-xs text-[var(--dashboard-muted)]">
                        {facility.category ?? 'General facility'}
                    </div>
                </div>
            ),
        },
        { label: 'Summary', key: 'short_description' },
        {
            label: 'Highlights',
            key: 'highlights',
            render: (facility: Facility) =>
                facility.highlights.length > 0
                    ? `${facility.highlights.length} point${facility.highlights.length === 1 ? '' : 's'}`
                    : 'No highlights',
        },
        {
            label: 'Visibility',
            key: 'is_active',
            render: (facility: Facility) => (
                <div className="flex flex-wrap gap-2">
                    <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${facility.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                    >
                        {facility.is_active ? 'Visible' : 'Hidden'}
                    </span>
                    {facility.is_featured && (
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                            Featured
                        </span>
                    )}
                </div>
            ),
        },
        { label: 'Order', key: 'sort_order' },
        ...(can_manage
            ? [
                  {
                      label: 'Actions',
                      key: 'edit_url',
                      render: (facility: Facility) => (
                          <div className="flex gap-2">
                              <Link
                                  href={facility.edit_url}
                                  className="inline-flex items-center rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                              >
                                  <Pencil className="mr-1 size-3.5" />
                                  Edit
                              </Link>
                              <button
                                  type="button"
                                  className="inline-flex items-center rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                  onClick={() => {
                                      if (
                                          window.confirm(
                                              `Delete ${facility.title}?`,
                                          )
                                      ) {
                                          router.delete(facility.delete_url);
                                      }
                                  }}
                              >
                                  <Trash2 className="mr-1 size-3.5" />
                                  Delete
                              </button>
                          </div>
                      ),
                  },
              ]
            : []),
    ];

    return (
        <div className="space-y-6">
            <DashboardSection
                title="School Facilities"
                subtitle="Manage the spaces, labs, services, and student support areas that should appear on the public school website."
                action={
                    can_manage && routes.create ? (
                        <Link
                            href={routes.create}
                            className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg sm:w-auto"
                        >
                            <Plus className="mr-2 size-4" />
                            Create facility
                        </Link>
                    ) : null
                }
            >
                <div className="grid gap-4 md:grid-cols-4">
                    <MetricCard
                        label="Total Facilities"
                        value={stats.total}
                        helper="Every saved campus facility record."
                        accent="bg-gradient-to-br from-sky-500 to-cyan-500"
                        icon={Building2}
                    />
                    <MetricCard
                        label="Featured"
                        value={stats.featured}
                        helper="Highlighted facilities for the public showcase."
                        accent="bg-gradient-to-br from-amber-500 to-orange-500"
                        icon={Sparkles}
                    />
                    <MetricCard
                        label="Visible"
                        value={stats.active}
                        helper="Facilities currently visible on the website."
                        accent="bg-gradient-to-br from-emerald-500 to-teal-500"
                        icon={Trophy}
                    />
                    <MetricCard
                        label="Categories"
                        value={stats.categories}
                        helper="Distinct facility categories currently in use."
                        accent="bg-gradient-to-br from-fuchsia-500 to-violet-500"
                        icon={Warehouse}
                    />
                </div>
            </DashboardSection>

            <DashboardSection
                title="Facility Records"
                subtitle={`${facilities.length} facilit${facilities.length === 1 ? 'y' : 'ies'} configured for this school.`}
            >
                {facilities.length === 0 && can_manage && routes.create ? (
                    <div className="mb-5 rounded-[20px] border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-5 py-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                    No facilities added yet
                                </div>
                                <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                    Create the first facility to show labs,
                                    library, transport, sports, and other campus
                                    strengths on the public website.
                                </p>
                            </div>
                            <Link
                                href={routes.create}
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                            >
                                <Plus className="mr-2 size-4" />
                                Create facility
                            </Link>
                        </div>
                    </div>
                ) : null}

                <DataTable
                    ajaxUrl={window.location.pathname}
                    defaultPageLength={25}
                    columns={columns}
                    rows={facilities}
                />
            </DashboardSection>
        </div>
    );
}

FacilitiesIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Facilities">{page}</TenantLayout>
);
