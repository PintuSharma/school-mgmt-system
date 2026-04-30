import AdminLayout from '@/Layouts/AdminLayout';
import { Link } from '@inertiajs/react';
import React from 'react';

type Paper = {
    id: number;
    title: string;
    slug: string;
    board: string;
    exam_year: number;
    exam_session: string;
    language: string;
    class_name: string | null;
    subject_name: string | null;
    description: string | null;
    paper_text: string;
    pdf_url: string | null;
    is_published: boolean;
    sort_order: number | null;
    uploaded_by: string | null;
    edit_url: string;
};

type Props = {
    papers: Paper[];
    routes: {
        create: string;
    };
};

export default function PreviousYearPapersIndex({ papers, routes }: Props) {
    return (
        <div className="space-y-6">
            <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#102a43_0%,#0f766e_54%,#f59e0b_120%)] px-6 py-7 text-white shadow-[0_28px_60px_rgba(15,118,110,0.24)]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.24em] text-white/70 uppercase">
                            Central Upload
                        </div>
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                            Previous year paper library
                        </h1>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/80">
                            Upload board-wise question papers separately from the
                            current paper generator and publish them to tenant
                            websites with optional student AI answers.
                        </p>
                    </div>
                    <Link
                        href={routes.create}
                        className="inline-flex items-center justify-center rounded-[16px] bg-white px-5 py-3 text-sm font-semibold text-slate-900 no-underline shadow-lg"
                    >
                        Upload new paper
                    </Link>
                </div>
            </section>

            <section className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 shadow-sm dark:bg-white/5">
                <div className="flex items-center justify-between px-5 py-4">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Uploaded Papers
                        </div>
                        <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                            {papers.length} records
                        </h2>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[var(--dashboard-line)] text-sm">
                        <thead className="bg-[var(--dashboard-chip)]/70">
                            <tr className="text-left text-[var(--dashboard-muted)]">
                                <th className="px-4 py-3 font-semibold">Paper</th>
                                <th className="px-4 py-3 font-semibold">Board / Term</th>
                                <th className="px-4 py-3 font-semibold">Language</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--dashboard-line)] bg-white/80 dark:bg-transparent">
                            {papers.map((paper) => (
                                <tr key={paper.id}>
                                    <td className="px-4 py-3 align-top">
                                        <div className="font-semibold text-[var(--dashboard-heading)]">
                                            {paper.title}
                                        </div>
                                        <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                            {paper.subject_name || 'General'}{' '}
                                            {paper.class_name
                                                ? `• ${paper.class_name}`
                                                : ''}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <div className="font-semibold text-[var(--dashboard-heading)]">
                                            {paper.board}
                                        </div>
                                        <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                            {paper.exam_year} •{' '}
                                            {paper.exam_session.replaceAll('_', ' ')}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 align-top text-[var(--dashboard-heading)]">
                                        {paper.language}
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <span className="inline-flex rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                            {paper.is_published
                                                ? 'Published'
                                                : 'Draft'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <div className="flex flex-wrap gap-2">
                                            <Link
                                                href={paper.edit_url}
                                                className="rounded-[12px] border border-[var(--dashboard-line)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                            >
                                                Edit
                                            </Link>
                                            {paper.pdf_url ? (
                                                <a
                                                    href={paper.pdf_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="rounded-[12px] border border-[var(--dashboard-line)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                                >
                                                    PDF
                                                </a>
                                            ) : null}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

PreviousYearPapersIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Previous Year Papers">{page}</AdminLayout>
);
