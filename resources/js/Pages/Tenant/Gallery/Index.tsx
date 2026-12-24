import { Link, router } from '@inertiajs/react';
import {
    Eye,
    Heart,
    ImagePlay,
    MessageCircle,
    Pencil,
    Plus,
    Share2,
    Trash2,
} from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type GalleryEvent = {
    id: number;
    title: string;
    event_date: string | null;
    location: string | null;
    media_count: number;
    images_count: number;
    videos_count: number;
    likes_count: number;
    comments_count: number;
    views_count: number;
    shares_count: number;
    is_featured: boolean;
    is_published: boolean;
    edit_url: string;
    delete_url: string;
    public_url: string;
};

type Props = {
    events: GalleryEvent[];
    stats: {
        total: number;
        published: number;
        recent: number;
        featured: number;
    };
    routes: {
        create: string | null;
        public_index: string;
    };
    can_manage: boolean;
};

export default function GalleryIndex({
    events,
    stats,
    routes,
    can_manage,
}: Props) {
    const columns = [
        {
            label: 'Event',
            key: 'title',
            render: (event: GalleryEvent) => (
                <div>
                    <div className="font-semibold text-[var(--dashboard-heading)]">
                        {event.title}
                    </div>
                    <div className="text-xs text-[var(--dashboard-muted)]">
                        {[event.event_date, event.location]
                            .filter(Boolean)
                            .join(' • ') || 'No event date added'}
                    </div>
                </div>
            ),
        },
        {
            label: 'Media',
            key: 'media_count',
            render: (event: GalleryEvent) =>
                `${event.media_count} total (${event.images_count} images, ${event.videos_count} videos)`,
        },
        {
            label: 'Engagement',
            key: 'likes_count',
            render: (event: GalleryEvent) =>
                `${event.likes_count} likes • ${event.comments_count} comments • ${event.views_count} views`,
        },
        {
            label: 'Visibility',
            key: 'is_published',
            render: (event: GalleryEvent) => (
                <div className="flex flex-wrap gap-2">
                    <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${event.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                    >
                        {event.is_published ? 'Published' : 'Draft'}
                    </span>
                    {event.is_featured && (
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                            Featured
                        </span>
                    )}
                </div>
            ),
        },
        {
            label: 'Public page',
            key: 'public_url',
            orderable: false,
            searchable: false,
            render: (event: GalleryEvent) => (
                <a
                    href={event.public_url}
                    className="text-sm font-semibold text-violet-700 no-underline"
                >
                    Open event
                </a>
            ),
        },
        ...(can_manage
            ? [
                  {
                      label: 'Actions',
                      key: 'edit_url',
                      render: (event: GalleryEvent) => (
                          <div className="flex gap-2">
                              <Link
                                  href={event.edit_url}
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
                                              `Delete ${event.title}?`,
                                          )
                                      ) {
                                          router.delete(event.delete_url);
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
                title="School Gallery"
                subtitle="Publish school event photos and videos with likes, comments, shares, and view tracking for the public website."
                action={
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <a
                            href={routes.public_index}
                            className="inline-flex w-full items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline sm:w-auto"
                        >
                            View public gallery
                        </a>
                        {can_manage && routes.create ? (
                            <Link
                                href={routes.create}
                                className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg sm:w-auto"
                            >
                                <Plus className="mr-2 size-4" />
                                Create event
                            </Link>
                        ) : null}
                    </div>
                }
            >
                <div className="grid gap-4 md:grid-cols-4">
                    <MetricCard
                        label="Total Events"
                        value={stats.total}
                        helper="Every saved gallery event for this school."
                        accent="bg-gradient-to-br from-sky-500 to-cyan-500"
                        icon={ImagePlay}
                    />
                    <MetricCard
                        label="Published"
                        value={stats.published}
                        helper="Events currently visible on the public gallery."
                        accent="bg-gradient-to-br from-emerald-500 to-teal-500"
                        icon={Eye}
                    />
                    <MetricCard
                        label="Recent 30 Days"
                        value={stats.recent}
                        helper="Events scheduled or posted recently."
                        accent="bg-gradient-to-br from-orange-500 to-amber-500"
                        icon={Share2}
                    />
                    <MetricCard
                        label="Featured"
                        value={stats.featured}
                        helper="Highlighted events for extra homepage visibility."
                        accent="bg-gradient-to-br from-fuchsia-500 to-violet-500"
                        icon={Heart}
                    />
                </div>
            </DashboardSection>

            <DashboardSection
                title="Event Records"
                subtitle={`${events.length} gallery event${events.length === 1 ? '' : 's'} configured for this school website.`}
            >
                {events.length === 0 && can_manage && routes.create ? (
                    <div className="mb-5 rounded-[20px] border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-5 py-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                    No gallery events added yet
                                </div>
                                <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                    Upload the first school event to show campus
                                    photos, videos, and recent activities on the
                                    website.
                                </p>
                            </div>
                            <Link
                                href={routes.create}
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                            >
                                <Plus className="mr-2 size-4" />
                                Create event
                            </Link>
                        </div>
                    </div>
                ) : null}

                <DataTable
                    ajaxUrl={window.location.pathname}
                    defaultPageLength={25}
                    columns={columns}
                    rows={events}
                />
            </DashboardSection>

            {events.length > 0 && (
                <DashboardSection
                    title="Interaction Snapshot"
                    subtitle="A quick look at the engagement tools now available on each gallery event."
                >
                    <div className="grid gap-4 md:grid-cols-4">
                        <InfoCard
                            icon={Heart}
                            title="Likes"
                            body="Visitors can appreciate event memories without leaving the school website."
                        />
                        <InfoCard
                            icon={MessageCircle}
                            title="Comments"
                            body="Parents, students, and guests can leave event feedback directly under each post."
                        />
                        <InfoCard
                            icon={Share2}
                            title="Sharing"
                            body="Each event includes a share action that copies or sends the public event link."
                        />
                        <InfoCard
                            icon={Eye}
                            title="Views"
                            body="Schools can see which events are drawing the most public attention."
                        />
                    </div>
                </DashboardSection>
            )}
        </div>
    );
}

function InfoCard({
    icon: Icon,
    title,
    body,
}: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    body: string;
}) {
    return (
        <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-5">
            <div className="inline-flex rounded-[16px] bg-white p-3 text-violet-700 shadow-sm dark:bg-white/10">
                <Icon className="size-5" />
            </div>
            <div className="mt-4 text-lg font-semibold text-[var(--dashboard-heading)]">
                {title}
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                {body}
            </p>
        </div>
    );
}

GalleryIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Gallery">{page}</TenantLayout>
);
