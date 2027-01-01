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
import campusHeroImg from './assets/images/campus-hero.jpg';
import Navigation from './navigation';
import { resolveOceanPageBanner } from './page-banner-artwork';
import manifest from './theme.json';

const palette = manifest.palette;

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
        <div className="ocean-theme flex min-h-screen flex-col overflow-x-hidden bg-[#f3f8fa] text-slate-900">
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
                        <div
                            className="inline-flex items-center overflow-hidden rounded-full border border-white/20 bg-white/5 p-0"
                            style={{ borderRadius: '9999px' }}
                        >
                            {(['en', 'hi'] as const).map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    onClick={() => setLanguage(option)}
                                    style={{ borderRadius: '9999px' }}
                                    className={`rounded-full px-3 py-1 text-[11px] leading-none font-semibold transition ${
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
                            src={resolveOceanPageBanner(page.name, school)}
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                        />
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(95deg, rgba(7, 21, 34, 0.82) 0%, rgba(11, 44, 61, 0.52) 52%, rgba(15, 118, 110, 0.34) 100%)',
                            }}
                            aria-hidden="true"
                        />
                        <div
                            className="pointer-events-none absolute inset-0 opacity-[0.06]"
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
                                        className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/35 px-3.5 py-1 text-xs font-bold tracking-[0.2em] uppercase backdrop-blur-sm"
                                        style={{ color: palette.accent }}
                                    >
                                        {eyebrow ?? schoolBoard(school, language)}
                                    </div>
                                    <h1 className="ocean-page-title mt-4 text-white drop-shadow-sm">
                                        {title}
                                    </h1>
                                    <p className="ocean-page-intro mt-3.5 max-w-2xl text-white/90">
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

            {/* Architectural Campus Footer with Curved Teal + Gold Wave */}
            <footer className="relative mt-4 bg-[#072a3a] text-white">
                {/* Top Curved Wave Transition */}
                <div className="pointer-events-none -mt-12 w-full overflow-hidden leading-none">
                    <svg
                        viewBox="0 0 1440 72"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        preserveAspectRatio="none"
                        className="h-12 w-full sm:h-16"
                    >
                        <path
                            d="M0 44C260 10 520 64 780 42C1040 20 1260 4 1440 26V72H0V44Z"
                            fill="#072a3a"
                        />
                        <path
                            d="M0 44C260 10 520 64 780 42C1040 20 1260 4 1440 26"
                            stroke="#f59e0b"
                            strokeWidth="2.5"
                            strokeOpacity="0.85"
                        />
                    </svg>
                </div>

                {/* Subtle Campus Building Silhouette on Bottom Right */}
                <img
                    src={campusHeroImg}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-10 hidden h-48 w-96 object-cover opacity-15 mix-blend-luminosity [mask-image:radial-gradient(ellipse_at_bottom_right,black,transparent_75%)] lg:block"
                />

                <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pt-6 pb-12 sm:px-6 lg:grid-cols-[1.25fr_0.9fr_1fr]">
                    <div>
                        <div className="flex items-start gap-3.5">
                            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-[#0b3b4e] text-amber-300 shadow-sm">
                                <GraduationCap className="size-6" />
                            </span>
                            <div>
                                <div className="compact-card-title text-white">
                                    {schoolName(school, language)}
                                </div>
                                <div className="ocean-badge-label mt-0.5 text-amber-300">
                                    {schoolBoard(school, language)}
                                </div>
                            </div>
                        </div>
                        <p className="compact-card-description mt-4 max-w-md text-white/75">
                            {schoolOverview(school, language)}
                        </p>
                    </div>

                    <div className="lg:border-l lg:border-white/10 lg:pl-8">
                        <div className="ocean-badge-label tracking-[0.2em] text-white uppercase">
                            {translateWebsiteText(language, 'Explore', 'अन्वेषण करें')}
                        </div>
                        <div className="mt-2 h-0.5 w-10 rounded-full bg-amber-400/80" />
                        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[14.5px]">
                            {pageNav.map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className="ocean-footer-link inline-flex items-center gap-1.5 text-white/85 no-underline transition hover:text-amber-300"
                                >
                                    <span className="text-amber-400">›</span>
                                    <span>
                                        {translateWebsiteNavLabel(
                                            language,
                                            item.key,
                                        )}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="lg:border-l lg:border-white/10 lg:pl-8">
                        <div className="ocean-badge-label tracking-[0.2em] text-white uppercase">
                            {translateWebsiteText(
                                language,
                                'Campus Office',
                                'कैंपस कार्यालय',
                            )}
                        </div>
                        <div className="mt-2 h-0.5 w-10 rounded-full bg-amber-400/80" />
                        <div className="compact-card-description mt-5 space-y-3 text-white/80">
                            <div className="flex items-start gap-2.5">
                                <MapPin className="mt-1 size-4 shrink-0 text-amber-300" />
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

                <div className="relative border-t border-white/10 bg-[#05212e]">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-[13px] text-white/70 sm:flex-row sm:px-6">
                        <span>
                            © {new Date().getFullYear()}{' '}
                            {schoolName(school, language)}. All rights reserved.
                        </span>
                        <span className="inline-flex items-center gap-2 text-white/80">
                            <span>Campus Classic Theme</span>
                            <GraduationCap className="size-4 text-amber-400" />
                        </span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
