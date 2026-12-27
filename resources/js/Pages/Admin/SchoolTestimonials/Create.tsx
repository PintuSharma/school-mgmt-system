import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    Building2,
    CheckCircle2,
    Quote,
    Save,
    Sparkles,
    Star,
} from 'lucide-react';
import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/lib/utils';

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

const inputClass =
    'block w-full rounded-xl border border-[var(--dashboard-line)] bg-white/90 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5';
const labelClass =
    'mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]';

const statusStyles: Record<TestimonialStatus, string> = {
    pending:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200',
    approved:
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200',
    rejected:
        'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200',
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
                {/* Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href={index_url}
                            className="inline-flex items-center gap-1.5 !rounded-full border border-[var(--dashboard-line)] bg-white/90 !px-4 !py-2 !text-xs !font-semibold !text-[var(--dashboard-heading)] !no-underline transition hover:bg-[var(--dashboard-chip)] dark:bg-white/5"
                        >
                            <ArrowLeft className="size-3.5" />
                            <span>Back to testimonials</span>
                        </Link>
                        <div>
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                                <Sparkles className="size-3 text-violet-600 dark:text-violet-300" />
                                <span>Homepage Content</span>
                            </div>
                            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                Create school testimonial
                            </h1>
                        </div>
                    </div>
                </div>

                {/* Main 2-Column Layout */}
                <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)] xl:items-start">
                    {/* Left Column: Live Preview Card */}
                    <aside className="space-y-4 xl:sticky xl:top-24">
                        <section className="relative overflow-hidden rounded-[28px] border border-[#241e38] bg-[#12101a] p-6 text-white shadow-[0_24px_60px_-28px_rgba(18,16,26,0.55)]">
                            <div
                                className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full bg-[#6e00b3]/35 blur-3xl"
                                aria-hidden="true"
                            />
                            <div
                                className="pointer-events-none absolute -bottom-24 -left-20 size-52 rounded-full bg-[#ff4d00]/20 blur-3xl"
                                aria-hidden="true"
                            />

                            <div className="relative z-10">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#d7a6ff] uppercase">
                                        <Sparkles className="size-3" />
                                        Live Preview
                                    </span>
                                    <span
                                        className={cn(
                                            'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase',
                                            statusStyles[form.data.status],
                                        )}
                                    >
                                        {form.data.status}
                                    </span>
                                </div>

                                <div className="mt-5 rounded-2xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur">
                                    {selectedSchool ? (
                                        <>
                                            <div className="flex items-center gap-3.5">
                                                {selectedSchool.logo_url ? (
                                                    <img
                                                        src={
                                                            selectedSchool.logo_url
                                                        }
                                                        alt={
                                                            selectedSchool.name
                                                        }
                                                        className="size-12 shrink-0 rounded-xl border border-white/15 bg-white object-contain p-1.5"
                                                    />
                                                ) : (
                                                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#6e00b3_0%,#ff4d00_100%)] text-sm font-bold text-white">
                                                        {initials(
                                                            selectedSchool.name,
                                                        )}
                                                    </div>
                                                )}

                                                <div className="min-w-0">
                                                    <div className="truncate text-base font-bold text-white">
                                                        {selectedSchool.name}
                                                    </div>
                                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#c4c0d1]">
                                                        {selectedSchool.domain ? (
                                                            <span className="rounded-full border border-white/12 bg-white/[0.07] px-2.5 py-0.5">
                                                                {
                                                                    selectedSchool.domain
                                                                }
                                                            </span>
                                                        ) : null}
                                                        {selectedSchool.board ? (
                                                            <span>
                                                                {
                                                                    selectedSchool.board
                                                                }
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex items-center gap-1 text-amber-300">
                                                {Array.from({ length: 5 }).map(
                                                    (_, index) => (
                                                        <Star
                                                            key={index}
                                                            className={cn(
                                                                'size-4',
                                                                index <
                                                                    form.data
                                                                        .rating
                                                                    ? 'fill-current'
                                                                    : 'text-white/20',
                                                            )}
                                                        />
                                                    ),
                                                )}
                                                <span className="ml-1.5 text-xs font-semibold text-white/80">
                                                    {form.data.rating}.0 / 5
                                                </span>
                                            </div>

                                            <div className="mt-4">
                                                <Quote className="mb-1.5 size-4 text-[#d7a6ff]/70" />
                                                <div className="text-sm font-bold text-white">
                                                    {form.data.title.trim() ||
                                                        'Headline for the testimonial'}
                                                </div>
                                                <p className="mt-2 mb-0 text-xs leading-6 text-[#c8c4d4]">
                                                    {form.data.review.trim() ||
                                                        'Your testimonial text will appear here as a live preview while you type.'}
                                                </p>
                                            </div>

                                            <div className="mt-4 border-t border-white/10 pt-3 text-xs text-[#d6d1e3]">
                                                <span className="font-semibold text-white">
                                                    {form.data.reviewer_name.trim() ||
                                                        'Reviewer name'}
                                                </span>
                                                {form.data.reviewer_role.trim()
                                                    ? ` · ${form.data.reviewer_role.trim()}`
                                                    : ''}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="py-6 text-center text-xs text-[#c8c4d4]">
                                            No schools are available yet. Create
                                            a school first, then add its
                                            testimonial.
                                        </div>
                                    )}
                                </div>

                                {selectedSchool?.existing_testimonial ? (
                                    <div className="mt-4 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs text-amber-100">
                                        <div className="flex items-center gap-2 font-bold text-amber-200">
                                            <AlertTriangle className="size-3.5 shrink-0" />
                                            <span>
                                                Replaces existing testimonial
                                            </span>
                                        </div>
                                        <p className="mt-1.5 mb-0 leading-relaxed text-amber-100/85">
                                            Current:{' '}
                                            <strong>
                                                {
                                                    selectedSchool
                                                        .existing_testimonial
                                                        .status
                                                }
                                            </strong>{' '}
                                            by{' '}
                                            {
                                                selectedSchool
                                                    .existing_testimonial
                                                    .reviewer_name
                                            }{' '}
                                            (
                                            {
                                                selectedSchool
                                                    .existing_testimonial.rating
                                            }
                                            /5)
                                            {selectedSchool.existing_testimonial
                                                .updated_at
                                                ? ` · ${selectedSchool.existing_testimonial.updated_at}`
                                                : ''}
                                        </p>
                                    </div>
                                ) : null}
                            </div>
                        </section>
                    </aside>

                    {/* Right Column: Form Card */}
                    <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] p-5 shadow-[var(--dashboard-shadow)] sm:p-7 dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post(store_url);
                            }}
                            className="space-y-5"
                        >
                            {/* School Selector */}
                            <div>
                                <div className="mb-3 flex items-center gap-2 border-b border-[var(--dashboard-line)] pb-2.5">
                                    <Building2 className="size-4 text-violet-600 dark:text-violet-300" />
                                    <span className="text-xs font-bold tracking-[0.16em] text-[var(--dashboard-muted)] uppercase">
                                        School &amp; Reviewer
                                    </span>
                                </div>

                                <label className={labelClass}>School *</label>
                                <select
                                    className={inputClass}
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
                                        <option
                                            key={school.id}
                                            value={school.id}
                                        >
                                            {school.name}
                                            {school.domain
                                                ? ` — ${school.domain}`
                                                : ''}
                                            {school.existing_testimonial
                                                ? ' (replaces existing)'
                                                : ''}
                                        </option>
                                    ))}
                                </select>
                                <ErrorText message={form.errors.tenant_id} />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Reviewer name *
                                    </label>
                                    <input
                                        className={inputClass}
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
                                    <label className={labelClass}>
                                        Reviewer role
                                    </label>
                                    <input
                                        className={inputClass}
                                        value={form.data.reviewer_role}
                                        onChange={(event) =>
                                            form.setData(
                                                'reviewer_role',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Principal / Director / Admin"
                                    />
                                    <ErrorText
                                        message={form.errors.reviewer_role}
                                    />
                                </div>
                            </div>

                            {/* Rating Pills */}
                            <div>
                                <label className={labelClass}>Rating *</label>
                                <div className="flex flex-wrap gap-2">
                                    {Array.from({ length: 5 }).map(
                                        (_, index) => {
                                            const rating = index + 1;
                                            const selected =
                                                form.data.rating === rating;

                                            return (
                                                <button
                                                    key={rating}
                                                    type="button"
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 !rounded-full border !px-3.5 !py-1.5 !text-xs !font-semibold transition',
                                                        selected
                                                            ? 'border-amber-300 bg-amber-50 !text-amber-800 shadow-sm dark:border-amber-500/40 dark:bg-amber-500/20 dark:!text-amber-200'
                                                            : 'border-[var(--dashboard-line)] bg-white !text-[var(--dashboard-heading)] hover:border-amber-200 hover:bg-amber-50/60 dark:bg-white/5',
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
                                                            'size-3.5',
                                                            form.data.rating >=
                                                                rating
                                                                ? 'fill-amber-400 text-amber-500'
                                                                : 'text-slate-300 dark:text-slate-600',
                                                        )}
                                                    />
                                                    <span>{rating}</span>
                                                </button>
                                            );
                                        },
                                    )}
                                </div>
                                <ErrorText message={form.errors.rating} />
                            </div>

                            {/* Review Title & Body */}
                            <div>
                                <label className={labelClass}>
                                    Review title
                                </label>
                                <input
                                    className={inputClass}
                                    value={form.data.title}
                                    onChange={(event) =>
                                        form.setData('title', event.target.value)
                                    }
                                    placeholder="A smoother way to manage our school website and operations"
                                />
                                <ErrorText message={form.errors.title} />
                            </div>

                            <div>
                                <div className="mb-1.5 flex items-center justify-between">
                                    <label className="block text-xs font-semibold text-[var(--dashboard-heading)]">
                                        Review text *
                                    </label>
                                    <span className="text-[11px] text-[var(--dashboard-muted)] tabular-nums">
                                        {form.data.review.length} / 2000
                                    </span>
                                </div>
                                <textarea
                                    className={inputClass}
                                    rows={5}
                                    maxLength={2000}
                                    value={form.data.review}
                                    onChange={(event) =>
                                        form.setData(
                                            'review',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="SchoolMS helped our team bring website updates, admissions communication, and admin workflows into one place..."
                                    required
                                />
                                <ErrorText message={form.errors.review} />
                            </div>

                            {/* Status & Admin Note */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Status *
                                    </label>
                                    <select
                                        className={inputClass}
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
                                    <p className="mt-1.5 mb-0 text-xs text-[var(--dashboard-muted)]">
                                        {statusHelp[form.data.status]}
                                    </p>
                                    <ErrorText message={form.errors.status} />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Admin note
                                    </label>
                                    <textarea
                                        className={inputClass}
                                        rows={3}
                                        value={form.data.approval_notes}
                                        onChange={(event) =>
                                            form.setData(
                                                'approval_notes',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Optional note about approval or requested edits..."
                                    />
                                    <ErrorText
                                        message={form.errors.approval_notes}
                                    />
                                </div>
                            </div>

                            <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--dashboard-line)] bg-white/70 px-4 py-3 text-xs text-[var(--dashboard-muted)] dark:bg-white/5">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                <span>
                                    Only approved testimonials appear on the
                                    central homepage. Pending and rejected
                                    entries stay hidden until updated.
                                </span>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--dashboard-line)] pt-4">
                                <Link
                                    href={index_url}
                                    className="inline-flex items-center justify-center !rounded-full border border-[var(--dashboard-line)] bg-white !px-5 !py-2.5 !text-xs !font-semibold !text-[var(--dashboard-heading)] !no-underline transition hover:bg-[var(--dashboard-chip)] dark:bg-white/5"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    className="inline-flex items-center justify-center gap-2 !rounded-full bg-[var(--dashboard-button)] !px-6 !py-2.5 !text-xs !font-bold !text-[var(--dashboard-button-foreground)] shadow-md transition hover:opacity-95 disabled:opacity-50"
                                    disabled={form.processing || !canSubmit}
                                >
                                    <Save className="size-3.5" />
                                    <span>
                                        {form.processing
                                            ? 'Saving...'
                                            : 'Save testimonial'}
                                    </span>
                                </button>
                            </div>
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

    return <div className="mt-1 text-xs font-medium text-rose-600">{message}</div>;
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
