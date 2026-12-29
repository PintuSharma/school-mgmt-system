import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Building2,
    CalendarDays,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Cpu,
    ImageIcon,
    Palette,
    Sparkles,
    Trophy,
} from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    programDescription,
    programTitle,
    schoolAdmissionNote,
    schoolHighlights,
    schoolName,
    schoolOverview,
    statLabel,
} from '@/components/school/website-localized';
import { cn } from '@/lib/utils';
import type { TenantThemeHomeSectionsProps } from '../types';
import { CrestThemeHomeTestimonialsSection } from './home-testimonials';
import manifest from './theme.json';

const palette = manifest.palette;

export default function CrestThemeHomeSections({
    school,
    sections,
    page,
    links,
    authenticated,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const highlights = schoolHighlights(sections, language);
    const [activeFacilityIdx, setActiveFacilityIdx] = React.useState(0);
    const [blogOffset, setBlogOffset] = React.useState(0);
    const [openFaqIdx, setOpenFaqIdx] = React.useState<number>(0);

    const pageNav = Array.isArray(page?.nav) ? page.nav : [];
    const aboutHref =
        pageNav.find((i) => i.key === 'About Us')?.href ?? '/about-us';
    const admissionsHref =
        pageNav.find((i) => i.key === 'Admissions')?.href ?? '/admissions';
    const academicsHref =
        pageNav.find((i) => i.key === 'Academics')?.href ?? '/academics';
    const facilitiesHref =
        pageNav.find((i) => i.key === 'Facilities')?.href ?? '/facilities';
    const blogsHref = pageNav.find((i) => i.key === 'Blogs')?.href ?? '/blogs';
    const galleryHref =
        pageNav.find((i) => i.key === 'Gallery')?.href ?? '/gallery';
    const contactHref =
        pageNav.find((i) => i.key === 'Contact')?.href ?? '/contact';

    const activeFacility = sections.facilities[activeFacilityIdx] ?? null;

    const faqs = [
        {
            q: translateWebsiteText(
                language,
                `What curriculum does ${schoolName(school, language)} follow?`,
                `${schoolName(school, language)} किस पाठ्यक्रम का पालन करता है?`,
            ),
            a: schoolOverview(school, language),
        },
        {
            q: translateWebsiteText(
                language,
                'How can parents apply for admission?',
                'अभिभावक प्रवेश के लिए आवेदन कैसे कर सकते हैं?',
            ),
            a: schoolAdmissionNote(school, language),
        },
        {
            q: translateWebsiteText(
                language,
                'Can families schedule a campus tour before applying?',
                'क्या परिवार आवेदन से पहले कैंपस विज़िट कर सकते हैं?',
            ),
            a: translateWebsiteText(
                language,
                'Yes. You can visit our campus during working hours or contact the admissions desk for a guided tour.',
                'हाँ, आप कार्य समय के दौरान कैंपस का भ्रमण कर सकते हैं या प्रवेश डेस्क से संपर्क कर सकते हैं।',
            ),
        },
    ];

    const pillarCards = [
        {
            title: translateWebsiteText(
                language,
                'Creative Expression',
                'रचनात्मक अभिव्यक्ति',
            ),
            desc:
                highlights[0] ||
                translateWebsiteText(
                    language,
                    'Students are encouraged to express their ideas through art, craft, storytelling and creative activities that build imagination and confidence.',
                    'छात्रों को कला, शिल्प, कहानी और रचनात्मक गतिविधियों के माध्यम से अपने विचार व्यक्त करने के लिए प्रोत्साहित किया जाता है।',
                ),
            image: sections.facilities[0]?.image_url ?? null,
            href: facilitiesHref,
        },
        {
            title: translateWebsiteText(
                language,
                'Leadership & Responsibility',
                'नेतृत्व एवं जिम्मेदारी',
            ),
            desc:
                highlights[1] ||
                translateWebsiteText(
                    language,
                    'Age-appropriate opportunities help students develop leadership, teamwork and responsibility while learning to take initiative.',
                    'आयु-उपयुक्त अवसर छात्रों में नेतृत्व, टीमवर्क और जिम्मेदारी की भावना विकसित करने में मदद करते हैं।',
                ),
            image: sections.facilities[1]?.image_url ?? null,
            href: aboutHref,
        },
        {
            title: translateWebsiteText(
                language,
                'Values & Character Building',
                'मूल्य एवं चरित्र निर्माण',
            ),
            desc:
                highlights[2] ||
                translateWebsiteText(
                    language,
                    'Everyday learning experiences help children develop kindness, respect, discipline and empathy, creating a strong foundation.',
                    'दैनिक शिक्षण अनुभव बच्चों में दयालुता, सम्मान, अनुशासन और सहानुभूति की मजबूत नींव रखते हैं।',
                ),
            image: sections.facilities[2]?.image_url ?? null,
            href: academicsHref,
        },
    ];

    return (
        <div className="space-y-16">
            {/* 1. School Life Strip (Premium Showcase Cards) */}
            <section className="py-2">
                <div className="text-center">
                    <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] uppercase"
                        style={{
                            backgroundColor: palette.accent,
                            color: palette.primary,
                        }}
                    >
                        {translateWebsiteText(language, 'SCHOOL LIFE', 'विद्यालय जीवन')}
                    </span>
                    <h2
                        className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl"
                        style={{ color: palette.secondary }}
                    >
                        {translateWebsiteText(
                            language,
                            'Unforgettable Learning Experiences',
                            'अविस्मरणीय शिक्षण अनुभव',
                        )}
                    </h2>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    {[
                        {
                            icon: Palette,
                            bg: '#ffede5',
                            color: '#ec6221',
                            label: translateWebsiteText(
                                language,
                                'Performing Arts',
                                'प्रदर्शन कला',
                            ),
                            sub: translateWebsiteText(
                                language,
                                'Music & Dance',
                                'संगीत और नृत्य',
                            ),
                        },
                        {
                            icon: CalendarDays,
                            bg: '#eef2ff',
                            color: '#2e4880',
                            label: translateWebsiteText(
                                language,
                                'School Events',
                                'स्कूल कार्यक्रम',
                            ),
                            sub: translateWebsiteText(
                                language,
                                'Annual Days',
                                'वार्षिक उत्सव',
                            ),
                        },
                        {
                            icon: BookOpen,
                            bg: '#fef3c7',
                            color: '#d97706',
                            label: translateWebsiteText(
                                language,
                                'Engaging Classrooms',
                                'रोचक कक्षाएं',
                            ),
                            sub: translateWebsiteText(
                                language,
                                'Active Learning',
                                'सक्रिय शिक्षण',
                            ),
                        },
                        {
                            icon: Sparkles,
                            bg: '#ecfeff',
                            color: '#0f766e',
                            label: translateWebsiteText(
                                language,
                                'Creative Arts',
                                'रचनात्मक कला',
                            ),
                            sub: translateWebsiteText(
                                language,
                                'Craft & Design',
                                'शिल्प और कला',
                            ),
                        },
                        {
                            icon: Cpu,
                            bg: '#f3e8ff',
                            color: '#7c3aed',
                            label: translateWebsiteText(
                                language,
                                'Innovation Labs',
                                'नवाचार लैब',
                            ),
                            sub: translateWebsiteText(
                                language,
                                'STEM & Coding',
                                'विज्ञान व कोडिंग',
                            ),
                        },
                        {
                            icon: Trophy,
                            bg: '#f0fdf4',
                            color: '#15803d',
                            label: translateWebsiteText(
                                language,
                                'Sports Excellence',
                                'खेल उत्कृष्टता',
                            ),
                            sub: translateWebsiteText(
                                language,
                                'Team Spirit',
                                'टीम भावना',
                            ),
                        },
                    ].map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.label}
                                className="crest-card-lift group relative flex flex-col items-center overflow-hidden rounded-3xl border border-slate-200/70 bg-white px-4 py-6 text-center"
                            >
                                <div
                                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                                    style={{ backgroundColor: item.color }}
                                />
                                <span
                                    className="inline-flex size-14 items-center justify-center rounded-2xl ring-4 ring-white shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3"
                                    style={{
                                        backgroundColor: item.bg,
                                        color: item.color,
                                    }}
                                >
                                    <Icon className="size-6" />
                                </span>
                                <span
                                    className="mt-4 text-xs font-extrabold sm:text-sm"
                                    style={{ color: palette.secondary }}
                                >
                                    {item.label}
                                </span>
                                <span className="mt-1 text-[11px] font-medium text-slate-500">
                                    {item.sub}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 2. Admissions Open Banner (Premium Redesign) */}
            <section
                className="relative overflow-hidden rounded-3xl px-8 py-10 text-white shadow-[0_24px_54px_-18px_rgba(46,72,128,0.45)] transition-all duration-300 hover:shadow-[0_28px_60px_-16px_rgba(236,98,33,0.42)] sm:px-12 sm:py-12"
                style={{
                    background: `linear-gradient(135deg, ${palette.secondary} 0%, #5b3b64 52%, ${palette.primary} 100%)`,
                }}
            >
                {/* Decorative background glow & dot pattern */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-15"
                    style={{
                        backgroundImage:
                            'radial-gradient(#ffffff 1px, transparent 1px)',
                        backgroundSize: '22px 22px',
                    }}
                />
                <div className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-white/10 blur-3xl" />

                <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] text-amber-200 uppercase backdrop-blur-xs">
                            <span className="size-2 animate-pulse rounded-full bg-amber-300" />
                            {translateWebsiteText(
                                language,
                                'Admissions Open',
                                'प्रवेश प्रारंभ',
                            )}
                        </span>
                        <h3 className="mt-3.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                            {schoolName(school, language)}
                        </h3>
                        <p className="mt-2.5 text-sm leading-6 text-white/90 sm:text-base">
                            {schoolAdmissionNote(school, language)}
                        </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                        <Link
                            href={admissionsHref}
                            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-50 hover:shadow-xl"
                            style={{ color: palette.secondary }}
                        >
                            {translateWebsiteText(
                                language,
                                'Enrol Now',
                                'प्रवेश लें',
                            )}
                            <ArrowRight className="size-4" />
                        </Link>
                        <Link
                            href={contactHref}
                            className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20"
                        >
                            {translateWebsiteText(
                                language,
                                'Schedule Visit',
                                'संपर्क करें',
                            )}
                        </Link>
                    </div>
                </div>
            </section>

            {/* 3. Our Programmes (Full-bleed warm cream background) */}
            {sections.programs.length > 0 && (
                <section className="relative left-1/2 -ml-[50vw] w-screen border-y border-[#eee7e1] bg-[#f6f2ef]/80 py-12 sm:py-14">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <span
                                    className="text-xs font-bold tracking-[0.2em] uppercase"
                                    style={{ color: palette.primary }}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'OUR PROGRAMMES',
                                        'हमारे कार्यक्रम',
                                    )}
                                </span>
                                <h2
                                    className="mt-2 text-2xl font-extrabold sm:text-3xl"
                                    style={{ color: palette.secondary }}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'Discover the Right Learning Journey',
                                        'सही शिक्षण यात्रा की खोज करें',
                                    )}
                                </h2>
                            </div>
                            <Link
                                href={academicsHref}
                                className="inline-flex items-center gap-1.5 text-sm font-bold transition-transform duration-200 hover:translate-x-0.5"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(language, 'Learn More', 'और जानें')}
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>

                        <div className="mt-7 grid gap-6 md:grid-cols-3">
                            {sections.programs.map((program, idx) => (
                                <div
                                    key={program.title_en}
                                    className="crest-card-lift group rounded-3xl border border-slate-100 bg-white p-7"
                                >
                                    <span
                                        className="inline-flex size-11 items-center justify-center rounded-2xl text-sm font-extrabold text-white transition-transform duration-300 group-hover:scale-110"
                                        style={{
                                            backgroundColor:
                                                idx % 2 === 0
                                                    ? palette.primary
                                                    : palette.secondary,
                                        }}
                                    >
                                        0{idx + 1}
                                    </span>
                                    <h3
                                        className="mt-5 text-xl font-bold"
                                        style={{ color: palette.secondary }}
                                    >
                                        {programTitle(program, language)}
                                    </h3>
                                    <p className="mt-2.5 text-sm leading-6 text-slate-600">
                                        {programDescription(program, language)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 4. Stats Band (Full-bleed deep navy background) */}
            {sections.stats.length > 0 && (
                <section
                    className="relative left-1/2 -ml-[50vw] w-screen py-10 sm:py-12"
                    style={{ backgroundColor: palette.secondary }}
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6">
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {sections.stats.slice(0, 4).map((stat) => (
                                <div
                                    key={stat.label_en}
                                    className="crest-card-lift rounded-2xl bg-white p-6 text-center"
                                >
                                    <div
                                        className="text-3xl font-extrabold sm:text-4xl"
                                        style={{ color: palette.primary }}
                                    >
                                        {stat.value}
                                    </div>
                                    <div
                                        className="mt-1.5 text-xs font-bold tracking-wider uppercase"
                                        style={{ color: palette.secondary }}
                                    >
                                        {statLabel(stat, language)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 5. Interactive Facilities Tabs */}
            {sections.facilities.length > 0 && (
                <section>
                    <div className="text-center">
                        <span
                            className="text-xs font-bold tracking-[0.2em] uppercase"
                            style={{ color: palette.primary }}
                        >
                            {translateWebsiteText(
                                language,
                                'CAMPUS FACILITIES',
                                'कैंपस सुविधाएं',
                            )}
                        </span>
                        <h2
                            className="mt-2 text-2xl font-extrabold sm:text-3xl"
                            style={{ color: palette.secondary }}
                        >
                            {translateWebsiteText(
                                language,
                                'Learning Paths as Unique as Your Child',
                                'आधुनिक प्रयोगशालाएं और शिक्षण कक्ष',
                            )}
                        </h2>
                    </div>

                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                        {sections.facilities.map((facility, idx) => (
                            <button
                                key={facility.title_en}
                                type="button"
                                onClick={() => setActiveFacilityIdx(idx)}
                                className={cn(
                                    'rounded-full px-5 py-2 text-xs font-bold transition',
                                    idx === activeFacilityIdx
                                        ? 'text-white shadow-sm'
                                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                                )}
                                style={
                                    idx === activeFacilityIdx
                                        ? { backgroundColor: palette.primary }
                                        : undefined
                                }
                            >
                                {language === 'hi' && facility.title_hi
                                    ? facility.title_hi
                                    : facility.title}
                            </button>
                        ))}
                    </div>

                    {activeFacility && (
                        <div className="mt-7 grid items-center gap-8 overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-[0_12px_36px_-14px_rgba(15,23,42,0.1)] sm:p-8 lg:grid-cols-[0.95fr_1.05fr]">
                            <div className="overflow-hidden rounded-2xl bg-slate-100">
                                {activeFacility.image_url ? (
                                    <img
                                        src={activeFacility.image_url}
                                        alt={activeFacility.title}
                                        className="h-64 w-full object-cover sm:h-72"
                                    />
                                ) : (
                                    <div
                                        className="flex h-64 items-center justify-center text-white"
                                        style={{
                                            backgroundColor: palette.secondary,
                                        }}
                                    >
                                        <Building2 className="size-12 text-white/90" />
                                    </div>
                                )}
                            </div>
                            <div>
                                {activeFacility.category && (
                                    <span
                                        className="inline-flex rounded-full px-3 py-1 text-xs font-bold"
                                        style={{
                                            backgroundColor: palette.accent,
                                            color: palette.primary,
                                        }}
                                    >
                                        {language === 'hi' &&
                                        activeFacility.category_hi
                                            ? activeFacility.category_hi
                                            : activeFacility.category}
                                    </span>
                                )}
                                <h3
                                    className="mt-3 text-2xl font-extrabold"
                                    style={{ color: palette.secondary }}
                                >
                                    {language === 'hi' && activeFacility.title_hi
                                        ? activeFacility.title_hi
                                        : activeFacility.title}
                                </h3>
                                <p className="mt-3 text-sm leading-7 text-slate-600">
                                    {language === 'hi' &&
                                    activeFacility.short_description_hi
                                        ? activeFacility.short_description_hi
                                        : activeFacility.short_description}
                                </p>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* 6. Staff & Community Testimonials (moved up above Blogs & FAQs) */}
            <CrestThemeHomeTestimonialsSection
                school={school}
                sections={sections}
                page={page}
                links={links}
                authenticated={authenticated}
            />

            {/* 7. Our Blogs (Horizontal 2-up Carousel over 5 latest posts, matching screenshot) */}
            {sections.blog_posts.length > 0 && (() => {
                const latestFive = sections.blog_posts.slice(0, 5);
                const total = latestFive.length;
                const safeOffset = blogOffset % total;
                const visiblePosts =
                    total <= 2
                        ? latestFive
                        : [
                              latestFive[safeOffset],
                              latestFive[(safeOffset + 1) % total],
                          ];
                const fallbackImages = [
                    '/images/central-home/campus-hero.webp',
                    '/images/central-home/campus-smart-class.webp',
                    '/images/central-home/campus-library.webp',
                    '/images/central-home/campus-classroom.webp',
                    '/images/central-home/campus-leadership.webp',
                ];

                return (
                    <section className="relative pt-6 pb-2">
                        {/* Full-bleed left-to-right orange L-shaped backdrop */}
                        <div className="relative left-1/2 -ml-[50vw] w-screen">
                            <div
                                className="pointer-events-none absolute bottom-0 left-0 h-44 w-[52%] sm:h-52 sm:w-[32%]"
                                style={{ backgroundColor: palette.primary }}
                            />
                            <div
                                className="pointer-events-none absolute right-0 bottom-0 left-0 h-5"
                                style={{ backgroundColor: palette.primary }}
                            />

                            <div className="relative mx-auto max-w-7xl px-4 pb-5 sm:px-6">
                                {/* Main warm cream container */}
                                <div className="relative ml-0 rounded-3xl bg-[#f6f2ef] px-5 pt-12 pb-8 sm:ml-14 sm:px-8 sm:pt-14 sm:pb-10">
                                    {/* Top-left Navy "Our Blogs" Pill */}
                                    <Link
                                        href={blogsHref}
                                        className="absolute -top-5 left-6 inline-flex items-center rounded-xl px-6 py-2.5 text-xl font-extrabold text-white shadow-md transition-transform duration-200 hover:-translate-y-0.5 sm:left-8 sm:text-2xl"
                                        style={{
                                            backgroundColor: palette.secondary,
                                            color: '#ffffff',
                                        }}
                                    >
                                        {translateWebsiteText(
                                            language,
                                            'Our Blogs',
                                            'हमारे ब्लॉग',
                                        )}
                                    </Link>

                                    {/* Top-right Circular Carousel Controls */}
                                    {total > 1 && (
                                        <div className="absolute top-4 right-6 flex items-center gap-2 sm:top-5 sm:right-8">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setBlogOffset(
                                                        (safeOffset - 1 + total) %
                                                            total,
                                                    )
                                                }
                                                className="inline-flex size-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 transition-all duration-200 hover:scale-105 hover:border-[#2e4880] hover:text-[#2e4880]"
                                                aria-label="Previous blog"
                                            >
                                                <ChevronLeft className="size-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setBlogOffset(
                                                        (safeOffset + 1) % total,
                                                    )
                                                }
                                                className="inline-flex size-9 items-center justify-center rounded-full border border-[#2e4880] bg-white text-[#2e4880] transition-all duration-200 hover:scale-105 hover:bg-[#2e4880] hover:text-white"
                                                aria-label="Next blog"
                                            >
                                                <ChevronRight className="size-4" />
                                            </button>
                                        </div>
                                    )}

                                    {/* 2 Separated Shadowed Horizontal Blog Cards */}
                                    <div
                                        key={safeOffset}
                                        className="crest-fade-up mt-3 grid gap-6 md:grid-cols-2"
                                    >
                                        {visiblePosts.map((post, idx) => {
                                            const fallbackImg =
                                                fallbackImages[
                                                    (safeOffset + idx) %
                                                        fallbackImages.length
                                                ];
                                            return (
                                                <article
                                                    key={post.slug}
                                                    className="crest-card-lift group flex flex-col items-start gap-5 rounded-2xl border border-slate-100 bg-white p-5 sm:flex-row sm:items-center"
                                                >
                                                    <Link
                                                        href={`/blogs/${post.slug}`}
                                                        className="w-full shrink-0 overflow-hidden rounded-2xl bg-slate-100 shadow-xs sm:w-44"
                                                    >
                                                        <img
                                                            src={
                                                                post.image ||
                                                                fallbackImg
                                                            }
                                                            onError={(e) => {
                                                                const img =
                                                                    e.currentTarget;
                                                                if (
                                                                    img.src !==
                                                                    window
                                                                        .location
                                                                        .origin +
                                                                        fallbackImg
                                                                ) {
                                                                    img.src =
                                                                        fallbackImg;
                                                                }
                                                            }}
                                                            alt={
                                                                language ===
                                                                    'hi' &&
                                                                post.title_hi
                                                                    ? post.title_hi
                                                                    : post.title
                                                            }
                                                            className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-48 sm:w-44"
                                                        />
                                                    </Link>

                                                    <div className="min-w-0 flex-1">
                                                        <Link
                                                            href={`/blogs/${post.slug}`}
                                                        >
                                                            <h3
                                                                className="line-clamp-3 text-base leading-snug font-extrabold transition-colors group-hover:text-[#ec6221] sm:text-lg"
                                                                style={{
                                                                    color: palette.secondary,
                                                                }}
                                                            >
                                                                {language ===
                                                                    'hi' &&
                                                                post.title_hi
                                                                    ? post.title_hi
                                                                    : post.title}
                                                            </h3>
                                                        </Link>
                                                        <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
                                                            {language === 'hi' &&
                                                            post.excerpt_hi
                                                                ? post.excerpt_hi
                                                                : post.excerpt}
                                                        </p>
                                                        <Link
                                                            href={`/blogs/${post.slug}`}
                                                            className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#facc15] px-4 py-2 text-xs font-bold shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#eab308]"
                                                            style={{
                                                                color: '#111827',
                                                            }}
                                                        >
                                                            {translateWebsiteText(
                                                                language,
                                                                'Read More',
                                                                'और पढ़ें',
                                                            )}
                                                        </Link>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                );
            })()}

            {/* 8. School Life in Pictures (Full-bleed Gallery Band) */}
            {sections.gallery_events && sections.gallery_events.length > 0 && (
                <section className="relative left-1/2 -ml-[50vw] w-screen border-y border-[#eee7e1] bg-[#f6f2ef]/80 py-12 sm:py-14">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <span
                                    className="text-xs font-bold tracking-[0.2em] uppercase"
                                    style={{ color: palette.primary }}
                                >
                                    {translateWebsiteText(language, 'GALLERY', 'गैलरी')}
                                </span>
                                <h2
                                    className="mt-2 text-2xl font-extrabold sm:text-3xl"
                                    style={{ color: palette.secondary }}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'School Life in Pictures',
                                        'तस्वीरों में स्कूल जीवन',
                                    )}
                                </h2>
                            </div>
                            <Link
                                href={galleryHref}
                                className="inline-flex items-center gap-1.5 text-sm font-bold transition-transform duration-200 hover:translate-x-0.5"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(
                                    language,
                                    'Explore Gallery',
                                    'गैलरी देखें',
                                )}
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>

                        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {sections.gallery_events.slice(0, 4).map((event) => (
                                <Link
                                    key={event.slug}
                                    href={event.show_url}
                                    className="crest-card-lift group overflow-hidden rounded-3xl border border-slate-100 bg-white"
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
                                                backgroundColor: palette.primary,
                                            }}
                                        >
                                            <ImageIcon className="size-7" />
                                        </div>
                                    )}
                                    <div className="p-4">
                                        <div
                                            className="truncate text-sm font-bold"
                                            style={{ color: palette.secondary }}
                                        >
                                            {event.title}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 8. FAQs Accordion */}
            <section className="rounded-3xl border border-slate-100 bg-white p-8 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.1)] sm:p-10">
                <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
                    <div>
                        <span
                            className="text-xs font-bold tracking-[0.2em] uppercase"
                            style={{ color: palette.primary }}
                        >
                            FAQs
                        </span>
                        <h2
                            className="mt-2 text-2xl font-extrabold sm:text-3xl"
                            style={{ color: palette.secondary }}
                        >
                            {translateWebsiteText(
                                language,
                                'Frequently Asked Questions',
                                'अक्सर पूछे जाने वाले प्रश्न',
                            )}
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            {translateWebsiteText(
                                language,
                                'Quick answers about classes, admissions, and campus life.',
                                'कक्षाओं, प्रवेश और कैंपस जीवन से जुड़े त्वरित उत्तर।',
                            )}
                        </p>
                        <Link
                            href={authenticated ? links.dashboard : contactHref}
                            className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white"
                            style={{ backgroundColor: palette.primary }}
                        >
                            {translateWebsiteText(
                                language,
                                'Talk to Admissions',
                                'प्रवेश टीम से बात करें',
                            )}
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>

                    <div className="divide-y divide-slate-200">
                        {faqs.map((faq, idx) => {
                            const open = openFaqIdx === idx;
                            return (
                                <div key={faq.q} className="py-4 first:pt-0 last:pb-0">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOpenFaqIdx(open ? -1 : idx)
                                        }
                                        className="flex w-full items-center justify-between gap-4 text-left"
                                    >
                                        <span
                                            className="text-sm font-bold sm:text-base"
                                            style={{ color: palette.secondary }}
                                        >
                                            {faq.q}
                                        </span>
                                        <ChevronDown
                                            className={cn(
                                                'size-4 shrink-0 text-slate-500 transition',
                                                open && 'rotate-180',
                                            )}
                                        />
                                    </button>
                                    {open && (
                                        <p className="mt-2.5 text-sm leading-6 text-slate-600">
                                            {faq.a}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 9. Overlapping 3-Card Showcase above Footer (Screenshot 2 exact pattern) */}
            <section className="pb-6">
                <div className="grid gap-8 md:grid-cols-3">
                    {pillarCards.map((card, idx) => (
                        <div
                            key={card.title}
                            className="group relative flex flex-col items-center pb-6 transition-transform duration-300 hover:-translate-y-1.5"
                        >
                            <div className="w-full overflow-hidden rounded-3xl bg-slate-100">
                                <img
                                    src={
                                        card.image ||
                                        [
                                            '/images/central-home/campus-library.webp',
                                            '/images/central-home/campus-smart-class.webp',
                                            '/images/central-home/campus-classroom.webp',
                                        ][idx % 3]
                                    }
                                    alt={card.title}
                                    className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </div>

                            <div className="crest-card-lift relative z-10 -mt-10 mx-4 flex flex-1 flex-col items-center rounded-2xl bg-white px-6 pt-6 pb-10 text-center">
                                <h3
                                    className="text-lg font-extrabold"
                                    style={{ color: palette.primary }}
                                >
                                    {card.title}
                                </h3>
                                <p className="mt-3 text-xs leading-6 text-slate-600 sm:text-sm">
                                    {card.desc}
                                </p>
                            </div>

                            <Link
                                href={card.href}
                                className="relative z-20 -mt-5 inline-flex items-center justify-center rounded-xl px-7 py-2.5 text-xs font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-105"
                                style={{ backgroundColor: palette.primary }}
                            >
                                {translateWebsiteText(
                                    language,
                                    'Learn More',
                                    'और जानें',
                                )}
                            </Link>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
