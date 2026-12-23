import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUp,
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
    schoolLocation,
    schoolShortName,
    schoolSlogan,
} from '@/components/school/website-localized';
import { cn } from '@/lib/utils';
import { resolveTenantPageBanner } from '../page-banner-artwork';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';

export default function NovaThemeShell({
    children,
    eyebrow,
    title,
    intro,
    heroContent,
    hidePageHero = false,
    school,
    page,
    links,
    authenticated,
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

    const shortName = schoolShortName(school, language);
    const locationText = schoolLocation(school, language);
    const sloganText = schoolSlogan(school, language);
    const localizedTitle = title;
    const localizedEyebrow = eyebrow ?? '';
    const localizedIntro = intro;

    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const contactHref =
        page.nav.find((item) => item.key === 'Contact')?.href ?? links.login;
    const academicsHref =
        page.nav.find((item) => item.key === 'Academics')?.href ?? links.login;

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="nova-theme flex min-h-screen flex-col">
            <Head title={`${localizedTitle} · ${school.name}`} />

            {/* Nova Astro Promo / Affiliation Top Bar */}
            <div className="bg-[#161616] text-[#fffdf9]">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
                    <div className="flex flex-wrap items-center gap-3 text-[#fffdf9]/80">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#fffdf9]">
                            <GraduationCap className="size-3.5 text-[#b98b6e]" />
                            {school.board || 'CBSE Affiliated'}
                        </span>
                        {locationText ? (
                            <span className="hidden items-center gap-1 sm:inline-flex">
                                <MapPin className="size-3 text-[#b98b6e]" />
                                {locationText}
                            </span>
                        ) : null}
                    </div>
                    <div className="flex items-center gap-3">
                        {school.phone ? (
                            <a
                                href={`tel:${school.phone}`}
                                className="hidden text-[#fffdf9]/80 transition-colors hover:text-[#fffdf9] md:inline"
                            >
                                {school.phone}
                            </a>
                        ) : null}
                        <Link
                            href={admissionsHref}
                            className="inline-flex items-center gap-1 rounded-full bg-[#b98b6e] px-3 py-1 text-[11px] font-semibold text-[#fffdf9] transition-colors hover:bg-[#c89a7d]"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Admissions Open',
                                    'प्रवेश प्रारंभ',
                                )}
                            </span>
                            <ArrowRight className="size-3" />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Sticky Editorial Ivory Header */}
            <header
                className={cn(
                    'sticky top-0 z-50 w-full transition-all duration-300',
                    scrolled
                        ? 'nova-header-scrolled'
                        : 'border-b border-[#161616]/6 bg-[#fffdf9]/95',
                )}
            >
                <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3.5 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
                    {/* Left: Uppercase Tracked Geometric Wordmark + Emblem */}
                    <Link
                        href={page.nav[0]?.href ?? '/'}
                        className="flex min-w-0 items-center gap-2.5"
                    >
                        {school.logo_url ? (
                            <img
                                src={school.logo_url}
                                alt={school.name}
                                className="size-9 shrink-0 rounded-xl border border-[#161616]/10 bg-[#f7f3ed] object-cover"
                            />
                        ) : (
                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#161616] text-xs font-bold tracking-wider text-[#fffdf9]">
                                {shortName.slice(0, 2).toUpperCase()}
                            </span>
                        )}
                        <div className="min-w-0">
                            <div className="truncate text-sm font-bold tracking-[0.14em] text-[#161616] uppercase">
                                {shortName}
                            </div>
                            <div className="hidden truncate text-[11px] font-medium text-[#68635d] sm:block">
                                {school.name}
                            </div>
                        </div>
                    </Link>

                    {/* Center: Clean Editorial Links */}
                    <div className="hidden min-w-0 justify-center overflow-x-auto [scrollbar-width:none] lg:flex [&::-webkit-scrollbar]:hidden">
                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                            mode="nav-only"
                        />
                    </div>

                    {/* Right: Language Switcher + Charcoal Pill CTA / Mobile Toggle */}
                    <div className="flex items-center justify-end gap-2">
                        <div className="hidden lg:block">
                            <Navigation
                                page={page}
                                authenticated={authenticated}
                                links={links}
                                school={school}
                                language={language}
                                setLanguage={setLanguage}
                                mode="actions-only"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            className="inline-flex size-10 items-center justify-center rounded-full border border-[#161616]/15 bg-[#f7f3ed] text-[#161616] lg:hidden"
                            aria-label="Toggle navigation"
                        >
                            {mobileOpen ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                {mobileOpen ? (
                    <div className="border-t border-[#161616]/10 bg-[#fffdf9] px-4 py-4 shadow-lg lg:hidden">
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
                ) : null}
            </header>

            <main className="flex-1">
                {heroContent ? (
                    heroContent
                ) : !hidePageHero ? (
                    <section className="border-b border-[#161616]/10 bg-[#fffdf9] py-12 sm:py-16">
                        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                            <div className="nova-reveal space-y-5">
                                {localizedEyebrow ? (
                                    <div className="nova-eyebrow">
                                        {localizedEyebrow}
                                    </div>
                                ) : null}
                                <h1 className="nova-display text-3xl font-bold text-[#161616] sm:text-5xl">
                                    {localizedTitle}
                                </h1>
                                <p className="max-w-2xl text-base leading-relaxed text-[#68635d] sm:text-lg">
                                    {localizedIntro}
                                </p>
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <Link
                                        href={admissionsHref}
                                        className="nova-btn-dark"
                                    >
                                        <span>
                                            {translateWebsiteText(
                                                language,
                                                'Apply for Admission',
                                                'प्रवेश हेतु आवेदन करें',
                                            )}
                                        </span>
                                        <ArrowRight className="size-4" />
                                    </Link>
                                    <Link
                                        href={contactHref}
                                        className="nova-btn-outline"
                                    >
                                        <span>
                                            {translateWebsiteText(
                                                language,
                                                'Contact Campus',
                                                'संपर्क करें',
                                            )}
                                        </span>
                                    </Link>
                                </div>
                            </div>

                            <div className="nova-reveal">
                                <div className="overflow-hidden rounded-[28px] border border-[#161616]/10 bg-[#f4f0e9] p-2.5 shadow-[0_24px_50px_-28px_rgba(22,22,22,0.35)]">
                                    <div className="relative aspect-[16/10] overflow-hidden rounded-[22px]">
                                        <img
                                            src={resolveTenantPageBanner(
                                                page.name,
                                                school,
                                            )}
                                            alt={localizedTitle || school.name}
                                            className="h-full w-full object-cover"
                                        />
                                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161616]/35 via-transparent to-transparent" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                ) : null}

                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
                    {children}
                </div>
            </main>

            {/* Nova Astro Dark Rounded-Top Mountain Footer */}
            <footer
                id="contact"
                className="relative mt-8 overflow-hidden rounded-t-[28px] bg-[#121214] text-[#fffdf9]"
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-75"
                    style={{
                        backgroundImage:
                            "url('/images/themes/nova/footer-mountains.webp')",
                    }}
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'linear-gradient(180deg, rgba(16,16,18,0.68) 0%, rgba(16,16,18,0.34) 45%, rgba(12,12,14,0.94) 100%)',
                    }}
                />

                <div className="relative z-10 mx-auto max-w-7xl px-4 pt-20 pb-10 sm:px-6 sm:pt-24">
                    {/* Upper Centered CTA Block */}
                    <div className="mx-auto max-w-2xl text-center">
                        <div className="flex items-center justify-center gap-4">
                            <span className="h-px w-8 bg-[#b98b6e]/45" />
                            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#b98b6e] uppercase">
                                {translateWebsiteText(
                                    language,
                                    'YOUR SCHOOL DESERVES MORE',
                                    'उत्कृष्ट शिक्षा का विश्वास',
                                )}
                            </span>
                            <span className="h-px w-8 bg-[#b98b6e]/45" />
                        </div>

                        <h2 className="mt-5 text-4xl font-normal tracking-[-0.03em] text-[#fffdf9] sm:text-5xl lg:text-[3.5rem]">
                            {translateWebsiteText(
                                language,
                                "Let's create futures together",
                                'आइए मिलकर भविष्य संवारें',
                            )}
                        </h2>

                        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#fffdf9]/65 sm:text-base">
                            {sloganText ||
                                translateWebsiteText(
                                    language,
                                    'Connect with our admissions desk and see how we nurture every student.',
                                    'हमारे प्रवेश विभाग से जुड़ें और जानें कि हम हर विद्यार्थी को कैसे आगे बढ़ाते हैं।',
                                )}
                        </p>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                            <Link
                                href={contactHref}
                                className="inline-flex items-center justify-center rounded-full bg-[#c99b7c] px-7 py-3 text-sm font-semibold text-[#161616] shadow-[0_10px_34px_-2px_rgba(201,155,124,0.68)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d6aa8c]"
                            >
                                {translateWebsiteText(
                                    language,
                                    'Get in touch',
                                    'संपर्क करें',
                                )}
                            </Link>
                            <Link
                                href={academicsHref}
                                className="inline-flex items-center justify-center rounded-full border border-[#fffdf9]/45 bg-[#161616]/55 px-7 py-3 text-sm font-semibold text-[#fffdf9] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#fffdf9]/80 hover:bg-[#161616]/75"
                            >
                                {translateWebsiteText(
                                    language,
                                    'Explore academics',
                                    'शैक्षणिक कार्यक्रम देखें',
                                )}
                            </Link>
                        </div>
                    </div>

                    {/* Row 1: Utility Contact Left & Nav Links Right */}
                    <div className="mt-20 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-wrap items-center gap-6 text-xs text-[#fffdf9]/65">
                            {school.phone ? (
                                <a
                                    href={`tel:${school.phone}`}
                                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#fffdf9]"
                                >
                                    <Phone className="size-3.5 text-[#b98b6e]" />
                                    {school.phone}
                                </a>
                            ) : null}
                            {school.email ? (
                                <a
                                    href={`mailto:${school.email}`}
                                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#fffdf9]"
                                >
                                    <Mail className="size-3.5 text-[#b98b6e]" />
                                    {school.email}
                                </a>
                            ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-6 text-xs text-[#fffdf9]/75">
                            {page.nav
                                .filter((item) => item.key !== 'Home')
                                .slice(0, 4)
                                .map((item) => (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        className="transition-colors hover:text-[#b98b6e]"
                                    >
                                        {translateWebsiteNavLabel(
                                            language,
                                            item.key,
                                        ) || item.label}
                                    </Link>
                                ))}
                        </div>
                    </div>

                    {/* Divider + Row 2: Copyright & Attribution */}
                    <div className="mt-6 flex flex-col gap-2 border-t border-[#fffdf9]/15 pt-6 text-xs text-[#fffdf9]/60 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            {translateWebsiteText(
                                language,
                                'All rights reserved',
                                'सर्वाधिकार सुरक्षित',
                            )}{' '}
                            • {school.name}
                        </div>
                        <div>
                            {locationText || school.board || 'Nova Editorial'}
                        </div>
                    </div>
                </div>
            </footer>

            {/* Floating Utility Controls */}
            <div className="fixed right-5 bottom-5 z-40 flex flex-col gap-2.5">
                {scrolled ? (
                    <button
                        type="button"
                        onClick={scrollToTop}
                        aria-label="Back to top"
                        className="inline-flex size-11 items-center justify-center rounded-full border border-[#161616]/12 bg-[#eae6df] text-[#161616] shadow-lg transition-transform hover:-translate-y-0.5"
                    >
                        <ArrowUp className="size-4" />
                    </button>
                ) : null}
                {school.phone ? (
                    <a
                        href={`tel:${school.phone}`}
                        aria-label="Call school"
                        className="inline-flex size-11 items-center justify-center rounded-full border border-[#161616]/12 bg-[#eae6df] text-[#161616] shadow-lg transition-transform hover:-translate-y-0.5"
                    >
                        <Phone className="size-4" />
                    </a>
                ) : null}
            </div>
        </div>
    );
}
