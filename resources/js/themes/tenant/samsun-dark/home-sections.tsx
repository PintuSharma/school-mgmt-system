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
    Laptop,
    Layers,
    Megaphone,
    Microscope,
    Monitor,
    Sparkles,
    Trophy,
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
        <div className="space-y-12 pb-12">
            {/* 1. Samsung 4-Column Light Cards (Stats Strip) */}
            {sections.stats.length > 0 && (
                <section>
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        {sections.stats.slice(0, 4).map((stat, idx) => {
                            const Icon = STAT_ICONS[idx % STAT_ICONS.length];

                            return (
                                <div
                                    key={stat.label_en || idx}
                                    className="group flex flex-col items-center justify-between bg-[#f7f7f7] px-5 py-7 text-center transition duration-300 hover:-translate-y-1 hover:bg-[#efefef]"
                                >
                                    <div className="text-xs font-bold tracking-[0.12em] text-zinc-900 uppercase sm:text-sm">
                                        {statLabel(stat, language)}
                                    </div>
                                    <div className="my-5 inline-flex size-14 items-center justify-center rounded-2xl bg-white text-[#1428a0] shadow-xs transition duration-300 group-hover:scale-105">
                                        <Icon className="size-7 stroke-[1.75]" />
                                    </div>
                                    <div className="sd-display text-2xl font-extrabold text-black sm:text-3xl">
                                        {stat.value}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 2. Samsung "Bespoke AI" Style Full-Container Editorial Feature Banner */}
            <section
                className="relative overflow-hidden text-black"
                style={{
                    background:
                        'linear-gradient(125deg, #d7e3ef 0%, #b3c9de 48%, #83a3c2 100%)',
                }}
            >
                <img
                    src={campusHeroImg}
                    alt={schoolName(school, language)}
                    className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover opacity-35 mix-blend-multiply lg:w-3/5 lg:opacity-85 lg:mix-blend-normal"
                />
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'linear-gradient(95deg, rgba(215, 227, 239, 0.96) 0%, rgba(196, 214, 232, 0.88) 44%, rgba(131, 163, 194, 0.15) 100%)',
                    }}
                    aria-hidden="true"
                />

                <div className="relative z-10 flex min-h-[360px] flex-col justify-end px-6 py-10 sm:min-h-[420px] sm:px-12 sm:py-14">
                    <div className="max-w-xl">
                        <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#1428a0] uppercase">
                            <Sparkles className="size-4 text-[#2189ff]" />
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Institutional Heritage',
                                    'संस्थागत विरासत',
                                )}
                            </span>
                        </div>

                        <h2 className="sd-section-title mt-3 flex flex-wrap items-center gap-2.5 text-black">
                            <span>{schoolName(school, language)}</span>
                        </h2>

                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed font-medium text-zinc-800 sm:text-base">
                            {schoolOverview(school, language)}
                        </p>

                        <div className="mt-2 text-xs font-bold text-zinc-700">
                            {translateWebsiteText(
                                language,
                                'Principal',
                                'प्रधानाचार्य',
                            )}
                            : {schoolPrincipal(school, language)}
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-5">
                            <Link
                                href={aboutHref}
                                className="border-b border-black pb-0.5 text-xs font-bold text-black no-underline transition hover:opacity-70 sm:text-sm"
                            >
                                {translateWebsiteText(
                                    language,
                                    'Learn more',
                                    'अधिक जानें',
                                )}
                            </Link>
                            <Link
                                href={academicsHref}
                                className="rounded-full border border-black/80 px-5 py-1.5 text-xs font-bold text-black no-underline transition hover:bg-black hover:text-white sm:text-sm"
                            >
                                {translateWebsiteText(
                                    language,
                                    'View all',
                                    'सभी देखें',
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Key Campus Highlights (3-Column #f7f7f7 Cards) */}
            {highlights.length > 0 && (
                <section className="grid gap-4 md:grid-cols-3">
                    {highlights.slice(0, 3).map((item, idx) => {
                        const Icon =
                            HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];

                        return (
                            <div
                                key={`${idx}-${item}`}
                                className="flex items-start gap-4 bg-[#f7f7f7] p-6 transition duration-300 hover:bg-[#efefef]"
                            >
                                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#1428a0] shadow-xs">
                                    <Icon className="size-5" />
                                </span>
                                <div className="min-w-0">
                                    <div className="text-xs font-extrabold tracking-wider text-zinc-400 tabular-nums">
                                        0{idx + 1}
                                    </div>
                                    <p className="mt-1 text-sm leading-relaxed font-medium text-zinc-800">
                                        {item}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </section>
            )}

            {/* 4. Interactive Tabbed Showcase (Samsung Category Switcher + #f7f7f7 Cards) */}
            <section className="space-y-6">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <div className="text-xs font-bold tracking-[0.18em] text-[#2189ff] uppercase">
                            {translateWebsiteText(
                                language,
                                'Campus Highlights',
                                'कैंपस मुख्य आकर्षण',
                            )}
                        </div>
                        <h2 className="sd-section-title mt-1.5">
                            {translateWebsiteText(
                                language,
                                'Explore Our Ecosystem',
                                'हमारी शैक्षणिक व्यवस्था देखें',
                            )}
                        </h2>
                    </div>

                    <div className="inline-flex flex-wrap gap-1.5 rounded-full bg-[#f2f2f4] p-1">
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
                                        ? 'bg-black text-white shadow-xs'
                                        : 'text-zinc-600 hover:text-black',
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
                        className="sd-fade-up grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {sections.programs.slice(0, 3).map((program, idx) => {
                            const Icon =
                                PROGRAM_ICONS[idx % PROGRAM_ICONS.length];

                            return (
                                <div
                                    key={program.title_en || idx}
                                    className="flex flex-col justify-between bg-[#f7f7f7] p-7 transition duration-300 hover:-translate-y-1 hover:bg-[#efefef]"
                                >
                                    <div>
                                        <span className="inline-flex size-11 items-center justify-center rounded-xl bg-white text-[#1428a0] shadow-xs">
                                            <Icon className="size-5" />
                                        </span>
                                        <h3 className="sd-card-title mt-5 text-black">
                                            {programTitle(program, language)}
                                        </h3>
                                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                                            {programDescription(
                                                program,
                                                language,
                                            )}
                                        </p>
                                    </div>
                                    <div className="mt-6 flex items-center gap-4">
                                        <Link
                                            href={academicsHref}
                                            className="border-b border-black pb-0.5 text-xs font-bold text-black no-underline transition hover:opacity-70"
                                        >
                                            {translateWebsiteText(
                                                language,
                                                'Learn more',
                                                'अधिक जानें',
                                            )}
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'facilities' && (
                    <div
                        key="tab-facilities"
                        className="sd-fade-up grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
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
                                    className="group flex flex-col overflow-hidden bg-[#f7f7f7] transition duration-300 hover:-translate-y-1 hover:bg-[#efefef]"
                                >
                                    <div className="px-6 pt-6 text-center">
                                        <h3 className="sd-card-title text-black">
                                            {facilityTitle(
                                                facility,
                                                language,
                                            ) || facility.title}
                                        </h3>
                                    </div>
                                    <div className="mx-6 mt-4 overflow-hidden rounded-lg bg-white">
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
                                            className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                                        />
                                    </div>
                                    <div className="flex flex-1 flex-col justify-between p-6">
                                        <p className="line-clamp-3 text-sm leading-relaxed text-zinc-600">
                                            <Icon className="mr-1.5 inline size-4 text-[#1428a0]" />
                                            {facilityShortDescription(
                                                facility,
                                                language,
                                            ) || facility.short_description}
                                        </p>
                                        <Link
                                            href={facilitiesHref}
                                            className="mt-4 inline-flex w-fit items-center gap-1 border-b border-black pb-0.5 text-xs font-bold text-black no-underline transition hover:opacity-70"
                                        >
                                            <span>
                                                {translateWebsiteText(
                                                    language,
                                                    'Learn more',
                                                    'अधिक जानें',
                                                )}
                                            </span>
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
                        className="sd-fade-up grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                    >
                        {sections.admission_steps
                            .slice(0, 4)
                            .map((step, idx) => {
                                const Icon =
                                    STEP_ICONS[idx % STEP_ICONS.length];

                                return (
                                    <div
                                        key={step.title_en || idx}
                                        className="flex flex-col justify-between bg-[#f7f7f7] p-6 transition duration-300 hover:-translate-y-1 hover:bg-[#efefef]"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-white text-[#1428a0] shadow-xs">
                                                    <Icon className="size-5" />
                                                </span>
                                                <span className="text-lg font-extrabold text-zinc-400 tabular-nums">
                                                    0{idx + 1}
                                                </span>
                                            </div>
                                            <h3 className="sd-card-title mt-5 text-black">
                                                {stepTitle(step, language) ||
                                                    step.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                                                {stepDescription(
                                                    step,
                                                    language,
                                                ) || step.description}
                                            </p>
                                        </div>
                                        <Link
                                            href={admissionsHref}
                                            className="mt-5 inline-flex w-fit border-b border-black pb-0.5 text-xs font-bold text-black no-underline transition hover:opacity-70"
                                        >
                                            {translateWebsiteText(
                                                language,
                                                'Learn more',
                                                'अधिक जानें',
                                            )}
                                        </Link>
                                    </div>
                                );
                            })}
                    </div>
                )}
            </section>

            {/* 5. Admissions Roadmap + Latest Campus News (Samsung Split Panels) */}
            <section className="grid gap-6 lg:grid-cols-2">
                {sections.admission_steps.length > 0 && (
                    <div className="bg-[#f7f7f7] p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div className="text-xs font-bold tracking-[0.18em] text-[#2189ff] uppercase">
                                    {translateWebsiteText(
                                        language,
                                        'Admissions',
                                        'प्रवेश',
                                    )}
                                </div>
                                <h2 className="sd-card-title mt-1 text-black">
                                    {translateWebsiteText(
                                        language,
                                        'Admissions Roadmap',
                                        'प्रवेश प्रक्रिया',
                                    )}
                                </h2>
                            </div>
                            <Link
                                href={admissionsHref}
                                className="rounded-full border border-black/75 px-4 py-1.5 text-xs font-bold text-black no-underline transition hover:bg-black hover:text-white"
                            >
                                {translateWebsiteText(
                                    language,
                                    'View all',
                                    'सभी देखें',
                                )}
                            </Link>
                        </div>

                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                            {schoolAdmissionNote(school, language)}
                        </p>

                        <div className="mt-6 space-y-3">
                            {sections.admission_steps
                                .slice(0, 4)
                                .map((step, idx) => (
                                    <div
                                        key={step.title_en || idx}
                                        className="flex items-start gap-3.5 bg-white p-4 shadow-2xs"
                                    >
                                        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-black text-xs font-extrabold text-white">
                                            0{idx + 1}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="text-sm font-bold text-black">
                                                {stepTitle(step, language) ||
                                                    step.title}
                                            </div>
                                            <p className="mt-0.5 text-xs leading-relaxed text-zinc-600">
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
                    <div className="bg-[#f7f7f7] p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div className="text-xs font-bold tracking-[0.18em] text-[#2189ff] uppercase">
                                    {translateWebsiteText(
                                        language,
                                        'Journal',
                                        'समाचार',
                                    )}
                                </div>
                                <h2 className="sd-card-title mt-1 text-black">
                                    {translateWebsiteText(
                                        language,
                                        'Latest Campus News',
                                        'ताज़ा कैंपस समाचार',
                                    )}
                                </h2>
                            </div>
                            <Link
                                href={blogsHref}
                                className="rounded-full border border-black/75 px-4 py-1.5 text-xs font-bold text-black no-underline transition hover:bg-black hover:text-white"
                            >
                                {translateWebsiteText(
                                    language,
                                    'View all',
                                    'सभी देखें',
                                )}
                            </Link>
                        </div>

                        <div className="mt-6 space-y-4">
                            {sections.blog_posts
                                .slice(0, 3)
                                .map((post, idx) => (
                                    <Link
                                        key={post.slug}
                                        href={`/blogs/${post.slug}`}
                                        className="group flex items-center gap-4 bg-white p-3.5 no-underline shadow-2xs transition hover:shadow-sm"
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
                                            className="h-20 w-20 shrink-0 object-cover"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                                <span className="font-bold text-[#1428a0] uppercase">
                                                    {post.category}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-zinc-400">
                                                    <CalendarDays className="size-3" />
                                                    {post.date}
                                                </span>
                                            </div>
                                            <div className="mt-1 line-clamp-2 text-sm font-bold text-black group-hover:text-[#1428a0]">
                                                {language === 'hi' &&
                                                post.title_hi
                                                    ? post.title_hi
                                                    : post.title}
                                            </div>
                                        </div>
                                        <ArrowRight className="size-4 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-black" />
                                    </Link>
                                ))}
                        </div>
                    </div>
                )}
            </section>

            {/* 6. Gallery Highlights (4-Column #f7f7f7 Cards matching screenshot) */}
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
                            <h2 className="sd-section-title mt-1.5">
                                {translateWebsiteText(
                                    language,
                                    'Moments from Campus Life',
                                    'कैंपस जीवन की झलकियां',
                                )}
                            </h2>
                        </div>
                        <Link
                            href={galleryHref}
                            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-black/75 px-4 py-1.5 text-xs font-bold text-inherit no-underline transition hover:bg-black hover:text-white"
                        >
                            {translateWebsiteText(
                                language,
                                'View all',
                                'सभी देखें',
                            )}
                        </Link>
                    </div>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {sections.gallery_events
                            .slice(0, 4)
                            .map((event: any) => (
                                <Link
                                    key={event.slug}
                                    href={event.show_url}
                                    className="group flex flex-col overflow-hidden bg-[#f7f7f7] no-underline transition duration-300 hover:-translate-y-1 hover:bg-[#efefef]"
                                >
                                    <div className="px-5 pt-5 text-center">
                                        <div className="line-clamp-1 text-base font-bold text-black">
                                            {event.title}
                                        </div>
                                    </div>
                                    <div className="m-5 overflow-hidden bg-white">
                                        {event.cover_image_url ? (
                                            <img
                                                src={event.cover_image_url}
                                                alt={event.title}
                                                className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-44 items-center justify-center bg-zinc-200 text-zinc-600">
                                                <ImageIcon className="size-8" />
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            ))}
                    </div>
                </section>
            )}

            {/* 7. School Portal CTA Banner */}
            <section className="relative flex flex-col justify-between gap-6 overflow-hidden bg-black px-6 py-9 text-white sm:flex-row sm:items-center sm:px-10">
                <div className="relative z-10 flex items-center gap-4">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-[#2189ff]">
                        <Laptop className="size-6" />
                    </span>
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.2em] text-[#2189ff] uppercase">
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
                    className="relative z-10 inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-black no-underline transition hover:bg-[#2189ff] hover:text-white"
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
