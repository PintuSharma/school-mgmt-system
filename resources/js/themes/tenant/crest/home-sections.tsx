import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Building2,
    CalendarDays,
    ChevronDown,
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
    const [activeTestimonialIdx, setActiveTestimonialIdx] = React.useState(0);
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
            {/* 1. School Life Strip */}
            <section>
                <div className="text-center">
                    <span
                        className="text-xs font-bold tracking-[0.2em] uppercase"
                        style={{ color: palette.primary }}
                    >
                        {translateWebsiteText(language, 'SCHOOL LIFE', 'विद्यालय जीवन')}
                    </span>
                    <h2
                        className="mt-2 text-2xl font-extrabold sm:text-3xl"
                        style={{ color: palette.secondary }}
                    >
                        {translateWebsiteText(
                            language,
                            'Unforgettable Learning Experiences',
                            'अविस्मरणीय शिक्षण अनुभव',
                        )}
                    </h2>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    {[
                        {
                            icon: Palette,
                            label: translateWebsiteText(
                                language,
                                'Performing Arts',
                                'प्रदर्शन कला',
                            ),
                        },
                        {
                            icon: CalendarDays,
                            label: translateWebsiteText(
                                language,
                                'School Events',
                                'स्कूल कार्यक्रम',
                            ),
                        },
                        {
                            icon: BookOpen,
                            label: translateWebsiteText(
                                language,
                                'Engaging Classrooms',
                                'रोचक कक्षाएं',
                            ),
                        },
                        {
                            icon: Sparkles,
                            label: translateWebsiteText(
                                language,
                                'Creative Arts',
                                'रचनात्मक कला',
                            ),
                        },
                        {
                            icon: Cpu,
                            label: translateWebsiteText(
                                language,
                                'Innovation Labs',
                                'नवाचार लैब',
                            ),
                        },
                        {
                            icon: Trophy,
                            label: translateWebsiteText(
                                language,
                                'Sports Excellence',
                                'खेल उत्कृष्टता',
                            ),
                        },
                    ].map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.label}
                                className="flex flex-col items-center rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-[0_8px_24px_-12px_rgba(15,23,42,0.1)] transition hover:-translate-y-0.5"
                            >
                                <span
                                    className="inline-flex size-11 items-center justify-center rounded-2xl"
                                    style={{
                                        backgroundColor: palette.accent,
                                        color: palette.primary,
                                    }}
                                >
                                    <Icon className="size-5" />
                                </span>
                                <span
                                    className="mt-3 text-xs font-bold"
                                    style={{ color: palette.secondary }}
                                >
                                    {item.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 2. Admissions Open Banner */}
            <section
                className="flex flex-col items-start justify-between gap-6 rounded-3xl p-8 text-white shadow-lg sm:flex-row sm:items-center sm:p-10"
                style={{
                    background: `linear-gradient(135deg, ${palette.secondary} 0%, ${palette.primary} 100%)`,
                }}
            >
                <div className="max-w-2xl">
                    <div className="text-xs font-bold tracking-[0.2em] text-amber-200 uppercase">
                        {translateWebsiteText(
                            language,
                            'Admissions Open',
                            'प्रवेश प्रारंभ',
                        )}
                    </div>
                    <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                        {schoolName(school, language)}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/85">
                        {schoolAdmissionNote(school, language)}
                    </p>
                </div>
                <Link
                    href={admissionsHref}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold shadow-md transition hover:bg-orange-50"
                    style={{ color: palette.secondary }}
                >
                    {translateWebsiteText(language, 'Enrol Now', 'प्रवेश लें')}
                    <ArrowRight className="size-4" />
                </Link>
            </section>

            {/* 3. Our Programmes */}
            {sections.programs.length > 0 && (
                <section>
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
                            className="inline-flex items-center gap-1.5 text-sm font-bold"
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
                                className="rounded-3xl border border-slate-100 bg-white p-7 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.1)]"
                            >
                                <span
                                    className="inline-flex size-11 items-center justify-center rounded-2xl text-sm font-extrabold text-white"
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
                </section>
            )}

            {/* 4. Stats Band */}
            {sections.stats.length > 0 && (
                <section className="rounded-3xl bg-[#f6f2ef] p-8 sm:p-10">
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {sections.stats.slice(0, 4).map((stat) => (
                            <div
                                key={stat.label_en}
                                className="rounded-2xl bg-white p-6 text-center shadow-2xs"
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

            {/* 6. Testimonials (2-Column Editorial Carousel) */}
            {sections.staff_testimonials.length > 0 && (() => {
                const total = sections.staff_testimonials.length;
                const safeIdx = activeTestimonialIdx % total;
                const activeItem = sections.staff_testimonials[safeIdx];
                const quoteText =
                    language === 'hi' && activeItem.quote_hi
                        ? activeItem.quote_hi
                        : activeItem.quote;
                const roleText =
                    language === 'hi' && activeItem.role_hi
                        ? activeItem.role_hi
                        : activeItem.role;

                return (
                    <section className="py-6 sm:py-10">
                        <div className="grid items-start gap-10 lg:grid-cols-[0.82fr_1.18fr]">
                            <div>
                                <h2 className="text-3xl leading-[1.12] font-normal tracking-tight text-slate-950 sm:text-5xl">
                                    {translateWebsiteText(
                                        language,
                                        'From our',
                                        'हमारे',
                                    )}
                                    <span className="block font-extrabold">
                                        {translateWebsiteText(
                                            language,
                                            'community.',
                                            'समुदाय से।',
                                        )}
                                    </span>
                                </h2>
                                <p className="mt-4 max-w-xs text-sm leading-6 text-slate-600">
                                    {translateWebsiteText(
                                        language,
                                        `Here's what parents and educators had to say about ${schoolName(school, language)}.`,
                                        `${schoolName(school, language)} के बारे में अभिभावकों और शिक्षकों के विचार।`,
                                    )}
                                </p>

                                <div className="mt-7 flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveTestimonialIdx(
                                                (safeIdx - 1 + total) % total,
                                            )
                                        }
                                        className="inline-flex size-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
                                        aria-label="Previous testimonial"
                                    >
                                        <ArrowLeft className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveTestimonialIdx(
                                                (safeIdx + 1) % total,
                                            )
                                        }
                                        className="inline-flex size-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
                                        aria-label="Next testimonial"
                                    >
                                        <ArrowRight className="size-4" />
                                    </button>
                                </div>
                            </div>

                            <div>
                                <div
                                    className="font-serif text-5xl leading-none font-bold select-none"
                                    style={{ color: palette.secondary }}
                                >
                                    “
                                </div>
                                <blockquote className="mt-2 text-2xl leading-snug font-normal tracking-tight text-slate-950 sm:text-[1.95rem]">
                                    {quoteText}”
                                </blockquote>

                                <div className="mt-7 flex items-center gap-3.5">
                                    {activeItem.photo_url ? (
                                        <img
                                            src={activeItem.photo_url}
                                            alt={activeItem.name}
                                            className="size-12 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div
                                            className="inline-flex size-12 items-center justify-center rounded-full text-sm font-bold text-white"
                                            style={{
                                                backgroundColor:
                                                    palette.secondary,
                                            }}
                                        >
                                            {activeItem.name
                                                .split(' ')
                                                .map((p) => p[0])
                                                .join('')
                                                .slice(0, 2)
                                                .toUpperCase()}
                                        </div>
                                    )}
                                    <div>
                                        <div className="text-sm font-bold text-slate-950">
                                            {activeItem.name}
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            {roleText}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                );
            })()}

            {/* 7. Blogs & Gallery */}
            {(sections.blog_posts.length > 0 ||
                (sections.gallery_events &&
                    sections.gallery_events.length > 0)) && (
                <section className="grid gap-8 lg:grid-cols-2">
                    {sections.blog_posts.length > 0 && (
                        <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.1)]">
                            <div className="flex items-center justify-between">
                                <h3
                                    className="text-xl font-extrabold"
                                    style={{ color: palette.secondary }}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'Our Blogs',
                                        'हमारे ब्लॉग',
                                    )}
                                </h3>
                                <Link
                                    href={blogsHref}
                                    className="text-xs font-bold uppercase"
                                    style={{ color: palette.primary }}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'View all',
                                        'सभी देखें',
                                    )}
                                </Link>
                            </div>
                            <div className="mt-5 divide-y divide-slate-100">
                                {sections.blog_posts.slice(0, 3).map((post) => (
                                    <Link
                                        key={post.slug}
                                        href={`/blogs/${post.slug}`}
                                        className="group flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                                    >
                                        <div>
                                            <div className="text-xs font-bold text-slate-400">
                                                {post.category} • {post.date}
                                            </div>
                                            <div className="mt-0.5 text-sm font-bold text-slate-900 group-hover:underline">
                                                {language === 'hi' && post.title_hi
                                                    ? post.title_hi
                                                    : post.title}
                                            </div>
                                        </div>
                                        <ArrowRight
                                            className="size-4 shrink-0"
                                            style={{ color: palette.primary }}
                                        />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    {sections.gallery_events &&
                        sections.gallery_events.length > 0 && (
                            <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.1)]">
                                <div className="flex items-center justify-between">
                                    <h3
                                        className="text-xl font-extrabold"
                                        style={{ color: palette.secondary }}
                                    >
                                        {translateWebsiteText(
                                            language,
                                            'School Life in Pictures',
                                            'तस्वीरों में स्कूल जीवन',
                                        )}
                                    </h3>
                                    <Link
                                        href={galleryHref}
                                        className="text-xs font-bold uppercase"
                                        style={{ color: palette.primary }}
                                    >
                                        {translateWebsiteText(
                                            language,
                                            'Explore Gallery',
                                            'गैलरी देखें',
                                        )}
                                    </Link>
                                </div>
                                <div className="mt-5 grid grid-cols-3 gap-3">
                                    {sections.gallery_events
                                        .slice(0, 3)
                                        .map((event) => (
                                            <Link
                                                key={event.slug}
                                                href={event.show_url}
                                                className="group overflow-hidden rounded-2xl bg-slate-100"
                                            >
                                                {event.cover_image_url ? (
                                                    <img
                                                        src={event.cover_image_url}
                                                        alt={event.title}
                                                        className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
                                                    />
                                                ) : (
                                                    <div
                                                        className="flex aspect-square items-center justify-center text-white"
                                                        style={{
                                                            backgroundColor:
                                                                palette.primary,
                                                        }}
                                                    >
                                                        <ImageIcon className="size-6" />
                                                    </div>
                                                )}
                                            </Link>
                                        ))}
                                </div>
                            </div>
                        )}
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
                    {pillarCards.map((card) => (
                        <div
                            key={card.title}
                            className="relative flex flex-col items-center pb-6"
                        >
                            <div className="w-full overflow-hidden rounded-3xl bg-slate-100">
                                {card.image ? (
                                    <img
                                        src={card.image}
                                        alt={card.title}
                                        className="h-52 w-full object-cover"
                                    />
                                ) : (
                                    <div
                                        className="flex h-52 w-full items-center justify-center text-white"
                                        style={{
                                            background: `linear-gradient(135deg, ${palette.secondary}, ${palette.primary})`,
                                        }}
                                    >
                                        <Building2 className="size-10 opacity-85" />
                                    </div>
                                )}
                            </div>

                            <div className="relative z-10 -mt-10 mx-4 flex flex-1 flex-col items-center rounded-2xl bg-white px-6 pt-6 pb-10 text-center shadow-[0_14px_35px_-12px_rgba(15,23,42,0.12)]">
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
                                className="relative z-20 -mt-5 inline-flex items-center justify-center rounded-xl px-7 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-105"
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
