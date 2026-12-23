import { Head, Link } from '@inertiajs/react';
import {
    Clock3,
    GraduationCap,
    Mail,
    MapPin,
    Menu,
    Phone,
    ShieldCheck,
} from 'lucide-react';
import * as React from 'react';
import {
    translateEnterPortalLabel,
    translateOpenDashboardLabel,
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    schoolBoard,
    schoolContactHours,
    schoolHeroDescription,
    schoolHeroTitle,
    schoolLocation,
    schoolOverview,
    schoolShortName,
} from '@/components/school/website-localized';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { resolveTenantPageBanner } from '../page-banner-artwork';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';

export default function AuraThemeShell({
    children,
    authenticated,
    links,
    school,
    sections,
    page,
    eyebrow,
    title,
    intro,
    heroContent,
    hidePageHero,
}: TenantThemeLayoutProps) {
    const [menuOpen, setMenuOpen] = React.useState(false);
    const { language, setLanguage } = useWebsiteLanguage();
    const contactHref =
        page.nav.find((item) => item.key === 'Contact')?.href ?? links.login;
    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const officeHours =
        Object.entries(schoolContactHours(sections, language)).find(
            ([, value]) => value,
        )?.[1] ??
        translateWebsiteText(
            language,
            'Mon - Sat, 8 AM to 3 PM',
            'सोम - शनि, सुबह 8 से दोपहर 3 बजे',
        );

    const reachItems = [
        {
            label: translateWebsiteText(language, 'Location', 'स्थान'),
            value: schoolLocation(school, language),
            icon: MapPin,
        },
        {
            label: translateWebsiteText(language, 'Phone', 'फोन'),
            value: school.phone,
            icon: Phone,
        },
        {
            label: translateWebsiteText(language, 'Email', 'ईमेल'),
            value: school.email,
            icon: Mail,
        },
        {
            label: translateWebsiteText(
                language,
                'Office Hours',
                'कार्यालय समय',
            ),
            value: officeHours,
            icon: Clock3,
        },
    ].filter((item) => item.value);

    const boardTags = [
        schoolBoard(school, language),
        school.established
            ? translateWebsiteText(
                  language,
                  `Est. ${school.established}`,
                  `स्था. ${school.established}`,
              )
            : '',
        'SSL Secured',
    ].filter(Boolean);

    return (
        <div className="theme-aura min-h-screen bg-white text-[#0a0a0d]">
            <Head
                title={`${page.name} | ${schoolShortName(school, language)}`}
            />

            {/* Signature Dark Black Header */}
            <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-black text-white backdrop-blur-md">
                <div className="mx-auto grid h-[4.5rem] w-full max-w-[1440px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-4 lg:px-8">
                    <Link
                        href={page.nav[0]?.href ?? '/'}
                        className="flex max-w-[210px] min-w-0 shrink-0 items-center gap-2.5 justify-self-start text-white xl:max-w-[240px]"
                    >
                        <span className="inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-black shadow-sm sm:size-10">
                            {school.logo_url ? (
                                <img
                                    src={school.logo_url}
                                    alt={schoolShortName(school, language)}
                                    className="size-full object-contain p-1.5"
                                />
                            ) : (
                                <GraduationCap className="size-5 stroke-[2.2]" />
                            )}
                        </span>
                        <span className="flex min-w-0 flex-col">
                            <span className="aura-display truncate text-[10px] font-semibold tracking-[0.2em] text-[#a1a1aa] uppercase">
                                {schoolBoard(school, language) || 'School'}
                            </span>
                            <span className="aura-display truncate text-[14px] font-bold tracking-[-0.02em] text-white sm:text-[15px]">
                                {schoolShortName(school, language)}
                            </span>
                        </span>
                    </Link>

                    <div className="hidden w-full min-w-0 justify-center justify-self-center lg:flex">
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

                    <div className="hidden shrink-0 items-center justify-self-end lg:flex">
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
                        aria-label="Open navigation sidebar"
                        onClick={() => setMenuOpen(true)}
                        className="inline-flex size-10 items-center justify-center justify-self-end rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
                    >
                        <Menu className="size-5" />
                    </button>
                </div>
            </header>

            {/* Dark Mobile Slide-In Sidebar */}
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                <SheetContent
                    side="right"
                    className="flex w-[86vw] max-w-sm flex-col gap-0 overflow-y-auto border-l border-white/10 bg-black p-0 text-white"
                >
                    <SheetHeader className="border-b border-white/10 px-5 py-4 text-left">
                        <SheetTitle className="flex items-center gap-3 text-white">
                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-black">
                                <GraduationCap className="size-5 stroke-[2.2]" />
                            </span>
                            <span className="aura-display truncate text-base font-bold">
                                {schoolShortName(school, language)}
                            </span>
                        </SheetTitle>
                        <SheetDescription className="text-[13px] text-[#a1a1aa]">
                            {schoolHeroDescription(school, language) ||
                                schoolOverview(school, language)}
                        </SheetDescription>
                    </SheetHeader>

                    <Navigation
                        page={page}
                        authenticated={authenticated}
                        links={links}
                        school={school}
                        language={language}
                        setLanguage={setLanguage}
                        mobile
                    />
                </SheetContent>
            </Sheet>

            <main>
                {heroContent ? (
                    heroContent
                ) : !hidePageHero ? (
                    <section className="aura-hero-canvas border-b border-[#ece9f4] py-10 md:py-14">
                        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-10">
                            <div className="grid items-center gap-8 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12">
                                <div className="min-w-0">
                                    <div className="aura-kicker mb-3">
                                        {eyebrow || page.name}
                                    </div>
                                    <h1 className="aura-display text-[2.1rem] leading-[1.06] font-bold text-black sm:text-5xl">
                                        {title ||
                                            schoolHeroTitle(school, language)}
                                    </h1>
                                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#52525b] sm:text-lg">
                                        {intro ||
                                            schoolHeroDescription(
                                                school,
                                                language,
                                            )}
                                    </p>
                                </div>

                                <div className="aura-hero-stage min-w-0">
                                    <div
                                        className="aura-hero-plate"
                                        aria-hidden="true"
                                    />
                                    <div className="aura-hero-curtain">
                                        <img
                                            src={resolveTenantPageBanner(
                                                page.name,
                                                school,
                                            )}
                                            alt={title || page.name}
                                            className="size-full object-cover"
                                        />
                                    </div>
                                    <div className="absolute top-5 right-6 hidden items-center gap-2 rounded-full border border-white bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-black shadow-md backdrop-blur-md sm:flex">
                                        <span className="size-2 rounded-full bg-[#6e00b3]" />
                                        <span>
                                            {schoolShortName(school, language)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                ) : null}

                {/* Page Content */}
                <div className="mx-auto w-full max-w-[1380px] px-5 py-10 sm:px-8 md:py-14 lg:px-10">
                    {children}
                </div>
            </main>

            {/* Central-Style Dark Aurora Footer */}
            <footer className="aura-footer border-t border-white/10">
                <div className="mx-auto w-full max-w-[1380px] px-5 py-10 sm:px-8 md:py-14 lg:px-10">
                    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr_1fr] lg:gap-10">
                        <div>
                            <Link
                                href={page.nav[0]?.href ?? '/'}
                                className="inline-flex items-center gap-3 text-white"
                            >
                                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-black">
                                    <GraduationCap className="size-5 stroke-[2.2]" />
                                </span>
                                <span className="flex flex-col">
                                    <span className="text-[10px] font-bold tracking-[0.2em] text-[#a1a1aa] uppercase">
                                        {schoolBoard(school, language) ||
                                            'Campus'}
                                    </span>
                                    <span className="aura-display text-base font-bold text-white">
                                        {schoolShortName(school, language)}
                                    </span>
                                </span>
                            </Link>

                            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[#b4b0c2]">
                                {schoolOverview(school, language)}
                            </p>

                            {boardTags.length > 0 ? (
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {boardTags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold tracking-[0.04em] text-[#d6d1e3]"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            ) : null}
                        </div>

                        <div>
                            <div className="text-xs font-bold tracking-[0.14em] text-[#9b96aa] uppercase">
                                {translateWebsiteText(
                                    language,
                                    'Quick Links',
                                    'त्वरित लिंक',
                                )}
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[14px] font-medium">
                                {page.nav.map((item) => (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        className="text-[#c4c0d1] transition hover:text-white"
                                    >
                                        {translateWebsiteNavLabel(
                                            language,
                                            item.key,
                                        )}
                                    </Link>
                                ))}
                                <Link
                                    href={
                                        authenticated
                                            ? links.dashboard
                                            : admissionsHref
                                    }
                                    className="text-[#d7a6ff] transition hover:text-white"
                                >
                                    {authenticated
                                        ? translateOpenDashboardLabel(language)
                                        : translateEnterPortalLabel(language)}
                                </Link>
                                <Link
                                    href={contactHref}
                                    className="text-[#c4c0d1] transition hover:text-white"
                                >
                                    {translateWebsiteNavLabel(
                                        language,
                                        'Contact',
                                    )}
                                </Link>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-5">
                            <div className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] text-[#d7a6ff] uppercase">
                                <ShieldCheck className="size-4" />
                                {translateWebsiteText(
                                    language,
                                    'Campus Desk',
                                    'विद्यालय संपर्क',
                                )}
                            </div>
                            <div className="mt-3.5 space-y-2.5 text-[13.5px] text-[#c4c0d1]">
                                {reachItems.slice(0, 3).map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <div
                                            key={item.label}
                                            className="flex items-start gap-2.5"
                                        >
                                            <Icon className="mt-0.5 size-4 shrink-0 text-[#9b96aa]" />
                                            <span className="break-words">
                                                {item.value}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-[#9b96aa] sm:flex-row sm:items-center">
                        <span>
                            © {new Date().getFullYear()}{' '}
                            {schoolShortName(school, language)}.
                        </span>
                        <span className="inline-flex items-center gap-2 text-[#c8c4d4]">
                            <span className="size-2 rounded-full bg-[#05a357]" />
                            {translateWebsiteText(
                                language,
                                'All campus portals operational',
                                'सभी विद्यालय पोर्टल सक्रिय',
                            )}
                        </span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
