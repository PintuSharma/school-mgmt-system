import { Link } from '@inertiajs/react';
import {
    BookOpen,
    FileText,
    Filter,
    GraduationCap,
    Languages,
    Search,
    Sparkles,
} from 'lucide-react';
import React from 'react';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import StudentLayout from '@/Layouts/StudentLayout';
import type { PreviousYearPaperCard, SchoolWebsiteProps } from '@/types/school';

type Paper = PreviousYearPaperCard & {
    description: string | null;
    paper_text: string;
    pdf_url: string | null;
};

type Props = SchoolWebsiteProps & {
    papers: Paper[];
    portal_mode?: 'public' | 'student';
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
            boards: uniqueOptionValues(
                props.papers.map((paper) => paper.board),
            ),
            years: uniqueOptionValues(
                props.papers.map((paper) => String(paper.exam_year)),
            ),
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
            languages: uniqueOptionValues(
                props.papers.map((paper) => paper.language),
            ),
        }),
        [props.papers],
    );

    const filteredPapers = React.useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return props.papers.filter((paper) => {
            if (board !== 'all' && paper.board !== board) {
                return false;
            }

            if (year !== 'all' && String(paper.exam_year) !== year) {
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
    }, [
        board,
        className,
        language,
        props.papers,
        search,
        session,
        subject,
        year,
    ]);

    const stats = React.useMemo(
        () => [
            {
                label: 'Practice papers',
                value: String(props.pagination.total),
                icon: BookOpen,
            },
            {
                label: 'Boards covered',
                value: String(filterOptions.boards.length),
                icon: GraduationCap,
            },
            {
                label: 'Subjects',
                value: String(filterOptions.subjects.length),
                icon: FileText,
            },
            {
                label: 'Languages',
                value: String(filterOptions.languages.length),
                icon: Languages,
            },
        ],
        [
            filterOptions.boards.length,
            filterOptions.languages.length,
            filterOptions.subjects.length,
            props.pagination.total,
        ],
    );

    const featuredSubjects = React.useMemo(
        () =>
            topOptionValues(
                props.papers
                    .map((paper) => paper.subject_name)
                    .filter((value): value is string => Boolean(value)),
                4,
            ),
        [props.papers],
    );

    const selectedFilterCount =
        [board, year, session, className, subject, language].filter(
            (value) => value !== 'all',
        ).length + (search.trim() ? 1 : 0);

    const resetFilters = () => {
        setSearch('');
        setBoard(props.selected_board || 'all');
        setYear('all');
        setSession('all');
        setClassName('all');
        setSubject('all');
        setLanguage('all');
    };

    const content = (
        <>
            <section className="rounded-[34px] border border-[#decdb7] bg-[linear-gradient(135deg,#fff8ef_0%,#f7ead4_52%,#f0d1b2_100%)] p-6 shadow-[0_24px_80px_rgba(122,77,27,0.12)]">
                <div className="grid gap-8 xl:grid-cols-[minmax(0,1.1fr)_360px]">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-[11px] font-bold tracking-[0.22em] text-[#7a4d1b] uppercase">
                            <Sparkles className="size-4" />
                            Student Practice Hub
                        </div>
                        <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-[#132a5a] md:text-4xl">
                            Search smarter, shortlist faster, and practice the
                            right paper
                        </h2>
                        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-700">
                            Use the filters to narrow by board, class, session,
                            subject, language, and year. Every card now shows
                            study cues like question count and reading load so
                            students can choose a paper that matches today’s
                            revision goal.
                        </p>

                        {featuredSubjects.length > 0 ? (
                            <div className="mt-5 flex flex-wrap gap-3">
                                {featuredSubjects.map((option) => (
                                    <button
                                        key={option}
                                        type="button"
                                        onClick={() => setSubject(option)}
                                        className="rounded-full border border-[#d9c0a3] bg-white/80 px-4 py-2 text-sm font-semibold text-[#7a4d1b] transition hover:border-[#c20f12] hover:text-[#c20f12]"
                                    >
                                        Focus on {option}
                                    </button>
                                ))}
                            </div>
                        ) : null}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                        {stats.map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-[24px] border border-white/70 bg-white/80 p-4 shadow-[0_16px_40px_rgba(122,77,27,0.08)]"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="rounded-2xl bg-[#f6ead9] p-3 text-[#7a4d1b]">
                                        <stat.icon className="size-5" />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-semibold text-[#132a5a]">
                                            {stat.value}
                                        </div>
                                        <div className="text-xs font-semibold tracking-[0.16em] text-slate-500 uppercase">
                                            {stat.label}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mt-8 rounded-[30px] border border-[#decdb7] bg-white/95 p-5 shadow-[0_20px_60px_rgba(122,77,27,0.12)]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] text-[#7a4d1b] uppercase">
                        <Filter className="size-4" />
                        Filters
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                        <span>{filteredPapers.length} papers match</span>
                        {selectedFilterCount > 0 ? (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="rounded-full border border-[#e0d0bb] px-4 py-2 font-semibold text-[#132a5a] transition hover:border-[#c20f12] hover:text-[#c20f12]"
                            >
                                Reset filters
                            </button>
                        ) : null}
                    </div>
                </div>

                <div className="mt-4 rounded-[20px] border border-[#eadbc8] bg-[#fffaf3] px-4 py-3">
                    <div className="flex items-center gap-3">
                        <Search className="size-4 text-slate-500" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search title, subject, class, board, or question text..."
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
                            {props.pagination.to ?? 0} of{' '}
                            {props.pagination.total} papers
                        </p>
                    </div>
                </div>

                {filteredPapers.length > 0 ? (
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {filteredPapers.map((paper) => {
                            const insight = derivePaperInsights(
                                paper.paper_text,
                            );

                            return (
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

                                    <h3 className="mt-4 text-2xl leading-tight font-semibold text-[#132a5a]">
                                        {paper.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-slate-600">
                                        {formatSession(paper.exam_session)}
                                        {paper.class_name
                                            ? ` • ${paper.class_name}`
                                            : ''}
                                        {paper.subject_name
                                            ? ` • ${paper.subject_name}`
                                            : ''}
                                    </p>

                                    {paper.description ? (
                                        <p className="mt-4 line-clamp-3 text-sm leading-7 text-slate-600">
                                            {paper.description}
                                        </p>
                                    ) : null}

                                    <div className="mt-5 grid gap-3 rounded-[24px] bg-[#fff8ef] p-4 text-sm text-slate-600 sm:grid-cols-2">
                                        <StatPill
                                            label="Questions"
                                            value={String(
                                                insight.questionCount,
                                            )}
                                        />
                                        <StatPill
                                            label="Sections"
                                            value={String(insight.sectionCount)}
                                        />
                                        <StatPill
                                            label="Read time"
                                            value={insight.readTimeLabel}
                                        />
                                        <StatPill
                                            label="Format"
                                            value={
                                                paper.pdf_url
                                                    ? 'PDF + text'
                                                    : 'Text'
                                            }
                                        />
                                    </div>

                                    <div className="mt-5 flex flex-wrap gap-2">
                                        <Chip label={paper.language} />
                                        {paper.pdf_url ? (
                                            <Chip label="PDF available" />
                                        ) : (
                                            <Chip label="Text preview" />
                                        )}
                                        {insight.questionCount >= 5 ? (
                                            <Chip label="Good for full practice" />
                                        ) : (
                                            <Chip label="Quick revision" />
                                        )}
                                    </div>

                                    <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#c20f12]">
                                        <FileText className="size-4" />
                                        Open study view
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-[30px] border border-dashed border-[#decdb7] bg-white/90 p-10 text-center text-sm text-slate-500">
                        No papers match the current filters. Try a different
                        board, year, subject, language, or search word.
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
        </>
    );

    if (props.portal_mode === 'student') {
        return (
            <StudentLayout title="Previous Papers">{content}</StudentLayout>
        );
    }

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="Practice Library"
            title="Previous year papers"
            intro="Find the right paper faster, compare boards and sessions, and jump into focused practice with a cleaner student-friendly library."
            hidePageHero
        >
            {content}
        </TenantWebsiteLayout>
    );
}

function uniqueOptionValues(values: string[]) {
    return Array.from(new Set(values)).sort((left, right) =>
        left.localeCompare(right, undefined, { numeric: true }),
    );
}

function topOptionValues(values: string[], limit: number) {
    const counts = new Map<string, number>();

    values.forEach((value) => {
        counts.set(value, (counts.get(value) ?? 0) + 1);
    });

    return Array.from(counts.entries())
        .sort((left, right) => {
            if (right[1] !== left[1]) {
                return right[1] - left[1];
            }

            return left[0].localeCompare(right[0]);
        })
        .slice(0, limit)
        .map(([value]) => value);
}

function formatSession(value: string) {
    return value.replaceAll('_', ' ');
}

function derivePaperInsights(paperText: string) {
    const lines = paperText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    const questionCount = lines.filter((line) =>
        /^([0-9०-९]+)[.)]\s+/u.test(line),
    ).length;
    const sectionCount = lines.filter((line) =>
        /^(section|खंड)\b/iu.test(line),
    ).length;
    const wordCount = paperText.trim().split(/\s+/).filter(Boolean).length;
    const readTime = Math.max(1, Math.ceil(wordCount / 180));

    return {
        questionCount,
        sectionCount: sectionCount || 1,
        readTimeLabel: `${readTime} min`,
    };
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

function StatPill({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[18px] bg-white px-3 py-3">
            <div className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                {label}
            </div>
            <div className="mt-1 text-sm font-semibold text-[#132a5a]">
                {value}
            </div>
        </div>
    );
}
