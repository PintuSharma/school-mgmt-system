import { Head, Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Clock3,
    GraduationCap,
    Mail,
    MapPin,
    Menu,
    Phone,
    X,
} from 'lucide-react';
import * as React from 'react';
import {
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    schoolBoard,
    schoolContactHours,
    schoolLocation,
    schoolName,
    schoolOverview,
    schoolShortName,
    schoolSlogan,
} from '@/components/school/website-localized';
import type { TenantThemeLayoutProps } from '../types';
import academicsClassroomImg from './assets/images/academics-classroom.jpg';
import campusHeroImg from './assets/images/campus-hero.jpg';
import headerAdmissionsImg from './assets/images/header-admissions.jpg';
import headerBlogsImg from './assets/images/header-blogs.jpg';
import headerContactImg from './assets/images/header-contact.jpg';
import headerGalleryImg from './assets/images/header-gallery.jpg';
import headerPapersImg from './assets/images/header-papers.jpg';
import headerResultsImg from './assets/images/header-results.jpg';
import libraryStudyImg from './assets/images/library-study.jpg';
import Navigation from './navigation';
import manifest from './theme.json';

const palette = manifest.palette;

const PAGE_HEADER_ARTWORK: Record<string, string> = {
    'about us': campusHeroImg,
    about: campusHeroImg,
    academics: academicsClassroomImg,
    admissions: headerAdmissionsImg,
    'board results': headerResultsImg,
    'previous papers': headerPapersImg,
    'previous year papers': headerPapersImg,
    facilities: libraryStudyImg,
    gallery: headerGalleryImg,
    blogs: headerBlogsImg,
    contact: headerContactImg,
};

function resolveHeaderArtwork(pageName: string): string {
    const normalized = pageName.trim().toLowerCase();

    return PAGE_HEADER_ARTWORK[normalized] ?? campusHeroImg;
}

export default function OceanThemeShell(props: TenantThemeLayoutProps) {
    const {
        school,
        sections,
        page,
        links,
        authenticated,
        children,
        eyebrow,
        title,
        intro,
        heroContent,
        hidePageHero,
    } = props;
    const { language, setLanguage } = useWebsiteLanguage();
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const pageNav = Array.isArray(page?.nav) ? page.nav : [];
    const officeHours =
        Object.values(schoolContactHours(sections, language)).find(Boolean) ??
        translateWebsiteText(
            language,
            'Mon - Sat, 8:00 AM - 3:00 PM',
            'सोम - शनि, सुबह 8:00 - दोपहर 3:00',
        );

    return (
        <div className="ocean-theme flex min-h-screen flex-col bg-[#fafaf8] text-slate-900">
            <Head
                title={`${page.name} | ${schoolShortName(school, language)}`}
            />

            {/* Top Institutional Utility Bar */}
            <div
                className="border-b border-white/10 text-xs text-white/85"
                style={{ backgroundColor: '#091928' }}
            >
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
                    <div className="flex flex-wrap items-center gap-4">
                        <span className="inline-flex items-center gap-2 font-medium text-white/90">
                            <span
                                className="size-1.5 rounded-full"
                                style={{ backgroundColor: palette.secondary }}
                            />
                            {schoolBoard(school, language)}
                        </span>
                        {school.established && (
                            <span className="hidden text-white/60 sm:inline">
                                {translateWebsiteText(
                                    language,
                                    `Est. ${school.established}`,
                                    `स्थापना ${school.established}`,
                                )}
                            </span>
                        )}
                        {school.phone && (
                            <span className="hidden items-center gap-1.5 text-white/75 md:inline-flex">
                                <Phone className="size-3 text-amber-300/80" />
                                {school.phone}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="inline-flex overflow-hidden rounded-full border border-white/15 bg-white/5 p-0.5">
                            {(['en', 'hi'] as const).map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    onClick={() => setLanguage(option)}
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                                        language === option
                                            ? 'bg-white text-slate-950 shadow-xs'
                                            : 'text-white/75 hover:text-white'
                                    }`}
                                >
                                    {option === 'en' ? 'EN' : 'हिंदी'}
                                </button>
                            ))}
                        </div>
                        <Link
                            href={authenticated ? links.dashboard : links.login}
                            className="hidden items-center gap-1 font-semibold text-amber-300 no-underline transition hover:text-amber-200 sm:inline-flex"
                        >
                            {authenticated
                                ? translateWebsiteText(language, 'Dashboard', 'डैशबोर्ड')
                                : translateWebsiteText(language, 'Portal Login', 'पोर्टल लॉगिन')}
                            <ArrowUpRight className="size-3" />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Main Sticky Header */}
            <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-[0_6px_24px_-18px_rgba(15,23,42,0.28)] backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
                    <Link
                        href={pageNav[0]?.href ?? '/'}
                        className="flex min-w-0 shrink-0 items-center gap-3 no-underline"
                    >
                        <span
                            className="inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs"
                            style={
                                !school.logo_url
                                    ? {
                                          backgroundColor: palette.primary,
                                          color: '#ffffff',
                                      }
                                    : undefined
                            }
                        >
                            {school.logo_url ? (
                                <img
                                    src={school.logo_url}
                                    alt={schoolShortName(school, language)}
                                    className="h-full w-full object-contain p-1"
                                />
                            ) : (
                                <GraduationCap className="size-5" />
                            )}
                        </span>
                        <div className="min-w-0">
                            <div className="max-w-[190px] truncate font-serif text-[17px] font-bold tracking-tight text-slate-950 sm:max-w-[260px] sm:text-xl">
                                {schoolShortName(school, language)}
                            </div>
                            <div className="hidden max-w-[240px] truncate text-[11px] font-semibold tracking-wider text-slate-500 uppercase sm:block">
                                {schoolLocation(school, language)}
                            </div>
                        </div>
                    </Link>

                    <Navigation
                        page={page}
                        authenticated={authenticated}
                        links={links}
                        school={school}
                        language={language}
                        setLanguage={setLanguage}
                        mode="nav-only"
                    />

                    <div className="flex shrink-0 items-center gap-2">
                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                            mode="actions-only"
                        />
                        <button
                            type="button"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
                            aria-label="Toggle Menu"
                        >
                            {mobileOpen ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <div className="mx-auto max-w-7xl px-4 pb-4 lg:hidden">
                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                            mobile
                        />
                    </div>
                )}
            </header>

            {/* Hero or Inner Page Editorial Banner */}
            <main className="flex-1">
                {heroContent ? (
                    heroContent
                ) : !hidePageHero ? (
                    <section
                        className="relative overflow-hidden border-b border-slate-200"
                        style={{
                            background: `linear-gradient(135deg, ${palette.ink} 0%, #0f4c5c 65%, ${palette.primary} 100%)`,
                        }}
                    >
                        <img
                            src={resolveHeaderArtwork(page.name)}
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
                        />
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(135deg, rgba(16, 42, 67, 0.80) 0%, rgba(15, 76, 92, 0.68) 65%, rgba(15, 118, 110, 0.74) 100%)',
                            }}
                            aria-hidden="true"
                        />
                        <div
                            className="pointer-events-none absolute inset-0 opacity-10"
                            style={{
                                backgroundImage:
                                    'radial-gradient(#ffffff 1px, transparent 1px)',
                                backgroundSize: '24px 24px',
                            }}
                        />
                        <div className="relative mx-auto max-w-7xl px-4 py-12 text-white sm:px-6 sm:py-16">
                            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                                <div className="max-w-3xl">
                                    <div
                                        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold tracking-[0.2em] uppercase"
                                        style={{ color: palette.accent }}
                                    >
                                        {eyebrow ?? schoolBoard(school, language)}
                                    </div>
                                    <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight sm:text-5xl">
                                        {title}
                                    </h1>
                                    <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
                                        {intro}
                                    </p>
                                </div>

                                <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-sm">
                                    <div className="text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                                        {schoolName(school, language)}
                                    </div>
                                    <div className="mt-1 text-xs text-white/80">
                                        {schoolSlogan(school, language)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                ) : null}

                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
                    {children}
                </div>
            </main>

            {/* Architectural Campus Footer */}
            <footer
                className="border-t border-white/10 text-white"
                style={{ backgroundColor: palette.ink }}
            >
                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_1fr]">
                    <div>
                        <div className="flex items-center gap-3">
                            <span
                                className="inline-flex size-10 items-center justify-center rounded-xl text-white"
                                style={{ backgroundColor: palette.primary }}
                            >
                                <GraduationCap className="size-5" />
                            </span>
                            <div>
                                <div className="font-serif text-lg font-bold">
                                    {schoolName(school, language)}
                                </div>
                                <div className="text-xs text-amber-300">
                                    {schoolBoard(school, language)}
                                </div>
                            </div>
                        </div>
                        <p className="mt-4 max-w-md text-sm leading-6 text-white/70">
                            {schoolOverview(school, language)}
                        </p>
                    </div>

                    <div>
                        <div className="text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
                            {translateWebsiteText(language, 'Explore', 'अन्वेषण करें')}
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
                            {pageNav.map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className="text-white/75 transition hover:text-white"
                                >
                                    {translateWebsiteNavLabel(language, item.key)}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
                            {translateWebsiteText(language, 'Campus Office', 'कैंपस कार्यालय')}
                        </div>
                        <div className="mt-4 space-y-2.5 text-sm text-white/75">
                            <div className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 size-4 shrink-0 text-amber-300" />
                                <span>{schoolLocation(school, language)}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Phone className="size-4 shrink-0 text-amber-300" />
                                <span>{school.phone}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Mail className="size-4 shrink-0 text-amber-300" />
                                <span>{school.email}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Clock3 className="size-4 shrink-0 text-amber-300" />
                                <span>{officeHours}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/10">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/60 sm:flex-row sm:px-6">
                        <span>
                            © {new Date().getFullYear()} {schoolName(school, language)}
                        </span>
                        <span>Campus Classic Theme</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
