import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUp,
    Award,
    ChevronRight,
    Globe,
    GraduationCap,
    Home,
    LockKeyhole,
    Mail,
    MapPin,
    Menu,
    Phone,
    Search,
    ShieldCheck,
    Sparkles,
    X,
} from 'lucide-react';
import * as React from 'react';
import {
    translatePortalLabel,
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

export default function ColourtrendThemeShell(props: TenantThemeLayoutProps) {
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
    const [scrolled, setScrolled] = React.useState(false);
    const [searchTerm, setSearchTerm] = React.useState('');
    const [newsletterEmail, setNewsletterEmail] = React.useState('');
    const [newsletterDone, setNewsletterDone] = React.useState(false);
    const mainRef = React.useRef<HTMLElement>(null);
    const pageNav = Array.isArray(page?.nav) ? page.nav : [];

    const officeHours =
        Object.values(schoolContactHours(sections, language)).find(Boolean) ??
        translateWebsiteText(
            language,
            'Mon - Sat: 08:00 AM - 04:00 PM',
            'सोम - शनि: सुबह 08:00 - शाम 04:00',
        );

    React.useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 36);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    React.useEffect(() => {
        const container = mainRef.current;
        if (!container) return;

        const targets = Array.from(
            container.querySelectorAll<HTMLElement>('section, footer'),
        );
        if (targets.length === 0) return;

        targets.forEach((el, index) => {
            if (index === 0) {
                el.classList.remove('ct-reveal');
                el.classList.add('is-visible');
                return;
            }
            const rect = el.getBoundingClientRect();
            el.classList.add('ct-reveal');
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
    }, [page?.name]);

    const name = schoolName(school, language);
    const shortName = schoolShortName(school, language);
    const location = schoolLocation(school, language);
    const board = schoolBoard(school, language);
    const slogan = schoolSlogan(school, language);
    const bannerArtwork = resolveTenantPageBanner(
        page?.name ?? 'Page',
        sections,
    );

    const blogsHref =
        pageNav.find((item) => item.key === 'Blogs')?.href ?? links.home;
    const contactHref =
        pageNav.find((item) => item.key === 'Contact')?.href ?? links.home;
    const admissionsHref =
        pageNav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const resultsHref =
        pageNav.find((item) => item.key === 'Board Results')?.href ?? links.home;
    const papersHref =
        pageNav.find((item) => item.key === 'Previous Papers')?.href ??
        links.home;

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const q = searchTerm.trim();
        if (!q) {
            router.visit(blogsHref);
            return;
        }
        const separator = blogsHref.includes('?') ? '&' : '?';
        router.visit(`${blogsHref}${separator}search=${encodeURIComponent(q)}`);
    };

    return (
        <div className="colourtrend-shell flex min-h-screen flex-col overflow-x-hidden bg-white text-[#182230] antialiased">
            <Head title={`${title} - ${name}`} />

            {/* Sticky 3-Tier Colourtrend Header */}
            <header className="sticky top-0 z-50 bg-white shadow-xs">
                {/* Tier 1: Top Utility Strip (collapses on scroll) */}
                <div
                    className={`overflow-hidden transition-all duration-300 ${
                        scrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'
                    }`}
                    style={{ backgroundColor: palette.primary }}
                >
                    <div className="ct-font-body-ui mx-auto flex h-9 max-w-[1600px] items-center justify-between px-4 text-[12.5px] text-[#DCE4EE] sm:px-8">
                        <div className="flex items-center gap-2 truncate">
                            <MapPin
                                className="size-3.5 shrink-0"
                                style={{ color: palette.secondary }}
                            />
                            <span className="truncate font-semibold text-white">
                                {translateWebsiteText(
                                    language,
                                    `Admissions Open • ${location || 'Main Campus'}`,
                                    `प्रवेश प्रारंभ • ${location || 'मुख्य परिसर'}`,
                                )}
                            </span>
                        </div>
                        <div className="hidden items-center gap-4 md:flex">
                            <Link
                                href={resultsHref}
                                className="text-[#DCE4EE] transition hover:text-[#C5A46D]"
                            >
                                {translateWebsiteText(
                                    language,
                                    'Board Results',
                                    'बोर्ड परिणाम',
                                )}
                            </Link>
                            <span className="h-3.5 w-px bg-white/20" />
                            <Link
                                href={papersHref}
                                className="text-[#DCE4EE] transition hover:text-[#C5A46D]"
                            >
                                {translateWebsiteText(
                                    language,
                                    'Previous Papers',
                                    'पिछले प्रश्नपत्र',
                                )}
                            </Link>
                            {school.phone && (
                                <>
                                    <span className="h-3.5 w-px bg-white/20" />
                                    <a
                                        href={`tel:${school.phone}`}
                                        className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#C5A46D]"
                                    >
                                        <Phone
                                            className="size-3"
                                            style={{ color: palette.secondary }}
                                        />
                                        {school.phone}
                                    </a>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Tier 2: Main Brand, Pill Search & Utilities Bar */}
                <div className="border-b border-[#E2E8F0] bg-white">
                    <div
                        className={`mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 transition-all duration-200 sm:px-8 ${
                            scrolled ? 'h-[66px]' : 'h-[78px]'
                        }`}
                    >
                        {/* Brand */}
                        <Link
                            href={links.home}
                            className="flex shrink-0 items-center gap-3"
                        >
                            {school.logo_url ? (
                                <img
                                    src={school.logo_url}
                                    alt={name}
                                    className="h-12 w-12 rounded-xl border border-[#E2E8F0] object-cover shadow-xs"
                                />
                            ) : (
                                <div
                                    className="flex size-12 items-center justify-center rounded-xl text-white shadow-sm"
                                    style={{
                                        background: `linear-gradient(135deg, ${palette.accent} 0%, ${palette.primary} 100%)`,
                                    }}
                                >
                                    <GraduationCap className="size-6" />
                                </div>
                            )}
                            <div className="min-w-0">
                                <div className="truncate text-[17px] leading-tight font-extrabold tracking-tight text-[#00205B] sm:text-[19px]">
                                    {shortName}
                                </div>
                                <div className="ct-font-body-ui truncate text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
                                    {board || slogan}
                                </div>
                            </div>
                        </Link>

                        {/* Center Pill Search */}
                        <form
                            onSubmit={handleSearchSubmit}
                            className="hidden max-w-xl flex-1 items-center rounded-full border border-[#CBD5E1] bg-[#F8FAFC] p-1 pl-4 transition focus-within:border-[#0757A3] focus-within:bg-white lg:flex"
                        >
                            <Search className="mr-2.5 size-4 shrink-0 text-[#7C8798]" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder={translateWebsiteText(
                                    language,
                                    'Search articles, academics, admissions or notices...',
                                    'लेख, शिक्षा, प्रवेश या सूचनाएं खोजें...',
                                )}
                                className="ct-font-body-ui w-full bg-transparent text-[13.5px] text-[#182230] placeholder-[#7C8798] outline-none"
                            />
                            <button
                                type="submit"
                                className="ct-font-ui shrink-0 rounded-full px-5 py-1.5 text-xs font-bold tracking-wider text-white uppercase transition hover:opacity-90"
                                style={{ backgroundColor: palette.primary }}
                            >
                                {translateWebsiteText(language, 'Search', 'खोजें')}
                            </button>
                        </form>

                        {/* Right Utilities */}
                        <div className="flex items-center gap-3">
                            <div className="hidden items-center gap-2 text-right md:flex">
                                <MapPin className="size-4 text-[#0757A3]" />
                                <div className="ct-font-body-ui text-left leading-tight">
                                    <div className="text-[10.5px] font-medium text-[#64748B]">
                                        {translateWebsiteText(
                                            language,
                                            'Campus',
                                            'परिसर',
                                        )}
                                    </div>
                                    <div className="max-w-[140px] truncate text-xs font-bold text-[#00205B]">
                                        {location || 'Main Campus'}
                                    </div>
                                </div>
                            </div>

                            <div className="hidden items-center overflow-hidden rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 sm:inline-flex">
                                {(['en', 'hi'] as const).map((opt) => (
                                    <button
                                        key={opt}
                                        type="button"
                                        onClick={() => setLanguage(opt)}
                                        className={`ct-font-ui rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                                            language === opt
                                                ? 'text-white'
                                                : 'text-[#64748B] hover:text-[#071D36]'
                                        }`}
                                        style={
                                            language === opt
                                                ? { backgroundColor: palette.primary }
                                                : undefined
                                        }
                                    >
                                        {opt === 'en' ? 'EN' : 'हिं'}
                                    </button>
                                ))}
                            </div>

                            <Link
                                href={
                                    authenticated ? links.dashboard : links.login
                                }
                                className="ct-font-ui inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white transition hover:opacity-90"
                                style={{ backgroundColor: palette.primary }}
                            >
                                <LockKeyhole className="size-3.5 text-[#C5A46D]" />
                                <span className="hidden sm:inline">
                                    {translatePortalLabel(
                                        language,
                                        authenticated,
                                    )}
                                </span>
                            </Link>

                            <button
                                type="button"
                                onClick={() => setMobileOpen((o) => !o)}
                                className="inline-flex size-10 items-center justify-center rounded-full border border-[#CBD5E1] text-[#071D36] xl:hidden"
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
                </div>

                {/* Tier 3: Deep Navy Navigation Bar with 3px Gold Bottom Border */}
                <div
                    className="hidden border-b-[3px] xl:block"
                    style={{
                        backgroundColor: palette.primary,
                        borderBottomColor: palette.secondary,
                    }}
                >
                    <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                        />
                    </div>
                </div>

                {mobileOpen && (
                    <div className="mx-auto max-w-[1600px] px-4 pb-4 xl:hidden">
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

            <main ref={mainRef} className="flex-1">
                {/* Inner Page Colourtrend Rounded Dark-Navy Gradient Banner */}
                {!hidePageHero && (
                    <section className="bg-white pt-6 pb-2">
                        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                            <div
                                className="ct-fade-up relative overflow-hidden rounded-2xl px-6 py-8 text-white shadow-lg sm:px-10 sm:py-11"
                                style={{
                                    background:
                                        'linear-gradient(135deg, #071D36 0%, #173B60 65%, #0757A3 100%)',
                                }}
                            >
                                {/* Subtle geometric arc motif */}
                                <div
                                    className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full border border-[#C5A46D]/20"
                                    aria-hidden="true"
                                />
                                <div
                                    className="pointer-events-none absolute -right-10 -bottom-28 size-64 rounded-full border border-white/10"
                                    aria-hidden="true"
                                />

                                <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                                    <div>
                                        {eyebrow && (
                                            <div className="ct-eyebrow">
                                                {eyebrow}
                                            </div>
                                        )}
                                        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
                                            {title}
                                        </h1>
                                        {intro && (
                                            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#DCE4EE] sm:text-base">
                                                {intro}
                                            </p>
                                        )}
                                        {heroContent && (
                                            <div className="mt-6">
                                                {heroContent}
                                            </div>
                                        )}
                                    </div>

                                    {bannerArtwork && (
                                        <div className="hidden justify-end lg:flex">
                                            <div className="relative h-44 w-72 overflow-hidden rounded-2xl border border-white/15 shadow-xl">
                                                <img
                                                    src={bannerArtwork}
                                                    alt={title}
                                                    className="h-full w-full object-cover"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#071D36]/55 to-transparent" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Breadcrumb below banner (matching Colourtrend /blog) */}
                            <div className="ct-font-body-ui mt-4 flex items-center gap-2 text-xs font-medium text-[#64748B]">
                                <Link
                                    href={links.home}
                                    className="inline-flex items-center gap-1 text-[#0757A3] hover:text-[#071D36]"
                                >
                                    <Home className="size-3.5" />
                                    {translateWebsiteNavLabel(language, 'Home')}
                                </Link>
                                <ChevronRight className="size-3.5 text-[#CBD5E1]" />
                                <span className="font-semibold text-[#182230]">
                                    {title}
                                </span>
                            </div>
                        </div>
                    </section>
                )}

                {children}
            </main>

            {/* Colourtrend Multi-Zone Footer */}
            <footer
                className="border-t-[3px] text-[#C9D3DF]"
                style={{
                    backgroundColor: palette.primary,
                    borderTopColor: palette.secondary,
                }}
            >
                {/* Newsletter / Campus Updates Band (#173B60) */}
                <div style={{ backgroundColor: '#173B60' }}>
                    <div className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-6 px-4 py-8 sm:px-8 lg:flex-row lg:items-center">
                        <div>
                            <div className="ct-eyebrow">
                                {translateWebsiteText(
                                    language,
                                    'Newsletter & Alerts',
                                    'न्यूज़लेटर एवं सूचनाएं',
                                )}
                            </div>
                            <h3 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                                {translateWebsiteText(
                                    language,
                                    'Get campus news & admissions updates in your inbox',
                                    'कैंपस समाचार और प्रवेश अपडेट सीधे अपने इनबॉक्स में पाएं',
                                )}
                            </h3>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (newsletterEmail.trim()) {
                                    setNewsletterDone(true);
                                    setNewsletterEmail('');
                                }
                            }}
                            className="flex w-full max-w-md items-center rounded-full border border-white/15 bg-[#071D36]/55 p-1.5 pl-4"
                        >
                            <Mail
                                className="mr-2.5 size-4 shrink-0"
                                style={{ color: palette.secondary }}
                            />
                            <input
                                type="email"
                                required
                                value={newsletterEmail}
                                onChange={(e) =>
                                    setNewsletterEmail(e.target.value)
                                }
                                placeholder={
                                    newsletterDone
                                        ? translateWebsiteText(
                                              language,
                                              'Subscribed! Thank you.',
                                              'सदस्यता सफल! धन्यवाद।',
                                          )
                                        : translateWebsiteText(
                                              language,
                                              'Enter your email address',
                                              'अपना ईमेल दर्ज करें',
                                          )
                                }
                                className="ct-font-body-ui w-full bg-transparent text-sm text-white placeholder-[#9FB0C4] outline-none"
                            />
                            <button
                                type="submit"
                                className="ct-font-ui inline-flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold text-[#071D36] uppercase transition hover:bg-[#D8BC8A]"
                                style={{ backgroundColor: palette.secondary }}
                            >
                                {translateWebsiteText(
                                    language,
                                    'Subscribe',
                                    'जुड़ें',
                                )}
                                <ArrowRight className="size-3.5" />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Main Footer Grid */}
                <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[1.25fr_2fr_1.15fr]">
                    {/* Brand Column */}
                    <div>
                        <div className="flex items-center gap-3">
                            {school.logo_url ? (
                                <img
                                    src={school.logo_url}
                                    alt={name}
                                    className="size-11 rounded-xl border border-white/15 object-cover"
                                />
                            ) : (
                                <div
                                    className="flex size-11 items-center justify-center rounded-xl text-white"
                                    style={{ backgroundColor: palette.accent }}
                                >
                                    <GraduationCap className="size-5" />
                                </div>
                            )}
                            <div>
                                <div className="text-lg font-extrabold text-white">
                                    {shortName}
                                </div>
                                <div className="text-xs font-semibold text-[#C5A46D]">
                                    {board}
                                </div>
                            </div>
                        </div>
                        <p className="ct-font-body-ui mt-4 text-sm leading-6 text-[#C9D3DF]">
                            {slogan}
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2">
                            <Link
                                href={admissionsHref}
                                className="ct-font-ui inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D]/60 px-4 py-1.5 text-xs font-bold text-[#C5A46D] transition hover:bg-[#C5A46D] hover:text-[#071D36]"
                            >
                                <Sparkles className="size-3.5" />
                                {translateWebsiteText(
                                    language,
                                    'Apply Now',
                                    'आवेदन करें',
                                )}
                            </Link>
                        </div>
                    </div>

                    {/* Center 4 Link Columns with Gold Underline */}
                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
                        <div>
                            <h4 className="text-sm font-bold tracking-wider uppercase">
                                {translateWebsiteText(
                                    language,
                                    'Explore',
                                    'खोजें',
                                )}
                            </h4>
                            <span className="mt-2 mb-4 block h-0.5 w-8 bg-[#C5A46D]" />
                            <ul className="ct-font-body-ui space-y-2.5 text-sm">
                                {pageNav.slice(0, 4).map((item) => (
                                    <li key={item.key}>
                                        <Link href={item.href}>
                                            {translateWebsiteNavLabel(
                                                language,
                                                item.key,
                                            )}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold tracking-wider uppercase">
                                {translateWebsiteText(
                                    language,
                                    'Campus',
                                    'परिसर',
                                )}
                            </h4>
                            <span className="mt-2 mb-4 block h-0.5 w-8 bg-[#C5A46D]" />
                            <ul className="ct-font-body-ui space-y-2.5 text-sm">
                                {pageNav.slice(4, 8).map((item) => (
                                    <li key={item.key}>
                                        <Link href={item.href}>
                                            {translateWebsiteNavLabel(
                                                language,
                                                item.key,
                                            )}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold tracking-wider uppercase">
                                {translateWebsiteText(
                                    language,
                                    'Resources',
                                    'संसाधन',
                                )}
                            </h4>
                            <span className="mt-2 mb-4 block h-0.5 w-8 bg-[#C5A46D]" />
                            <ul className="ct-font-body-ui space-y-2.5 text-sm">
                                <li>
                                    <Link href={resultsHref}>
                                        {translateWebsiteText(
                                            language,
                                            'Board Results',
                                            'बोर्ड परिणाम',
                                        )}
                                    </Link>
                                </li>
                                <li>
                                    <Link href={papersHref}>
                                        {translateWebsiteText(
                                            language,
                                            'Previous Papers',
                                            'पिछले प्रश्नपत्र',
                                        )}
                                    </Link>
                                </li>
                                <li>
                                    <Link href={blogsHref}>
                                        {translateWebsiteText(
                                            language,
                                            'Journal & Blogs',
                                            'ब्लॉग एवं लेख',
                                        )}
                                    </Link>
                                </li>
                                <li>
                                    <Link href={contactHref}>
                                        {translateWebsiteText(
                                            language,
                                            'Contact Us',
                                            'संपर्क करें',
                                        )}
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold tracking-wider uppercase">
                                {translateWebsiteText(
                                    language,
                                    'Portals',
                                    'पोर्टल',
                                )}
                            </h4>
                            <span className="mt-2 mb-4 block h-0.5 w-8 bg-[#C5A46D]" />
                            <ul className="ct-font-body-ui space-y-2.5 text-sm">
                                <li>
                                    <Link
                                        href={
                                            authenticated
                                                ? links.dashboard
                                                : links.login
                                        }
                                    >
                                        {translatePortalLabel(
                                            language,
                                            authenticated,
                                        )}
                                    </Link>
                                </li>
                                <li>
                                    <Link href={admissionsHref}>
                                        {translateWebsiteText(
                                            language,
                                            'Admissions Desk',
                                            'प्रवेश कार्यालय',
                                        )}
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Right Contact Column */}
                    <div>
                        <h4 className="text-sm font-bold tracking-wider uppercase">
                            {translateWebsiteText(
                                language,
                                'Contact Office',
                                'संपर्क कार्यालय',
                            )}
                        </h4>
                        <span className="mt-2 mb-4 block h-0.5 w-8 bg-[#C5A46D]" />
                        <div className="ct-font-body-ui space-y-3 text-sm text-[#C9D3DF]">
                            {location && (
                                <div className="flex items-start gap-2.5">
                                    <MapPin
                                        className="mt-0.5 size-4 shrink-0"
                                        style={{ color: palette.secondary }}
                                    />
                                    <span>{location}</span>
                                </div>
                            )}
                            {school.phone && (
                                <div className="flex items-center gap-2.5">
                                    <Phone
                                        className="size-4 shrink-0"
                                        style={{ color: palette.secondary }}
                                    />
                                    <a href={`tel:${school.phone}`}>
                                        {school.phone}
                                    </a>
                                </div>
                            )}
                            {school.email && (
                                <div className="flex items-center gap-2.5">
                                    <Mail
                                        className="size-4 shrink-0"
                                        style={{ color: palette.secondary }}
                                    />
                                    <a href={`mailto:${school.email}`}>
                                        {school.email}
                                    </a>
                                </div>
                            )}
                            <div className="pt-1 text-xs text-[#9FB0C4]">
                                {officeHours}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Trust & Affiliation Strip */}
                <div className="border-y border-white/12">
                    <div className="ct-font-body-ui mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs sm:px-8">
                        <div className="flex flex-wrap items-center gap-5 text-[#DCE4EE]">
                            <span className="inline-flex items-center gap-1.5 font-semibold">
                                <ShieldCheck className="size-4 text-[#C5A46D]" />
                                {translateWebsiteText(
                                    language,
                                    'Safe & Verified Campus',
                                    'सुरक्षित एवं सत्यापित परिसर',
                                )}
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-semibold">
                                <Award className="size-4 text-[#C5A46D]" />
                                {translateWebsiteText(
                                    language,
                                    'Academic Excellence',
                                    'शैक्षणिक उत्कृष्टता',
                                )}
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-semibold">
                                <Globe className="size-4 text-[#C5A46D]" />
                                {translateWebsiteText(
                                    language,
                                    'Digital Parent Portal',
                                    'डिजिटल अभिभावक पोर्टल',
                                )}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {[
                                board || 'CBSE / RBSE',
                                'ISO 9001',
                                'SMART CAMPUS',
                            ].map((chip) => (
                                <span
                                    key={chip}
                                    className="rounded border border-white/20 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider text-white/90 uppercase"
                                >
                                    {chip}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Legal Bar */}
                <div className="ct-font-body-ui mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-[#9FB0C4] sm:px-8">
                    <div>
                        © {new Date().getFullYear()} {name}.{' '}
                        {translateWebsiteText(
                            language,
                            'All rights reserved.',
                            'सर्वाधिकार सुरक्षित।',
                        )}
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href={contactHref}>
                            {translateWebsiteText(
                                language,
                                'Admissions Policy',
                                'प्रवेश नीति',
                            )}
                        </Link>
                        <span>|</span>
                        <Link href={blogsHref}>
                            {translateWebsiteText(
                                language,
                                'School Journal',
                                'विद्यालय पत्रिका',
                            )}
                        </Link>
                        <button
                            type="button"
                            onClick={() =>
                                window.scrollTo({ top: 0, behavior: 'smooth' })
                            }
                            aria-label="Scroll to top"
                            className="ml-2 inline-flex size-8 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
                        >
                            <ArrowUp className="size-3.5" />
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
}
