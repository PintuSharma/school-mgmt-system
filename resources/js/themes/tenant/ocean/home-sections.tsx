import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Building2,
    CalendarDays,
    GraduationCap,
    ImageIcon,
    Quote,
    Sparkles,
} from 'lucide-react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    programDescription,
    programTitle,
    schoolAdmissionNote,
    schoolHighlights,
    schoolName,
    schoolOverview,
    schoolPrincipal,
    statLabel,
} from '@/components/school/website-localized';
import type { TenantThemeHomeSectionsProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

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
    const blogsHref = pageNav.find((i) => i.key === 'Blogs')?.href ?? '/blogs';
    const galleryHref =
        pageNav.find((i) => i.key === 'Gallery')?.href ?? '/gallery';

    return (
        <div className="space-y-16">
            {/* 1. Architectural Metrics Strip */}
            {sections.stats.length > 0 && (
                <section className="grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:grid-cols-4 lg:divide-y-0">
                    {sections.stats.slice(0, 4).map((stat) => (
                        <div key={stat.label_en} className="px-6 py-6 sm:px-8">
                            <div
                                className="font-serif text-3xl font-bold sm:text-4xl"
                                style={{ color: palette.primary }}
                            >
                                {stat.value}
                            </div>
                            <div className="mt-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                                {statLabel(stat, language)}
                            </div>
                        </div>
                    ))}
                </section>
            )}

            {/* 2. Institutional Story & Core Pillars */}
            <section className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
                    <div
                        className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold tracking-wider uppercase"
                        style={{
                            backgroundColor: palette.surface,
                            color: palette.primary,
                        }}
                    >
                        <Sparkles className="size-3.5" />
                        {translateWebsiteText(
                            language,
                            'Institutional Heritage',
                            'संस्थान की पहचान',
                        )}
                    </div>
                    <h2
                        className="mt-4 font-serif text-2xl font-bold tracking-tight sm:text-3xl"
                        style={{ color: palette.ink }}
                    >
                        {schoolName(school, language)}
                    </h2>
                    <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                        {schoolOverview(school, language)}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                        <div>
                            <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                                {translateWebsiteText(language, 'Principal', 'प्रधानाचार्य')}
                            </div>
                            <div
                                className="mt-0.5 font-serif text-base font-bold"
                                style={{ color: palette.ink }}
                            >
                                {schoolPrincipal(school, language)}
                            </div>
                        </div>
                        <Link
                            href={aboutHref}
                            className="inline-flex items-center gap-1.5 text-sm font-bold"
                            style={{ color: palette.primary }}
                        >
                            {translateWebsiteText(
                                language,
                                'Read full story',
                                'पूरा परिचय पढ़ें',
                            )}
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>

                <div className="grid gap-4">
                    {highlights.slice(0, 4).map((item, idx) => (
                        <div
                            key={item}
                            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
                        >
                            <span
                                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl font-serif text-sm font-bold text-white"
                                style={{ backgroundColor: palette.ink }}
                            >
                                0{idx + 1}
                            </span>
                            <p className="text-sm leading-6 text-slate-700">{item}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 3. Academic Pathways */}
            {sections.programs.length > 0 && (
                <section>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <div
                                className="text-xs font-bold tracking-[0.2em] uppercase"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(language, 'Academics', 'शैक्षणिक')}
                            </div>
                            <h2
                                className="mt-2 font-serif text-2xl font-bold sm:text-3xl"
                                style={{ color: palette.ink }}
                            >
                                {translateWebsiteText(
                                    language,
                                    'Academic Pathways',
                                    'शैक्षणिक कार्यक्रम',
                                )}
                            </h2>
                        </div>
                        <Link
                            href={academicsHref}
                            className="inline-flex items-center gap-1.5 text-sm font-bold"
                            style={{ color: palette.primary }}
                        >
                            {translateWebsiteText(
                                language,
                                'Explore curriculum',
                                'पाठ्यक्रम देखें',
                            )}
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    <div className="mt-6 grid gap-6 md:grid-cols-3">
                        {sections.programs.slice(0, 3).map((program, idx) => (
                            <div
                                key={program.title_en}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div
                                    className="h-1.5 w-full"
                                    style={{
                                        backgroundColor:
                                            idx === 1 ? palette.secondary : palette.primary,
                                    }}
                                />
                                <div className="p-7">
                                    <BookOpen
                                        className="size-6"
                                        style={{ color: palette.primary }}
                                    />
                                    <h3
                                        className="mt-4 font-serif text-xl font-bold"
                                        style={{ color: palette.ink }}
                                    >
                                        {programTitle(program, language)}
                                    </h3>
                                    <p className="mt-2.5 text-sm leading-6 text-slate-600">
                                        {programDescription(program, language)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* 4. Facilities & Admissions Split */}
            <section className="grid gap-8 lg:grid-cols-2">
                {sections.facilities.length > 0 && (
                    <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
                        <div className="flex items-center justify-between">
                            <h3
                                className="font-serif text-2xl font-bold"
                                style={{ color: palette.ink }}
                            >
                                {translateWebsiteText(
                                    language,
                                    'Campus Facilities',
                                    'कैंपस सुविधाएं',
                                )}
                            </h3>
                            <Link
                                href={facilitiesHref}
                                className="text-xs font-bold uppercase"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(language, 'View all', 'सभी देखें')}
                            </Link>
                        </div>
                        <div className="mt-6 space-y-4">
                            {sections.facilities.slice(0, 3).map((facility) => (
                                <div
                                    key={facility.title_en}
                                    className="flex items-start gap-4 rounded-2xl bg-slate-50 p-4"
                                >
                                    <div
                                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-white"
                                        style={{ backgroundColor: palette.primary }}
                                    >
                                        <Building2 className="size-5" />
                                    </div>
                                    <div>
                                        <div
                                            className="font-semibold"
                                            style={{ color: palette.ink }}
                                        >
                                            {language === 'hi' && facility.title_hi
                                                ? facility.title_hi
                                                : facility.title}
                                        </div>
                                        <p className="mt-1 text-xs leading-5 text-slate-600">
                                            {language === 'hi' && facility.short_description_hi
                                                ? facility.short_description_hi
                                                : facility.short_description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {sections.admission_steps.length > 0 && (
                    <div
                        className="rounded-3xl p-8 text-white shadow-sm"
                        style={{ backgroundColor: palette.ink }}
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="font-serif text-2xl font-bold">
                                {translateWebsiteText(
                                    language,
                                    'Admissions Roadmap',
                                    'प्रवेश प्रक्रिया',
                                )}
                            </h3>
                            <Link
                                href={admissionsHref}
                                className="text-xs font-bold text-amber-300 uppercase"
                            >
                                {translateWebsiteText(language, 'Details', 'विवरण')}
                            </Link>
                        </div>
                        <p className="mt-2 text-xs leading-6 text-white/75">
                            {schoolAdmissionNote(school, language)}
                        </p>
                        <div className="mt-6 space-y-3.5">
                            {sections.admission_steps.slice(0, 4).map((step, idx) => (
                                <div
                                    key={step.title_en}
                                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5"
                                >
                                    <span
                                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-slate-950"
                                        style={{ backgroundColor: palette.secondary }}
                                    >
                                        {idx + 1}
                                    </span>
                                    <div>
                                        <div className="text-sm font-semibold">
                                            {language === 'hi' && step.title_hi
                                                ? step.title_hi
                                                : step.title}
                                        </div>
                                        <div className="mt-0.5 text-xs text-white/70">
                                            {language === 'hi' && step.description_hi
                                                ? step.description_hi
                                                : step.description}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            {/* 5. Staff Voices & Latest Updates */}
            {(sections.staff_testimonials.length > 0 ||
                sections.blog_posts.length > 0) && (
                <section className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
                    {sections.staff_testimonials[0] && (
                        <div
                            className="flex flex-col justify-between rounded-3xl border border-slate-200 p-8"
                            style={{ backgroundColor: palette.surface }}
                        >
                            <div>
                                <Quote
                                    className="size-8"
                                    style={{ color: palette.primary }}
                                />
                                <p className="mt-4 font-serif text-lg leading-8 text-slate-800">
                                    “
                                    {language === 'hi' &&
                                    sections.staff_testimonials[0].quote_hi
                                        ? sections.staff_testimonials[0].quote_hi
                                        : sections.staff_testimonials[0].quote}
                                    ”
                                </p>
                            </div>
                            <div className="mt-6 border-t border-slate-200/80 pt-4">
                                <div
                                    className="font-bold"
                                    style={{ color: palette.ink }}
                                >
                                    {sections.staff_testimonials[0].name}
                                </div>
                                <div className="text-xs text-slate-600">
                                    {language === 'hi' &&
                                    sections.staff_testimonials[0].role_hi
                                        ? sections.staff_testimonials[0].role_hi
                                        : sections.staff_testimonials[0].role}
                                </div>
                            </div>
                        </div>
                    )}

                    {sections.blog_posts.length > 0 && (
                        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
                            <div className="flex items-center justify-between">
                                <h3
                                    className="font-serif text-2xl font-bold"
                                    style={{ color: palette.ink }}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'Latest Campus News',
                                        'ताज़ा कैंपस समाचार',
                                    )}
                                </h3>
                                <Link
                                    href={blogsHref}
                                    className="text-xs font-bold uppercase"
                                    style={{ color: palette.primary }}
                                >
                                    {translateWebsiteText(language, 'All posts', 'सभी लेख')}
                                </Link>
                            </div>
                            <div className="mt-5 divide-y divide-slate-100">
                                {sections.blog_posts.slice(0, 3).map((post) => (
                                    <Link
                                        key={post.slug}
                                        href={`/blogs/${post.slug}`}
                                        className="group flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                                    >
                                        <div>
                                            <div className="text-xs font-semibold text-slate-400">
                                                {post.category} • {post.date}
                                            </div>
                                            <div className="mt-1 font-semibold text-slate-900 group-hover:underline">
                                                {language === 'hi' && post.title_hi
                                                    ? post.title_hi
                                                    : post.title}
                                            </div>
                                        </div>
                                        <ArrowRight
                                            className="size-4 shrink-0 transition group-hover:translate-x-1"
                                            style={{ color: palette.primary }}
                                        />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* 6. Gallery Highlights */}
            {sections.gallery_events && sections.gallery_events.length > 0 && (
                <section>
                    <div className="flex items-end justify-between">
                        <div>
                            <div
                                className="text-xs font-bold tracking-[0.2em] uppercase"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(language, 'Gallery', 'गैलरी')}
                            </div>
                            <h2
                                className="mt-2 font-serif text-2xl font-bold sm:text-3xl"
                                style={{ color: palette.ink }}
                            >
                                {translateWebsiteText(
                                    language,
                                    'Life at Campus',
                                    'कैंपस की झलकियां',
                                )}
                            </h2>
                        </div>
                        <Link
                            href={galleryHref}
                            className="inline-flex items-center gap-1.5 text-sm font-bold"
                            style={{ color: palette.primary }}
                        >
                            {translateWebsiteText(language, 'Open Gallery', 'गैलरी खोलें')}
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    <div className="mt-6 grid gap-5 md:grid-cols-3">
                        {sections.gallery_events.slice(0, 3).map((event) => (
                            <Link
                                key={event.slug}
                                href={event.show_url}
                                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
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
                                        style={{ backgroundColor: palette.primary }}
                                    >
                                        <ImageIcon className="size-8 opacity-80" />
                                    </div>
                                )}
                                <div className="p-5">
                                    {event.event_date && (
                                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                            <CalendarDays className="size-3.5" />
                                            {event.event_date}
                                        </div>
                                    )}
                                    <div
                                        className="mt-1.5 font-serif text-base font-bold"
                                        style={{ color: palette.ink }}
                                    >
                                        {event.title}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* 7. Bottom Portal Callout */}
            <section
                className="flex flex-col items-start justify-between gap-6 rounded-3xl p-8 text-white sm:flex-row sm:items-center sm:p-10"
                style={{
                    background: `linear-gradient(135deg, ${palette.ink} 0%, ${palette.primary} 100%)`,
                }}
            >
                <div className="max-w-xl">
                    <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-amber-300 uppercase">
                        <GraduationCap className="size-4" />
                        {translateWebsiteText(language, 'School Portal', 'स्कूल पोर्टल')}
                    </div>
                    <h3 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
                        {translateWebsiteText(
                            language,
                            'Connected Academics, Attendance & Results',
                            'शैक्षणिक, उपस्थिति और परिणाम एक ही स्थान पर',
                        )}
                    </h3>
                </div>
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-105"
                    style={{ backgroundColor: palette.secondary }}
                >
                    {authenticated
                        ? translateWebsiteText(language, 'Go to Dashboard', 'डैशबोर्ड पर जाएं')
                        : translateWebsiteText(language, 'Sign In to Portal', 'पोर्टल लॉगिन')}
                    <ArrowRight className="size-4" />
                </Link>
            </section>
        </div>
    );
}
