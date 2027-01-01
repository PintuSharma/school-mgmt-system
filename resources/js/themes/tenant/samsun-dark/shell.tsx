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
    schoolLocation,
    schoolName,
    schoolOverview,
    schoolShortName,
    schoolSlogan,
} from '@/components/school/website-localized';
import campusHeroImg from '../ocean/assets/images/campus-hero.jpg';
import { resolveOceanPageBanner } from '../ocean/page-banner-artwork';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import manifest from './theme.json';

const palette = manifest.palette;

export default function SamsunDarkShell({
    page,
    school,
    sections,
    authenticated,
    links,
    eyebrow,
    title,
    intro,
    heroContent,
    hidePageHero = false,
    children,
}: TenantThemeLayoutProps) {
    const { language, setLanguage } = useWebsiteLanguage();
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const [scrolled, setScrolled] = React.useState(false);

    React.useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 36);
        };

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const pageNav = Array.isArray(page.nav) ? page.nav : [];
    const officeHours =
        Object.values(sections.contact_hours || {})[0] ||
        translateWebsiteText(
            language,
            'Mon - Sat, 8:00 AM - 3:00 PM',
            'सोम - शनि, सुबह 8:00 - दोपहर 3:00',
        );

    return (
        <div className="samsun-dark-theme flex min-h-screen flex-col overflow-x-hidden bg-black text-zinc-100">
            <Head
                title={`${page.name} | ${schoolShortName(school, language)}`}
            />

            {/* Top Utility Bar */}
            <div className="border-b border-white/10 bg-[#050507] text-xs text-zinc-400">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
                    <div className="flex flex-wrap items-center gap-4">
                        <span className="inline-flex items-center gap-2 font-medium text-zinc-200">
                            <span
                                className="size-1.5 rounded-full"
                                style={{ backgroundColor: palette.primary }}
                            />
                            {schoolBoard(school, language)}
                        </span>
                        {school.established && (
                            <span className="hidden text-zinc-500 sm:inline">
                                {translateWebsiteText(
                                    language,
                                    `Est. ${school.established}`,
                                    `स्थापना ${school.established}`,
                                )}
                            </span>
                        )}
                        {school.phone && (
                            <span className="hidden items-center gap-1.5 text-zinc-400 md:inline-flex">
                                <Phone className="size-3 text-[#2189ff]" />
                                {school.phone}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <div
                            className="inline-flex items-center overflow-hidden rounded-full border border-white/15 bg-white/5 p-0"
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
                                            ? 'bg-white text-black'
                                            : 'text-zinc-400 hover:text-white'
                                    }`}
                                >
                                    {option === 'en' ? 'EN' : 'हिंदी'}
                                </button>
                            ))}
                        </div>
                        <Link
                            href={authenticated ? links.dashboard : links.login}
                            className="hidden items-center gap-1 font-semibold text-[#2189ff] no-underline transition hover:text-white sm:inline-flex"
                        >
                            {authenticated
                                ? translateWebsiteText(
                                      language,
                                      'Dashboard',
                                      'डैशबोर्ड',
                                  )
                                : translateWebsiteText(
                                      language,
                                      'Portal Login',
                                      'पोर्टल लॉगिन',
                                  )}
                            <ArrowUpRight className="size-3" />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Sticky Morphing Header: Full-Width Black -> Centered White Container on Scroll */}
            <header
                className={`sd-scroll-morph sticky top-0 z-40 ${
                    scrolled ? 'px-4 pt-3 sm:px-6' : 'px-0 pt-0'
                }`}
            >
                <div
                    className={`sd-scroll-morph mx-auto flex items-center justify-between gap-4 backdrop-blur-xl ${
                        scrolled
                            ? 'max-w-6xl rounded-full border border-black/10 bg-white/95 px-5 py-2.5 text-black shadow-[0_20px_50px_-15px_rgba(0,0,0,0.45)]'
                            : 'max-w-none rounded-none border-b border-white/10 bg-black/95 px-4 py-3 text-white sm:px-8'
                    }`}
                >
                    <Link
                        href={pageNav[0]?.href ?? '/'}
                        className="flex min-w-0 shrink-0 items-center gap-3 no-underline"
                    >
                        <span
                            className={`sd-scroll-morph inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border ${
                                scrolled
                                    ? 'border-black/10 bg-zinc-100'
                                    : 'border-white/15 bg-[#0d0d10]'
                            }`}
                        >
                            {school.logo_url ? (
                                <img
                                    src={school.logo_url}
                                    alt={schoolShortName(school, language)}
                                    className="h-full w-full object-contain p-1"
                                />
                            ) : (
                                <GraduationCap className="size-5 text-[#2189ff]" />
                            )}
                        </span>
                        <div className="min-w-0">
                            <div
                                className={`sd-display max-w-[175px] truncate text-[17px] font-extrabold tracking-tight transition-colors duration-300 sm:max-w-[250px] sm:text-xl ${
                                    scrolled ? 'text-black' : 'text-white'
                                }`}
                            >
                                {schoolShortName(school, language)}
                            </div>
                            <div
                                className={`hidden max-w-[240px] truncate text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors duration-300 sm:block ${
                                    scrolled ? 'text-zinc-500' : 'text-zinc-400'
                                }`}
                            >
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
                        scrolled={scrolled}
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
                            scrolled={scrolled}
                        />
                        <button
                            type="button"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            className={`inline-flex size-10 items-center justify-center rounded-xl border transition lg:hidden ${
                                scrolled
                                    ? 'border-black/15 bg-zinc-100 text-black'
                                    : 'border-white/15 bg-[#0d0d10] text-white'
                            }`}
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
                    <div className="mx-auto max-w-6xl px-1 pb-4 lg:hidden">
                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                            mobile
                            scrolled={scrolled}
                        />
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="flex-1">
                {heroContent ? (
                    heroContent
                ) : !hidePageHero ? (
                    <div
                        className={`sd-scroll-morph ${
                            scrolled
                                ? 'mx-auto max-w-7xl px-4 pt-6 sm:px-6'
                                : 'w-full px-0 pt-0'
                        }`}
                    >
                        <section
                            className={`sd-scroll-morph relative overflow-hidden ${
                                scrolled
                                    ? 'rounded-[28px] border border-black/10 bg-white text-black shadow-[0_24px_60px_-24px_rgba(0,0,0,0.4)]'
                                    : 'rounded-none border-b border-white/10 bg-black text-white'
                            }`}
                        >
                            <img
                                src={resolveOceanPageBanner(page.name, school)}
                                alt=""
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                                    scrolled ? 'opacity-10' : 'opacity-35'
                                }`}
                            />
                            <div
                                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                                style={{
                                    opacity: scrolled ? 0 : 1,
                                    background:
                                        'radial-gradient(circle at 80% 20%, rgba(33, 137, 255, 0.22), transparent 45%), linear-gradient(95deg, rgba(0, 0, 0, 0.94) 0%, rgba(0, 0, 0, 0.72) 60%, rgba(0, 0, 0, 0.55) 100%)',
                                }}
                                aria-hidden="true"
                            />
                            <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
                                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                                    <div className="max-w-3xl">
                                        <div
                                            className={`sd-fade-up inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-bold tracking-[0.2em] uppercase transition-colors duration-300 ${
                                                scrolled
                                                    ? 'border-[#1428a0]/25 bg-[#1428a0]/10 text-[#1428a0]'
                                                    : 'border-[#2189ff]/40 bg-[#2189ff]/10 text-[#60a5fa]'
                                            }`}
                                        >
                                            {eyebrow ??
                                                schoolBoard(school, language)}
                                        </div>
                                        <h1
                                            className={`sd-hero-title sd-fade-up-delay-1 mt-4 transition-colors duration-300 ${
                                                scrolled
                                                    ? 'text-black'
                                                    : 'text-white'
                                            }`}
                                        >
                                            {title}
                                        </h1>
                                        <p
                                            className={`sd-body sd-fade-up-delay-2 mt-3.5 max-w-2xl transition-colors duration-300 ${
                                                scrolled
                                                    ? 'text-zinc-600'
                                                    : 'text-zinc-300'
                                            }`}
                                        >
                                            {intro}
                                        </p>
                                    </div>

                                    <div
                                        className={`sd-fade-up-delay-2 shrink-0 rounded-2xl border px-5 py-4 backdrop-blur-md transition-colors duration-300 ${
                                            scrolled
                                                ? 'border-black/10 bg-zinc-100/90 text-black'
                                                : 'border-white/10 bg-white/[0.04] text-white'
                                        }`}
                                    >
                                        <div
                                            className={`text-[11px] font-bold tracking-wider uppercase ${
                                                scrolled
                                                    ? 'text-[#1428a0]'
                                                    : 'text-[#2189ff]'
                                            }`}
                                        >
                                            {schoolName(school, language)}
                                        </div>
                                        <div
                                            className={`mt-1 text-xs ${
                                                scrolled
                                                    ? 'text-zinc-600'
                                                    : 'text-zinc-300'
                                            }`}
                                        >
                                            {schoolSlogan(school, language)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                ) : null}

                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
                    {children}
                </div>
            </main>

            {/* Flagship Dark Footer */}
            <footer className="relative border-t border-white/10 bg-[#050507] text-white">
                <img
                    src={campusHeroImg}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-12 hidden h-48 w-96 object-cover opacity-10 [mask-image:radial-gradient(ellipse_at_bottom_right,black,transparent_75%)] lg:block"
                />

                <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pt-12 pb-12 sm:px-6 lg:grid-cols-[1.25fr_0.9fr_1fr]">
                    <div>
                        <div className="flex items-start gap-3.5">
                            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#0d0d10] text-[#2189ff]">
                                <GraduationCap className="size-6" />
                            </span>
                            <div>
                                <div className="sd-card-title text-white">
                                    {schoolName(school, language)}
                                </div>
                                <div className="mt-0.5 text-xs font-semibold text-[#2189ff]">
                                    {schoolBoard(school, language)}
                                </div>
                            </div>
                        </div>
                        <p className="mt-4 max-w-md text-sm leading-6 text-zinc-400">
                            {schoolOverview(school, language)}
                        </p>
                    </div>

                    <div className="lg:border-l lg:border-white/10 lg:pl-8">
                        <div className="text-xs font-bold tracking-[0.2em] text-white uppercase">
                            {translateWebsiteText(
                                language,
                                'Explore',
                                'अन्वेषण करें',
                            )}
                        </div>
                        <div className="mt-2 h-0.5 w-10 rounded-full bg-[#2189ff]" />
                        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
                            {pageNav.map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className="sd-footer-link inline-flex items-center gap-1.5 no-underline"
                                >
                                    <span className="text-[#2189ff]">›</span>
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
                        <div className="text-xs font-bold tracking-[0.2em] text-white uppercase">
                            {translateWebsiteText(
                                language,
                                'Campus Office',
                                'कैंपस कार्यालय',
                            )}
                        </div>
                        <div className="mt-2 h-0.5 w-10 rounded-full bg-[#2189ff]" />
                        <div className="mt-5 space-y-3 text-sm text-zinc-300">
                            <div className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 size-4 shrink-0 text-[#2189ff]" />
                                <span>{schoolLocation(school, language)}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Phone className="size-4 shrink-0 text-[#2189ff]" />
                                <span>{school.phone}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Mail className="size-4 shrink-0 text-[#2189ff]" />
                                <span>{school.email}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Clock3 className="size-4 shrink-0 text-[#2189ff]" />
                                <span>{officeHours}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative border-t border-white/10 bg-black">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-zinc-500 sm:flex-row sm:px-6">
                        <span>
                            © {new Date().getFullYear()}{' '}
                            {schoolName(school, language)}. All rights reserved.
                        </span>
                        <span className="inline-flex items-center gap-2 text-zinc-400">
                            <span>Samsun Dark Flagship</span>
                            <GraduationCap className="size-4 text-[#2189ff]" />
                        </span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
