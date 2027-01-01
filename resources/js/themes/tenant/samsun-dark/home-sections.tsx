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
import * as React from 'react';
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
import { cn } from '@/lib/utils';
import academicsClassroomImg from '../ocean/assets/images/academics-classroom.jpg';
import campusHeroImg from '../ocean/assets/images/campus-hero.jpg';
import headerBlogsImg from '../ocean/assets/images/header-blogs.jpg';
import headerGalleryImg from '../ocean/assets/images/header-gallery.jpg';
import libraryStudyImg from '../ocean/assets/images/library-study.jpg';
import type { TenantThemeHomeSectionsProps } from '../types';

const STAT_ICONS = [Users, GraduationCap, Trophy, Layers];
const HIGHLIGHT_ICONS = [Award, Megaphone, Laptop];
const PROGRAM_ICONS = [BookOpen, Microscope, GraduationCap];
const FACILITY_ICONS = [BookOpen, FlaskConical, Monitor];
const STEP_ICONS = [FileText, CheckCircle2, Users, Award];
const NEWS_FALLBACK_IMAGES = [
    headerBlogsImg,
    headerGalleryImg,
    academicsClassroomImg,
];

type ShowcaseTab = 'academics' | 'facilities' | 'admissions';

export default function SamsunDarkHomeSections({
    school,
    sections,
    page,
    links,
    authenticated,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const [activeTab, setActiveTab] = React.useState<ShowcaseTab>('academics');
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
        <div className="space-y-16 pb-10">
            {/* 1. Flagship Stats Strip (2x2 mobile, 4-col desktop) */}
            {sections.stats.length > 0 && (
                <section>
                    <div className="grid grid-cols-2 rounded-[24px] border border-white/10 bg-[#0d0d10] shadow-[0_24px_60px_-30px_rgba(33,137,255,0.28)] lg:grid-cols-4 lg:divide-x lg:divide-white/10">
                        {sections.stats.slice(0, 4).map((stat, idx) => {
                            const Icon = STAT_ICONS[idx % STAT_ICONS.length];

                            return (
                                <div
                                    key={stat.label_en || idx}
                                    className="flex items-center gap-3 px-4 py-5 [&:nth-child(odd)]:border-r [&:nth-child(odd)]:border-white/10 [&:nth-child(n+3)]:border-t [&:nth-child(n+3)]:border-white/10 sm:justify-center sm:gap-4 sm:px-6 sm:py-6 lg:[&:nth-child(odd)]:border-r-0 lg:[&:nth-child(n+3)]:border-t-0"
                                >
                                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl border border-[#2189ff]/30 bg-[#2189ff]/10 text-[#2189ff] sm:size-11">
                                        <Icon className="size-5" />
                                    </span>
                                    <div className="min-w-0">
                                        <div className="sd-display text-xl leading-none font-extrabold text-white sm:text-2xl">
                                            {stat.value}
                                        </div>
                                        <div className="mt-1.5 text-[10px] font-bold tracking-[0.14em] text-zinc-400 uppercase sm:text-[11px]">
                                            {statLabel(stat, language)}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 2. Institutional Heritage Bento + 01 / 02 / 03 Highlights */}
            <section className="grid items-stretch gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="sd-card-hover relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10] p-6 sm:p-8 lg:p-9">
                    <img
                        src={campusHeroImg}
                        alt=""
                        aria-hidden="true"
                        className="sd-card-img pointer-events-none absolute inset-y-0 right-0 h-full w-3/4 object-cover opacity-30"
                    />
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(95deg, rgba(10, 10, 12, 0.98) 0%, rgba(10, 10, 12, 0.85) 55%, rgba(20, 40, 160, 0.25) 100%)',
                        }}
                        aria-hidden="true"
                    />

                    <div className="relative z-10 max-w-lg">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#2189ff]/40 bg-[#2189ff]/10 px-3.5 py-1 text-xs font-bold tracking-[0.16em] text-[#60a5fa] uppercase">
                            <Landmark className="size-3.5" />
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Institutional Heritage',
                                    'संस्थागत विरासत',
                                )}
                            </span>
                        </div>

                        <h2 className="sd-section-title mt-4 text-white">
                            {schoolName(school, language)}
                        </h2>

                        <p className="sd-body mt-4 text-zinc-300">
                            {schoolOverview(school, language)}
                        </p>
                    </div>

                    <div className="relative z-10 mt-8 flex flex-col items-start gap-4 border-t border-white/10 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#2189ff]">
                                <UserCheck className="size-4" />
                            </span>
                            <div>
                                <div className="text-[11px] font-bold tracking-[0.14em] text-[#2189ff] uppercase">
                                    {translateWebsiteText(
                                        language,
                                        'Principal',
                                        'प्रधानाचार्य',
                                    )}
                                </div>
                                <div className="text-base font-bold text-white">
                                    {schoolPrincipal(school, language)}
                                </div>
                            </div>
                        </div>

                        <Link
                            href={aboutHref}
                            className="sd-underline-link inline-flex items-center gap-1.5 text-sm font-bold text-white no-underline transition hover:text-[#2189ff] sm:border-l sm:border-white/15 sm:pl-6"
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
                </div>

                <div className="flex flex-col justify-between gap-4">
                    {highlights.slice(0, 3).map((item, idx) => {
                        const Icon =
                            HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];

                        return (
                            <div
                                key={`${idx}-${item}`}
                                className="sd-card-hover flex flex-1 items-center gap-4 rounded-[22px] border border-white/10 bg-[#0d0d10] px-5 py-4"
                            >
                                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[#2189ff]/30 bg-[#2189ff]/10 text-[#2189ff]">
                                    <Icon className="size-5" />
                                </span>

                                <div className="border-r border-white/10 pr-4 text-lg font-extrabold text-zinc-500 tabular-nums">
                                    0{idx + 1}
                                </div>

                                <p className="text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                                    {item}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 3. Samsung-Style Interactive Tabbed Showcase */}
            <section className="space-y-8">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <div className="text-xs font-bold tracking-[0.2em] text-[#2189ff] uppercase">
                            {translateWebsiteText(
                                language,
                                'Campus Highlights',
                                'कैंपस मुख्य आकर्षण',
                            )}
                        </div>
                        <h2 className="sd-section-title mt-2 text-white">
                            {translateWebsiteText(
                                language,
                                'Explore Our Ecosystem',
                                'हमारी शैक्षणिक व्यवस्था देखें',
                            )}
                        </h2>
                    </div>

                    <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-[#0d0d10] p-1.5">
                        {(
                            [
                                {
                                    id: 'academics',
                                    label: translateWebsiteText(
                                        language,
                                        'Academics',
                                        'शैक्षणिक',
                                    ),
                                },
                                {
                                    id: 'facilities',
                                    label: translateWebsiteText(
                                        language,
                                        'Facilities',
                                        'सुविधाएं',
                                    ),
                                },
                                {
                                    id: 'admissions',
                                    label: translateWebsiteText(
                                        language,
                                        'Admissions',
                                        'प्रवेश',
                                    ),
                                },
                            ] as const
                        ).map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    'rounded-full px-4 py-1.5 text-xs font-bold transition duration-200 sm:text-sm',
                                    activeTab === tab.id
                                        ? 'bg-white text-black shadow-sm'
                                        : 'text-zinc-400 hover:text-white',
                                )}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {activeTab === 'academics' && (
                    <div
                        key="tab-academics"
                        className="sd-fade-up grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {sections.programs.slice(0, 3).map((program, idx) => {
                            const Icon =
                                PROGRAM_ICONS[idx % PROGRAM_ICONS.length];

                            return (
                                <div
                                    key={program.title_en || idx}
                                    className="sd-card-hover flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#0d0d10] p-7"
                                >
                                    <div>
                                        <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-[#2189ff]/30 bg-[#2189ff]/10 text-[#2189ff]">
                                            <Icon className="size-5" />
                                        </span>
                                        <h3 className="sd-card-title mt-5 text-white">
                                            {programTitle(program, language)}
                                        </h3>
                                        <p className="sd-body mt-2.5 text-zinc-400">
                                            {programDescription(
                                                program,
                                                language,
                                            )}
                                        </p>
                                    </div>
                                    <Link
                                        href={academicsHref}
                                        className="sd-underline-link mt-6 inline-flex w-fit items-center gap-1.5 text-xs font-bold tracking-wider text-[#2189ff] uppercase no-underline"
                                    >
                                        <span>
                                            {translateWebsiteText(
                                                language,
                                                'Learn more',
                                                'अधिक जानें',
                                            )}
                                        </span>
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'facilities' && (
                    <div
                        key="tab-facilities"
                        className="sd-fade-up grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {sections.facilities.slice(0, 3).map((facility, idx) => {
                            const Icon =
                                FACILITY_ICONS[idx % FACILITY_ICONS.length];
                            const fallbackThumb =
                                idx === 0
                                    ? libraryStudyImg
                                    : idx === 1
                                      ? academicsClassroomImg
                                      : campusHeroImg;

                            return (
                                <div
                                    key={facility.title_en || idx}
                                    className="sd-card-hover flex flex-col overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10]"
                                >
                                    <div className="overflow-hidden">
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
                                            className="sd-card-img h-44 w-full object-cover"
                                        />
                                    </div>
                                    <div className="flex flex-1 flex-col justify-between p-6">
                                        <div>
                                            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#2189ff] uppercase">
                                                <Icon className="size-4" />
                                                <span>
                                                    {facility.category ||
                                                        'Campus'}
                                                </span>
                                            </div>
                                            <h3 className="sd-card-title mt-2.5 text-white">
                                                {facilityTitle(
                                                    facility,
                                                    language,
                                                ) || facility.title}
                                            </h3>
                                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-400">
                                                {facilityShortDescription(
                                                    facility,
                                                    language,
                                                ) || facility.short_description}
                                            </p>
                                        </div>
                                        <Link
                                            href={facilitiesHref}
                                            className="sd-underline-link mt-5 inline-flex w-fit items-center gap-1.5 text-xs font-bold tracking-wider text-white uppercase no-underline"
                                        >
                                            <span>
                                                {translateWebsiteText(
                                                    language,
                                                    'View facility',
                                                    'सुविधा देखें',
                                                )}
                                            </span>
                                            <ArrowRight className="size-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'admissions' && (
                    <div
                        key="tab-admissions"
                        className="sd-fade-up grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
                    >
                        {sections.admission_steps
                            .slice(0, 4)
                            .map((step, idx) => {
                                const Icon =
                                    STEP_ICONS[idx % STEP_ICONS.length];

                                return (
                                    <div
                                        key={step.title_en || idx}
                                        className="sd-card-hover flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#0d0d10] p-6"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <span className="inline-flex size-10 items-center justify-center rounded-2xl border border-[#2189ff]/30 bg-[#2189ff]/10 text-[#2189ff]">
                                                    <Icon className="size-5" />
                                                </span>
                                                <span className="text-lg font-extrabold text-zinc-600 tabular-nums">
                                                    0{idx + 1}
                                                </span>
                                            </div>
                                            <h3 className="sd-card-title mt-5 text-white">
                                                {stepTitle(step, language) ||
                                                    step.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                                                {stepDescription(
                                                    step,
                                                    language,
                                                ) || step.description}
                                            </p>
                                        </div>
                                        <Link
                                            href={admissionsHref}
                                            className="sd-underline-link mt-5 inline-flex w-fit items-center gap-1.5 text-xs font-bold tracking-wider text-[#2189ff] uppercase no-underline"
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
                                );
                            })}
                    </div>
                )}
            </section>

            {/* 4. Admissions Roadmap + Latest Campus News Bento */}
            <section className="grid gap-6 lg:grid-cols-2">
                {sections.admission_steps.length > 0 && (
                    <div className="rounded-[24px] border border-white/10 bg-[#0d0d10] p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div className="text-xs font-bold tracking-[0.18em] text-[#2189ff] uppercase">
                                    {translateWebsiteText(
                                        language,
                                        'Admissions',
                                        'प्रवेश',
                                    )}
                                </div>
                                <h2 className="sd-card-title mt-1 text-white">
                                    {translateWebsiteText(
                                        language,
                                        'Admissions Roadmap',
                                        'प्रवेश प्रक्रिया',
                                    )}
                                </h2>
                            </div>
                            <Link
                                href={admissionsHref}
                                className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-bold text-white no-underline transition hover:bg-white hover:text-black"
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

                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                            {schoolAdmissionNote(school, language)}
                        </p>

                        <div className="mt-6 space-y-3">
                            {sections.admission_steps
                                .slice(0, 4)
                                .map((step, idx) => (
                                    <div
                                        key={step.title_en || idx}
                                        className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-black/50 p-4 transition hover:border-[#2189ff]/40"
                                    >
                                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#2189ff] text-xs font-extrabold text-white">
                                            0{idx + 1}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="text-sm font-bold text-white">
                                                {stepTitle(step, language) ||
                                                    step.title}
                                            </div>
                                            <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                                                {stepDescription(
                                                    step,
                                                    language,
                                                ) || step.description}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}

                {sections.blog_posts.length > 0 && (
                    <div className="rounded-[24px] border border-white/10 bg-[#0d0d10] p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div className="text-xs font-bold tracking-[0.18em] text-[#2189ff] uppercase">
                                    {translateWebsiteText(
                                        language,
                                        'Journal',
                                        'समाचार',
                                    )}
                                </div>
                                <h2 className="sd-card-title mt-1 text-white">
                                    {translateWebsiteText(
                                        language,
                                        'Latest Campus News',
                                        'ताज़ा कैंपस समाचार',
                                    )}
                                </h2>
                            </div>
                            <Link
                                href={blogsHref}
                                className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-bold text-white no-underline transition hover:bg-white hover:text-black"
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

                        <div className="mt-6 space-y-4">
                            {sections.blog_posts
                                .slice(0, 3)
                                .map((post, idx) => (
                                    <Link
                                        key={post.slug}
                                        href={`/blogs/${post.slug}`}
                                        className="sd-card-hover group flex items-center gap-4 rounded-2xl border border-white/10 bg-black/50 p-3.5 no-underline"
                                    >
                                        <img
                                            src={
                                                post.image ||
                                                NEWS_FALLBACK_IMAGES[
                                                    idx %
                                                        NEWS_FALLBACK_IMAGES.length
                                                ]
                                            }
                                            alt={post.title}
                                            className="sd-card-img h-20 w-20 shrink-0 rounded-xl object-cover"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                                <span className="rounded-full bg-[#2189ff]/15 px-2.5 py-0.5 font-bold text-[#60a5fa]">
                                                    {post.category}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-zinc-500">
                                                    <CalendarDays className="size-3" />
                                                    {post.date}
                                                </span>
                                            </div>
                                            <div className="mt-1.5 line-clamp-2 text-sm font-bold text-white group-hover:text-[#60a5fa]">
                                                {language === 'hi' &&
                                                post.title_hi
                                                    ? post.title_hi
                                                    : post.title}
                                            </div>
                                        </div>
                                        <ArrowRight className="size-4 shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
                                    </Link>
                                ))}
                        </div>
                    </div>
                )}
            </section>

            {/* 5. Gallery Highlights */}
            {sections.gallery_events && sections.gallery_events.length > 0 && (
                <section>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="text-xs font-bold tracking-[0.2em] text-[#2189ff] uppercase">
                                {translateWebsiteText(
                                    language,
                                    'Gallery',
                                    'गैलरी',
                                )}
                            </div>
                            <h2 className="sd-section-title mt-1.5 text-white">
                                {translateWebsiteText(
                                    language,
                                    'Moments from Campus Life',
                                    'कैंपस जीवन की झलकियां',
                                )}
                            </h2>
                        </div>
                        <Link
                            href={galleryHref}
                            className="sd-underline-link inline-flex w-fit items-center gap-1.5 text-xs font-bold tracking-wider text-white uppercase no-underline"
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
                                    className="sd-card-hover group overflow-hidden rounded-[22px] border border-white/10 bg-[#0d0d10] no-underline"
                                >
                                    {event.cover_image_url ? (
                                        <div className="overflow-hidden">
                                            <img
                                                src={event.cover_image_url}
                                                alt={event.title}
                                                className="sd-card-img h-44 w-full object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <div className="flex h-44 items-center justify-center bg-black text-[#2189ff]">
                                            <ImageIcon className="size-8" />
                                        </div>
                                    )}
                                    <div className="p-4">
                                        <div className="line-clamp-1 font-bold text-white">
                                            {event.title}
                                        </div>
                                        {event.event_date && (
                                            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-400">
                                                <CalendarDays className="size-3" />
                                                {event.event_date}
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            ))}
                    </div>
                </section>
            )}

            {/* 6. Flagship Portal CTA Banner */}
            <section
                className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-[24px] border border-white/15 px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10"
                style={{
                    background:
                        'linear-gradient(125deg, #09090b 0%, #1428a0 65%, #2189ff 100%)',
                }}
            >
                <div className="relative z-10 flex items-center gap-4">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-black/30 text-white backdrop-blur-md">
                        <Laptop className="size-6" />
                    </span>
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.2em] text-blue-200 uppercase">
                            {translateWebsiteText(
                                language,
                                'School Portal',
                                'स्कूल पोर्टल',
                            )}
                        </div>
                        <h3 className="sd-card-title mt-0.5 text-white">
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
                    className="relative z-10 inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-black no-underline shadow-lg transition hover:-translate-y-0.5 hover:bg-black hover:text-white"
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
