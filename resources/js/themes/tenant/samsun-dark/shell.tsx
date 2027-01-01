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
        <div
            className={`samsun-dark-theme flex min-h-screen flex-col overflow-x-hidden transition-colors duration-500 ${
                scrolled ? 'bg-white text-black' : 'bg-black text-zinc-100'
            }`}
        >
            <Head
                title={`${page.name} | ${schoolShortName(school, language)}`}
            />

            {/* Minimal Right-Aligned Utility Bar (Samsung Support / Portal style) */}
            <div
                className={`text-[11px] transition-colors duration-500 ${
                    scrolled
                        ? 'bg-white text-zinc-700'
                        : 'bg-black text-zinc-300'
                }`}
            >
                <div className="mx-auto flex max-w-7xl items-center justify-end gap-5 px-4 pt-2.5 pb-1 sm:px-8">
                    <div
                        className={`inline-flex items-center overflow-hidden rounded-full border p-0 ${
                            scrolled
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
                                        ? scrolled
                                            ? 'bg-black text-white'
                                            : 'bg-white text-black'
                                        : scrolled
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
                            scrolled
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

            {/* Sticky Morphing Header: Seamless Full-Width Black -> Centered White Container on Scroll */}
            <header
                className={`sd-scroll-morph sticky top-0 z-40 ${
                    scrolled ? 'px-4 pt-2 sm:px-6' : 'px-0 pt-0'
                }`}
            >
                <div
                    className={`sd-scroll-morph mx-auto flex items-center justify-between gap-6 backdrop-blur-xl ${
                        scrolled
                            ? 'max-w-7xl rounded-full border border-black/10 bg-white/95 px-5 py-2.5 text-black shadow-[0_18px_44px_-16px_rgba(0,0,0,0.22)]'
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
                                    scrolled ? 'text-black' : 'text-white'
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
                            scrolled={scrolled}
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
                            scrolled={scrolled}
                        />
                        <button
                            type="button"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            className={`inline-flex size-9 items-center justify-center rounded-full border transition lg:hidden ${
                                scrolled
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
                                ? 'mx-auto max-w-7xl px-4 pt-4 sm:px-6'
                                : 'w-full px-0 pt-0'
                        }`}
                    >
                        <section
                            className={`sd-scroll-morph relative overflow-hidden bg-black text-white ${
                                scrolled
                                    ? 'rounded-2xl shadow-[0_24px_60px_-24px_rgba(0,0,0,0.4)]'
                                    : 'rounded-none border-b border-white/10'
                            }`}
                        >
                            <img
                                src={resolveOceanPageBanner(page.name, school)}
                                alt=""
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
                            />
                            <div
                                className="pointer-events-none absolute inset-0"
                                style={{
                                    background:
                                        'radial-gradient(circle at 80% 20%, rgba(33, 137, 255, 0.22), transparent 45%), linear-gradient(95deg, rgba(0, 0, 0, 0.94) 0%, rgba(0, 0, 0, 0.72) 60%, rgba(0, 0, 0, 0.55) 100%)',
                                }}
                                aria-hidden="true"
                            />
                            <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
                                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                                    <div className="max-w-3xl">
                                        <div className="sd-fade-up inline-flex items-center gap-2 rounded-full border border-[#2189ff]/40 bg-[#2189ff]/10 px-3.5 py-1 text-xs font-bold tracking-[0.2em] text-[#60a5fa] uppercase">
                                            {eyebrow ??
                                                schoolBoard(school, language)}
                                        </div>
                                        <h1 className="sd-hero-title sd-fade-up-delay-1 mt-4 text-white">
                                            {title}
                                        </h1>
                                        <p className="sd-body sd-fade-up-delay-2 mt-3.5 max-w-2xl text-zinc-300">
                                            {intro}
                                        </p>
                                    </div>

                                    <div className="sd-fade-up-delay-2 shrink-0 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-white backdrop-blur-md">
                                        <div className="text-[11px] font-bold tracking-wider text-[#2189ff] uppercase">
                                            {schoolName(school, language)}
                                        </div>
                                        <div className="mt-1 text-xs text-zinc-300">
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
