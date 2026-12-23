import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    GraduationCap,
    Mail,
    MapPin,
    Menu,
    Phone,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import {
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import { resolveTenantPageBanner } from '../page-banner-artwork';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import manifest from './theme.json';

const themeClassName = `theme-${manifest.key}`;
const sectionClassName = `${themeClassName}__section`;
const headingClassName = `${themeClassName}__heading`;
const paragraphClassName = `${themeClassName}__paragraph`;
const cardClassName = `${themeClassName}__card`;

export default function PrismThemeShell({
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
    const homeHref = page.nav[0]?.href ?? '/';
    const contactHref =
        page.nav.find((item) => item.key === 'Contact')?.href ?? links.login;
    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const marqueeItems = [
        ...sections.announcements,
        school.admission_note,
        school.board,
        school.overview,
    ]
        .filter((item): item is string => Boolean(item && item.trim()))
        .slice(0, 6);
    const marqueeContent =
        marqueeItems.length > 0
            ? marqueeItems
            : [
                  translateWebsiteText(
                      language,
                      'Admissions, academics, and campus updates all live here.',
                      'प्रवेश, शिक्षाविद् और कैंपस अपडेट यहीं मिलते हैं।',
                  ),
              ];
    const footerReach = [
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
            label: translateWebsiteText(language, 'Location', 'स्थान'),
            value: school.location,
            icon: MapPin,
        },
    ].filter((item) => item.value);

    return (
        <div
            className={`${themeClassName} theme-prism-3d min-h-screen overflow-x-hidden bg-[#1b0740] text-slate-900`}
            style={{
                backgroundImage:
                    'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px), radial-gradient(circle at 50% -8%, rgba(173,110,255,0.28), transparent 26%), radial-gradient(circle at 80% 18%, rgba(245,158,11,0.16), transparent 18%), linear-gradient(180deg, #2b0b68 0%, #3a1182 24%, #2b0b68 50%, #f7f1ff 100%)',
                backgroundSize: '220px 220px, 220px 220px, auto, auto, auto',
            }}
        >
            <Head title={`${page.name} | ${school.short_name}`} />
            <style>{`
                @keyframes prism-marquee {
                    0% { transform: translate3d(0, 0, 0); }
                    100% { transform: translate3d(-50%, 0, 0); }
                }
            `}</style>

            <header className="sticky top-0 z-40 border-b border-white/10 bg-[linear-gradient(135deg,rgba(3,3,5,0.96),rgba(14,14,18,0.92),rgba(26,26,34,0.88))] backdrop-blur-2xl">
                <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                    <div className="hidden min-w-0 items-center gap-6 lg:flex">
                        <Link
                            href={homeHref}
                            className="flex min-w-0 items-center gap-3 text-white"
                        >
                            <span className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/6">
                                <GraduationCap className="size-5" />
                            </span>
                            <span className="min-w-0">
                                <span className="theme-prism-brand block text-[10px] tracking-[0.28em] text-white/48">
                                    Prism Studio
                                </span>
                                <span className="theme-prism-title block truncate text-sm font-semibold text-white">
                                    {school.short_name}
                                </span>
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
                        />
                    </div>

                    <Link
                        href={homeHref}
                        className="flex min-w-0 items-center gap-3 text-white lg:hidden"
                    >
                        <span className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/6">
                            <GraduationCap className="size-5" />
                        </span>
                        <span className="min-w-0">
                            <span className="theme-prism-brand block text-[10px] tracking-[0.28em] text-white/48">
                                Prism Studio
                            </span>
                            <span className="theme-prism-title block truncate text-sm font-semibold text-white">
                                {school.short_name}
                            </span>
                        </span>
                    </Link>

                    <div className="hidden items-center gap-3 lg:flex">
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
                        className="rounded-full border border-white/10 bg-white/6 p-2 text-white lg:hidden"
                        onClick={() => setMenuOpen((value) => !value)}
                    >
                        <Menu className="size-5" />
                    </button>
                </div>

                <div className="border-t border-white/10 bg-[linear-gradient(90deg,rgba(8,8,12,0.84),rgba(38,18,74,0.48),rgba(245,158,11,0.16))]">
                    <div className="mx-auto flex max-w-[88rem] items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
                        <div className="flex shrink-0 items-center gap-2 text-white/76">
                            <Sparkles className="size-4 text-amber-300" />
                            <span className="theme-prism-brand text-[10px] tracking-[0.24em]">
                                {eyebrow ?? 'School Website'}
                            </span>
                        </div>

                        <div className="relative min-w-0 flex-1 overflow-hidden">
                            <div
                                className="flex w-max min-w-full items-center gap-8 pr-8 text-sm text-white/68 motion-safe:[animation:prism-marquee_28s_linear_infinite]"
                                style={{
                                    animation:
                                        'prism-marquee 28s linear infinite',
                                }}
                            >
                                {[...marqueeContent, ...marqueeContent].map(
                                    (item, index) => (
                                        <span
                                            key={`${item}-${index}`}
                                            className="inline-flex items-center gap-8 whitespace-nowrap"
                                        >
                                            <span>{item}</span>
                                            <span className="h-1.5 w-1.5 rounded-full bg-amber-300/70" />
                                        </span>
                                    ),
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {menuOpen ? (
                    <div className="mx-auto max-w-[88rem] px-4 pb-4 sm:px-6 lg:hidden lg:px-8">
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

            <main>
                {heroContent ? (
                    <>
                        <section
                            className={`${sectionClassName} relative overflow-hidden`}
                        >
                            {heroContent}
                        </section>
                        <div className="mx-auto max-w-[96rem] px-3 pb-12 sm:px-4 lg:px-5">
                            {children}
                        </div>
                    </>
                ) : hidePageHero ? (
                    <div className="mx-auto max-w-[96rem] px-3 py-10 sm:px-4 lg:px-5">
                        {children}
                    </div>
                ) : (
                    <>
                        <section
                            className={`${sectionClassName} relative overflow-hidden px-4 py-14 sm:px-6 lg:px-8 lg:py-16`}
                        >
                            <div className="mx-auto max-w-5xl text-center">
                                <div
                                    className={`${paragraphClassName} theme-prism-brand text-[11px] tracking-[0.3em] text-white/48`}
                                >
                                    {eyebrow ?? school.board}
                                </div>
                                <h1
                                    className={`${headingClassName} theme-prism-title mt-6 text-4xl leading-[0.95] font-semibold tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl`}
                                >
                                    {title}
                                </h1>
                                <p
                                    className={`${paragraphClassName} mx-auto mt-6 max-w-3xl text-base leading-8 text-white/70 sm:text-xl`}
                                >
                                    {intro}
                                </p>
                                <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-[24px] border border-white/15 bg-white/[0.04] p-2 shadow-[0_28px_70px_-34px_rgba(139,92,246,0.55)] backdrop-blur-md">
                                    <img
                                        src={resolveTenantPageBanner(
                                            page.name,
                                            school,
                                        )}
                                        alt={title || page.name}
                                        className="aspect-[21/9] w-full rounded-[18px] object-cover"
                                    />
                                </div>
                            </div>
                        </section>
                        <div className="mx-auto max-w-[96rem] px-3 pb-12 sm:px-4 lg:px-5">
                            {children}
                        </div>
                    </>
                )}
            </main>

            <footer
                className={`${sectionClassName} border-t border-white/10 bg-[linear-gradient(180deg,rgba(4,4,6,0.98),rgba(12,12,16,1))]`}
            >
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    <div
                        className={`${cardClassName} relative overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(12,12,16,0.98),rgba(24,24,30,0.96))] px-5 py-5 shadow-[0_30px_90px_-56px_rgba(0,0,0,0.72)] sm:px-6`}
                    >
                        <div className="absolute inset-x-8 top-[-3.5rem] h-24 rounded-full bg-[linear-gradient(90deg,rgba(168,85,247,0.5),rgba(192,132,252,0.42),rgba(245,158,11,0.34))] blur-3xl motion-safe:animate-pulse" />

                        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <div className="flex items-center gap-3">
                                    <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-white">
                                        <GraduationCap className="size-5" />
                                    </span>
                                    <div>
                                        <div
                                            className={`${headingClassName} theme-prism-title text-lg font-semibold text-white sm:text-xl`}
                                        >
                                            {school.name}
                                        </div>
                                        <div
                                            className={`${paragraphClassName} theme-prism-brand text-[10px] tracking-[0.26em] text-violet-100/52 uppercase`}
                                        >
                                            {school.board || 'School Website'}
                                        </div>
                                    </div>
                                </div>

                                <p
                                    className={`${paragraphClassName} mt-3 max-w-xl text-sm text-white/60`}
                                >
                                    {school.overview ||
                                        translateWebsiteText(
                                            language,
                                            'Cinematic, compact, and built to feel alive.',
                                            'सिनेमैटिक, कॉम्पैक्ट और जीवंत अनुभव के साथ।',
                                        )}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2.5">
                                {page.nav.slice(0, 4).map((item) => (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        className="rounded-full border border-white/10 bg-white/6 px-3 py-2 text-xs text-white/74 transition hover:-translate-y-0.5 hover:bg-white/10 hover:text-white sm:text-sm"
                                    >
                                        {translateWebsiteNavLabel(
                                            language,
                                            item.key,
                                        )}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div className="relative mt-5 flex flex-col gap-3 border-t border-white/8 pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex flex-wrap gap-2.5">
                                {footerReach.slice(0, 2).map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <span
                                            key={item.label}
                                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-2 text-xs text-white/72 sm:text-sm"
                                        >
                                            <Icon className="size-3.5" />
                                            {item.value}
                                        </span>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap gap-2.5">
                                <Link
                                    href={contactHref}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-xs font-medium text-white/82 transition hover:bg-white/10 sm:text-sm"
                                >
                                    {translateWebsiteText(
                                        language,
                                        'Contact',
                                        'संपर्क',
                                    )}
                                </Link>
                                <Link
                                    href={admissionsHref}
                                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#2a1343] transition hover:brightness-105 sm:text-sm"
                                    style={{
                                        background:
                                            'linear-gradient(135deg, #ffffff 0%, #f3e8ff 56%, #f59e0b 148%)',
                                    }}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'Admissions',
                                        'प्रवेश',
                                    )}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
