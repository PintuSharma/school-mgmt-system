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
} from '@/components/school/website-localized';
import { resolveOceanPageBanner } from '../ocean/page-banner-artwork';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';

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

    const isInnerPage = !heroContent;
    const lightChrome = isInnerPage || scrolled;
    const pageNav = Array.isArray(page.nav) ? page.nav : [];
    const categoryCards = pageNav
        .filter((item) => item.key !== 'Home')
        .slice(0, 4);
    const officeHours =
        Object.values(sections.contact_hours || {})[0] ||
        translateWebsiteText(
            language,
            'Mon - Sat, 8:00 AM - 3:00 PM',
            'सोम - शनि, सुबह 8:00 - दोपहर 3:00',
        );

    return (
        <div
            className={`samsun-dark-theme flex min-h-screen flex-col overflow-x-hidden transition-colors duration-500 ${
                lightChrome ? 'bg-white text-black' : 'bg-black text-zinc-100'
            }`}
        >
            <Head
                title={`${page.name} | ${schoolShortName(school, language)}`}
            />

            {/* Minimal Right-Aligned Utility Bar (Samsung Support / Portal style) */}
            <div
                className={`text-[11px] transition-colors duration-500 ${
                    lightChrome
                        ? 'bg-white text-zinc-700'
                        : 'bg-black text-zinc-300'
                }`}
            >
                <div className="mx-auto flex max-w-7xl items-center justify-end gap-5 px-4 pt-2.5 pb-1 sm:px-8">
                    <div
                        className={`inline-flex items-center overflow-hidden rounded-full border p-0 ${
                            lightChrome
                                ? 'border-black/15 bg-zinc-100'
                                : 'border-white/20 bg-white/5'
                        }`}
                        style={{ borderRadius: '9999px' }}
                    >
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                onClick={() => setLanguage(option)}
                                style={{ borderRadius: '9999px' }}
                                className={`rounded-full px-2.5 py-0.5 text-[10px] leading-none font-semibold transition ${
                                    language === option
                                        ? lightChrome
                                            ? 'bg-black text-white'
                                            : 'bg-white text-black'
                                        : lightChrome
                                          ? 'text-zinc-600 hover:text-black'
                                          : 'text-zinc-400 hover:text-white'
                                }`}
                            >
                                {option === 'en' ? 'EN' : 'हिंदी'}
                            </button>
                        ))}
                    </div>
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className={`inline-flex items-center gap-1 font-semibold no-underline transition ${
                            lightChrome
                                ? 'text-black hover:text-[#1428a0]'
                                : 'text-white/90 hover:text-white'
                        }`}
                    >
                        <span>
                            {authenticated
                                ? translateWebsiteText(
                                      language,
                                      'Dashboard',
                                      'डैशबोर्ड',
                                  )
                                : translateWebsiteText(
                                      language,
                                      'For Portal',
                                      'पोर्टल लॉगिन',
                                  )}
                        </span>
                        <ArrowUpRight className="size-3" />
                    </Link>
                </div>
            </div>

            {/* Sticky Morphing Header */}
            <header
                className={`sd-scroll-morph sticky top-0 z-40 ${
                    scrolled ? 'px-4 pt-2 sm:px-6' : 'px-0 pt-0'
                }`}
            >
                <div
                    className={`sd-scroll-morph mx-auto flex items-center justify-between gap-6 backdrop-blur-xl ${
                        scrolled
                            ? 'max-w-7xl rounded-full border border-black/10 bg-white/95 px-5 py-2.5 text-black shadow-[0_18px_44px_-16px_rgba(0,0,0,0.22)]'
                            : lightChrome
                              ? 'max-w-7xl rounded-none border-b border-zinc-200/80 bg-white/95 px-4 py-3 text-black sm:px-8'
                              : 'max-w-7xl rounded-none bg-black/95 px-4 py-3 text-white sm:px-8'
                    }`}
                >
                    <div className="flex min-w-0 items-center gap-8">
                        <Link
                            href={pageNav[0]?.href ?? '/'}
                            className="flex min-w-0 shrink-0 items-center gap-2.5 no-underline"
                        >
                            {school.logo_url && (
                                <img
                                    src={school.logo_url}
                                    alt={schoolShortName(school, language)}
                                    className="size-7 shrink-0 rounded-md object-contain"
                                />
                            )}
                            <span
                                className={`sd-display max-w-[175px] truncate text-[17px] font-extrabold tracking-[0.06em] uppercase transition-colors duration-300 sm:max-w-[230px] sm:text-lg ${
                                    lightChrome ? 'text-black' : 'text-white'
                                }`}
                            >
                                {schoolShortName(school, language)}
                            </span>
                        </Link>

                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                            mode="nav-only"
                            scrolled={lightChrome}
                        />
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                            mode="actions-only"
                            scrolled={lightChrome}
                        />
                        <button
                            type="button"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            className={`inline-flex size-9 items-center justify-center rounded-full border transition lg:hidden ${
                                lightChrome
                                    ? 'border-black/15 bg-zinc-100 text-black'
                                    : 'border-white/20 bg-white/5 text-white'
                            }`}
                            aria-label="Toggle Menu"
                        >
                            {mobileOpen ? (
                                <X className="size-4" />
                            ) : (
                                <Menu className="size-4" />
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
                            scrolled={lightChrome}
                        />
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="flex-1">
                {heroContent ? (
                    heroContent
                ) : !hidePageHero ? (
                    <section className="bg-white pt-8 pb-4 text-black sm:pt-10">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6">
                            {/* Bold Geometric Page Title (Samsung Explore Style) */}
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                                <div>
                                    {eyebrow && (
                                        <div className="text-xs font-bold tracking-[0.16em] text-[#0070f3] uppercase">
                                            {eyebrow}
                                        </div>
                                    )}
                                    <h1 className="sd-display mt-1 text-2xl font-extrabold tracking-tight text-black sm:text-3xl lg:text-4xl">
                                        {title}
                                    </h1>
                                </div>
                                <p className="max-w-md text-xs leading-relaxed text-zinc-600 sm:text-right sm:text-sm">
                                    {intro}
                                </p>
                            </div>

                            {/* 4-Column Category Switcher Strip (matching Samsung screenshot) */}
                            {categoryCards.length > 0 && (
                                <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                                    {categoryCards.map((item) => {
                                        const isActive =
                                            item.key === page.name;

                                        return (
                                            <Link
                                                key={item.key}
                                                href={item.href}
                                                className={`group flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 no-underline transition ${
                                                    isActive
                                                        ? 'border border-black bg-white shadow-2xs'
                                                        : 'border border-transparent bg-[#f7f7f7] hover:bg-[#efefef]'
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <div className="truncate text-sm font-bold text-black">
                                                        {translateWebsiteNavLabel(
                                                            language,
                                                            item.key,
                                                        )}
                                                    </div>
                                                    {isActive && (
                                                        <div className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500">
                                                            {schoolShortName(
                                                                school,
                                                                language,
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                                <img
                                                    src={resolveOceanPageBanner(
                                                        item.key,
                                                        school,
                                                    )}
                                                    alt=""
                                                    aria-hidden="true"
                                                    className="hidden h-11 w-14 shrink-0 rounded-md object-cover transition group-hover:scale-105 sm:block"
                                                />
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Centered Tab Links + Right Blue Action Pill */}
                            <div className="mt-7 flex flex-col items-center justify-between gap-4 border-b border-zinc-200 pb-4 sm:flex-row">
                                <div className="hidden text-xs font-bold text-zinc-500 sm:block">
                                    {schoolBoard(school, language)}
                                </div>

                                <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold">
                                    <span className="border-b-2 border-black pb-1 font-bold text-black">
                                        {translateWebsiteText(
                                            language,
                                            'All',
                                            'सभी',
                                        )}
                                    </span>
                                    {pageNav.slice(1, 5).map((item) => (
                                        <Link
                                            key={`subtab-${item.key}`}
                                            href={item.href}
                                            className={`pb-1 no-underline transition ${
                                                item.key === page.name
                                                    ? 'font-bold text-black'
                                                    : 'text-zinc-600 hover:text-black'
                                            }`}
                                        >
                                            {translateWebsiteNavLabel(
                                                language,
                                                item.key,
                                            )}
                                        </Link>
                                    ))}
                                </div>

                                <Link
                                    href={
                                        authenticated
                                            ? links.dashboard
                                            : links.login
                                    }
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#0070f3] px-3.5 py-1.5 text-xs font-bold text-white no-underline transition hover:bg-[#005ad1]"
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
                                                  'Get to know Portal',
                                                  'स्कूल पोर्टल देखें',
                                              )}
                                    </span>
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                            </div>
                        </div>
                    </section>
                ) : null}

                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
                    {children}
                </div>
            </main>

            {/* Samsung India Style Multi-Column White Footer */}
            <footer className="border-t border-zinc-200 bg-white text-zinc-800">
                <div className="mx-auto grid max-w-7xl grid-cols-2 divide-zinc-200 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x">
                    {/* Column 1: Explore */}
                    <div className="px-4 py-8 sm:px-6">
                        <div className="text-sm font-bold text-black">
                            {translateWebsiteText(
                                language,
                                'Explore',
                                'अन्वेषण करें',
                            )}
                        </div>
                        <ul className="mt-4 space-y-2.5">
                            {pageNav
                                .filter(
                                    (item) =>
                                        ![
                                            'Academics',
                                            'Admissions',
                                            'Board Results',
                                            'Previous Year Papers',
                                        ].includes(item.key),
                                )
                                .map((item) => (
                                    <li key={item.key}>
                                        <Link
                                            href={item.href}
                                            className="sd-footer-link"
                                        >
                                            {translateWebsiteNavLabel(
                                                language,
                                                item.key,
                                            )}
                                        </Link>
                                    </li>
                                ))}
                        </ul>
                    </div>

                    {/* Column 2: Academics */}
                    <div className="px-4 py-8 sm:px-6">
                        <div className="text-sm font-bold text-black">
                            {translateWebsiteText(
                                language,
                                'Academics',
                                'शैक्षणिक',
                            )}
                        </div>
                        <ul className="mt-4 space-y-2.5">
                            {pageNav
                                .filter((item) =>
                                    [
                                        'Academics',
                                        'Admissions',
                                        'Board Results',
                                        'Previous Year Papers',
                                    ].includes(item.key),
                                )
                                .map((item) => (
                                    <li key={item.key}>
                                        <Link
                                            href={item.href}
                                            className="sd-footer-link"
                                        >
                                            {translateWebsiteNavLabel(
                                                language,
                                                item.key,
                                            )}
                                        </Link>
                                    </li>
                                ))}
                        </ul>
                    </div>

                    {/* Column 3: Support & Office */}
                    <div className="px-4 py-8 sm:px-6">
                        <div className="text-sm font-bold text-black">
                            {translateWebsiteText(
                                language,
                                'Support',
                                'सहायता',
                            )}
                        </div>
                        <ul className="mt-4 space-y-2.5 text-[12.5px] text-zinc-700">
                            {pageNav.find((i) => i.key === 'Contact Us') && (
                                <li>
                                    <Link
                                        href={
                                            pageNav.find(
                                                (i) => i.key === 'Contact Us',
                                            )!.href
                                        }
                                        className="sd-footer-link"
                                    >
                                        {translateWebsiteText(
                                            language,
                                            'Contact Office',
                                            'संपर्क कार्यालय',
                                        )}
                                    </Link>
                                </li>
                            )}
                            {school.phone && (
                                <li className="flex items-center gap-1.5">
                                    <Phone className="size-3.5 shrink-0 text-zinc-500" />
                                    <span>{school.phone}</span>
                                </li>
                            )}
                            {school.email && (
                                <li className="flex items-center gap-1.5 break-all">
                                    <Mail className="size-3.5 shrink-0 text-zinc-500" />
                                    <span>{school.email}</span>
                                </li>
                            )}
                            <li className="flex items-start gap-1.5">
                                <Clock3 className="mt-0.5 size-3.5 shrink-0 text-zinc-500" />
                                <span>{officeHours}</span>
                            </li>
                        </ul>
                    </div>

                    {/* Column 4: Account & Portal */}
                    <div className="px-4 py-8 sm:px-6">
                        <div className="text-sm font-bold text-black">
                            {translateWebsiteText(
                                language,
                                'Account',
                                'पोर्टल खाता',
                            )}
                        </div>
                        <ul className="mt-4 space-y-2.5">
                            <li>
                                <Link
                                    href={
                                        authenticated
                                            ? links.dashboard
                                            : links.login
                                    }
                                    className="sd-footer-link inline-flex items-center gap-1"
                                >
                                    <span>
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
                                    </span>
                                    <ArrowUpRight className="size-3" />
                                </Link>
                            </li>
                            <li className="text-[12.5px] text-zinc-600">
                                {schoolBoard(school, language)}
                            </li>
                            {school.established && (
                                <li className="text-[12.5px] text-zinc-600">
                                    {translateWebsiteText(
                                        language,
                                        `Est. ${school.established}`,
                                        `स्थापना ${school.established}`,
                                    )}
                                </li>
                            )}
                        </ul>
                    </div>

                    {/* Column 5: About Us */}
                    <div className="col-span-2 px-4 py-8 sm:col-span-1 sm:px-6">
                        <div className="text-sm font-bold text-black">
                            {translateWebsiteText(
                                language,
                                'About Us',
                                'हमारे बारे में',
                            )}
                        </div>
                        <p className="mt-4 text-[12.5px] leading-relaxed text-zinc-600">
                            {schoolOverview(school, language)}
                        </p>
                    </div>
                </div>

                {/* Middle Copyright & Campus Address Strip */}
                <div className="border-t border-zinc-200">
                    <div className="mx-auto max-w-7xl space-y-2 px-4 py-6 text-[11.5px] leading-relaxed text-zinc-600 sm:px-6">
                        <div>
                            Copyright © {new Date().getFullYear()}{' '}
                            {schoolName(school, language)}. All Rights
                            reserved.
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <span className="inline-flex items-center gap-1">
                                <MapPin className="size-3 text-zinc-500" />
                                {translateWebsiteText(
                                    language,
                                    'Campus Address:',
                                    'परिसर पता:',
                                )}{' '}
                                {schoolLocation(school, language)}
                            </span>
                            {school.phone && (
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Helpline:',
                                        'हेल्पलाइन:',
                                    )}{' '}
                                    {school.phone}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom Language & Quick Links Bar */}
                <div className="border-t border-zinc-200">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-zinc-700 sm:flex-row sm:px-6">
                        <div className="flex flex-wrap items-center gap-4">
                            <span className="font-bold text-black">
                                India /{' '}
                                {language === 'hi' ? 'हिंदी' : 'English'}
                            </span>
                            <span className="hidden h-3 w-px bg-zinc-300 sm:inline-block" />
                            <div className="flex flex-wrap items-center gap-4">
                                {pageNav.slice(0, 4).map((item) => (
                                    <Link
                                        key={`btm-${item.key}`}
                                        href={item.href}
                                        className="sd-footer-link"
                                    >
                                        {translateWebsiteNavLabel(
                                            language,
                                            item.key,
                                        )}
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <span className="inline-flex items-center gap-2 text-xs text-zinc-500">
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Stay in the Loop',
                                    'जुड़े रहें',
                                )}
                            </span>
                            <GraduationCap className="size-4 text-black" />
                        </span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
