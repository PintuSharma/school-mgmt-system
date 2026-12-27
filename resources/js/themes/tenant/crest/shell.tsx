import { Head, Link } from '@inertiajs/react';
import {
    ArrowUp,
    Clock3,
    GraduationCap,
    LockKeyhole,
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
    schoolShortName,
    schoolSlogan,
} from '@/components/school/website-localized';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import manifest from './theme.json';

const palette = manifest.palette;

export default function CrestThemeShell(props: TenantThemeLayoutProps) {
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
            'Mon - Sat: 08:30 AM - 05:00 PM',
            'सोम - शनि: सुबह 08:30 - शाम 05:00',
        );

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="flex min-h-screen flex-col bg-white text-slate-900">
            <Head
                title={`${page.name} | ${schoolShortName(school, language)}`}
            />

            {/* Top Utility Strip */}
            <div
                className="text-xs text-white"
                style={{ backgroundColor: palette.primary }}
            >
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
                    <div className="flex flex-wrap items-center gap-4">
                        <span className="font-semibold">
                            {translateWebsiteText(
                                language,
                                'Admissions Open • Holistic & Future-Ready Learning',
                                'प्रवेश प्रारंभ • समग्र और आधुनिक शिक्षा',
                            )}
                        </span>
                        {school.phone && (
                            <span className="hidden items-center gap-1 text-white/90 sm:inline-flex">
                                <Phone className="size-3" />
                                {school.phone}
                            </span>
                        )}
                        {school.email && (
                            <span className="hidden items-center gap-1 text-white/90 md:inline-flex">
                                <Mail className="size-3" />
                                {school.email}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="inline-flex overflow-hidden rounded-full bg-black/20 p-0.5">
                            {(['en', 'hi'] as const).map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    onClick={() => setLanguage(option)}
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                                        language === option
                                            ? 'bg-white text-slate-950'
                                            : 'text-white/85 hover:text-white'
                                    }`}
                                >
                                    {option === 'en' ? 'EN' : 'हिंदी'}
                                </button>
                            ))}
                        </div>
                        <Link
                            href={authenticated ? links.dashboard : links.login}
                            className="hidden items-center gap-1 font-semibold text-amber-200 hover:text-white sm:inline-flex"
                        >
                            <LockKeyhole className="size-3" />
                            {authenticated
                                ? translateWebsiteText(language, 'Dashboard', 'डैशबोर्ड')
                                : translateWebsiteText(language, 'Portal Login', 'पोर्टल लॉगिन')}
                        </Link>
                    </div>
                </div>
            </div>

            {/* Sticky Main Navbar */}
            <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-xs backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
                    <Link
                        href={pageNav[0]?.href ?? '/'}
                        className="flex min-w-0 items-center gap-3"
                    >
                        <span
                            className="inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 shadow-xs"
                            style={{
                                borderColor: palette.primary,
                                backgroundColor: school.logo_url
                                    ? '#ffffff'
                                    : palette.primary,
                                color: '#ffffff',
                            }}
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
                            <div className="truncate text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">
                                {schoolShortName(school, language)}
                            </div>
                            <div className="hidden truncate text-[11px] font-semibold text-slate-500 sm:block">
                                {schoolBoard(school, language)}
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

                    <div className="flex items-center gap-2">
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

            {/* Main Content */}
            <main className="flex-1">
                {heroContent ? (
                    heroContent
                ) : !hidePageHero ? (
                    <section
                        className="relative overflow-hidden border-b border-slate-200 py-12 sm:py-16"
                        style={{ backgroundColor: palette.surface }}
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6">
                            <span
                                className="inline-flex rounded-full px-3.5 py-1 text-xs font-bold tracking-wider text-white uppercase"
                                style={{ backgroundColor: palette.primary }}
                            >
                                {eyebrow ?? schoolBoard(school, language)}
                            </span>
                            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
                                {title}
                            </h1>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                                {intro}
                            </p>
                        </div>
                    </section>
                ) : null}

                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
                    {children}
                </div>
            </main>

            {/* 4-Column Dark Navy Footer (brigadepublicschool.com style) */}
            <footer
                className="relative text-white"
                style={{ backgroundColor: palette.ink }}
            >
                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.9fr_1.1fr]">
                    <div>
                        <div className="flex items-center gap-3">
                            <span
                                className="inline-flex size-11 items-center justify-center rounded-full text-white"
                                style={{ backgroundColor: palette.primary }}
                            >
                                <GraduationCap className="size-5" />
                            </span>
                            <div>
                                <div className="text-lg font-extrabold">
                                    {schoolName(school, language)}
                                </div>
                                <div className="text-xs text-amber-300">
                                    {schoolBoard(school, language)}
                                </div>
                            </div>
                        </div>
                        <p className="mt-4 text-sm leading-6 text-slate-300">
                            {schoolSlogan(school, language)}
                        </p>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold tracking-wider text-amber-300 uppercase">
                            {translateWebsiteText(language, 'Quick Links', 'त्वरित लिंक')}
                        </h4>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {pageNav.slice(0, 6).map((item) => (
                                <li key={item.key}>
                                    <Link
                                        href={item.href}
                                        className="text-slate-300 transition hover:text-white"
                                    >
                                        {translateWebsiteNavLabel(language, item.key)}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold tracking-wider text-amber-300 uppercase">
                            {translateWebsiteText(language, 'Working Hours', 'कार्य समय')}
                        </h4>
                        <div className="mt-4 space-y-3 text-sm text-slate-300">
                            <div className="flex items-start gap-2.5">
                                <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-300" />
                                <span>{officeHours}</span>
                            </div>
                            <div className="text-xs text-slate-400">
                                {translateWebsiteText(
                                    language,
                                    'Sunday: Closed',
                                    'रविवार: अवकाश',
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold tracking-wider text-amber-300 uppercase">
                            {translateWebsiteText(language, 'Contact Us', 'संपर्क करें')}
                        </h4>
                        <div className="mt-4 space-y-3 text-sm text-slate-300">
                            <div className="flex items-center gap-2.5">
                                <Phone className="size-4 shrink-0 text-amber-300" />
                                <span>{school.phone}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Mail className="size-4 shrink-0 text-amber-300" />
                                <span className="break-all">{school.email}</span>
                            </div>
                            <div className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 size-4 shrink-0 text-amber-300" />
                                <span>{schoolLocation(school, language)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/10">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6">
                        <span>
                            Copyrights © {new Date().getFullYear()}{' '}
                            {schoolName(school, language)}. All Rights Reserved.
                        </span>
                        <button
                            type="button"
                            onClick={scrollToTop}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
                        >
                            {translateWebsiteText(language, 'Scroll to Top', 'ऊपर जाएं')}
                            <ArrowUp className="size-3.5" />
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
}
