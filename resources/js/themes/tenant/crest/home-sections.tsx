import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BookOpen,
    Building2,
    CalendarDays,
    ChevronDown,
    Cpu,
    ImageIcon,
    Palette,
    Quote,
    ShieldCheck,
    Sparkles,
    Star,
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
    const [openFaqIdx, setOpenFaqIdx] = React.useState<number>(0);

    const pageNav = Array.isArray(page?.nav) ? page.nav : [];
    const admissionsHref =
        pageNav.find((i) => i.key === 'Admissions')?.href ?? '/admissions';
    const academicsHref =
        pageNav.find((i) => i.key === 'Academics')?.href ?? '/academics';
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
                    <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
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
                                className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <span
                                    className="inline-flex size-11 items-center justify-center rounded-2xl"
                                    style={{
                                        backgroundColor: palette.surface,
                                        color: palette.primary,
                                    }}
                                >
                                    <Icon className="size-5" />
                                </span>
                                <span className="mt-3 text-xs font-bold text-slate-900">
                                    {item.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 2. Admissions Open Callout Banner */}
            <section
                className="flex flex-col items-start justify-between gap-6 rounded-3xl p-8 text-white shadow-lg sm:flex-row sm:items-center sm:p-10"
                style={{
                    background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.ink} 100%)`,
                }}
            >
                <div className="max-w-2xl">
                    <div className="text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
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
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-md transition hover:bg-amber-50"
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
                            <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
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
                                className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs transition hover:border-red-200 hover:shadow-md"
                            >
                                <span
                                    className="inline-flex size-11 items-center justify-center rounded-2xl text-sm font-extrabold text-white"
                                    style={{
                                        backgroundColor:
                                            idx % 2 === 0
                                                ? palette.primary
                                                : palette.ink,
                                    }}
                                >
                                    0{idx + 1}
                                </span>
                                <h3 className="mt-5 text-xl font-bold text-slate-950">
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
                <section
                    className="rounded-3xl p-8 sm:p-10"
                    style={{ backgroundColor: palette.surface }}
                >
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {sections.stats.slice(0, 4).map((stat) => (
                            <div
                                key={stat.label_en}
                                className="rounded-2xl border border-white bg-white p-6 text-center shadow-2xs"
                            >
                                <div
                                    className="text-3xl font-extrabold sm:text-4xl"
                                    style={{ color: palette.primary }}
                                >
                                    {stat.value}
                                </div>
                                <div className="mt-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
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
                        <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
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
                        <div className="mt-7 grid items-center gap-8 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[0.95fr_1.05fr]">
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
                                        style={{ backgroundColor: palette.ink }}
                                    >
                                        <Building2 className="size-12 text-amber-300" />
                                    </div>
                                )}
                            </div>
                            <div>
                                {activeFacility.category && (
                                    <span
                                        className="inline-flex rounded-full px-3 py-1 text-xs font-bold"
                                        style={{
                                            backgroundColor: palette.surface,
                                            color: palette.primary,
                                        }}
                                    >
                                        {language === 'hi' &&
                                        activeFacility.category_hi
                                            ? activeFacility.category_hi
                                            : activeFacility.category}
                                    </span>
                                )}
                                <h3 className="mt-3 text-2xl font-extrabold text-slate-950">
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

            {/* 6. Why Choose Us (3 Pillars) */}
            <section>
                <div className="grid gap-6 md:grid-cols-3">
                    {[
                        {
                            icon: Award,
                            title: translateWebsiteText(
                                language,
                                'World-Class Curriculum',
                                'उत्कृष्ट पाठ्यक्रम',
                            ),
                            desc:
                                highlights[0] ||
                                translateWebsiteText(
                                    language,
                                    'Designed to develop critical thinking, creativity, and strong conceptual understanding.',
                                    'आलोचनात्मक सोच, रचनात्मकता और मजबूत अवधारणात्मक समझ विकसित करने के लिए डिज़ाइन किया गया।',
                                ),
                        },
                        {
                            icon: Cpu,
                            title: translateWebsiteText(
                                language,
                                'Future-Ready Learning',
                                'भविष्य के लिए तैयार शिक्षा',
                            ),
                            desc:
                                highlights[1] ||
                                translateWebsiteText(
                                    language,
                                    'Smart classrooms supported by modern teaching methods, coding, and skill-based education.',
                                    'आधुनिक शिक्षण विधियों, कोडिंग और कौशल-आधारित शिक्षा से युक्त स्मार्ट कक्षाएं।',
                                ),
                        },
                        {
                            icon: ShieldCheck,
                            title: translateWebsiteText(
                                language,
                                'Holistic Development',
                                'समग्र विकास',
                            ),
                            desc:
                                highlights[2] ||
                                translateWebsiteText(
                                    language,
                                    'Strong emphasis on academics, sports, arts, and leadership programmes.',
                                    'शैक्षणिक, खेल, कला और नेतृत्व कार्यक्रमों पर विशेष ध्यान।',
                                ),
                        },
                    ].map((pillar) => {
                        const Icon = pillar.icon;
                        return (
                            <div
                                key={pillar.title}
                                className="rounded-3xl border border-slate-200 bg-white p-7 shadow-2xs"
                            >
                                <span
                                    className="inline-flex size-11 items-center justify-center rounded-2xl text-white"
                                    style={{ backgroundColor: palette.primary }}
                                >
                                    <Icon className="size-5" />
                                </span>
                                <h3 className="mt-4 text-lg font-extrabold text-slate-950">
                                    {pillar.title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {pillar.desc}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 7. Testimonials */}
            {sections.staff_testimonials.length > 0 && (
                <section>
                    <div className="text-center">
                        <span
                            className="text-xs font-bold tracking-[0.2em] uppercase"
                            style={{ color: palette.primary }}
                        >
                            {translateWebsiteText(
                                language,
                                'TESTIMONIALS',
                                'प्रशंसापत्र',
                            )}
                        </span>
                        <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                            {translateWebsiteText(
                                language,
                                'Their Experience With Us',
                                'हमारे साथ उनका अनुभव',
                            )}
                        </h2>
                    </div>

                    <div className="mt-7 grid gap-6 md:grid-cols-3">
                        {sections.staff_testimonials.slice(0, 3).map((item) => (
                            <div
                                key={item.name}
                                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-xs"
                            >
                                <div>
                                    <div className="flex items-center gap-1 text-amber-500">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <Star
                                                key={s}
                                                className="size-4 fill-current"
                                            />
                                        ))}
                                    </div>
                                    <Quote
                                        className="mt-4 size-5 opacity-40"
                                        style={{ color: palette.primary }}
                                    />
                                    <p className="mt-2 text-sm leading-6 text-slate-600">
                                        {language === 'hi' && item.quote_hi
                                            ? item.quote_hi
                                            : item.quote}
                                    </p>
                                </div>
                                <div className="mt-5 border-t border-slate-100 pt-4">
                                    <div className="text-sm font-bold text-slate-950">
                                        {item.name}
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        {language === 'hi' && item.role_hi
                                            ? item.role_hi
                                            : item.role}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* 8. Blogs & Gallery */}
            {(sections.blog_posts.length > 0 ||
                (sections.gallery_events &&
                    sections.gallery_events.length > 0)) && (
                <section className="grid gap-8 lg:grid-cols-2">
                    {sections.blog_posts.length > 0 && (
                        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-extrabold text-slate-950">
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
                            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-extrabold text-slate-950">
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

            {/* 9. FAQs Accordion */}
            <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
                <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
                    <div>
                        <span
                            className="text-xs font-bold tracking-[0.2em] uppercase"
                            style={{ color: palette.primary }}
                        >
                            FAQs
                        </span>
                        <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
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
                                        <span className="text-sm font-bold text-slate-950 sm:text-base">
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
        </div>
    );
}
