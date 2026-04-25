import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/lib/utils';
import { ArrowLeft, Star } from 'lucide-react';
import React from 'react';

type TestimonialStatus = 'pending' | 'approved' | 'rejected';

type SchoolOption = {
    id: string;
    name: string;
    domain: string | null;
    board: string | null;
    logo_url: string | null;
    existing_testimonial: {
        status: TestimonialStatus;
        reviewer_name: string;
        rating: number;
        updated_at: string | null;
    } | null;
};

type Props = {
    schools: SchoolOption[];
    index_url: string;
    store_url: string;
};

type TestimonialFormData = {
    tenant_id: string;
    reviewer_name: string;
    reviewer_role: string;
    title: string;
    review: string;
    rating: number;
    status: TestimonialStatus;
    approval_notes: string;
};

const statusStyles: Record<TestimonialStatus, string> = {
    pending: 'border-amber-200 bg-amber-50 text-amber-700',
    approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    rejected: 'border-rose-200 bg-rose-50 text-rose-700',
};

const statusHelp: Record<TestimonialStatus, string> = {
    pending:
        'Pending testimonials stay hidden until a superadmin approves them.',
    approved:
        'Approved testimonials are eligible to appear on the central homepage right away.',
    rejected:
        'Rejected testimonials stay hidden and can be updated later.',
};

export default function AdminSchoolTestimonialsCreate({
    schools,
    index_url,
    store_url,
}: Props) {
    const form = useForm<TestimonialFormData>({
        tenant_id: schools[0]?.id ?? '',
        reviewer_name: '',
        reviewer_role: '',
        title: '',
        review: '',
        rating: 5,
        status: 'approved',
        approval_notes: '',
    });

    const selectedSchool =
        schools.find((school) => school.id === form.data.tenant_id) ?? null;
    const canSubmit = Boolean(form.data.tenant_id);

    return (
        <>
            <Head title="Create Testimonial" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Homepage content
                        </div>
                        <h1 className="mt-2 text-3xl font-semibold text-[var(--dashboard-heading)]">
                            Create school testimonial
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--dashboard-muted)]">
                            Add a testimonial manually for any school. Approved
                            testimonials can show in the central homepage
                            carousel.
                        </p>
                    </div>

                    <Link
                        href={index_url}
                        className="inline-flex items-center gap-2 rounded-[18px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]"
                    >
                        <ArrowLeft className="size-4" />
                        Back to testimonials
                    </Link>
                </div>

                <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                    <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[linear-gradient(145deg,#0f172a_0%,#1d4ed8_48%,#ea580c_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(30,64,175,0.3)] sm:px-6 lg:px-7">
                        <div className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] text-white/72 uppercase">
                            Testimonial Preview
                        </div>
                        <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em]">
                            Pick a school and shape the story you want to show.
                        </h2>
                        <p className="mt-4 text-sm leading-7 text-white/80">
                            Each school keeps one testimonial record. If a
                            school already has one, saving this form replaces
                            the current version.
                        </p>

                        <div className="mt-7 rounded-[26px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                            {selectedSchool ? (
                                <>
                                    <div className="flex items-center gap-4">
                                        {selectedSchool.logo_url ? (
                                            <img
                                                src={selectedSchool.logo_url}
                                                alt={selectedSchool.name}
                                                className="size-16 rounded-[20px] border border-white/12 bg-white object-contain p-2"
                                            />
                                        ) : (
                                            <div className="flex size-16 items-center justify-center rounded-[20px] bg-white/16 text-lg font-semibold text-white">
                                                {initials(selectedSchool.name)}
                                            </div>
                                        )}

                                        <div>
                                            <div className="text-xl font-semibold text-white">
                                                {selectedSchool.name}
                                            </div>
                                            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-white/74">
                                                {selectedSchool.domain ? (
                                                    <span className="rounded-full border border-white/12 bg-white/10 px-3 py-1">
                                                        {selectedSchool.domain}
                                                    </span>
                                                ) : null}
                                                {selectedSchool.board ? (
                                                    <span>
                                                        {selectedSchool.board}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex items-center gap-1 text-amber-300">
                                        {Array.from({ length: 5 }).map(
                                            (_, index) => (
                                                <Star
                                                    key={index}
                                                    className={cn(
                                                        'size-5',
                                                        index <
                                                            form.data.rating
                                                            ? 'fill-current'
                                                            : 'text-white/25',
                                                    )}
                                                />
                                            ),
                                        )}
                                    </div>

                                    <div className="mt-5">
                                        <div className="text-lg font-semibold text-white">
                                            {form.data.title.trim() ||
                                                'Headline for the testimonial'}
                                        </div>
                                        <p className="mt-3 text-sm leading-7 text-white/80">
                                            {form.data.review.trim() ||
                                                'Your testimonial text will appear here as a preview while you write it.'}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center gap-3">
                                        <span
                                            className={cn(
                                                'inline-flex rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.18em] uppercase',
                                                statusStyles[form.data.status],
                                            )}
                                        >
                                            {form.data.status}
                                        </span>
                                        <span className="text-sm text-white/78">
                                            {form.data.reviewer_name.trim() ||
                                                'Reviewer name'}
                                            {form.data.reviewer_role.trim()
                                                ? `, ${form.data.reviewer_role.trim()}`
                                                : ''}
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <div className="rounded-[22px] border border-dashed border-white/18 bg-black/10 px-4 py-8 text-sm text-white/78">
                                    No schools are available yet. Create a
                                    school first, then come back to add its
                                    testimonial.
                                </div>
                            )}
                        </div>

                        {selectedSchool?.existing_testimonial ? (
                            <div className="mt-5 rounded-[24px] border border-white/12 bg-black/12 px-5 py-5">
                                <div className="text-[11px] font-bold tracking-[0.22em] text-white/60 uppercase">
                                    Existing testimonial
                                </div>
                                <div className="mt-3 flex flex-wrap items-center gap-3">
                                    <span
                                        className={cn(
                                            'inline-flex rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.18em] uppercase',
                                            statusStyles[
                                                selectedSchool
                                                    .existing_testimonial
                                                    .status
                                            ],
                                        )}
                                    >
                                        {
                                            selectedSchool.existing_testimonial
                                                .status
                                        }
                                    </span>
                                    <span className="text-sm text-white/78">
                                        {
                                            selectedSchool.existing_testimonial
                                                .reviewer_name
                                        }
                                    </span>
                                    <span className="text-sm text-white/78">
                                        {
                                            selectedSchool.existing_testimonial
                                                .rating
                                        }
                                        /5
                                    </span>
                                </div>
                                <p className="mt-3 text-sm leading-7 text-white/82">
                                    Saving this form replaces the current
                                    testimonial for {selectedSchool.name}.
                                    {selectedSchool.existing_testimonial
                                        .updated_at
                                        ? ` Last updated on ${selectedSchool.existing_testimonial.updated_at}.`
                                        : ''}
                                </p>
                            </div>
                        ) : null}
                    </section>

                    <section className="rounded-[30px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)] p-5 shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:p-6">
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post(store_url);
                            }}
                            className="space-y-5"
                        >
                            <div>
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    School selection
                                </div>
                                <label className="mt-3 mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                    School
                                </label>
                                <select
                                    className="form-control"
                                    value={form.data.tenant_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'tenant_id',
                                            event.target.value,
                                        )
                                    }
                                    disabled={schools.length === 0}
                                    required
                                >
                                    {schools.length === 0 ? (
                                        <option value="">
                                            No schools available
                                        </option>
                                    ) : null}
                                    {schools.map((school) => (
                                        <option key={school.id} value={school.id}>
                                            {school.name}
                                            {school.domain
                                                ? ` - ${school.domain}`
                                                : ''}
                                            {school.existing_testimonial
                                                ? ' (replaces existing)'
                                                : ''}
                                        </option>
                                    ))}
                                </select>
                                <ErrorText message={form.errors.tenant_id} />
                            </div>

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
                                        placeholder="Anita Sharma"
                                        required
                                    />
                                    <ErrorText
                                        message={form.errors.reviewer_name}
                                    />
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
                                    <ErrorText
                                        message={form.errors.reviewer_role}
                                    />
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
                                <ErrorText message={form.errors.rating} />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Review title
                                </label>
                                <input
                                    className="form-control"
                                    value={form.data.title}
                                    onChange={(event) =>
                                        form.setData('title', event.target.value)
                                    }
                                    placeholder="A smoother way to manage public website and operations"
                                />
                                <ErrorText message={form.errors.title} />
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
                                    placeholder="School MS helped our team bring website updates, admissions communication, and admin workflows into one place..."
                                    required
                                />
                                <ErrorText message={form.errors.review} />
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Status
                                    </label>
                                    <select
                                        className="form-control"
                                        value={form.data.status}
                                        onChange={(event) =>
                                            form.setData(
                                                'status',
                                                event.target
                                                    .value as TestimonialStatus,
                                            )
                                        }
                                    >
                                        <option value="approved">
                                            Approved
                                        </option>
                                        <option value="pending">Pending</option>
                                        <option value="rejected">
                                            Rejected
                                        </option>
                                    </select>
                                    <p className="mt-2 text-sm text-[var(--dashboard-muted)]">
                                        {statusHelp[form.data.status]}
                                    </p>
                                    <ErrorText message={form.errors.status} />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Admin note
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={4}
                                        value={form.data.approval_notes}
                                        onChange={(event) =>
                                            form.setData(
                                                'approval_notes',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Optional note about why it was approved, pending, or rejected."
                                    />
                                    <ErrorText
                                        message={form.errors.approval_notes}
                                    />
                                </div>
                            </div>

                            <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-4 text-sm text-[var(--dashboard-muted)]">
                                Only approved testimonials can appear on the
                                central homepage. Pending and rejected entries
                                stay hidden until their status changes.
                            </div>

                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[18px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={form.processing || !canSubmit}
                            >
                                Save testimonial
                            </button>
                        </form>
                    </section>
                </div>
            </div>
        </>
    );
}

function ErrorText({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <div className="mt-2 text-sm text-rose-600">{message}</div>;
}

function initials(value: string): string {
    const parts = value.split(/\s+/).filter(Boolean).slice(0, 2);

    if (parts.length === 0) {
        return 'SM';
    }

    return parts.map((part) => part[0]?.toUpperCase() ?? '').join('');
}

AdminSchoolTestimonialsCreate.layout = (page: React.ReactNode) => (
    <AdminLayout title="Create School Testimonial">{page}</AdminLayout>
);
