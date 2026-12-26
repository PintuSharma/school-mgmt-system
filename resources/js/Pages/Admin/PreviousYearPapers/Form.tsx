import { Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpenText,
    CheckCircle2,
    FileText,
    FileUp,
    Globe2,
    Save,
    Sparkles,
    Trash2,
} from 'lucide-react';
import React from 'react';
import RichTextEditor from '@/Components/OfficialLetters/RichTextEditor';
import AdminLayout from '@/Layouts/AdminLayout';

type Paper = {
    id?: number;
    title: string;
    board: string;
    exam_year: number;
    exam_session: string;
    language: string;
    class_name: string;
    subject_name: string;
    description: string;
    paper_text: string;
    is_published: boolean;
    sort_order: number;
    existing_pdf_url?: string | null;
};

type Props = {
    paper: Paper;
    routes: {
        index: string;
        submit: string;
        delete?: string;
    };
    mode: 'create' | 'edit';
};

const inputClass =
    'block w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none transition placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 dark:bg-white/5';

export default function PreviousYearPaperForm({ paper, routes, mode }: Props) {
    const form = useForm({
        title: paper.title,
        board: paper.board,
        exam_year: String(paper.exam_year),
        exam_session: paper.exam_session,
        language: paper.language,
        class_name: paper.class_name,
        subject_name: paper.subject_name,
        description: paper.description,
        paper_text: paper.paper_text,
        paper_pdf: null as File | null,
        is_published: paper.is_published,
        sort_order: String(paper.sort_order ?? 0),
    });

    const submit = () => {
        if (mode === 'edit') {
            form.transform((data) => ({
                ...data,
                _method: 'patch',
            }));
            form.post(routes.submit);

            return;
        }

        form.post(routes.submit);
    };

    const wordCount = React.useMemo(() => {
        const plain = form.data.paper_text
            .replace(/<[^>]*>/g, ' ')
            .replace(/&nbsp;/g, ' ')
            .trim();

        return plain ? plain.split(/\s+/).length : 0;
    }, [form.data.paper_text]);

    return (
        <div className="space-y-6">
            {/* Header Banner */}
            <section className="relative overflow-hidden rounded-[26px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#24104f_0%,#4f46e5_48%,#7c3aed_100%)] px-6 py-6 text-white shadow-[0_24px_60px_rgba(76,29,149,0.25)]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-white/80 uppercase">
                            <Sparkles className="size-3.5" />
                            {mode === 'create'
                                ? 'New Question Paper'
                                : 'Edit Question Paper'}
                        </div>
                        <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                            {mode === 'create'
                                ? 'Add previous year paper'
                                : 'Update previous year paper'}
                        </h1>
                        <p className="mt-1.5 max-w-2xl text-sm text-white/80">
                            Configure board metadata, paste question content for
                            AI answer generation, and optionally attach a PDF.
                        </p>
                    </div>
                    <Link
                        href={routes.index}
                        className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white no-underline backdrop-blur transition hover:bg-white/20"
                    >
                        <ArrowLeft className="size-4" />
                        Back to library
                    </Link>
                </div>
            </section>

            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    submit();
                }}
                className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_360px]"
            >
                {/* Main Column */}
                <div className="space-y-6">
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex items-center gap-2.5 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                                <BookOpenText className="size-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                    Paper Metadata
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Board, academic year, class, and subject
                                    details.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                            <Field
                                label="Paper title"
                                error={form.errors.title}
                                className="md:col-span-2"
                            >
                                <input
                                    className={inputClass}
                                    value={form.data.title}
                                    onChange={(event) =>
                                        form.setData(
                                            'title',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="e.g., CBSE Class 10 Mathematics Question Paper 2025"
                                />
                            </Field>

                            <Field label="Board" error={form.errors.board}>
                                <input
                                    className={inputClass}
                                    value={form.data.board}
                                    onChange={(event) =>
                                        form.setData(
                                            'board',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="e.g., CBSE, RBSE, ICSE"
                                />
                            </Field>

                            <Field
                                label="Exam year"
                                error={form.errors.exam_year}
                            >
                                <input
                                    className={inputClass}
                                    type="number"
                                    value={form.data.exam_year}
                                    onChange={(event) =>
                                        form.setData(
                                            'exam_year',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>

                            <Field
                                label="Term / Session"
                                error={form.errors.exam_session}
                            >
                                <select
                                    className={inputClass}
                                    value={form.data.exam_session}
                                    onChange={(event) =>
                                        form.setData(
                                            'exam_session',
                                            event.target.value,
                                        )
                                    }
                                >
                                    <option value="first_term">
                                        First term
                                    </option>
                                    <option value="second_term">
                                        Second term
                                    </option>
                                    <option value="half_yearly">
                                        Half yearly
                                    </option>
                                    <option value="yearly">Yearly</option>
                                </select>
                            </Field>

                            <Field
                                label="Paper language"
                                error={form.errors.language}
                            >
                                <select
                                    className={inputClass}
                                    value={form.data.language}
                                    onChange={(event) =>
                                        form.setData(
                                            'language',
                                            event.target.value,
                                        )
                                    }
                                >
                                    <option value="english">English</option>
                                    <option value="hindi">Hindi</option>
                                    <option value="bilingual">Bilingual</option>
                                </select>
                            </Field>

                            <Field label="Class" error={form.errors.class_name}>
                                <input
                                    className={inputClass}
                                    value={form.data.class_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'class_name',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="e.g., Class 10"
                                />
                            </Field>

                            <Field
                                label="Subject"
                                error={form.errors.subject_name}
                            >
                                <input
                                    className={inputClass}
                                    value={form.data.subject_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'subject_name',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="e.g., Mathematics"
                                />
                            </Field>

                            <Field
                                label="Sort order"
                                error={form.errors.sort_order}
                            >
                                <input
                                    className={inputClass}
                                    type="number"
                                    value={form.data.sort_order}
                                    onChange={(event) =>
                                        form.setData(
                                            'sort_order',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>
                        </div>
                    </section>

                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                                    <FileText className="size-4" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                        Question Paper Content
                                    </h2>
                                    <p className="text-xs text-[var(--dashboard-muted)]">
                                        AI student answers are generated from
                                        this text.
                                    </p>
                                </div>
                            </div>
                            <span className="rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-muted)]">
                                {wordCount} words
                            </span>
                        </div>

                        <div className="mt-5 space-y-4">
                            <Field
                                label="Short description"
                                error={form.errors.description}
                            >
                                <textarea
                                    className={inputClass}
                                    rows={2}
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Brief summary of exam pattern, marks, or syllabus..."
                                />
                            </Field>

                            <RichTextEditor
                                label="Paper content / questions"
                                value={form.data.paper_text}
                                onChange={(value) =>
                                    form.setData('paper_text', value)
                                }
                                error={form.errors.paper_text}
                                height={420}
                                language={
                                    form.data.language === 'hindi'
                                        ? 'hindi'
                                        : 'english'
                                }
                                placeholder="Paste or compose the full previous year question paper here. AI answers will be generated from this content."
                            />
                        </div>
                    </section>
                </div>

                {/* Sidebar Column */}
                <div className="space-y-6">
                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex items-center gap-2.5 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                                <FileUp className="size-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                    PDF Attachment
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Optional downloadable PDF file.
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-3">
                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-6 text-center transition hover:border-violet-400">
                                <FileUp className="size-6 text-violet-600 dark:text-violet-400" />
                                <span className="mt-2 text-xs font-semibold text-[var(--dashboard-heading)]">
                                    {form.data.paper_pdf
                                        ? form.data.paper_pdf.name
                                        : 'Click to select PDF file'}
                                </span>
                                <span className="mt-1 text-[11px] text-[var(--dashboard-muted)]">
                                    {form.data.paper_pdf
                                        ? `${(form.data.paper_pdf.size / 1024).toFixed(0)} KB selected`
                                        : 'PDF format only'}
                                </span>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    className="hidden"
                                    onChange={(event) =>
                                        form.setData(
                                            'paper_pdf',
                                            event.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                            </label>
                            {form.errors.paper_pdf ? (
                                <div className="text-xs text-rose-600">
                                    {form.errors.paper_pdf}
                                </div>
                            ) : null}

                            {paper.existing_pdf_url ? (
                                <a
                                    href={paper.existing_pdf_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2.5 text-xs font-semibold text-violet-700 no-underline transition hover:bg-violet-100 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300"
                                >
                                    <FileText className="size-3.5" />
                                    Open current PDF
                                </a>
                            ) : null}
                        </div>
                    </section>

                    <section className="dashboard-3d-card rounded-[24px] border border-[var(--dashboard-line)] bg-white/90 p-6 dark:bg-white/5">
                        <div className="flex items-center gap-2.5 border-b border-[var(--dashboard-line)] pb-4">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                <Globe2 className="size-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                    Publishing
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Control visibility on tenant sites.
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-4">
                            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-3.5">
                                <div>
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Publish on tenant websites
                                    </div>
                                    <div className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                                        Make available in school libraries
                                    </div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={form.data.is_published}
                                    onChange={(event) =>
                                        form.setData(
                                            'is_published',
                                            event.target.checked,
                                        )
                                    }
                                    className="size-4 accent-violet-600"
                                />
                            </label>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            >
                                {mode === 'create' ? (
                                    <CheckCircle2 className="size-4" />
                                ) : (
                                    <Save className="size-4" />
                                )}
                                {form.processing
                                    ? 'Saving...'
                                    : mode === 'create'
                                      ? 'Upload paper'
                                      : 'Save changes'}
                            </button>

                            {mode === 'edit' && routes.delete ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (
                                            window.confirm(
                                                'Delete this previous year paper?',
                                            )
                                        ) {
                                            router.delete(routes.delete!);
                                        }
                                    }}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                                >
                                    <Trash2 className="size-4" />
                                    Delete paper
                                </button>
                            ) : null}
                        </div>
                    </section>
                </div>
            </form>
        </div>
    );
}

function Field({
    label,
    error,
    className,
    children,
}: {
    label: string;
    error?: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <label className={`!block w-full ${className ?? ''}`}>
            <span className="mb-1.5 block text-xs font-semibold text-[var(--dashboard-heading)]">
                {label}
            </span>
            {children}
            {error ? (
                <span className="mt-1 block text-xs text-rose-600">
                    {error}
                </span>
            ) : null}
        </label>
    );
}

PreviousYearPaperForm.layout = (page: React.ReactNode) => (
    <AdminLayout title="Previous Year Papers">{page}</AdminLayout>
);
