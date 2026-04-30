import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { PreviousYearPaperCard, SchoolWebsiteProps } from '@/types/school';
import { Link } from '@inertiajs/react';

type Props = SchoolWebsiteProps & {
    papers: PreviousYearPaperCard[];
    selected_board: string;
};

export default function PreviousYearPapersPage(props: Props) {
    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="Practice Library"
            title="Previous year question papers"
            intro="Browse separate board-wise, year-wise, and term-wise previous year papers published by the central admin."
        >
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {props.papers.map((paper) => (
                    <article
                        key={paper.id}
                        className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]"
                    >
                        <div className="inline-flex rounded-full bg-[#f1dfc4] px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-[#7a4d1b] uppercase">
                            {paper.exam_session.replaceAll('_', ' ')}
                        </div>
                        <h2 className="mt-4 text-2xl font-semibold text-[#132a5a]">
                            {paper.title}
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-slate-600">
                            {paper.board} • {paper.exam_year}
                            {paper.class_name ? ` • ${paper.class_name}` : ''}
                            {paper.subject_name
                                ? ` • ${paper.subject_name}`
                                : ''}
                        </p>
                        <div className="mt-4 rounded-[20px] bg-[#f9f1e4] px-4 py-3 text-sm font-medium text-slate-700">
                            Paper language: {paper.language}
                        </div>
                        <Link
                            href={paper.show_url}
                            className="mt-6 inline-flex rounded-full bg-[#c20f12] px-5 py-3 text-sm font-semibold text-white no-underline shadow-lg"
                        >
                            Open paper
                        </Link>
                    </article>
                ))}
            </div>
        </TenantWebsiteLayout>
    );
}
