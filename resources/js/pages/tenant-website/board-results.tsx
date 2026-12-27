import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import {
    useWebsiteLanguage,
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import type { SchoolWebsiteProps } from '@/types/school';
import { Link, router } from '@inertiajs/react';
import {
    Download,
    FileImage,
    FileText,
    Printer,
    Search,
    Trophy,
} from 'lucide-react';
import React from 'react';

type LookupPayload = {
    school: {
        name: string;
        code: string | null;
        board: string;
        year: number;
        class_name: string;
    };
    queried_student: {
        roll_number: string;
        student_name: string;
        father_name: string;
        mother_name: string;
        school_name: string;
        school_code: string | null;
        class_name: string;
        board: string;
        year: number;
        percentage: string;
        total_marks: string;
        result_status: string;
        division: string;
        subject_rows: {
            subject: string;
            th1: string;
            th2: string;
            ss1: string;
            ss2: string;
            th_ss: string;
            pr: string;
            total: string;
        }[];
    };
    export_urls: {
        pdf: string;
        jpg: string;
        poster: string;
    };
};

type RecentCheck = {
    school_name: string;
    school_code: string | null;
    class_name: string;
    year: number;
    recheck_url: string;
};

type BoardResultsPageProps = SchoolWebsiteProps & {
    form: {
        board: string;
        year: string;
        class: string;
        roll_number: string;
        group: string;
    };
    options: {
        boards: string[];
        years: string[];
        classes: string[];
    };
    lookup: LookupPayload | null;
    lookup_error: string | null;
    recent_checks: RecentCheck[];
};

const fieldClassName =
    'h-13 w-full rounded-2xl border border-[#e5d7c7] bg-[#f9f1e4] px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-[#bf9f72]';

const actionClassName =
    'inline-flex h-13 items-center justify-center rounded-2xl px-5 text-sm font-semibold text-white no-underline shadow-lg transition hover:translate-y-[-1px]';

export default function TenantWebsiteBoardResults(
    props: BoardResultsPageProps,
) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage = theme.pages?.BoardResults;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <TenantWebsiteBoardResultsContent {...props} />
            )}
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteBoardResultsContent(props: BoardResultsPageProps) {
    const [form, setForm] = React.useState(props.form);
    const { language } = useWebsiteLanguage();
    const lookup = props.lookup;

    React.useEffect(() => {
        setForm(props.form);
    }, [props.form]);

    const contactHref =
        props.page.nav.find((item) => item.key === 'Contact')?.href ??
        props.links.login;

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(
                language,
                'Board Result Search',
                'बोर्ड परिणाम खोज',
            )}
            title={translateWebsiteText(
                language,
                'Board result lookup',
                'बोर्ड परिणाम खोजें',
            )}
            intro={translateWebsiteText(
                language,
                "Enter board, year, class, and roll number to fetch the student's official result from your school website.",
                'अपने स्कूल वेबसाइट से छात्र का आधिकारिक परिणाम पाने के लिए बोर्ड, वर्ष, कक्षा और रोल नंबर दर्ज करें।',
            )}
        >
            <div className="space-y-6">
                <section className="rounded-[30px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.14)]">
                    <div className="flex items-center gap-3">
                        <div className="text-3xl font-black text-[#132a5a]">
                            Board Result Student Wise
                        </div>
                        <span className="rounded-md bg-[#d91f26] px-2 py-1 text-[10px] font-bold tracking-[0.2em] text-white uppercase">
                            {form.board || 'Board'}
                        </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">
                        Enter the student's roll number to fetch the official
                        board result.
                    </p>

                    <form
                        className="mt-6 space-y-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            router.get(
                                props.page.nav.find(
                                    (item) => item.key === 'Board Results',
                                )?.href ?? '/board-results',
                                {
                                    board: form.board,
                                    year: form.year,
                                    class: form.class,
                                    roll_number: form.roll_number,
                                },
                                {
                                    preserveScroll: true,
                                    preserveState: true,
                                    replace: true,
                                },
                            );
                        }}
                    >
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-[0.18em] text-[#132a5a] uppercase">
                                    Board
                                </label>
                                <select
                                    className={fieldClassName}
                                    value={form.board}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            board: event.target.value,
                                        }))
                                    }
                                >
                                    <option value="">Select board</option>
                                    {props.options.boards.map((board) => (
                                        <option key={board} value={board}>
                                            {board}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-[0.18em] text-[#132a5a] uppercase">
                                    Year
                                </label>
                                <select
                                    className={fieldClassName}
                                    value={form.year}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            year: event.target.value,
                                        }))
                                    }
                                >
                                    <option value="">Select year</option>
                                    {props.options.years.map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-[0.18em] text-[#132a5a] uppercase">
                                    Class
                                </label>
                                <select
                                    className={fieldClassName}
                                    value={form.class}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            class: event.target.value,
                                        }))
                                    }
                                >
                                    <option value="">Select class</option>
                                    {props.options.classes.map((className) => (
                                        <option
                                            key={className}
                                            value={className}
                                        >
                                            {className}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-[0.18em] text-[#132a5a] uppercase">
                                    Roll Number
                                </label>
                                <input
                                    className={fieldClassName}
                                    value={form.roll_number}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            roll_number: event.target.value,
                                        }))
                                    }
                                    placeholder="Enter roll number"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <button
                                type="submit"
                                className={`${actionClassName} bg-[#c20f12]`}
                            >
                                <Search className="mr-2 size-4" />
                                Fetch Student Result
                            </button>

                            {lookup ? (
                                <a
                                    href="#student-result-card"
                                    className={`${actionClassName} bg-[#1a2958]`}
                                >
                                    <Trophy className="mr-2 size-4" />
                                    View Result
                                </a>
                            ) : (
                                <Link
                                    href={contactHref}
                                    className={`${actionClassName} bg-[#1a2958]`}
                                >
                                    <Trophy className="mr-2 size-4" />
                                    Contact School
                                </Link>
                            )}
                        </div>
                    </form>

                    {props.lookup_error ? (
                        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {props.lookup_error}
                        </div>
                    ) : null}
                </section>

                {props.recent_checks.length > 0 ? (
                    <section className="rounded-[26px] border border-[#decdb7] bg-white/95 p-6 shadow-[0_20px_60px_rgba(122,77,27,0.1)]">
                        <div className="text-sm font-black tracking-[0.18em] text-[#132a5a] uppercase">
                            Previously Checked Results
                        </div>
                        <div className="mt-5 overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead className="border-b border-[#e5d7c7] text-[11px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                                    <tr>
                                        <th className="px-2 py-3">
                                            School Name
                                        </th>
                                        <th className="px-2 py-3">Class</th>
                                        <th className="px-2 py-3">Year</th>
                                        <th className="px-2 py-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {props.recent_checks.map((item) => (
                                        <tr
                                            key={item.recheck_url}
                                            className="border-b border-[#f0e4d2] last:border-b-0"
                                        >
                                            <td className="px-2 py-4 font-medium text-slate-800">
                                                {item.school_code
                                                    ? `(${item.school_code}) `
                                                    : ''}
                                                {item.school_name}
                                            </td>
                                            <td className="px-2 py-4 text-slate-600">
                                                {item.class_name}
                                            </td>
                                            <td className="px-2 py-4 text-slate-600">
                                                {item.year}
                                            </td>
                                            <td className="px-2 py-4">
                                                <Link
                                                    href={item.recheck_url}
                                                    className="rounded-xl bg-[#1a2958] px-4 py-2 text-xs font-semibold text-white no-underline"
                                                >
                                                    Recheck
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                ) : null}

                {lookup ? (
                    <>
                        <section
                            id="student-result-card"
                            className="rounded-[26px] bg-[#1b2856] px-6 py-7 text-center text-white shadow-[0_20px_60px_rgba(27,40,86,0.24)]"
                        >
                            <h2 className="text-[28px] font-black tracking-tight uppercase">
                                {lookup.queried_student.student_name}
                            </h2>
                            <p className="mt-2 text-sm font-medium text-[#f6d38b]">
                                Roll No: {lookup.queried_student.roll_number} |
                                Class: {lookup.queried_student.class_name} |
                                Year: {lookup.queried_student.year}
                            </p>
                            <p className="mt-2 text-sm text-white/80">
                                {lookup.queried_student.school_code
                                    ? `(${lookup.queried_student.school_code}) `
                                    : ''}
                                {lookup.queried_student.school_name}
                            </p>
                        </section>

                        <section className="space-y-5">
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                <MetricCard
                                    icon={Trophy}
                                    label="Father's Name"
                                    value={lookup.queried_student.father_name}
                                />
                                <MetricCard
                                    icon={Trophy}
                                    label="Mother's Name"
                                    value={lookup.queried_student.mother_name}
                                />
                                <MetricCard
                                    icon={Trophy}
                                    label="Total Marks"
                                    value={lookup.queried_student.total_marks}
                                />
                                <MetricCard
                                    icon={Trophy}
                                    label="Percentage"
                                    value={lookup.queried_student.percentage}
                                />
                            </div>

                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex flex-wrap gap-3">
                                    <button
                                        type="button"
                                        className="inline-flex items-center rounded-xl border border-[#1a2958] bg-white px-4 py-3 text-sm font-semibold text-[#1a2958]"
                                        onClick={() => window.print()}
                                    >
                                        <Printer className="mr-2 size-4" />
                                        Print
                                    </button>
                                    <a
                                        href={lookup.export_urls.pdf}
                                        className="inline-flex items-center rounded-xl border border-[#db3c34] bg-white px-4 py-3 text-sm font-semibold text-[#db3c34] no-underline"
                                    >
                                        <FileText className="mr-2 size-4" />
                                        PDF
                                    </a>
                                    <a
                                        href={lookup.export_urls.jpg}
                                        className="inline-flex items-center rounded-xl border border-[#1f8c45] bg-white px-4 py-3 text-sm font-semibold text-[#1f8c45] no-underline"
                                    >
                                        <FileImage className="mr-2 size-4" />
                                        JPG
                                    </a>
                                    <a
                                        href={lookup.export_urls.poster}
                                        className="inline-flex items-center rounded-xl border border-[#198754] bg-white px-4 py-3 text-sm font-semibold text-[#198754] no-underline"
                                    >
                                        <Download className="mr-2 size-4" />
                                        Poster PDF
                                    </a>
                                </div>

                                <div className="text-sm text-slate-500">
                                    Result:{' '}
                                    {lookup.queried_student.result_status}
                                    {lookup.queried_student.division !== '-'
                                        ? ` • ${lookup.queried_student.division}`
                                        : ''}
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-[24px] border border-[#d9c7af] bg-white shadow-[0_18px_40px_rgba(82,58,24,0.08)]">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-left">
                                        <thead className="bg-[#1b2856] text-white">
                                            <tr className="text-[11px] font-bold tracking-[0.16em] uppercase">
                                                <th className="px-3 py-3">
                                                    Subject
                                                </th>
                                                <th className="px-3 py-3">
                                                    TH1
                                                </th>
                                                <th className="px-3 py-3">
                                                    TH2
                                                </th>
                                                <th className="px-3 py-3">
                                                    SS1
                                                </th>
                                                <th className="px-3 py-3">
                                                    SS2
                                                </th>
                                                <th className="px-3 py-3">
                                                    TH+SS
                                                </th>
                                                <th className="px-3 py-3">
                                                    PR
                                                </th>
                                                <th className="px-3 py-3">
                                                    Total
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {lookup.queried_student.subject_rows.map(
                                                (row) => (
                                                    <tr
                                                        key={row.subject}
                                                        className="border-t border-[#eee1cc]"
                                                    >
                                                        <td className="px-3 py-3 text-sm font-semibold text-slate-800">
                                                            {row.subject}
                                                        </td>
                                                        <td className="px-3 py-3 text-sm text-slate-700">
                                                            {row.th1}
                                                        </td>
                                                        <td className="px-3 py-3 text-sm text-slate-700">
                                                            {row.th2}
                                                        </td>
                                                        <td className="px-3 py-3 text-sm text-slate-700">
                                                            {row.ss1}
                                                        </td>
                                                        <td className="px-3 py-3 text-sm text-slate-700">
                                                            {row.ss2}
                                                        </td>
                                                        <td className="px-3 py-3 text-sm text-slate-700">
                                                            {row.th_ss}
                                                        </td>
                                                        <td className="px-3 py-3 text-sm text-slate-700">
                                                            {row.pr}
                                                        </td>
                                                        <td className="px-3 py-3 text-sm font-semibold text-slate-800">
                                                            {row.total}
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                <MetricCard
                                    icon={Trophy}
                                    label="Total Marks"
                                    value={lookup.queried_student.total_marks}
                                />
                                <MetricCard
                                    icon={Trophy}
                                    label="Percentage"
                                    value={lookup.queried_student.percentage}
                                />
                                <MetricCard
                                    icon={Trophy}
                                    label="Division"
                                    value={lookup.queried_student.division}
                                />
                            </div>
                        </section>
                    </>
                ) : null}
            </div>
        </TenantWebsiteLayout>
    );
}

function MetricCard({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-[22px] border border-[#decdb7] bg-white/95 p-5 shadow-[0_18px_36px_rgba(122,77,27,0.09)]">
            <div className="flex items-center gap-3">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#eef2ff] text-[#1b2856]">
                    <Icon className="size-5" />
                </span>
                <div>
                    <div className="text-xs font-bold tracking-[0.18em] text-slate-500 uppercase">
                        {label}
                    </div>
                    <div className="mt-1 text-lg font-black text-[#132a5a]">
                        {value}
                    </div>
                </div>
            </div>
        </div>
    );
}
