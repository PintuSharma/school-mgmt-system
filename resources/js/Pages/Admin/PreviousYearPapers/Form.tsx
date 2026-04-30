import AdminLayout from '@/Layouts/AdminLayout';
import { Link, useForm } from '@inertiajs/react';
import React from 'react';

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

export default function PreviousYearPaperForm({
    paper,
    routes,
    mode,
}: Props) {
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
            })).post(routes.submit);

            return;
        }

        form.post(routes.submit);
    };

    return (
        <div className="space-y-6">
            <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 p-6 shadow-sm dark:bg-white/5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.24em] text-[var(--dashboard-muted)] uppercase">
                            {mode === 'create' ? 'Upload Form' : 'Update Form'}
                        </div>
                        <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                            {mode === 'create'
                                ? 'Add previous year paper'
                                : 'Edit previous year paper'}
                        </h1>
                    </div>
                    <Link
                        href={routes.index}
                        className="text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                    >
                        Back to list
                    </Link>
                </div>

                <form
                    className="mt-6 grid gap-5"
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                >
                    <div className="grid gap-5 md:grid-cols-2">
                        <Field label="Paper title">
                            <input
                                className={inputClass}
                                value={form.data.title}
                                onChange={(event) =>
                                    form.setData('title', event.target.value)
                                }
                            />
                        </Field>
                        <Field label="Board">
                            <input
                                className={inputClass}
                                value={form.data.board}
                                onChange={(event) =>
                                    form.setData('board', event.target.value)
                                }
                            />
                        </Field>
                        <Field label="Year">
                            <input
                                className={inputClass}
                                type="number"
                                value={form.data.exam_year}
                                onChange={(event) =>
                                    form.setData('exam_year', event.target.value)
                                }
                            />
                        </Field>
                        <Field label="Term">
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
                                <option value="first_term">First term</option>
                                <option value="second_term">Second term</option>
                                <option value="half_yearly">Half yearly</option>
                                <option value="yearly">Yearly</option>
                            </select>
                        </Field>
                        <Field label="Paper language">
                            <select
                                className={inputClass}
                                value={form.data.language}
                                onChange={(event) =>
                                    form.setData('language', event.target.value)
                                }
                            >
                                <option value="english">English</option>
                                <option value="hindi">Hindi</option>
                                <option value="bilingual">Bilingual</option>
                            </select>
                        </Field>
                        <Field label="Sort order">
                            <input
                                className={inputClass}
                                type="number"
                                value={form.data.sort_order}
                                onChange={(event) =>
                                    form.setData('sort_order', event.target.value)
                                }
                            />
                        </Field>
                        <Field label="Class">
                            <input
                                className={inputClass}
                                value={form.data.class_name}
                                onChange={(event) =>
                                    form.setData('class_name', event.target.value)
                                }
                            />
                        </Field>
                        <Field label="Subject">
                            <input
                                className={inputClass}
                                value={form.data.subject_name}
                                onChange={(event) =>
                                    form.setData(
                                        'subject_name',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                    </div>

                    <Field label="Short description">
                        <textarea
                            className={inputClass}
                            rows={3}
                            value={form.data.description}
                            onChange={(event) =>
                                form.setData('description', event.target.value)
                            }
                        />
                    </Field>

                    <Field label="Paper content / questions">
                        <textarea
                            className={inputClass}
                            rows={16}
                            value={form.data.paper_text}
                            onChange={(event) =>
                                form.setData('paper_text', event.target.value)
                            }
                            placeholder="Paste the full previous year question paper text here. AI answers will be generated from this content."
                        />
                    </Field>

                    <Field label="Upload PDF (optional)">
                        <input
                            type="file"
                            accept="application/pdf"
                            onChange={(event) =>
                                form.setData(
                                    'paper_pdf',
                                    event.target.files?.[0] ?? null,
                                )
                            }
                        />
                        {paper.existing_pdf_url ? (
                            <a
                                href={paper.existing_pdf_url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-flex text-sm font-semibold text-sky-700 no-underline"
                            >
                                Open current PDF
                            </a>
                        ) : null}
                    </Field>

                    <label className="inline-flex items-center gap-3 text-sm font-medium text-[var(--dashboard-heading)]">
                        <input
                            type="checkbox"
                            checked={form.data.is_published}
                            onChange={(event) =>
                                form.setData(
                                    'is_published',
                                    event.target.checked,
                                )
                            }
                        />
                        Publish on tenant websites
                    </label>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                        >
                            {mode === 'create' ? 'Upload paper' : 'Save changes'}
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
                                        router.delete(routes.delete);
                                    }
                                }}
                                className="rounded-[16px] border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700"
                            >
                                Delete paper
                            </button>
                        ) : null}
                    </div>
                </form>
            </section>
        </div>
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </span>
            {children}
        </label>
    );
}

const inputClass =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-emerald-500 dark:bg-white/5';

PreviousYearPaperForm.layout = (page: React.ReactNode) => (
    <AdminLayout title="Previous Year Papers">{page}</AdminLayout>
);
