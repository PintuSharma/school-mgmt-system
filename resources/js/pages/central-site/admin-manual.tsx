import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUp,
    BookOpen,
    Building2,
    CalendarClock,
    CheckCircle2,
    ClipboardCheck,
    CreditCard,
    FileSpreadsheet,
    Globe2,
    GraduationCap,
    LayoutDashboard,
    Lightbulb,
    Lock,
    Palette,
    Printer,
    Search,
    ShieldCheck,
    Users,
} from 'lucide-react';
import React from 'react';
import { Reveal } from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';

type ManualChapter = {
    id: string;
    number: string;
    title: string;
    readTime: string;
    icon: React.ComponentType<{ className?: string }>;
    summary: string;
    paths: string[];
    steps: {
        heading: string;
        detail: string;
    }[];
    tip: string;
};

const CHAPTERS: ManualChapter[] = [
    {
        id: 'chapter-01',
        number: '01',
        title: 'First-Time Sign-In & Dashboard Overview',
        readTime: '3 min read',
        icon: LayoutDashboard,
        summary:
            'Access your school portal using the credentials sent in your activation email and orient yourself with the admin workspace.',
        paths: ['/login', '/dashboard'],
        steps: [
            {
                heading: 'Open your school login page',
                detail: 'Visit your live school domain and append /login (for example, https://yourschool.edu/login). Enter the admin email and temporary password from your welcome email.',
            },
            {
                heading: 'Change your temporary password',
                detail: 'Immediately open your profile/security settings in the top-right user menu and set a strong personal password.',
            },
            {
                heading: 'Review your KPI dashboard',
                detail: 'The main dashboard displays live student counts, staff totals, recent fee collections, attendance summaries, and quick links to daily tasks.',
            },
        ],
        tip: 'Bookmark your /login URL so office staff, teachers, and principals can sign in quickly from any browser.',
    },
    {
        id: 'chapter-02',
        number: '02',
        title: 'Website Settings, Theme & Home Slider',
        readTime: '4 min read',
        icon: Palette,
        summary:
            'Personalize your public school website—update your school profile, logo, principal message, color theme, and hero banners without writing code.',
        paths: ['/website-settings', '/website-theme', '/home-slider'],
        steps: [
            {
                heading: 'Update school identity & contact info',
                detail: 'Go to Website Settings to edit your school name, board affiliation, address, map coordinates, phone numbers, email, and admission note.',
            },
            {
                heading: 'Switch or preview color themes',
                detail: 'Open Website Theme to choose from curated academic palettes (Ocean, Emerald, Royal, Sunset, etc.) that match your school crest.',
            },
            {
                heading: 'Configure the Home Slider',
                detail: 'Use Home Slider to upload campus banner photos, headlines, and call-to-action buttons shown at the top of your homepage.',
            },
        ],
        tip: 'Keep homepage banner images crisp (16:9 landscape, under 2 MB) so parents on mobile phones experience fast page loads.',
    },
    {
        id: 'chapter-03',
        number: '03',
        title: 'Facilities, Photo Gallery & School Blog',
        readTime: '3 min read',
        icon: Globe2,
        summary:
            'Showcase your campus infrastructure, annual day events, and school announcements directly on your public website.',
        paths: ['/facilities/manage', '/gallery/manage', '/blogs/manage'],
        steps: [
            {
                heading: 'Publish campus facilities',
                detail: 'Under Facilities, add labs, library, transport, smart classrooms, and sports grounds with descriptions and photos.',
            },
            {
                heading: 'Create gallery albums',
                detail: 'Under Gallery, create event albums (Sports Day, Science Fair, Annual Function) and upload multiple photos in one go.',
            },
            {
                heading: 'Post news & circulars on the Blog',
                detail: 'Use Blogs to publish admission updates, holiday notices, and student achievements with categories and tags.',
            },
        ],
        tip: 'Updating your Gallery and Blog once a month builds strong parent trust and keeps your school website fresh in search engines.',
    },
    {
        id: 'chapter-04',
        number: '04',
        title: 'Students, UDISE & Printable ID Cards',
        readTime: '5 min read',
        icon: GraduationCap,
        summary:
            'Manage complete student records from admission to graduation, generate UDISE reports, and print QR-verified ID cards.',
        paths: ['/students', '/udise', '/students/id-cards'],
        steps: [
            {
                heading: 'Add & filter students',
                detail: 'Open Students → Create to enroll a student with class, section, roll number, guardian contact, and photograph.',
            },
            {
                heading: 'Export UDISE compliance reports',
                detail: 'Visit the UDISE section to view standardized student data and download ready-to-submit PDF summaries.',
            },
            {
                heading: 'Design & print Student ID Cards',
                detail: 'Open Student ID Cards, pick a portrait or landscape template, select a class or individual students, and export print-ready PDFs with public verification QR codes.',
            },
        ],
        tip: 'Upload square student photos with good lighting before generating ID cards for the cleanest print output.',
    },
    {
        id: 'chapter-05',
        number: '05',
        title: 'Staff, Classes & Academic Structure',
        readTime: '4 min read',
        icon: Users,
        summary:
            'Set up your teaching and non-teaching staff directory, assign classes and sections, and track staff work charges.',
        paths: ['/staff', '/classes', '/work-charges'],
        steps: [
            {
                heading: 'Register staff members',
                detail: 'Go to Staff → Create to add teachers, accountants, and support staff along with their designations and login roles.',
            },
            {
                heading: 'Organize classes & subjects',
                detail: 'Use Classes to configure grade levels, sections, and subjects for the current academic session.',
            },
            {
                heading: 'Record staff work charges',
                detail: 'Track extra duties or work charges under the Work Charges module for transparent payroll and accounting.',
            },
        ],
        tip: 'Configure your academic session and classes first before importing students or building timetables.',
    },
    {
        id: 'chapter-06',
        number: '06',
        title: 'Attendance & Parent Communication',
        readTime: '4 min read',
        icon: ClipboardCheck,
        summary:
            'Mark daily attendance quickly and send announcements to parents via email, SMS, or WhatsApp.',
        paths: ['/dashboard', '/chat'],
        steps: [
            {
                heading: 'Mark daily class attendance',
                detail: 'Teachers or admins select a class and date, mark Present/Absent/Late, and save in seconds.',
            },
            {
                heading: 'Configure communication channels',
                detail: 'Enter your school SMTP email or messaging provider credentials in communication settings so automated alerts reach parents.',
            },
            {
                heading: 'Send targeted announcements',
                detail: 'Broadcast fee reminders, PTM schedules, or urgent weather closures to specific classes or the entire school.',
            },
        ],
        tip: 'Test your school SMTP settings with a single test email before sending a school-wide announcement.',
    },
    {
        id: 'chapter-07',
        number: '07',
        title: 'Fees, Receipts & Financial Records',
        readTime: '4 min read',
        icon: CreditCard,
        summary:
            'Collect tuition and transport fees, track pending dues, and issue numbered PDF receipts to parents.',
        paths: ['/students', '/dashboard'],
        steps: [
            {
                heading: 'Define fee heads & installments',
                detail: 'Set up tuition, admission, lab, and transport fee categories per class or academic term.',
            },
            {
                heading: 'Record payments & generate receipts',
                detail: 'Record cash, UPI, bank, or card payments against a student profile and immediately print or download the PDF receipt.',
            },
            {
                heading: 'Monitor pending balances',
                detail: 'Filter students by unpaid or partial fee status to follow up with guardians before exam periods.',
            },
        ],
        tip: 'Every receipt includes your school header and unique receipt number for clean year-end auditing.',
    },
    {
        id: 'chapter-08',
        number: '08',
        title: 'Exams, Marks, Seating & Question Papers',
        readTime: '5 min read',
        icon: FileSpreadsheet,
        summary:
            'Run end-to-end examinations: build question papers, generate seating plans, enter marks, and publish board results.',
        paths: [
            '/question-papers',
            '/seating-arrangement',
            '/marks',
            '/board-results/manage',
        ],
        steps: [
            {
                heading: 'Create printable Question Papers',
                detail: 'Use Question Papers to compose structured exam papers with sections, marks distribution, and one-click PDF export.',
            },
            {
                heading: 'Generate Exam Seating Arrangements',
                detail: 'Open Seating Arrangement to assign rooms, benches, and roll-number sequences without manual spreadsheets.',
            },
            {
                heading: 'Enter Marks & publish Board Results',
                detail: 'Record subject-wise marks in Marks Entry, and publish verified merit lists or board results (PDF/Excel) on your website.',
            },
        ],
        tip: 'Review your seating plan preview before printing room-wise door slips on exam morning.',
    },
    {
        id: 'chapter-09',
        number: '09',
        title: 'Timetables, Posters & Official Letters',
        readTime: '4 min read',
        icon: CalendarClock,
        summary:
            'Automate conflict-free class & teacher timetables, design admission posters, and issue official school letters.',
        paths: ['/timetables', '/posters', '/official-letters'],
        steps: [
            {
                heading: 'Build Timetables (Auto or Manual)',
                detail: 'Use Automatic Timetable Creation to generate clash-free schedules, then fine-tune in Full Edit and export to PDF, Excel, or Word.',
            },
            {
                heading: 'Design School Posters',
                detail: 'Open Posters to create admission-open banners, topper highlights, and event flyers ready for WhatsApp or print.',
            },
            {
                heading: 'Issue Official Letters',
                detail: 'Use Official Letters and reusable templates for transfer certificates, bonafide letters, and staff notices with instant PDF export.',
            },
        ],
        tip: 'Save reusable Official Letter templates once so office clerks can generate signed letters in under 30 seconds.',
    },
    {
        id: 'chapter-10',
        number: '10',
        title: 'Security, Permissions & Onboarding Support',
        readTime: '3 min read',
        icon: ShieldCheck,
        summary:
            'Keep your school data safe with role-based permissions, strong passwords, and direct support from the SchoolMS team.',
        paths: ['/login', '/contact'],
        steps: [
            {
                heading: 'Assign least-privilege roles',
                detail: 'Grant teachers access only to attendance, marks, and timetables while reserving fee and website settings for principals and admins.',
            },
            {
                heading: 'Rotate passwords regularly',
                detail: 'Update your admin password periodically and deactivate accounts immediately when staff members leave.',
            },
            {
                heading: 'Reach the SchoolMS Onboarding Desk',
                detail: 'For custom domain DNS help, SSL renewals, or plan upgrades, visit the Contact page on the central platform anytime.',
            },
        ],
        tip: 'Your school runs in its own isolated database—regularly review who holds the Admin role in your portal.',
    },
];

export default function AdminManualPage(props: SharedCentralPageProps) {
    const [query, setQuery] = React.useState('');
    const [activeId, setActiveId] = React.useState<string>(CHAPTERS[0].id);

    const normalizedQuery = query.trim().toLowerCase();
    const filteredChapters = React.useMemo(() => {
        if (!normalizedQuery) {
            return CHAPTERS;
        }

        return CHAPTERS.filter((chapter) => {
            const haystack = [
                chapter.number,
                chapter.title,
                chapter.summary,
                chapter.tip,
                ...chapter.paths,
                ...chapter.steps.flatMap((step) => [step.heading, step.detail]),
            ]
                .join(' ')
                .toLowerCase();

            return haystack.includes(normalizedQuery);
        });
    }, [normalizedQuery]);

    React.useEffect(() => {
        const elements = CHAPTERS.map((ch) => document.getElementById(ch.id)).filter(
            (el): el is HTMLElement => el !== null,
        );

        if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.find((entry) => entry.isIntersecting);
                if (visible?.target.id) {
                    setActiveId(visible.target.id);
                }
            },
            { rootMargin: '-18% 0px -68% 0px', threshold: 0.01 },
        );

        elements.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, [filteredChapters.length]);

    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Admin User Manual & Study Guide — SchoolMS Platform"
            description="Complete step-by-step study guide and indexed manual for school administrators using the SchoolMS website and campus portal."
        >
            {/* Header / Study Guide Hero */}
            <section className="border-b border-[#ece9f4] bg-white pt-10 pb-10 sm:pt-14 sm:pb-12">
                <div className="ub-container">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-3xl">
                            <div className="ub-kicker">
                                <BookOpen className="mr-1.5 inline-block size-3.5" />
                                School Admin Study Guide
                            </div>
                            <h1 className="ub-display mt-3 !text-[2rem] !leading-[1.08] sm:!text-[2.85rem]">
                                Complete Admin{' '}
                                <span className="bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] bg-clip-text text-transparent">
                                    User Manual
                                </span>
                            </h1>
                            <p className="mt-3.5 max-w-2xl text-[15px] leading-relaxed text-[#52525b]">
                                A structured, chapter-by-chapter study guide for
                                principals, school admins, and office staff. Use
                                the index to jump to any module—from first-time
                                sign-in to student ID cards, timetables, and
                                exam results.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 print:hidden">
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="ub-btn ub-btn-white ub-btn-pill border border-[#e2dced] !px-4 !py-2.5 !text-xs !font-semibold !text-[#12101a]"
                            >
                                <Printer className="size-3.5" />
                                <span>Print / Save PDF</span>
                            </button>
                            <Link
                                href="/school-website-request"
                                className="ub-btn ub-btn-black ub-btn-pill !px-5 !py-2.5 !text-xs !font-bold !text-white !no-underline"
                            >
                                <span>Request School Site</span>
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </div>
                    </div>

                    {/* Search & Quick Stats Bar */}
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
                        <div className="relative w-full max-w-md">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#6d677e]" />
                            <input
                                type="search"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search chapters, modules, or paths (e.g. ID cards, fees, timetable)..."
                                className="w-full rounded-full border border-[#e2dced] bg-[#faf9fc] py-2.5 pr-4 pl-10 text-xs font-medium text-[#12101a] outline-none transition placeholder:text-[#7a748c] focus:border-[#6e00b3] focus:bg-white focus:ring-2 focus:ring-[#6e00b3]/15"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6d677e]">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ece9f4] bg-[#faf9fc] px-3 py-1 font-medium text-[#4b455b]">
                                <Building2 className="size-3.5 text-[#6e00b3]" />
                                {CHAPTERS.length} Chapters
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ece9f4] bg-[#faf9fc] px-3 py-1 font-medium text-[#4b455b]">
                                <Lock className="size-3.5 text-[#6e00b3]" />
                                For All School Admins
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Study Guide Body: Sticky Index + Chapters */}
            <section className="bg-white py-10 sm:py-14">
                <div className="ub-container">
                    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                        {/* Left Sticky Index */}
                        <aside className="lg:sticky lg:top-24 lg:col-span-4 print:hidden">
                            <div className="rounded-[24px] border border-[#e6e2ee] bg-[#faf9fc] p-5">
                                <div className="flex items-center justify-between border-b border-[#e6e2ee] pb-3">
                                    <span className="ub-card-title !text-sm !tracking-normal">
                                        Study Guide Index
                                    </span>
                                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#6e00b3] border border-[#e3dcf2]">
                                        {filteredChapters.length} topics
                                    </span>
                                </div>

                                <nav
                                    aria-label="Admin manual index"
                                    className="mt-3 flex flex-col gap-1"
                                >
                                    {filteredChapters.map((chapter) => {
                                        const isActive = activeId === chapter.id;

                                        return (
                                            <a
                                                key={chapter.id}
                                                href={`#${chapter.id}`}
                                                onClick={() => setActiveId(chapter.id)}
                                                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium !no-underline transition ${
                                                    isActive
                                                        ? 'bg-white font-semibold !text-[#6e00b3] shadow-sm border border-[#e3dcf2]'
                                                        : '!text-[#4b455b] hover:bg-white/70 hover:!text-[#12101a]'
                                                }`}
                                            >
                                                <span
                                                    className={`flex size-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                                                        isActive
                                                            ? 'bg-[#6e00b3] text-white'
                                                            : 'bg-white text-[#6d677e] border border-[#e6e2ee]'
                                                    }`}
                                                >
                                                    {chapter.number}
                                                </span>
                                                <span className="truncate">
                                                    {chapter.title}
                                                </span>
                                            </a>
                                        );
                                    })}
                                </nav>

                                <div className="mt-4 border-t border-[#e6e2ee] pt-3.5 text-xs text-[#6d677e]">
                                    Need help from our team?{' '}
                                    <Link
                                        href="/contact"
                                        className="font-semibold !text-[#6e00b3] !no-underline hover:!underline"
                                    >
                                        Contact onboarding desk
                                    </Link>
                                </div>
                            </div>
                        </aside>

                        {/* Right Chapters Content */}
                        <div className="space-y-6 lg:col-span-8">
                            {filteredChapters.length === 0 ? (
                                <div className="rounded-[24px] border border-[#e6e2ee] bg-[#faf9fc] p-10 text-center">
                                    <p className="ub-card-title !text-base">
                                        No matching chapters found
                                    </p>
                                    <p className="mt-1 text-xs text-[#6d677e]">
                                        Try clearing your search filter to view
                                        all 10 study guide chapters.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setQuery('')}
                                        className="ub-btn ub-btn-black ub-btn-pill mt-4 !px-5 !py-2 !text-xs !font-semibold !text-white"
                                    >
                                        Show All Chapters
                                    </button>
                                </div>
                            ) : (
                                filteredChapters.map((chapter) => {
                                    const Icon = chapter.icon;

                                    return (
                                        <Reveal key={chapter.id}>
                                            <article
                                                id={chapter.id}
                                                className="scroll-mt-24 rounded-[28px] border border-[#e6e2ee] bg-white p-6 shadow-[0_20px_54px_-34px_rgba(18,16,26,0.10)] sm:p-8"
                                            >
                                                {/* Chapter Header */}
                                                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ece9f4] pb-5">
                                                    <div className="flex items-start gap-3.5">
                                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[#e3dcf2] bg-[#f6f1fc] text-[#6e00b3]">
                                                            <Icon className="size-5" />
                                                        </div>
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="ub-kicker">
                                                                    Chapter{' '}
                                                                    {
                                                                        chapter.number
                                                                    }
                                                                </span>
                                                                <span className="text-[11px] font-medium text-[#6d677e]">
                                                                    ·{' '}
                                                                    {
                                                                        chapter.readTime
                                                                    }
                                                                </span>
                                                            </div>
                                                            <h2 className="ub-card-title mt-1 !text-xl sm:!text-[1.35rem]">
                                                                {chapter.title}
                                                            </h2>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap gap-1.5">
                                                        {chapter.paths.map(
                                                            (path) => (
                                                                <code
                                                                    key={path}
                                                                    className="rounded-full border border-[#ece9f4] bg-[#faf9fc] px-2.5 py-1 text-[11px] font-semibold text-[#4b455b]"
                                                                >
                                                                    {path}
                                                                </code>
                                                            ),
                                                        )}
                                                    </div>
                                                </div>

                                                <p className="mt-4 text-[14.5px] leading-relaxed text-[#4b455b]">
                                                    {chapter.summary}
                                                </p>

                                                {/* Step-by-Step Instructions */}
                                                <div className="mt-5 space-y-3.5">
                                                    {chapter.steps.map(
                                                        (step, idx) => (
                                                            <div
                                                                key={step.heading}
                                                                className="flex items-start gap-3 rounded-2xl border border-[#ece9f4] bg-[#faf9fc] p-4"
                                                            >
                                                                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#12101a] text-[11px] font-bold text-white">
                                                                    {idx + 1}
                                                                </span>
                                                                <div>
                                                                    <div className="text-[13.5px] font-bold text-[#12101a]">
                                                                        {
                                                                            step.heading
                                                                        }
                                                                    </div>
                                                                    <p className="mt-1 text-[13px] leading-relaxed text-[#52525b]">
                                                                        {
                                                                            step.detail
                                                                        }
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ),
                                                    )}
                                                </div>

                                                {/* Pro Tip Callout */}
                                                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4">
                                                    <Lightbulb className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                                                    <div className="text-[13px] leading-relaxed text-emerald-950">
                                                        <strong className="font-semibold">
                                                            Study Tip:{' '}
                                                        </strong>
                                                        {chapter.tip}
                                                    </div>
                                                </div>

                                                <div className="mt-5 flex items-center justify-between border-t border-[#f0edf7] pt-3.5 text-xs print:hidden">
                                                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                                                        <CheckCircle2 className="size-3.5" />
                                                        Included in your School
                                                        Admin Portal
                                                    </span>
                                                    <a
                                                        href="#top"
                                                        onClick={(event) => {
                                                            event.preventDefault();
                                                            window.scrollTo({
                                                                top: 0,
                                                                behavior:
                                                                    'smooth',
                                                            });
                                                        }}
                                                        className="inline-flex items-center gap-1 font-semibold !text-[#6e00b3] !no-underline hover:!underline"
                                                    >
                                                        <ArrowUp className="size-3" />
                                                        <span>Back to top</span>
                                                    </a>
                                                </div>
                                            </article>
                                        </Reveal>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}
