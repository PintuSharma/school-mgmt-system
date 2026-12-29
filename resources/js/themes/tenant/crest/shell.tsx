import { Head, Link } from '@inertiajs/react';
import {
    ArrowUp,
    ChevronRight,
    GraduationCap,
    Home,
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
import { resolveTenantPageBanner } from '../page-banner-artwork';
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
    const [scrollProgress, setScrollProgress] = React.useState(0);
    const mainRef = React.useRef<HTMLElement>(null);
    const pageNav = Array.isArray(page?.nav) ? page.nav : [];
    const officeHours =
        Object.values(schoolContactHours(sections, language)).find(Boolean) ??
        translateWebsiteText(
            language,
            'Mon - Sat: 08:30 AM - 05:00 PM',
            'सोम - शनि: सुबह 08:30 - शाम 05:00',
        );

    React.useEffect(() => {
        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight =
                document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(
                docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0,
            );
        };

        updateProgress();
        window.addEventListener('scroll', updateProgress, { passive: true });
        return () => window.removeEventListener('scroll', updateProgress);
    }, []);

    React.useEffect(() => {
        const container = mainRef.current;
        if (!container) return;

        const targets = Array.from(
            container.querySelectorAll<HTMLElement>('section, footer'),
        );
        if (targets.length === 0) return;

        // Keep the first above-the-fold hero section visible immediately
        targets.forEach((el, index) => {
            if (index === 0) {
                el.classList.remove('crest-reveal');
                el.classList.add('is-visible');
                return;
            }
            const rect = el.getBoundingClientRect();
            el.classList.add('crest-reveal');
            if (rect.top < window.innerHeight * 0.92) {
                el.classList.add('is-visible');
            }
        });

        if (typeof IntersectionObserver === 'undefined') {
            targets.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
        );

        targets.forEach((el, index) => {
            if (index > 0 && !el.classList.contains('is-visible')) {
                observer.observe(el);
            }
        });

        return () => observer.disconnect();
    }, [page.name]);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="crest-shell flex min-h-screen flex-col overflow-x-hidden bg-white font-sans text-slate-900 antialiased">
            <Head
                title={`${page.name} | ${schoolShortName(school, language)}`}
            />

            {/* Clean White Sticky Navbar with Top Scroll Progress Bar */}
            <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
                <div
                    className="h-0.5 transition-[width] duration-150 ease-out"
                    style={{
                        width: `${scrollProgress}%`,
                        background: `linear-gradient(90deg, ${palette.secondary}, ${palette.primary})`,
                    }}
                />
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
                    <Link
                        href={pageNav[0]?.href ?? '/'}
                        className="flex min-w-0 shrink-0 items-center gap-2.5"
                    >
                        <span
                            className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 sm:size-11"
                            style={{
                                borderColor: palette.secondary,
                                backgroundColor: school.logo_url
                                    ? '#ffffff'
                                    : palette.secondary,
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
                        <div className="min-w-0 max-w-[160px] sm:max-w-[185px]">
                            <div
                                className="truncate text-sm font-extrabold tracking-tight sm:text-base"
                                style={{ color: palette.secondary }}
                            >
                                {schoolShortName(school, language)}
                            </div>
                            <div className="hidden truncate text-[11px] font-medium text-slate-500 sm:block">
                                {schoolSlogan(school, language)}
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
                            className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 xl:hidden"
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
                    <div className="mx-auto max-w-7xl px-4 pb-4 xl:hidden">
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
            <main ref={mainRef} className="flex-1">
                {heroContent ? (
                    heroContent
                ) : !hidePageHero ? (
                    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
                        <div
                            className="crest-fade-up grid items-center gap-8 rounded-[28px] p-6 text-white shadow-lg sm:p-10 lg:grid-cols-[1.05fr_0.95fr]"
                            style={{ backgroundColor: palette.primary }}
                        >
                            <div>
                                <div className="text-xs font-semibold tracking-[0.2em] text-white/90 uppercase">
                                    {schoolName(school, language)}
                                </div>
                                <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                                    {title || eyebrow}
                                </h1>
                                <div className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold backdrop-blur-xs">
                                    <Link
                                        href={pageNav[0]?.href ?? '/'}
                                        className="inline-flex items-center gap-1.5 text-white transition hover:text-amber-200"
                                    >
                                        <Home className="size-3.5 text-amber-300" />
                                        <span>
                                            {translateWebsiteText(
                                                language,
                                                'Home',
                                                'होम',
                                            )}
                                        </span>
                                    </Link>
                                    <ChevronRight className="size-3.5 text-amber-300" />
                                    <span className="text-amber-300">
                                        {title || eyebrow}
                                    </span>
                                </div>
                            </div>

                            <div className="group overflow-hidden rounded-2xl bg-white/10 shadow-md">
                                <img
                                    src={
                                        resolveTenantPageBanner(
                                            page.name,
                                            school,
                                        ) ||
                                        '/images/central-home/campus-hero.webp'
                                    }
                                    alt={title}
                                    className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-64"
                                />
                            </div>
                        </div>
                    </section>
                ) : null}

                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
                    {children}
                </div>
            </main>

            {/* Full-Width Vibrant Orange Footer (Screenshot 2 style) */}
            <footer
                className="relative text-white"
                style={{ background: palette.primary, backgroundColor: palette.primary }}
            >
                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.25fr_0.75fr_0.85fr_1.15fr]">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="inline-flex size-11 items-center justify-center rounded-full bg-white text-[#ec6221]">
                                <GraduationCap className="size-6" />
                            </span>
                            <div>
                                <div className="text-lg font-extrabold">
                                    {schoolName(school, language)}
                                </div>
                                <div className="text-xs text-white/85">
                                    {schoolBoard(school, language)}
                                </div>
                            </div>
                        </div>
                        <p className="mt-4 max-w-xs text-sm leading-6 text-white/90">
                            {schoolSlogan(school, language)}
                        </p>
                        <div className="mt-5 flex items-center gap-2.5">
                            <Link
                                href={authenticated ? links.dashboard : links.login}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/30"
                            >
                                <LockKeyhole className="size-3.5" />
                                {authenticated
                                    ? translateWebsiteText(language, 'Dashboard', 'डैशबोर्ड')
                                    : translateWebsiteText(language, 'Portal Login', 'पोर्टल लॉगिन')}
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-white">
                            {translateWebsiteText(language, 'Quick Links', 'त्वरित लिंक')}
                        </h4>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {pageNav.slice(0, 6).map((item) => (
                                <li key={item.key}>
                                    <Link
                                        href={item.href}
                                        className="inline-block text-white/95 transition duration-200 hover:translate-x-1 hover:text-white"
                                    >
                                        {translateWebsiteNavLabel(language, item.key)}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-white">
                            {translateWebsiteText(language, 'Working Hours', 'कार्य समय')}
                        </h4>
                        <div className="mt-4 space-y-2.5 text-sm text-white/90">
                            <div>{officeHours}</div>
                            <div>
                                {translateWebsiteText(
                                    language,
                                    'Sun: Closed',
                                    'रविवार: अवकाश',
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-white">
                            {translateWebsiteText(language, 'Contact Us', 'संपर्क करें')}
                        </h4>
                        <div className="mt-4 space-y-3 text-sm text-white/90">
                            <div className="flex items-center gap-2.5">
                                <Phone className="size-4 shrink-0" />
                                <span>{school.phone}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Mail className="size-4 shrink-0" />
                                <span className="break-all">{school.email}</span>
                            </div>
                            <div className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 size-4 shrink-0" />
                                <span>{schoolLocation(school, language)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/25">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-white/90 sm:px-6">
                        <span>
                            Copyrights © {new Date().getFullYear()}{' '}
                            {schoolName(school, language)}. All Rights Reserved.
                        </span>
                        <div className="flex flex-wrap items-center gap-4">
                            {pageNav.slice(1, 5).map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className="text-white/90 hover:text-white"
                                >
                                    {translateWebsiteNavLabel(language, item.key)}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Floating Navy Scroll-to-Top Button (Screenshot 2 bottom-right) */}
                <button
                    type="button"
                    onClick={scrollToTop}
                    aria-label="Scroll to top"
                    className="absolute right-5 bottom-5 inline-flex size-10 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-105"
                    style={{ backgroundColor: palette.secondary }}
                >
                    <ArrowUp className="size-4" />
                </button>
            </footer>
        </div>
    );
}
