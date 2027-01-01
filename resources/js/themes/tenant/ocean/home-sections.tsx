import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BookOpen,
    CalendarDays,
    CheckCircle2,
    FileText,
    FlaskConical,
    GraduationCap,
    ImageIcon,
    Landmark,
    Laptop,
    Layers,
    Megaphone,
    Microscope,
    Monitor,
    Trophy,
    UserCheck,
    Users,
} from 'lucide-react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    facilityShortDescription,
    facilityTitle,
    programDescription,
    programTitle,
    schoolAdmissionNote,
    schoolHighlights,
    schoolName,
    schoolOverview,
    schoolPrincipal,
    statLabel,
    stepDescription,
    stepTitle,
} from '@/components/school/website-localized';
import type { TenantThemeHomeSectionsProps } from '../types';
import academicsClassroomImg from './assets/images/academics-classroom.jpg';
import campusHeroImg from './assets/images/campus-hero.jpg';
import headerBlogsImg from './assets/images/header-blogs.jpg';
import headerGalleryImg from './assets/images/header-gallery.jpg';
import libraryStudyImg from './assets/images/library-study.jpg';
import manifest from './theme.json';

const palette = manifest.palette;

const STAT_ICONS = [Users, GraduationCap, Trophy, Layers];
const STAT_ICON_COLORS = ['#0f766e', '#0f766e', '#f59e0b', '#0f766e'];

const HIGHLIGHT_META = [
    { icon: Award, bg: '#e6f7f5', color: '#0f766e', corner: '#cceee9' },
    { icon: Megaphone, bg: '#fef3c7', color: '#d97706', corner: '#fde68a' },
    { icon: Laptop, bg: '#ede9fe', color: '#6d28d9', corner: '#ddd6fe' },
];

const PROGRAM_ICONS = [BookOpen, Microscope, GraduationCap];

const FACILITY_ICONS = [BookOpen, FlaskConical, Monitor];

const STEP_ICONS = [FileText, CheckCircle2, Users, Award];

const NEWS_ACCENTS = [
    { bar: '#0f766e', pillBg: '#e6f7f5', pillText: '#0f766e' },
    { bar: '#f59e0b', pillBg: '#fef3c7', pillText: '#b45309' },
    { bar: '#6366f1', pillBg: '#e0e7ff', pillText: '#4338ca' },
];

const NEWS_FALLBACK_IMAGES = [
    headerBlogsImg,
    headerGalleryImg,
    academicsClassroomImg,
];

export default function OceanThemeHomeSections({
    school,
    sections,
    page,
    links,
    authenticated,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const highlights = schoolHighlights(sections, language);
    const pageNav = Array.isArray(page?.nav) ? page.nav : [];
    const aboutHref =
        pageNav.find((i) => i.key === 'About Us')?.href ?? '/about-us';
    const academicsHref =
        pageNav.find((i) => i.key === 'Academics')?.href ?? '/academics';
    const admissionsHref =
        pageNav.find((i) => i.key === 'Admissions')?.href ?? '/admissions';
    const facilitiesHref =
        pageNav.find((i) => i.key === 'Facilities')?.href ?? '/facilities';
    const galleryHref =
        pageNav.find((i) => i.key === 'Gallery')?.href ?? '/gallery';
    const blogsHref = pageNav.find((i) => i.key === 'Blogs')?.href ?? '/blogs';

    return (
        <div className="space-y-14 pb-10">
            {/* 1. Floating 4-Column Stats Bar */}
            {sections.stats.length > 0 && (
                <section className="relative z-10 -mt-10 sm:-mt-14 lg:-mt-16">
                    <div className="grid grid-cols-2 rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_50px_-22px_rgba(7,37,54,0.22)] lg:grid-cols-4 lg:divide-x lg:divide-slate-100">
                        {sections.stats.slice(0, 4).map((stat, idx) => {
                            const Icon = STAT_ICONS[idx % STAT_ICONS.length];
                            const iconColor =
                                STAT_ICON_COLORS[idx % STAT_ICON_COLORS.length];

                            return (
                                <div
                                    key={stat.label_en || idx}
                                    className="flex items-center gap-3 px-4 py-4 [&:nth-child(odd)]:border-r [&:nth-child(odd)]:border-slate-100 [&:nth-child(n+3)]:border-t [&:nth-child(n+3)]:border-slate-100 sm:justify-center sm:gap-4 sm:px-6 sm:py-5 lg:[&:nth-child(odd)]:border-r-0 lg:[&:nth-child(n+3)]:border-t-0"
                                >
                                    <Icon
                                        className="size-7 shrink-0 stroke-[1.75] sm:size-8"
                                        style={{ color: iconColor }}
                                    />
                                    <div className="min-w-0">
                                        <div className="text-xl leading-none font-extrabold tracking-tight text-[#072536] sm:text-[1.7rem]">
                                            {stat.value}
                                        </div>
                                        <div className="mt-1 text-[10px] font-bold tracking-[0.12em] text-slate-500 uppercase sm:mt-1.5 sm:text-[11px] sm:tracking-[0.14em]">
                                            {statLabel(stat, language)}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 2. Institutional Heritage Card + 01 / 02 / 03 Highlights */}
            <section className="grid items-stretch gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                {/* Left Dark Teal-Navy Heritage Card */}
                <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#072e3f] p-6 text-white shadow-[0_20px_48px_-24px_rgba(7,37,54,0.55)] sm:p-8 lg:p-9">
                    <img
                        src={campusHeroImg}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/4 object-cover opacity-55"
                    />
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(95deg, rgba(6, 35, 50, 0.96) 0%, rgba(7, 46, 63, 0.88) 50%, rgba(15, 118, 110, 0.28) 100%)',
                        }}
                        aria-hidden="true"
                    />

                    <div className="relative z-10 max-w-lg">
                        <div className="ocean-badge-label inline-flex items-center gap-2 rounded-full border border-amber-400/60 bg-[#062332]/60 px-3.5 py-1 tracking-[0.16em] text-white uppercase backdrop-blur-sm">
                            <Landmark className="size-3.5 text-amber-400" />
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Institutional Heritage',
                                    'संस्थागत विरासत',
                                )}
                            </span>
                        </div>

                        <h2 className="heritage-title mt-4 text-white">
                            {schoolName(school, language)}
                        </h2>

                        <div className="mt-3 h-0.5 w-24 rounded-full bg-amber-400/85" />

                        <p
                            className={
                                language === 'hi'
                                    ? 'hindi-content mt-4 text-white/85'
                                    : 'card-description mt-4 text-white/85'
                            }
                        >
                            {schoolOverview(school, language)}
                        </p>
                    </div>

                    <div className="relative z-10 mt-7 flex flex-col items-start gap-4 border-t border-white/15 pt-5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white">
                                <UserCheck className="size-4" />
                            </span>
                            <div>
                                <div className="ocean-principal-label tracking-[0.14em] text-amber-300 uppercase">
                                    {translateWebsiteText(
                                        language,
                                        'Principal',
                                        'प्रधानाचार्य',
                                    )}
                                </div>
                                <div className="ocean-principal-name text-white">
                                    {schoolPrincipal(school, language)}
                                </div>
                            </div>
                        </div>

                        <Link
                            href={aboutHref}
                            className="ocean-btn-text inline-flex items-center gap-1.5 text-amber-300 no-underline transition hover:text-amber-200 sm:border-l sm:border-white/20 sm:pl-6"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Read full story',
                                    'पूरा परिचय पढ़ें',
                                )}
                            </span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    {/* Bottom-Right Diagonal Gold/Teal Ribbon */}
                    <svg
                        viewBox="0 0 240 60"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                        className="pointer-events-none absolute right-0 bottom-0 h-14 w-56"
                    >
                        <path d="M40 60L240 10V60H40Z" fill="#0b4f5e" />
                        <path
                            d="M40 60L240 10"
                            stroke="#f59e0b"
                            strokeWidth="2.5"
                        />
                    </svg>
                </div>

                {/* Right Stacked 01 / 02 / 03 Highlight Cards */}
                <div className="flex flex-col justify-between gap-4">
                    {highlights.slice(0, 3).map((item, idx) => {
                        const meta =
                            HIGHLIGHT_META[idx % HIGHLIGHT_META.length];
                        const Icon = meta.icon;

                        return (
                            <div
                                key={`${idx}-${item}`}
                                className="relative flex flex-1 items-center gap-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_10px_28px_-18px_rgba(7,37,54,0.16)] transition hover:-translate-y-0.5 hover:shadow-md sm:gap-4 sm:px-5 sm:py-4"
                            >
                                <span
                                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-11"
                                    style={{
                                        backgroundColor: meta.bg,
                                        color: meta.color,
                                    }}
                                >
                                    <Icon className="size-5" />
                                </span>

                                <div className="border-r border-slate-200 pr-3 text-lg font-extrabold text-[#072536] tabular-nums sm:pr-4 sm:text-xl">
                                    0{idx + 1}
                                </div>

                                <p className="feature-description relative z-10 text-slate-700">
                                    {item}
                                </p>

                                <span
                                    className="pointer-events-none absolute right-0 bottom-0 h-10 w-14 rounded-tl-[2rem] opacity-70"
                                    style={{ backgroundColor: meta.corner }}
                                    aria-hidden="true"
                                />
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 3. Academic Pathways */}
            {sections.programs.length > 0 && (
                <section>
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <div className="ocean-badge-label flex items-center gap-2.5 tracking-[0.18em] text-[#072536] uppercase">
                                <BookOpen className="size-4 text-[#0f766e]" />
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Academics',
                                        'शैक्षणिक',
                                    )}
                                </span>
                                <span className="h-px w-16 bg-gradient-to-r from-amber-400 to-transparent" />
                            </div>
                            <h2 className="section-title mt-2 text-[#072536]">
                                {translateWebsiteText(
                                    language,
                                    'Academic Pathways',
                                    'शैक्षणिक धाराएं एवं पाठ्यक्रम',
                                )}
                            </h2>
                        </div>

                        <Link
                            href={academicsHref}
                            className="ocean-btn-text inline-flex w-fit items-center gap-2 rounded-full border border-amber-400/70 bg-[#073b4c] px-5 py-2.5 text-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:bg-[#094a5e]"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Explore curriculum',
                                    'पाठ्यक्रम देखें',
                                )}
                            </span>
                            <ArrowRight className="size-4 text-amber-300" />
                        </Link>
                    </div>

                    <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {sections.programs.slice(0, 3).map((program, idx) => {
                            const isAmber = idx === 1;
                            const topColor = isAmber ? '#f59e0b' : '#0f766e';
                            const tintBg = isAmber ? '#fef3c7' : '#e6f7f5';
                            const Icon =
                                PROGRAM_ICONS[idx % PROGRAM_ICONS.length];

                            return (
                                <div
                                    key={program.title_en || idx}
                                    className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_14px_34px_-20px_rgba(7,37,54,0.18)] transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <div
                                        className="h-1.5 w-full"
                                        style={{ backgroundColor: topColor }}
                                    />
                                    <div className="flex items-start justify-between gap-4 p-6">
                                        <div className="min-w-0">
                                            <span
                                                className="inline-flex size-9 items-center justify-center rounded-lg"
                                                style={{
                                                    backgroundColor: tintBg,
                                                    color: topColor,
                                                }}
                                            >
                                                <BookOpen className="size-4" />
                                            </span>
                                            <h3 className="card-title mt-3.5 text-[#072536]">
                                                {programTitle(
                                                    program,
                                                    language,
                                                )}
                                            </h3>
                                            <p className="card-description mt-2 text-slate-600">
                                                {programDescription(
                                                    program,
                                                    language,
                                                )}
                                            </p>
                                        </div>

                                        <div
                                            className="hidden size-20 shrink-0 items-center justify-center rounded-2xl sm:flex"
                                            style={{ backgroundColor: tintBg }}
                                            aria-hidden="true"
                                        >
                                            <Icon
                                                className="size-10 stroke-[1.6]"
                                                style={{ color: topColor }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 4. Campus Facilities + Admissions Roadmap */}
            <section className="grid gap-6 lg:grid-cols-2">
                {sections.facilities.length > 0 && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(7,37,54,0.16)] sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                <Layers className="size-5 shrink-0 text-[#0f766e]" />
                                <h2 className="sub-section-title text-[#072536]">
                                    {translateWebsiteText(
                                        language,
                                        'Campus Facilities',
                                        'कैंपस सुविधाएं',
                                    )}
                                </h2>
                                <span className="hidden h-px flex-1 bg-gradient-to-r from-amber-400/70 to-transparent sm:block" />
                            </div>
                            <Link
                                href={facilitiesHref}
                                className="ocean-badge-label inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e6f7f5] px-3.5 py-1.5 tracking-wider text-[#0f766e] uppercase no-underline transition hover:bg-[#ccf0eb]"
                            >
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'View all',
                                        'सभी देखें',
                                    )}
                                </span>
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </div>

                        <div className="mt-6 space-y-4">
                            {sections.facilities
                                .slice(0, 3)
                                .map((facility, idx) => {
                                    const Icon =
                                        FACILITY_ICONS[
                                            idx % FACILITY_ICONS.length
                                        ];
                                    const fallbackThumb =
                                        idx === 0
                                            ? libraryStudyImg
                                            : idx === 1
                                              ? academicsClassroomImg
                                              : campusHeroImg;

                                    return (
                                        <div
                                            key={facility.title_en || idx}
                                            className="flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-slate-100 bg-[#f8fbfc] px-4 transition hover:border-slate-200 hover:bg-white hover:shadow-xs sm:pr-0 sm:pl-4"
                                        >
                                            <div className="flex min-w-0 items-start gap-3.5 py-4">
                                                <span
                                                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-white"
                                                    style={{
                                                        backgroundColor:
                                                            palette.primary,
                                                    }}
                                                >
                                                    <Icon className="size-5" />
                                                </span>
                                                <div className="min-w-0">
                                                    <h3 className="compact-card-title text-[#072536]">
                                                        {facilityTitle(
                                                            facility,
                                                            language,
                                                        ) || facility.title}
                                                    </h3>
                                                    <p className="compact-card-description mt-1 line-clamp-3 text-slate-600">
                                                        {facilityShortDescription(
                                                            facility,
                                                            language,
                                                        ) ||
                                                            facility.short_description}
                                                    </p>
                                                </div>
                                            </div>

                                            <img
                                                src={
                                                    facility.image_url ||
                                                    fallbackThumb
                                                }
                                                alt={
                                                    facilityTitle(
                                                        facility,
                                                        language,
                                                    ) || facility.title
                                                }
                                                className="hidden h-24 w-32 shrink-0 rounded-l-[1.75rem] object-cover sm:block"
                                            />
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                )}

                {sections.admission_steps.length > 0 && (
                    <div className="relative overflow-hidden rounded-3xl bg-[#072e3f] p-5 text-white shadow-[0_20px_48px_-24px_rgba(7,37,54,0.55)] sm:p-8">
                        {/* Top-Right & Bottom-Right Gold Wave Accents */}
                        <svg
                            viewBox="0 0 320 90"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 right-0 h-20 w-72 opacity-80"
                        >
                            <path
                                d="M40 0C120 55 210 20 320 45V0H40Z"
                                fill="#0c4d5e"
                            />
                            <path
                                d="M40 0C120 55 210 20 320 45"
                                stroke="#f59e0b"
                                strokeWidth="2.5"
                            />
                        </svg>

                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <GraduationCap className="size-6 shrink-0 text-amber-400" />
                                <h2 className="sub-section-title text-white">
                                    {translateWebsiteText(
                                        language,
                                        'Admissions Roadmap',
                                        'प्रवेश प्रक्रिया',
                                    )}
                                </h2>
                            </div>
                            <Link
                                href={admissionsHref}
                                className="ocean-badge-label inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/65 bg-[#062332]/60 px-3.5 py-1.5 tracking-wider text-amber-300 uppercase no-underline transition hover:bg-[#062332]"
                            >
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Details',
                                        'विवरण',
                                    )}
                                </span>
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </div>

                        <p className="compact-card-description relative z-10 mt-2 text-white/80">
                            {schoolAdmissionNote(school, language)}
                        </p>

                        <div className="relative z-10 mt-6 space-y-3">
                            {/* Vertical Dotted Timeline Line */}
                            <div
                                className="pointer-events-none absolute top-5 bottom-5 left-4 border-l-2 border-dashed border-amber-400/55"
                                aria-hidden="true"
                            />

                            {sections.admission_steps
                                .slice(0, 4)
                                .map((step, idx) => {
                                    const Icon =
                                        STEP_ICONS[idx % STEP_ICONS.length];

                                    return (
                                        <div
                                            key={step.title_en || idx}
                                            className="relative flex items-center gap-2.5 sm:gap-3.5"
                                        >
                                            <span
                                                className="relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-[#072e3f] text-xs font-extrabold text-slate-950 shadow-sm"
                                                style={{
                                                    backgroundColor:
                                                        palette.secondary,
                                                }}
                                            >
                                                0{idx + 1}
                                            </span>
                                            <div className="flex flex-1 items-start gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-3.5 py-3 backdrop-blur-sm sm:px-4">
                                                <Icon className="mt-1 size-5 shrink-0 text-white/75" />
                                                <div className="min-w-0">
                                                    <h3 className="compact-card-title text-white">
                                                        {stepTitle(
                                                            step,
                                                            language,
                                                        ) || step.title}
                                                    </h3>
                                                    <p className="compact-card-description mt-0.5 text-white/75">
                                                        {stepDescription(
                                                            step,
                                                            language,
                                                        ) || step.description}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                )}
            </section>

            {/* 5. Latest Campus News */}
            {sections.blog_posts.length > 0 && (
                <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(7,37,54,0.16)] sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            <FileText className="size-5 shrink-0 text-[#0f766e]" />
                            <h2 className="sub-section-title text-[#072536]">
                                {translateWebsiteText(
                                    language,
                                    'Latest Campus News',
                                    'ताज़ा कैंपस समाचार',
                                )}
                            </h2>
                            <span className="hidden h-px flex-1 bg-gradient-to-r from-amber-400/70 to-transparent sm:block" />
                        </div>
                        <Link
                            href={blogsHref}
                            className="ocean-badge-label inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e6f7f5] px-3.5 py-1.5 tracking-wider text-[#0f766e] uppercase no-underline transition hover:bg-[#ccf0eb]"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'All posts',
                                    'सभी लेख',
                                )}
                            </span>
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {sections.blog_posts.slice(0, 3).map((post, idx) => {
                            const accent =
                                NEWS_ACCENTS[idx % NEWS_ACCENTS.length];
                            const fallbackImg =
                                NEWS_FALLBACK_IMAGES[
                                    idx % NEWS_FALLBACK_IMAGES.length
                                ];

                            return (
                                <Link
                                    key={post.slug}
                                    href={`/blogs/${post.slug}`}
                                    className="group relative flex items-stretch gap-3.5 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#fbfdfe] p-4 no-underline transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-md"
                                >
                                    <span
                                        className="absolute inset-y-2 left-0 w-1 rounded-r-full"
                                        style={{ backgroundColor: accent.bar }}
                                        aria-hidden="true"
                                    />
                                    <img
                                        src={post.image || fallbackImg}
                                        alt={post.title}
                                        className="ml-1.5 h-20 w-20 shrink-0 rounded-xl object-cover sm:h-24 sm:w-24"
                                    />
                                    <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                                <span
                                                    className="ocean-badge-label rounded-full px-2.5 py-0.5"
                                                    style={{
                                                        backgroundColor:
                                                            accent.pillBg,
                                                        color: accent.pillText,
                                                    }}
                                                >
                                                    {post.category}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-slate-400">
                                                    <CalendarDays className="size-3.5" />
                                                    {post.date}
                                                </span>
                                            </div>
                                            <h3 className="compact-card-title mt-2 line-clamp-2 text-[#072536]">
                                                {language === 'hi' &&
                                                post.title_hi
                                                    ? post.title_hi
                                                    : post.title}
                                            </h3>
                                        </div>

                                        <div
                                            className="ocean-badge-label mt-2.5 inline-flex items-center gap-1"
                                            style={{ color: palette.primary }}
                                        >
                                            <span>
                                                {translateWebsiteText(
                                                    language,
                                                    'Read More',
                                                    'और पढ़ें',
                                                )}
                                            </span>
                                            <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 6. Gallery Highlights (kept intact if gallery items exist) */}
            {sections.gallery_events && sections.gallery_events.length > 0 && (
                <section>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div
                                className="ocean-badge-label tracking-[0.2em] uppercase"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(
                                    language,
                                    'Gallery',
                                    'गैलरी',
                                )}
                            </div>
                            <h2 className="section-title mt-1.5 text-[#072536]">
                                {translateWebsiteText(
                                    language,
                                    'Moments from Campus Life',
                                    'कैंपस जीवन की झलकियां',
                                )}
                            </h2>
                        </div>
                        <Link
                            href={galleryHref}
                            className="ocean-badge-label inline-flex items-center gap-1 uppercase no-underline"
                            style={{ color: palette.primary }}
                        >
                            {translateWebsiteText(
                                language,
                                'Open gallery',
                                'गैलरी खोलें',
                            )}
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {sections.gallery_events
                            .slice(0, 4)
                            .map((event: any) => (
                                <Link
                                    key={event.slug}
                                    href={event.show_url}
                                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white no-underline shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                                >
                                    {event.cover_image_url ? (
                                        <img
                                            src={event.cover_image_url}
                                            alt={event.title}
                                            className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div
                                            className="flex h-44 items-center justify-center text-white"
                                            style={{
                                                backgroundColor: palette.ink,
                                            }}
                                        >
                                            <ImageIcon className="size-8 text-amber-300" />
                                        </div>
                                    )}
                                    <div className="p-4">
                                        <h3 className="compact-card-title line-clamp-1 text-[#072536]">
                                            {event.title}
                                        </h3>
                                        {event.event_date && (
                                            <div className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
                                                <CalendarDays className="size-3.5" />
                                                {event.event_date}
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            ))}
                    </div>
                </section>
            )}

            {/* 7. School Portal CTA Banner */}
            <section className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl bg-[#073b4c] px-6 py-6 text-white shadow-[0_18px_42px_-20px_rgba(7,37,54,0.55)] sm:flex-row sm:items-center sm:px-8">
                <div className="relative z-10 flex items-center gap-4">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-amber-300">
                        <Laptop className="size-6" />
                    </span>
                    <div className="border-l border-white/15 pl-4">
                        <div className="ocean-badge-label tracking-[0.2em] text-amber-300 uppercase">
                            {translateWebsiteText(
                                language,
                                'School Portal',
                                'स्कूल पोर्टल',
                            )}
                        </div>
                        <h3 className="compact-card-title mt-0.5 text-white">
                            {translateWebsiteText(
                                language,
                                'Connected Academics, Attendance & Results',
                                'जुड़े हुए शैक्षणिक, उपस्थिति और परीक्षा परिणाम',
                            )}
                        </h3>
                    </div>
                </div>

                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="ocean-btn-text relative z-10 inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-[#facc15] px-6 py-3 text-[#072536] no-underline shadow-md transition hover:-translate-y-0.5 hover:bg-[#fde047]"
                >
                    <span>
                        {authenticated
                            ? translateWebsiteText(
                                  language,
                                  'Open Dashboard',
                                  'डैशबोर्ड खोलें',
                              )
                            : translateWebsiteText(
                                  language,
                                  'Sign In to Portal',
                                  'पोर्टल में लॉगिन करें',
                              )}
                    </span>
                    <ArrowRight className="size-4" />
                </Link>
            </section>
        </div>
    );
}
