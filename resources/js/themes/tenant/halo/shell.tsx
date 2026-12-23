import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUp,
    Mail,
    MapPin,
    Menu,
    Phone,
    Sparkles,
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
import HaloCustomCursor from './custom-cursor';
import Navigation from './navigation';

export default function HaloThemeShell({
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

    return (
        <div className="halo-theme halo-has-cursor flex min-h-screen flex-col">
            <Head title={`${title} · ${school.name}`} />
            <HaloCustomCursor />

            {/* Glassmorphic Studio Header */}
            <header
                className={cn(
                    'sticky top-0 z-50 w-full transition-all duration-300',
                    scrolled
                        ? 'border-b border-white/10 bg-[#0b0d14]/88 shadow-[0_12px_36px_-18px_rgba(0,0,0,0.8)] backdrop-blur-xl'
                        : 'border-b border-white/5 bg-[#0b0d14]/75 backdrop-blur-md',
                )}
            >
                <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3.5 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
                    <Link
                        href={page.nav[0]?.href ?? '/'}
                        className="flex min-w-0 items-center gap-3"
                    >
                        {school.logo_url ? (
                            <img
                                src={school.logo_url}
                                alt={school.name}
                                className="size-9 shrink-0 rounded-xl border border-white/15 bg-white/5 object-cover"
                            />
                        ) : (
                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-xs font-extrabold text-slate-950">
                                {shortName.slice(0, 2).toUpperCase()}
                            </span>
                        )}
                        <div className="min-w-0">
                            <div className="halo-display truncate text-sm font-bold tracking-[0.06em] text-white uppercase">
                                {shortName}
                            </div>
                            <div className="hidden truncate text-[11px] text-slate-400 sm:block">
                                {school.board || school.name}
                            </div>
                        </div>
                    </Link>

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
                            className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white lg:hidden"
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
                    <div className="border-t border-white/10 bg-[#0b0d14] px-4 py-4 lg:hidden">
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
                    <section className="relative overflow-hidden border-b border-white/10 py-12 sm:py-16">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-24 right-0 size-96 rounded-full bg-indigo-500/20 blur-[120px]"
                        />
                        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                            <div className="space-y-5">
                                {eyebrow ? (
                                    <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-cyan-300 uppercase">
                                        <Sparkles className="size-3.5" />
                                        <span>{eyebrow}</span>
                                    </div>
                                ) : null}
                                <h1 className="halo-display text-3xl font-bold text-white sm:text-5xl">
                                    {title}
                                </h1>
                                <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                                    {intro}
                                </p>
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <Link
                                        href={admissionsHref}
                                        data-halo-magnetic=""
                                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-[0_12px_32px_-10px_rgba(34,211,238,0.55)]"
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
                                        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:border-cyan-400/60"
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
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0d14]/65 via-transparent to-transparent" />
                                </div>
                            </div>
                        </div>
                    </section>
                ) : null}

                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
                    {children}
                </div>
            </main>

            {/* Silk Ribbon CTA & Studio Footer */}
            <footer
                id="contact"
                className="relative mt-10 overflow-hidden border-t border-white/10 bg-[#07090f]"
            >
                {/* Silk Ribbon Band */}
                <div className="halo-silk-ribbon border-b border-white/10 py-14 sm:py-16">
                    <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
                        <div className="max-w-2xl">
                            <div className="text-xs font-bold tracking-[0.18em] text-cyan-300 uppercase">
                                {translateWebsiteText(
                                    language,
                                    'ADMISSIONS & CAMPUS STUDIO',
                                    'प्रवेश एवं परिसर संवाद',
                                )}
                            </div>
                            <h2 className="halo-display mt-3 text-3xl font-bold text-white sm:text-4xl">
                                {translateWebsiteText(
                                    language,
                                    'Ready to experience modern schooling?',
                                    'आधुनिक शिक्षा का अनुभव करने के लिए तैयार हैं?',
                                )}
                            </h2>
                            <p className="mt-2.5 text-sm text-slate-300 sm:text-base">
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
                                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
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
                                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0b0d14]/60 px-6 py-3 text-sm font-semibold text-white hover:border-cyan-400"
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

                {/* Lower Studio Bar */}
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
                    <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
                            {school.phone ? (
                                <a
                                    href={`tel:${school.phone}`}
                                    className="inline-flex items-center gap-1.5 hover:text-cyan-300"
                                >
                                    <Phone className="size-3.5 text-cyan-400" />
                                    {school.phone}
                                </a>
                            ) : null}
                            {school.email ? (
                                <a
                                    href={`mailto:${school.email}`}
                                    className="inline-flex items-center gap-1.5 hover:text-cyan-300"
                                >
                                    <Mail className="size-3.5 text-cyan-400" />
                                    {school.email}
                                </a>
                            ) : null}
                            {locationText ? (
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="size-3.5 text-indigo-400" />
                                    {locationText}
                                </span>
                            ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300">
                            {page.nav.slice(0, 5).map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className="transition-colors hover:text-cyan-300"
                                >
                                    {translateWebsiteNavLabel(
                                        language,
                                        item.key,
                                    ) || item.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            © {new Date().getFullYear()} {school.name}.{' '}
                            {translateWebsiteText(
                                language,
                                'All rights reserved.',
                                'सर्वाधिकार सुरक्षित।',
                            )}
                        </div>
                        <div>Halo Atelier 3D · {school.board || 'Campus'}</div>
                    </div>
                </div>
            </footer>

            {/* Floating Back-to-Top */}
            {scrolled ? (
                <button
                    type="button"
                    onClick={scrollToTop}
                    data-halo-magnetic=""
                    aria-label="Back to top"
                    className="fixed right-5 bottom-5 z-40 inline-flex size-11 items-center justify-center rounded-full border border-white/20 bg-[#121624]/90 text-white shadow-xl backdrop-blur"
                >
                    <ArrowUp className="size-4" />
                </button>
            ) : null}
        </div>
    );
}
