import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { PreviousYearPaperCard, SchoolWebsiteProps } from '@/types/school';
import { Link } from '@inertiajs/react';
import {
    BookOpen,
    FileText,
    Filter,
    Search,
} from 'lucide-react';
import React from 'react';

type Paper = PreviousYearPaperCard & {
    description: string | null;
    paper_text: string;
    pdf_url: string | null;
};

type Props = SchoolWebsiteProps & {
    papers: Paper[];
    selected_board: string;
    pagination: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
};

export default function PreviousYearPapersPage(props: Props) {
    const [search, setSearch] = React.useState('');
    const [board, setBoard] = React.useState(props.selected_board || 'all');
    const [year, setYear] = React.useState('all');
    const [session, setSession] = React.useState('all');
    const [className, setClassName] = React.useState('all');
    const [subject, setSubject] = React.useState('all');
    const [language, setLanguage] = React.useState('all');

    const filterOptions = React.useMemo(
        () => ({
            boards: uniqueOptionValues(props.papers.map((paper) => paper.board)),
            years: uniqueOptionValues(props.papers.map((paper) => String(paper.exam_year))),
            sessions: uniqueOptionValues(
                props.papers.map((paper) => formatSession(paper.exam_session)),
            ),
            classes: uniqueOptionValues(
                props.papers
                    .map((paper) => paper.class_name)
                    .filter((value): value is string => Boolean(value)),
            ),
            subjects: uniqueOptionValues(
                props.papers
                    .map((paper) => paper.subject_name)
                    .filter((value): value is string => Boolean(value)),
            ),
            languages: uniqueOptionValues(props.papers.map((paper) => paper.language)),
        }),
        [props.papers],
    );

    const filteredPapers = React.useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return props.papers.filter((paper) => {
            if (board !== 'all' && paper.board !== board) {
                return false;
            }

            if (
                year !== 'all' &&
                String(paper.exam_year) !== year
            ) {
                return false;
            }

            if (
                session !== 'all' &&
                formatSession(paper.exam_session) !== session
            ) {
                return false;
            }

            if (className !== 'all' && (paper.class_name ?? '') !== className) {
                return false;
            }

            if (subject !== 'all' && (paper.subject_name ?? '') !== subject) {
                return false;
            }

            if (language !== 'all' && paper.language !== language) {
                return false;
            }

            if (searchValue === '') {
                return true;
            }

            return [
                paper.title,
                paper.board,
                paper.class_name ?? '',
                paper.subject_name ?? '',
                paper.language,
                paper.description ?? '',
                paper.paper_text,
            ]
                .join(' ')
                .toLowerCase()
                .includes(searchValue);
        });
    }, [board, className, language, props.papers, search, session, subject, year]);

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="Practice Library"
            title="Previous year papers"
            intro="Browse previous papers as easy-to-read tiles, use filters to narrow the results, and open any paper on its own page."
            hidePageHero
        >
            <section className="rounded-[34px] border border-[#decdb7] bg-[linear-gradient(135deg,#fff8ef_0%,#f7ead4_52%,#f0d1b2_100%)] p-6 shadow-[0_24px_80px_rgba(122,77,27,0.12)]">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-[11px] font-bold tracking-[0.22em] text-[#7a4d1b] uppercase">
                        <BookOpen className="size-4" />
                        Previous Paper Hub
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-[#132a5a] md:text-4xl">
                        Pick a paper tile and open the full question paper page
                    </h2>
                    <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-700">
                        Each paper is shown as a tile with board, year, class,
                        subject, and language. Click any tile to open its full
                        question paper page, then view the paper and use AI solve
                        there.
                    </p>
                </div>
            </section>

            <section className="mt-8 rounded-[30px] border border-[#decdb7] bg-white/95 p-5 shadow-[0_20px_60px_rgba(122,77,27,0.12)]">
                <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] text-[#7a4d1b] uppercase">
                    <Filter className="size-4" />
                    Filters
                </div>

                <div className="mt-4 rounded-[20px] border border-[#eadbc8] bg-[#fffaf3] px-4 py-3">
                    <div className="flex items-center gap-3">
                        <Search className="size-4 text-slate-500" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search title, subject, class, board..."
                            className="w-full border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                        />
                    </div>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    <FilterSelect
                        label="Board"
                        value={board}
                        onChange={setBoard}
                        options={filterOptions.boards}
                    />
                    <FilterSelect
                        label="Year"
                        value={year}
                        onChange={setYear}
                        options={filterOptions.years}
                    />
                    <FilterSelect
                        label="Session"
                        value={session}
                        onChange={setSession}
                        options={filterOptions.sessions}
                    />
                    <FilterSelect
                        label="Class"
                        value={className}
                        onChange={setClassName}
                        options={filterOptions.classes}
                    />
                    <FilterSelect
                        label="Subject"
                        value={subject}
                        onChange={setSubject}
                        options={filterOptions.subjects}
                    />
                    <FilterSelect
                        label="Language"
                        value={language}
                        onChange={setLanguage}
                        options={filterOptions.languages}
                    />
                </div>
            </section>

            <section className="mt-8">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[#7a4d1b] uppercase">
                            Question Papers
                        </div>
                        <p className="mt-2 text-sm text-slate-600">
                            Showing {props.pagination.from ?? 0} to{' '}
                            {props.pagination.to ?? 0} of {props.pagination.total}{' '}
                            papers
                        </p>
                    </div>
                </div>

                {filteredPapers.length > 0 ? (
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {filteredPapers.map((paper) => (
                            <Link
                                key={paper.id}
                                href={paper.show_url}
                                className="group rounded-[30px] border border-[#decdb7] bg-white/95 p-6 no-underline shadow-[0_20px_60px_rgba(122,77,27,0.12)] transition hover:-translate-y-1 hover:border-[#c20f12] hover:shadow-[0_26px_70px_rgba(194,15,18,0.14)]"
                            >
                                <div className="flex flex-wrap gap-2 text-[11px] font-bold tracking-[0.18em] text-[#7a4d1b] uppercase">
                                    <span className="rounded-full bg-[#f1dfc4] px-3 py-1">
                                        {paper.board}
                                    </span>
                                    <span className="rounded-full bg-[#f1dfc4] px-3 py-1">
                                        {paper.exam_year}
                                    </span>
                                </div>

                                <h3 className="mt-4 text-2xl font-semibold leading-tight text-[#132a5a]">
                                    {paper.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-600">
                                    {formatSession(paper.exam_session)}
                                    {paper.class_name ? ` • ${paper.class_name}` : ''}
                                    {paper.subject_name
                                        ? ` • ${paper.subject_name}`
                                        : ''}
                                </p>

                                {paper.description ? (
                                    <p className="mt-4 line-clamp-3 text-sm leading-7 text-slate-600">
                                        {paper.description}
                                    </p>
                                ) : null}

                                <div className="mt-5 flex flex-wrap gap-2">
                                    <Chip label={paper.language} />
                                    {paper.pdf_url ? (
                                        <Chip label="PDF available" />
                                    ) : (
                                        <Chip label="Text preview" />
                                    )}
                                </div>

                                <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#c20f12]">
                                    <FileText className="size-4" />
                                    Open question paper
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-[30px] border border-dashed border-[#decdb7] bg-white/90 p-10 text-center text-sm text-slate-500">
                        No papers match the current filters. Try a different board,
                        year, subject, or search text.
                    </div>
                )}

                {props.pagination.last_page > 1 ? (
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        {props.pagination.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={`${link.label}-${index}`}
                                    href={link.url}
                                    className={`rounded-full px-4 py-2 text-sm font-semibold no-underline transition ${
                                        link.active
                                            ? 'bg-[#c20f12] text-white shadow-lg'
                                            : 'border border-[#decdb7] bg-white text-[#132a5a] hover:border-[#c20f12]'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            ) : (
                                <span
                                    key={`${link.label}-${index}`}
                                    className="rounded-full border border-[#eadbc8] bg-[#f8f2e9] px-4 py-2 text-sm font-semibold text-slate-400"
                                >
                                    {link.label}
                                </span>
                            ),
                        )}
                    </div>
                ) : null}
            </section>
        </TenantWebsiteLayout>
    );
}

function uniqueOptionValues(values: string[]) {
    return Array.from(new Set(values)).sort((left, right) =>
        left.localeCompare(right, undefined, { numeric: true }),
    );
}

function formatSession(value: string) {
    return value.replaceAll('_', ' ');
}

function FilterSelect({
    label,
    value,
    onChange,
    options,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[#132a5a]">
                {label}
            </span>
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-12 w-full rounded-2xl border border-[#e5d7c7] bg-[#fffaf4] px-4 text-sm text-slate-700 outline-none"
            >
                <option value="all">All {label}</option>
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </select>
        </label>
    );
}

function Chip({ label }: { label: string }) {
    return (
        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
            {label}
        </span>
    );
}
