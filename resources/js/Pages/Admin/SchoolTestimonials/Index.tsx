import { Link, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    ExternalLink,
    MessageSquareQuote,
    PlusCircle,
    Search,
    Sparkles,
    Star,
    UserCheck,
    XCircle,
} from 'lucide-react';
import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/lib/utils';

type Testimonial = {
    id: number;
    school_name: string;
    school_domain: string | null;
    school_logo_url: string | null;
    school_board: string | null;
    reviewer_name: string;
    reviewer_role: string | null;
    title: string | null;
    review: string;
    rating: number;
    status: 'pending' | 'approved' | 'rejected';
    approval_notes: string | null;
    approved_at: string | null;
    updated_at: string | null;
    approver_name: string | null;
    submitted_by_name: string | null;
    submitted_by_email: string | null;
    approve_url: string;
    reject_url: string;
};

type Props = {
    create_url: string;
    summary: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
        average_rating: string;
    };
    testimonials: Testimonial[];
};

type FilterTab = 'all' | 'pending' | 'approved' | 'rejected';

const statusStyles: Record<Testimonial['status'], string> = {
    pending:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200',
    approved:
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200',
    rejected:
        'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200',
};

function domainHref(domain: string | null): string | null {
    const clean = domain?.trim();
    if (!clean) {
        return null;
    }

    if (/^https?:\/\//i.test(clean)) {
        return clean;
    }

    const scheme =
        clean.endsWith('.test') ||
        clean.endsWith('.local') ||
        (typeof window !== 'undefined' && window.location.protocol === 'http:')
            ? 'http'
            : 'https';

    return `${scheme}://${clean}`;
}

export default function AdminSchoolTestimonialsIndex({
    create_url,
    summary,
    testimonials,
}: Props) {
    const [notes, setNotes] = React.useState<Record<number, string>>(() =>
        Object.fromEntries(
            testimonials.map((testimonial) => [
                testimonial.id,
                testimonial.approval_notes ?? '',
            ]),
        ),
    );
    const [activeAction, setActiveAction] = React.useState<string | null>(null);
    const [activeTab, setActiveTab] = React.useState<FilterTab>('all');
    const [search, setSearch] = React.useState('');

    const submitAction = (
        testimonial: Testimonial,
        action: 'approve' | 'reject',
    ) => {
        const url =
            action === 'approve'
                ? testimonial.approve_url
                : testimonial.reject_url;
        const actionKey = `${action}-${testimonial.id}`;

        router.post(
            url,
            {
                approval_notes: notes[testimonial.id] ?? '',
            },
            {
                preserveScroll: true,
                onStart: () => setActiveAction(actionKey),
                onFinish: () => setActiveAction(null),
            },
        );
    };

    const filteredTestimonials = React.useMemo(() => {
        const q = search.trim().toLowerCase();

        return testimonials.filter((item) => {
            if (activeTab !== 'all' && item.status !== activeTab) {
                return false;
            }

            if (!q) {
                return true;
            }

            return [
                item.school_name,
                item.school_domain,
                item.reviewer_name,
                item.reviewer_role,
                item.title,
                item.review,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase()
                .includes(q);
        });
    }, [testimonials, activeTab, search]);

    const kpis = [
        {
            label: 'Total reviews',
            value: summary.total,
            helper: 'All school submissions',
            icon: MessageSquareQuote,
            tone: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
        },
        {
            label: 'Pending',
            value: summary.pending,
            helper: 'Waiting for moderation',
            icon: Clock,
            tone: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
        },
        {
            label: 'Approved',
            value: summary.approved,
            helper: 'Live on homepage',
            icon: CheckCircle2,
            tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
        },
        {
            label: 'Rejected',
            value: summary.rejected,
            helper: 'Hidden from public',
            icon: XCircle,
            tone: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
        },
        {
            label: 'Avg rating',
            value: `${summary.average_rating} / 5`,
            helper: 'Across all reviews',
            icon: Star,
            tone: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
        },
    ];

    const tabs: { key: FilterTab; label: string; count: number }[] = [
        { key: 'all', label: 'All', count: summary.total },
        { key: 'pending', label: 'Pending', count: summary.pending },
        { key: 'approved', label: 'Approved', count: summary.approved },
        { key: 'rejected', label: 'Rejected', count: summary.rejected },
    ];

    return (
        <div className="space-y-6">
            {/* KPI Summary Row */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
                {kpis.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="rounded-[22px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.88))] px-5 py-4 shadow-[0_14px_34px_-22px_rgba(15,23,42,0.16)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-[11px] font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                    {item.label}
                                </span>
                                <span
                                    className={cn(
                                        'flex size-8 items-center justify-center rounded-xl',
                                        item.tone,
                                    )}
                                >
                                    <Icon className="size-4" />
                                </span>
                            </div>
                            <div className="mt-2.5 text-2xl font-bold tracking-tight text-[var(--dashboard-heading)] tabular-nums">
                                {item.value}
                            </div>
                            <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                {item.helper}
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Main Moderation Surface */}
            <section className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] p-5 shadow-[var(--dashboard-shadow)] sm:p-6 dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                {/* Header + CTA */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--dashboard-line)] pb-5">
                    <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            <Sparkles className="size-3.5 text-violet-600 dark:text-violet-300" />
                            <span>Homepage Moderation</span>
                        </div>
                        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--dashboard-heading)]">
                            School testimonials
                        </h1>
                        <p className="mt-1.5 mb-0 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                            Review, approve, or update notes on school
                            testimonials featured on the central homepage.
                        </p>
                    </div>

                    <Link
                        href={create_url}
                        className="inline-flex items-center gap-2 !rounded-full bg-[var(--dashboard-button)] !px-5 !py-2.5 !text-xs !font-bold whitespace-nowrap !text-[var(--dashboard-button-foreground)] !no-underline shadow-md transition hover:opacity-95"
                    >
                        <PlusCircle className="size-4" />
                        <span>Create testimonial</span>
                    </Link>
                </div>

                {/* Filter Tabs & Search */}
                <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        {tabs.map((tab) => {
                            const isActive = activeTab === tab.key;

                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={cn(
                                        'inline-flex items-center gap-2 !rounded-full border !px-3.5 !py-1.5 !text-xs !font-semibold whitespace-nowrap transition',
                                        isActive
                                            ? 'border-violet-600 bg-violet-600 !text-white shadow-sm'
                                            : 'border-[var(--dashboard-line)] bg-white/80 !text-[var(--dashboard-heading)] hover:bg-[var(--dashboard-chip)] dark:bg-white/5',
                                    )}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={cn(
                                            'rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums',
                                            isActive
                                                ? 'bg-white/20 text-white'
                                                : 'bg-[var(--dashboard-chip)] text-[var(--dashboard-muted)]',
                                        )}
                                    >
                                        {tab.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="relative w-full lg:max-w-xs">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search school, reviewer, or review..."
                            className="w-full rounded-full border border-[var(--dashboard-line)] bg-white/90 py-2 pr-4 pl-9 text-xs text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5"
                        />
                    </div>
                </div>

                {/* Testimonials List */}
                <div className="mt-6">
                    {filteredTestimonials.length === 0 ? (
                        <div className="rounded-[24px] border border-dashed border-[var(--dashboard-line)] bg-white/60 px-6 py-12 text-center dark:bg-white/5">
                            <MessageSquareQuote className="mx-auto size-8 text-[var(--dashboard-muted)] opacity-60" />
                            <div className="mt-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                                {testimonials.length === 0
                                    ? 'No school reviews have been submitted yet.'
                                    : 'No testimonials match your current filter.'}
                            </div>
                            <p className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                {testimonials.length === 0
                                    ? 'Create a testimonial manually or wait for schools to submit reviews from their portal.'
                                    : 'Try switching status tabs or clearing your search query.'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredTestimonials.map((testimonial) => {
                                const approveKey = `approve-${testimonial.id}`;
                                const rejectKey = `reject-${testimonial.id}`;
                                const href = domainHref(
                                    testimonial.school_domain,
                                );

                                return (
                                    <article
                                        key={testimonial.id}
                                        className="rounded-[24px] border border-[var(--dashboard-line)] bg-white/95 p-5 shadow-[0_14px_38px_-24px_rgba(15,23,42,0.16)] transition hover:border-violet-300/70 dark:bg-white/[0.04]"
                                    >
                                        {/* Card Top Row */}
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div className="flex items-center gap-3.5">
                                                {testimonial.school_logo_url ? (
                                                    <img
                                                        src={
                                                            testimonial.school_logo_url
                                                        }
                                                        alt={
                                                            testimonial.school_name
                                                        }
                                                        className="size-12 shrink-0 rounded-2xl border border-[var(--dashboard-line)] bg-white object-contain p-1.5"
                                                    />
                                                ) : (
                                                    <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#6e00b3_0%,#ff4d00_100%)] text-sm font-bold text-white shadow-sm">
                                                        {initials(
                                                            testimonial.school_name,
                                                        )}
                                                    </div>
                                                )}

                                                <div>
                                                    <div className="text-base font-bold text-[var(--dashboard-heading)]">
                                                        {
                                                            testimonial.school_name
                                                        }
                                                    </div>
                                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--dashboard-muted)]">
                                                        {href &&
                                                        testimonial.school_domain ? (
                                                            <a
                                                                href={href}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-0.5 font-medium !text-violet-700 !no-underline transition hover:!underline dark:!text-violet-300"
                                                            >
                                                                <span>
                                                                    {
                                                                        testimonial.school_domain
                                                                    }
                                                                </span>
                                                                <ExternalLink className="size-2.5" />
                                                            </a>
                                                        ) : null}
                                                        {testimonial.school_board ? (
                                                            <span className="rounded-full border border-[var(--dashboard-line)] bg-white px-2.5 py-0.5 font-medium dark:bg-white/5">
                                                                {
                                                                    testimonial.school_board
                                                                }
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <div className="flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50 px-3 py-1 text-amber-500 dark:border-amber-500/30 dark:bg-amber-500/10">
                                                    {Array.from({
                                                        length: 5,
                                                    }).map((_, index) => (
                                                        <Star
                                                            key={index}
                                                            className={cn(
                                                                'size-3.5',
                                                                index <
                                                                    testimonial.rating
                                                                    ? 'fill-current'
                                                                    : 'text-amber-200 dark:text-amber-500/30',
                                                            )}
                                                        />
                                                    ))}
                                                    <span className="ml-1 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                                                        {testimonial.rating}.0
                                                    </span>
                                                </div>

                                                <span
                                                    className={cn(
                                                        'inline-flex rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider uppercase',
                                                        statusStyles[
                                                            testimonial.status
                                                        ],
                                                    )}
                                                >
                                                    {testimonial.status}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Quote Content */}
                                        <div className="mt-4 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-4">
                                            {testimonial.title ? (
                                                <div className="mb-1.5 text-sm font-bold text-[var(--dashboard-heading)]">
                                                    {testimonial.title}
                                                </div>
                                            ) : null}
                                            <p className="mb-0 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                &ldquo;{testimonial.review}
                                                &rdquo;
                                            </p>
                                        </div>

                                        {/* Metadata Strip */}
                                        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
                                            <MetaTile
                                                label="Reviewer"
                                                value={
                                                    testimonial.reviewer_name
                                                }
                                            />
                                            <MetaTile
                                                label="Role"
                                                value={
                                                    testimonial.reviewer_role ||
                                                    'Not specified'
                                                }
                                            />
                                            <MetaTile
                                                label="Submitted by"
                                                value={
                                                    testimonial.submitted_by_name ||
                                                    testimonial.submitted_by_email ||
                                                    'School user'
                                                }
                                            />
                                            <MetaTile
                                                label="Updated"
                                                value={
                                                    testimonial.updated_at ||
                                                    'Recently'
                                                }
                                            />
                                        </div>

                                        {/* Moderation Footer */}
                                        <div className="mt-4 flex flex-col gap-3 border-t border-[var(--dashboard-line)] pt-4 lg:flex-row lg:items-end lg:justify-between">
                                            <div className="min-w-0 flex-1">
                                                <label className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                                                    Admin note
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3.5 py-2 text-xs text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5"
                                                    value={
                                                        notes[testimonial.id] ??
                                                        ''
                                                    }
                                                    onChange={(event) =>
                                                        setNotes((current) => ({
                                                            ...current,
                                                            [testimonial.id]:
                                                                event.target
                                                                    .value,
                                                        }))
                                                    }
                                                    placeholder="Optional note for the school about approval or changes needed..."
                                                />
                                                {testimonial.approver_name ? (
                                                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-[var(--dashboard-muted)]">
                                                        <UserCheck className="size-3 text-emerald-600" />
                                                        <span>
                                                            Last reviewed by{' '}
                                                            <strong className="font-semibold text-[var(--dashboard-heading)]">
                                                                {
                                                                    testimonial.approver_name
                                                                }
                                                            </strong>
                                                            {testimonial.approved_at
                                                                ? ` on ${testimonial.approved_at}`
                                                                : ''}
                                                        </span>
                                                    </div>
                                                ) : null}
                                            </div>

                                            <div className="flex shrink-0 flex-wrap items-center gap-2">
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center gap-1.5 !rounded-full border border-emerald-300 bg-emerald-50 !px-4 !py-2 !text-xs !font-bold whitespace-nowrap !text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:!text-emerald-200"
                                                    disabled={
                                                        activeAction ===
                                                        approveKey
                                                    }
                                                    onClick={() =>
                                                        submitAction(
                                                            testimonial,
                                                            'approve',
                                                        )
                                                    }
                                                >
                                                    <CheckCircle2 className="size-3.5" />
                                                    <span>
                                                        {activeAction ===
                                                        approveKey
                                                            ? 'Approving...'
                                                            : 'Approve'}
                                                    </span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center gap-1.5 !rounded-full border border-rose-300 bg-rose-50 !px-4 !py-2 !text-xs !font-bold whitespace-nowrap !text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/15 dark:!text-rose-200"
                                                    disabled={
                                                        activeAction ===
                                                        rejectKey
                                                    }
                                                    onClick={() =>
                                                        submitAction(
                                                            testimonial,
                                                            'reject',
                                                        )
                                                    }
                                                >
                                                    <XCircle className="size-3.5" />
                                                    <span>
                                                        {activeAction ===
                                                        rejectKey
                                                            ? 'Updating...'
                                                            : 'Disapprove'}
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

function MetaTile({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-[var(--dashboard-line)] bg-white/70 px-3 py-2 dark:bg-white/5">
            <div className="text-[10px] font-bold tracking-[0.14em] text-[var(--dashboard-muted)] uppercase">
                {label}
            </div>
            <div className="mt-0.5 truncate text-xs font-semibold text-[var(--dashboard-heading)]">
                {value}
            </div>
        </div>
    );
}

function initials(value: string): string {
    const parts = value.split(/\s+/).filter(Boolean).slice(0, 2);

    if (parts.length === 0) {
        return 'SM';
    }

    return parts.map((part) => part[0]?.toUpperCase() ?? '').join('');
}

AdminSchoolTestimonialsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="School Testimonials">{page}</AdminLayout>
);
