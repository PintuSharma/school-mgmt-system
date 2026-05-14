import { Head, Link } from '@inertiajs/react';
import { GraduationCap, Menu, Sparkles } from 'lucide-react';
import * as React from 'react';
import {
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import { cn } from '@/lib/utils';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';

export default function PrismThemeShell({
    children,
    authenticated,
    links,
    school,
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

    return (
        <div
            className="theme-prism-3d min-h-screen overflow-x-hidden bg-[#000814] text-slate-900"
            style={{
                backgroundImage:
                    'radial-gradient(circle at 50% -8%, rgba(56,189,248,0.18), transparent 26%), radial-gradient(circle at 82% 24%, rgba(129,140,248,0.12), transparent 20%), linear-gradient(180deg, #000814 0%, #030d1d 26%, #06162d 54%, #edf5ff 100%)',
            }}
        >
            <Head title={`${page.name} | ${school.short_name}`} />

            <header className="sticky top-0 z-40 border-b border-white/8 bg-[#000814]/72 backdrop-blur-2xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                    <Link
                        href={homeHref}
                        className="flex min-w-0 items-center gap-3 text-white"
                    >
                        <span className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/6">
                            <GraduationCap className="size-5" />
                        </span>
                        <span className="min-w-0">
                            <span className="theme-prism-brand block text-[10px] tracking-[0.28em] text-white/48">
                                Prism
                            </span>
                            <span className="theme-prism-title block truncate text-sm font-semibold text-white">
                                {school.short_name}
                            </span>
                        </span>
                    </Link>

                    <div className="hidden items-center gap-6 xl:flex">
                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                        />
                    </div>

                    <button
                        type="button"
                        className="rounded-full border border-white/10 bg-white/6 p-2 text-white xl:hidden"
                        onClick={() => setMenuOpen((value) => !value)}
                    >
                        <Menu className="size-5" />
                    </button>
                </div>

                <div className="border-t border-white/6 bg-black/16">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-2 text-white/76">
                            <Sparkles className="size-4 text-sky-300" />
                            <span className="theme-prism-brand text-[10px] tracking-[0.24em]">
                                {eyebrow ?? 'School Website'}
                            </span>
                        </div>
                        <div className="hidden text-sm text-white/52 md:block">
                            {school.board}
                        </div>
                    </div>
                </div>

                {menuOpen ? (
                    <div className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8 xl:hidden">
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
                        <section className="relative overflow-hidden">
                            {heroContent}
                        </section>
                        <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
                            {children}
                        </div>
                    </>
                ) : hidePageHero ? (
                    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                        {children}
                    </div>
                ) : (
                    <>
                        <section className="relative overflow-hidden px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
                            <div className="mx-auto max-w-5xl text-center">
                                <div className="theme-prism-brand text-[11px] tracking-[0.3em] text-white/48">
                                    {eyebrow ?? school.board}
                                </div>
                                <h1 className="theme-prism-title mt-6 text-4xl leading-[0.95] font-semibold tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
                                    {title}
                                </h1>
                                <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-white/70 sm:text-xl">
                                    {intro}
                                </p>
                            </div>
                        </section>
                        <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
                            {children}
                        </div>
                    </>
                )}
            </main>

            <footer className="border-t border-white/8 bg-[#020916]/86">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <div className="theme-prism-title text-2xl font-semibold text-white">
                                {school.name}
                            </div>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/56">
                                {translateWebsiteText(
                                    language,
                                    'A cinematic school web experience inspired by modern product storytelling.',
                                    'आधुनिक प्रस्तुति शैली से प्रेरित एक प्रभावशाली स्कूल वेबसाइट अनुभव।',
                                )}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {page.nav.slice(0, 6).map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className={cn(
                                        'rounded-full border border-white/10 px-4 py-2 text-sm text-white/68 transition hover:bg-white/6 hover:text-white',
                                    )}
                                >
                                    {translateWebsiteNavLabel(
                                        language,
                                        item.key,
                                    )}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
