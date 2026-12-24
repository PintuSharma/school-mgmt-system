import { Head, useForm } from '@inertiajs/react';
import { Star } from 'lucide-react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';
import { cn } from '@/lib/utils';

type ReviewStatus = 'not_submitted' | 'pending' | 'approved' | 'rejected';

type Props = {
    school: {
        name: string;
        domain: string | null;
    };
    review: {
        reviewer_name: string;
        reviewer_role: string;
        title: string;
        review: string;
        rating: number;
        status: ReviewStatus;
        approval_notes: string | null;
        approved_at: string | null;
        updated_at: string | null;
        submitted_by_name: string | null;
        submitted_by_email: string | null;
    };
};

type ReviewFormData = {
    reviewer_name: string;
    reviewer_role: string;
    title: string;
    review: string;
    rating: number;
};

const statusCopy: Record<
    ReviewStatus,
    {
        label: string;
        tone: string;
        description: string;
    }
> = {
    not_submitted: {
        label: 'Not submitted',
        tone: 'border-slate-200 bg-slate-100 text-slate-700',
        description:
            'Create your first School MS review here. It will stay hidden until superadmin approval.',
    },
    pending: {
        label: 'Pending approval',
        tone: 'border-amber-200 bg-amber-50 text-amber-700',
        description:
            'Your review is waiting for superadmin approval. Only approved reviews appear on the central homepage carousel.',
    },
    approved: {
        label: 'Approved',
        tone: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        description:
            'Your review is approved and eligible to appear on the School MS central homepage.',
    },
    rejected: {
        label: 'Needs update',
        tone: 'border-rose-200 bg-rose-50 text-rose-700',
        description:
            'Please update the review and submit again. It will return to pending review after you save changes.',
    },
};

export default function TenantSchoolTestimonialEdit({ school, review }: Props) {
    const form = useForm<ReviewFormData>({
        reviewer_name: review.reviewer_name,
        reviewer_role: review.reviewer_role,
        title: review.title,
        review: review.review,
        rating: review.rating,
    });

    const currentStatus = statusCopy[review.status];

    return (
        <>
            <Head title="Share Review" />

            <div className="space-y-6">
                <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
                    <section
                        className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] px-5 py-6 text-white sm:px-6 lg:px-7"
                        style={{
                            background: 'var(--dashboard-story-gradient)',
                            boxShadow: 'var(--dashboard-story-shadow)',
                        }}
                    >
                        <div className="inline-flex rounded-full border border-white/14 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] text-white/72 uppercase">
                            School Story
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            Share how {school.name} uses School MS.
                        </h1>
                        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80">
                            Add a rating, a short title, and your review so the
                            superadmin team can approve it for the central site
                            homepage.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <span
                                className={cn(
                                    'inline-flex rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.18em] uppercase',
                                    currentStatus.tone,
                                )}
                            >
                                {currentStatus.label}
                            </span>
                            {school.domain ? (
                                <span className="inline-flex rounded-full border border-white/14 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-white/72 uppercase">
                                    {school.domain}
                                </span>
                            ) : null}
                        </div>

                        <div className="mt-8 grid gap-4 sm:grid-cols-2">
                            <div
                                className="rounded-[22px] border border-white/12 px-4 py-4 backdrop-blur"
                                style={{
                                    background:
                                        'var(--dashboard-story-card-bg)',
                                }}
                            >
                                <div className="text-[11px] font-bold tracking-[0.22em] text-white/70 uppercase">
                                    Review status
                                </div>
                                <p className="mt-3 text-sm leading-7 text-white/85">
                                    {currentStatus.description}
                                </p>
                            </div>
                            <div
                                className="rounded-[22px] border border-white/12 px-4 py-4 backdrop-blur"
                                style={{
                                    background:
                                        'var(--dashboard-story-card-bg)',
                                }}
                            >
                                <div className="text-[11px] font-bold tracking-[0.22em] text-white/70 uppercase">
                                    Important note
                                </div>
                                <p className="mt-3 text-sm leading-7 text-white/85">
                                    Any content change sends the review back to
                                    pending approval so the homepage only shows
                                    reviewed feedback.
                                </p>
                            </div>
                        </div>

                        {review.approval_notes ? (
                            <div className="mt-6 rounded-[24px] border border-white/12 bg-black/12 px-5 py-5">
                                <div className="text-[11px] font-bold tracking-[0.22em] text-white/60 uppercase">
                                    Superadmin note
                                </div>
                                <p className="mt-3 text-sm leading-7 text-white/82">
                                    {review.approval_notes}
                                </p>
                            </div>
                        ) : null}
                    </section>

                    <section className="rounded-[30px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)] p-5 shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:p-6">
                        <div className="mb-5">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                Homepage review
                            </div>
                            <h2 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                                Review details
                            </h2>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                                Keep the feedback specific and real so it reads
                                well on the central homepage carousel.
                            </p>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.patch('/schoolms-review');
                            }}
                            className="space-y-4"
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Reviewer name
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.reviewer_name}
                                        onChange={(event) =>
                                            form.setData(
                                                'reviewer_name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Principal Ravi Sharma"
                                        required
                                    />
                                    {form.errors.reviewer_name ? (
                                        <div className="mt-2 text-sm text-rose-600">
                                            {form.errors.reviewer_name}
                                        </div>
                                    ) : null}
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Reviewer role
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.reviewer_role}
                                        onChange={(event) =>
                                            form.setData(
                                                'reviewer_role',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Principal / Director / School Admin"
                                    />
                                    {form.errors.reviewer_role ? (
                                        <div className="mt-2 text-sm text-rose-600">
                                            {form.errors.reviewer_role}
                                        </div>
                                    ) : null}
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Rating
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {Array.from({ length: 5 }).map(
                                        (_, index) => {
                                            const rating = index + 1;

                                            return (
                                                <button
                                                    key={rating}
                                                    type="button"
                                                    className={cn(
                                                        'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition',
                                                        form.data.rating ===
                                                            rating
                                                            ? 'border-amber-300 bg-amber-50 text-amber-700'
                                                            : 'border-[var(--dashboard-line)] bg-white text-[var(--dashboard-heading)] hover:border-amber-200 hover:bg-amber-50/60',
                                                    )}
                                                    onClick={() =>
                                                        form.setData(
                                                            'rating',
                                                            rating,
                                                        )
                                                    }
                                                >
                                                    <Star
                                                        className={cn(
                                                            'size-4',
                                                            form.data.rating >=
                                                                rating
                                                                ? 'fill-current'
                                                                : '',
                                                        )}
                                                    />
                                                    {rating}
                                                </button>
                                            );
                                        },
                                    )}
                                </div>
                                {form.errors.rating ? (
                                    <div className="mt-2 text-sm text-rose-600">
                                        {form.errors.rating}
                                    </div>
                                ) : null}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Review title
                                </label>
                                <input
                                    className="form-control"
                                    value={form.data.title}
                                    onChange={(event) =>
                                        form.setData(
                                            'title',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="A cleaner way to manage website and school operations"
                                />
                                {form.errors.title ? (
                                    <div className="mt-2 text-sm text-rose-600">
                                        {form.errors.title}
                                    </div>
                                ) : null}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Review text
                                </label>
                                <textarea
                                    className="form-control"
                                    rows={6}
                                    value={form.data.review}
                                    onChange={(event) =>
                                        form.setData(
                                            'review',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="School MS helped our team manage the public website, admissions messaging, and admin workflows in one place..."
                                    required
                                />
                                {form.errors.review ? (
                                    <div className="mt-2 text-sm text-rose-600">
                                        {form.errors.review}
                                    </div>
                                ) : null}
                            </div>

                            <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-4">
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Submission details
                                </div>
                                <div className="mt-3 grid gap-3 text-sm text-[var(--dashboard-muted)] sm:grid-cols-2">
                                    <div>
                                        Last updated:{' '}
                                        <span className="font-medium text-[var(--dashboard-heading)]">
                                            {review.updated_at ?? 'Not yet'}
                                        </span>
                                    </div>
                                    <div>
                                        Approved at:{' '}
                                        <span className="font-medium text-[var(--dashboard-heading)]">
                                            {review.approved_at ??
                                                'Awaiting approval'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[18px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={form.processing}
                            >
                                Save review and send for approval
                            </button>
                        </form>
                    </section>
                </div>
            </div>
        </>
    );
}

TenantSchoolTestimonialEdit.layout = (page: React.ReactNode) => (
    <TenantLayout title="Share Review">{page}</TenantLayout>
);
