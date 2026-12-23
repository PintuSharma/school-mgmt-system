import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUp,
    Mail,
    MapPin,
    Menu,
    Moon,
    Phone,
    Sun,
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
import { HaloColorModeProvider, useHaloColorMode } from './color-mode';
import HaloCustomCursor from './custom-cursor';
import Navigation from './navigation';

function HaloThemeShellInner({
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
    const { mode: colorMode, setMode: setColorMode } = useHaloColorMode();
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const [scrolled, setScrolled] = React.useState(false);

    React.useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 36);

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const shortName = schoolShortName(school, language);
    const locationText = schoolLocation(school, language);
    const sloganText = schoolSlogan(school, language);
    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const contactHref =
        page.nav.find((item) => item.key === 'Contact')?.href ?? links.login;
    const academicsHref =
        page.nav.find((item) => item.key === 'Academics')?.href ?? links.login;

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const primaryNavLinks = page.nav.slice(0, 5);
    const secondaryNavLinks = page.nav.slice(5);

    return (
        <div
            data-halo-mode={colorMode}
            className="halo-theme flex min-h-screen flex-col bg-[var(--halo-bg)] text-[var(--halo-ink)]"
        >
            <Head title={`${title} · ${school.name}`} />
            <HaloCustomCursor />

            {/* Halo Atelier Studio Navbar */}
            <header
                className={cn(
                    'sticky top-0 z-50 w-full transition-all duration-300',
                    scrolled
                        ? 'border-b border-[var(--halo-border)] backdrop-blur-xl'
                        : 'border-b border-transparent backdrop-blur-md',
                )}
                style={{ backgroundColor: 'var(--halo-header-bg)' }}
            >
                <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
                    <Link
                        href={page.nav[0]?.href ?? '/'}
                        className="flex min-w-0 items-center gap-2.5"
                    >
                        {school.logo_url ? (
                            <img
                                src={school.logo_url}
                                alt={school.name}
                                className="size-8 shrink-0 rounded-lg border border-[var(--halo-border)] bg-[var(--halo-surface)] object-cover"
                            />
                        ) : (
                            <span
                                aria-hidden="true"
                                className="inline-flex items-end gap-1"
                            >
                                <span className="h-5 w-2 rounded-xs bg-[#c8ff29]" />
                                <span className="size-2 rounded-full bg-[#c8ff29]" />
                            </span>
                        )}
                        <span className="halo-display truncate text-base font-bold tracking-tight text-[var(--halo-ink)]">
                            {shortName}
                        </span>
                    </Link>

                    <div className="hidden min-w-0 justify-end overflow-x-auto [scrollbar-width:none] lg:flex [&::-webkit-scrollbar]:hidden">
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
                            className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] text-[var(--halo-ink)] lg:hidden"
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

                {mobileOpen ? (
                    <div className="border-t border-[var(--halo-border)] bg-[var(--halo-bg)] px-4 py-4 lg:hidden">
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
                    <section className="relative overflow-hidden border-b border-[var(--halo-border)] py-12 sm:py-16">
                        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                            <div className="space-y-5">
                                {eyebrow ? (
                                    <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.18em] text-[var(--halo-lime-text)] uppercase">
                                        <span className="h-px w-5 bg-[#c8ff29]" />
                                        <span>{eyebrow}</span>
                                    </div>
                                ) : null}
                                <h1 className="halo-display text-3xl font-bold text-[var(--halo-ink)] sm:text-5xl">
                                    {title}
                                </h1>
                                <p className="max-w-2xl text-base leading-relaxed text-[var(--halo-muted)] sm:text-lg">
                                    {intro}
                                </p>
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <Link
                                        href={admissionsHref}
                                        data-halo-magnetic=""
                                        className="inline-flex items-center gap-2 rounded-full bg-[#c8ff29] px-6 py-3 text-sm font-bold text-[#101114]"
                                    >
                                        <span>
                                            {translateWebsiteText(
                                                language,
                                                'Apply Now',
                                                'आवेदन करें',
                                            )}
                                        </span>
                                        <ArrowRight className="size-4" />
                                    </Link>
                                    <Link
                                        href={contactHref}
                                        data-halo-magnetic=""
                                        className="inline-flex items-center gap-2 rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] px-6 py-3 text-sm font-semibold text-[var(--halo-ink)] hover:border-[#c8ff29]"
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

                            <div
                                data-halo-cursor="view"
                                className="halo-glass-card overflow-hidden rounded-[28px] p-2.5"
                            >
                                <div className="relative aspect-[16/10] overflow-hidden rounded-[20px]">
                                    <img
                                        src={resolveTenantPageBanner(
                                            page.name,
                                            school,
                                        )}
                                        alt={title || school.name}
                                        className="h-full w-full object-cover"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                                </div>
                            </div>
                        </div>
                    </section>
                ) : null}

                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
                    {children}
                </div>
            </main>

            {/* Distinct Halo Atelier Studio Footer */}
            <footer
                id="contact"
                className="relative mt-10 overflow-hidden border-t border-[var(--halo-border)]"
                style={{ backgroundColor: 'var(--halo-footer-bg)' }}
            >
                {/* Silk Ribbon Studio CTA Band */}
                <div className="halo-silk-ribbon border-b border-[var(--halo-border)] py-14 sm:py-16">
                    <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
                        <div className="max-w-2xl">
                            <div className="flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-[var(--halo-lime-text)] uppercase">
                                <span className="h-px w-5 bg-[#c8ff29]" />
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'ADMISSIONS & CAMPUS STUDIO',
                                        'प्रवेश एवं परिसर संवाद',
                                    )}
                                </span>
                            </div>
                            <h2 className="halo-display mt-3 text-3xl font-bold text-[var(--halo-ink)] sm:text-5xl">
                                {translateWebsiteText(
                                    language,
                                    "Let's shape what comes next.",
                                    'आइए आने वाला कल संवारें।',
                                )}
                            </h2>
                            <p className="mt-3 text-sm text-[var(--halo-muted)] sm:text-base">
                                {sloganText ||
                                    translateWebsiteText(
                                        language,
                                        'Connect with our faculty and admissions team for a guided campus tour.',
                                        'परिसर भ्रमण और प्रवेश मार्गदर्शन के लिए हमारी टीम से जुड़ें।',
                                    )}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                href={contactHref}
                                data-halo-magnetic=""
                                className="inline-flex items-center gap-2 rounded-full bg-[#c8ff29] px-7 py-3.5 text-sm font-bold text-[#101114] shadow-[0_12px_32px_-10px_rgba(200,255,41,0.55)] transition hover:bg-[#d6ff59]"
                            >
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Get in touch',
                                        'संपर्क करें',
                                    )}
                                </span>
                                <ArrowRight className="size-4" />
                            </Link>
                            <Link
                                href={academicsHref}
                                data-halo-magnetic=""
                                className="inline-flex items-center gap-2 rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] px-7 py-3.5 text-sm font-semibold text-[var(--halo-ink)] hover:border-[#c8ff29]"
                            >
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Explore academics',
                                        'शैक्षणिक कार्यक्रम',
                                    )}
                                </span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* 4-Column Studio Directory */}
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
                    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.9fr_0.9fr_1.1fr]">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2.5">
                                <span
                                    aria-hidden="true"
                                    className="inline-flex items-end gap-1"
                                >
                                    <span className="h-5 w-2 rounded-xs bg-[#c8ff29]" />
                                    <span className="size-2 rounded-full bg-[#c8ff29]" />
                                </span>
                                <span className="halo-display text-lg font-bold text-[var(--halo-ink)]">
                                    {shortName}
                                </span>
                            </div>
                            <p className="max-w-xs text-xs leading-relaxed text-[var(--halo-muted)]">
                                {school.name} · {school.board || 'Campus'}
                            </p>

                            {/* Footer Dark / Light Mode Switcher */}
                            <div className="inline-flex items-center gap-1 rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] p-1 text-xs font-semibold">
                                <button
                                    type="button"
                                    onClick={() => setColorMode('dark')}
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors',
                                        colorMode === 'dark'
                                            ? 'bg-[#c8ff29] text-[#101114]'
                                            : 'text-[var(--halo-muted)] hover:text-[var(--halo-ink)]',
                                    )}
                                >
                                    <Moon className="size-3" />
                                    <span>Dark</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setColorMode('light')}
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors',
                                        colorMode === 'light'
                                            ? 'bg-[#c8ff29] text-[#101114]'
                                            : 'text-[var(--halo-muted)] hover:text-[var(--halo-ink)]',
                                    )}
                                >
                                    <Sun className="size-3" />
                                    <span>Light</span>
                                </button>
                            </div>
                        </div>

                        <div>
                            <div className="text-[11px] font-bold tracking-[0.16em] text-[var(--halo-lime-text)] uppercase">
                                {translateWebsiteText(
                                    language,
                                    'Explore',
                                    'एक्सप्लोर',
                                )}
                            </div>
                            <ul className="mt-4 space-y-2.5 text-sm">
                                {primaryNavLinks.map((item) => (
                                    <li key={item.key}>
                                        <Link
                                            href={item.href}
                                            className="text-[var(--halo-muted)] transition-colors hover:text-[var(--halo-ink)]"
                                        >
                                            {translateWebsiteNavLabel(
                                                language,
                                                item.key,
                                            ) || item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <div className="text-[11px] font-bold tracking-[0.16em] text-[var(--halo-lime-text)] uppercase">
                                {translateWebsiteText(
                                    language,
                                    'Resources',
                                    'संसाधन',
                                )}
                            </div>
                            <ul className="mt-4 space-y-2.5 text-sm">
                                {secondaryNavLinks.map((item) => (
                                    <li key={item.key}>
                                        <Link
                                            href={item.href}
                                            className="text-[var(--halo-muted)] transition-colors hover:text-[var(--halo-ink)]"
                                        >
                                            {translateWebsiteNavLabel(
                                                language,
                                                item.key,
                                            ) || item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="space-y-3 text-sm text-[var(--halo-muted)]">
                            <div className="text-[11px] font-bold tracking-[0.16em] text-[var(--halo-lime-text)] uppercase">
                                {translateWebsiteText(
                                    language,
                                    'Campus Desk',
                                    'संपर्क केंद्र',
                                )}
                            </div>
                            {school.phone ? (
                                <a
                                    href={`tel:${school.phone}`}
                                    className="flex items-center gap-2 hover:text-[var(--halo-ink)]"
                                >
                                    <Phone className="size-3.5 text-[var(--halo-lime-text)]" />
                                    {school.phone}
                                </a>
                            ) : null}
                            {school.email ? (
                                <a
                                    href={`mailto:${school.email}`}
                                    className="flex items-center gap-2 hover:text-[var(--halo-ink)]"
                                >
                                    <Mail className="size-3.5 text-[var(--halo-lime-text)]" />
                                    {school.email}
                                </a>
                            ) : null}
                            {locationText ? (
                                <div className="flex items-start gap-2">
                                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-[var(--halo-lime-text)]" />
                                    <span>{locationText}</span>
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col gap-3 border-t border-[var(--halo-border)] pt-6 text-xs text-[var(--halo-muted)] sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            © {new Date().getFullYear()} {school.name}.{' '}
                            {translateWebsiteText(
                                language,
                                'All rights reserved.',
                                'सर्वाधिकार सुरक्षित।',
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={scrollToTop}
                            className="inline-flex items-center gap-1.5 self-start font-semibold text-[var(--halo-ink)] hover:text-[var(--halo-lime-text)] sm:self-auto"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Back to top',
                                    'शीर्ष पर जाएं',
                                )}
                            </span>
                            <ArrowUp className="size-3.5" />
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default function HaloThemeShell(props: TenantThemeLayoutProps) {
    return (
        <HaloColorModeProvider>
            <HaloThemeShellInner {...props} />
        </HaloColorModeProvider>
    );
}
