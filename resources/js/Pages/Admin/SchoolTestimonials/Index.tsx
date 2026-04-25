import { Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/lib/utils';
import { CheckCircle2, PlusCircle, Star, XCircle } from 'lucide-react';
import React from 'react';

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

const statusStyles: Record<Testimonial['status'], string> = {
    pending: 'border-amber-200 bg-amber-50 text-amber-700',
    approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    rejected: 'border-rose-200 bg-rose-50 text-rose-700',
};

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

    return (
        <div className="space-y-6">
            <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-5">
                {[
                    ['Total reviews', summary.total, 'All school submissions'],
                    ['Pending', summary.pending, 'Waiting for moderation'],
                    ['Approved', summary.approved, 'Visible on homepage'],
                    ['Rejected', summary.rejected, 'Need another pass'],
                    [
                        'Avg rating',
                        summary.average_rating,
                        'Across submissions',
                    ],
                ].map(([label, value, helper]) => (
                    <div
                        key={label}
                        className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)] px-5 py-5 shadow-[0_18px_44px_rgba(15,23,42,0.06)]"
                    >
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            {label}
                        </div>
                        <div className="mt-3 text-3xl font-semibold text-[var(--dashboard-heading)]">
                            {value}
                        </div>
                        <div className="mt-2 text-sm text-[var(--dashboard-muted)]">
                            {helper}
                        </div>
                    </div>
                ))}
            </section>

            <section className="rounded-[30px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)] p-5 shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:p-6">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Homepage moderation
                        </div>
                        <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                            School testimonials
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--dashboard-muted)]">
                            Approve the reviews you want to feature on the
                            central site homepage. Rejected reviews stay hidden
                            until the school updates and resubmits them.
                        </p>
                    </div>

                    <Link
                        href={create_url}
                        className="inline-flex items-center gap-2 rounded-[18px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95"
                    >
                        <PlusCircle className="size-4" />
                        Create testimonial
                    </Link>
                </div>

                {testimonials.length === 0 ? (
                    <div className="rounded-[24px] border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-5 py-10 text-center text-sm text-[var(--dashboard-muted)]">
                        No school reviews have been submitted yet.
                    </div>
                ) : (
                    <div className="space-y-5">
                        {testimonials.map((testimonial) => {
                            const approveKey = `approve-${testimonial.id}`;
                            const rejectKey = `reject-${testimonial.id}`;

                            return (
                                <article
                                    key={testimonial.id}
                                    className="rounded-[26px] border border-[var(--dashboard-line)] bg-white/80 p-5 shadow-[0_16px_40px_rgba(15,23,42,0.05)]"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            {testimonial.school_logo_url ? (
                                                <img
                                                    src={
                                                        testimonial.school_logo_url
                                                    }
                                                    alt={
                                                        testimonial.school_name
                                                    }
                                                    className="size-16 rounded-[20px] border border-[var(--dashboard-line)] bg-white object-contain p-2"
                                                />
                                            ) : (
                                                <div className="flex size-16 items-center justify-center rounded-[20px] bg-[linear-gradient(135deg,#1d4ed8_0%,#ea580c_100%)] text-lg font-semibold text-white">
                                                    {initials(
                                                        testimonial.school_name,
                                                    )}
                                                </div>
                                            )}

                                            <div>
                                                <div className="text-xl font-semibold text-[var(--dashboard-heading)]">
                                                    {testimonial.school_name}
                                                </div>
                                                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[var(--dashboard-muted)]">
                                                    {testimonial.school_domain ? (
                                                        <span className="rounded-full bg-[var(--dashboard-chip)] px-3 py-1">
                                                            {
                                                                testimonial.school_domain
                                                            }
                                                        </span>
                                                    ) : null}
                                                    {testimonial.school_board ? (
                                                        <span>
                                                            {
                                                                testimonial.school_board
                                                            }
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3">
                                            <span
                                                className={cn(
                                                    'inline-flex rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.18em] uppercase',
                                                    statusStyles[
                                                        testimonial.status
                                                    ],
                                                )}
                                            >
                                                {testimonial.status}
                                            </span>

                                            <div className="flex items-center gap-1 rounded-full bg-amber-50 px-4 py-2 text-amber-500">
                                                {Array.from({
                                                    length: 5,
                                                }).map((_, index) => (
                                                    <Star
                                                        key={index}
                                                        className={cn(
                                                            'size-4',
                                                            index <
                                                                testimonial.rating
                                                                ? 'fill-current'
                                                                : 'text-amber-200',
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {testimonial.title ? (
                                        <h2 className="mt-6 text-xl font-semibold text-[var(--dashboard-heading)]">
                                            {testimonial.title}
                                        </h2>
                                    ) : null}

                                    <p className="mt-4 text-sm leading-7 text-[var(--dashboard-muted)]">
                                        {testimonial.review}
                                    </p>

                                    <div className="mt-5 grid gap-3 text-sm text-[var(--dashboard-muted)] md:grid-cols-2 xl:grid-cols-4">
                                        <div>
                                            Reviewer:{' '}
                                            <span className="font-medium text-[var(--dashboard-heading)]">
                                                {testimonial.reviewer_name}
                                            </span>
                                        </div>
                                        <div>
                                            Role:{' '}
                                            <span className="font-medium text-[var(--dashboard-heading)]">
                                                {testimonial.reviewer_role ||
                                                    'Not specified'}
                                            </span>
                                        </div>
                                        <div>
                                            Submitted by:{' '}
                                            <span className="font-medium text-[var(--dashboard-heading)]">
                                                {testimonial.submitted_by_name ||
                                                    testimonial.submitted_by_email ||
                                                    'School user'}
                                            </span>
                                        </div>
                                        <div>
                                            Updated:{' '}
                                            <span className="font-medium text-[var(--dashboard-heading)]">
                                                {testimonial.updated_at ||
                                                    'Recently'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_auto] xl:items-end">
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                                Admin note
                                            </label>
                                            <textarea
                                                className="form-control"
                                                rows={3}
                                                value={
                                                    notes[testimonial.id] ?? ''
                                                }
                                                onChange={(event) =>
                                                    setNotes((current) => ({
                                                        ...current,
                                                        [testimonial.id]:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="Optional note for the school about approval or changes needed."
                                            />
                                            {testimonial.approver_name ? (
                                                <div className="mt-2 text-sm text-[var(--dashboard-muted)]">
                                                    Last reviewed by{' '}
                                                    <span className="font-medium text-[var(--dashboard-heading)]">
                                                        {
                                                            testimonial.approver_name
                                                        }
                                                    </span>
                                                    {testimonial.approved_at
                                                        ? ` on ${testimonial.approved_at}`
                                                        : ''}
                                                </div>
                                            ) : null}
                                        </div>

                                        <div className="flex flex-wrap gap-3">
                                            <button
                                                type="button"
                                                className="inline-flex items-center gap-2 rounded-[18px] border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                                                disabled={
                                                    activeAction === approveKey
                                                }
                                                onClick={() =>
                                                    submitAction(
                                                        testimonial,
                                                        'approve',
                                                    )
                                                }
                                            >
                                                <CheckCircle2 className="size-4" />
                                                Approve
                                            </button>
                                            <button
                                                type="button"
                                                className="inline-flex items-center gap-2 rounded-[18px] border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                                                disabled={
                                                    activeAction === rejectKey
                                                }
                                                onClick={() =>
                                                    submitAction(
                                                        testimonial,
                                                        'reject',
                                                    )
                                                }
                                            >
                                                <XCircle className="size-4" />
                                                Disapprove
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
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
