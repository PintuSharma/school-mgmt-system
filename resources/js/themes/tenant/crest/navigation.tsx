import { Link } from '@inertiajs/react';
import { ChevronDown, Globe } from 'lucide-react';
import {
    translatePortalLabel,
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

const CREST_NAV_ORDER = [
    'Home',
    'Admissions',
    'Academics',
    'Facilities',
    'Blogs',
    'Gallery',
    'About Us',
    'Board Results',
    'Previous Papers',
    'Contact',
];

export default function CrestThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
    mode = 'full',
}: TenantThemeNavigationProps) {
    const orderedNav = [...page.nav].sort((a, b) => {
        const idxA = CREST_NAV_ORDER.indexOf(a.key);
        const idxB = CREST_NAV_ORDER.indexOf(b.key);
        const orderA = idxA === -1 ? CREST_NAV_ORDER.length : idxA;
        const orderB = idxB === -1 ? CREST_NAV_ORDER.length : idxB;
        return orderA - orderB;
    });

    const admissionsHref =
        orderedNav.find((item) => item.key === 'Admissions')?.href ?? links.login;

    if (mobile) {
        return (
            <div className="mt-3 grid gap-1.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl xl:hidden">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <Globe className="size-3.5" />
                        Language
                    </span>
                    <div className="inline-flex overflow-hidden rounded-full border border-slate-200 bg-slate-50 p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-full px-3 py-1 text-xs font-semibold transition',
                                    language === option
                                        ? 'text-white'
                                        : 'text-slate-600',
                                )}
                                style={
                                    language === option
                                        ? { backgroundColor: palette.primary }
                                        : undefined
                                }
                                onClick={() => setLanguage(option)}
                            >
                                {option === 'en' ? 'Eng' : 'हिंदी'}
                            </button>
                        ))}
                    </div>
                </div>

                {orderedNav.map((item) => {
                    const active = item.key === page.name;
                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'rounded-xl px-3.5 py-2.5 text-sm font-semibold transition',
                                active
                                    ? 'text-white'
                                    : 'text-slate-700 hover:bg-orange-50',
                            )}
                            style={
                                active
                                    ? { backgroundColor: palette.secondary }
                                    : undefined
                            }
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    );
                })}

                <div className="mt-2 grid grid-cols-2 gap-2">
                    <Link
                        href={admissionsHref}
                        className="flex items-center justify-center rounded-lg px-4 py-2.5 text-xs font-bold text-white"
                        style={{ backgroundColor: palette.secondary }}
                    >
                        {translateWebsiteText(language, 'Enrol Now', 'प्रवेश लें')}
                    </Link>
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="flex items-center justify-center rounded-lg px-4 py-2.5 text-xs font-bold text-white"
                        style={{ backgroundColor: palette.primary }}
                    >
                        {translatePortalLabel(language, authenticated)}
                    </Link>
                </div>
            </div>
        );
    }

    const showNav = mode !== 'actions-only';
    const showActions = mode !== 'nav-only';

    return (
        <>
            {showNav && (
                <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex 2xl:gap-1.5">
                    {orderedNav.map((item) => {
                        const active = item.key === page.name;
                        const navItem = item as typeof item & {
                            children?: unknown[];
                            submenu?: unknown[];
                        };
                        const hasSubmenu =
                            (Array.isArray(navItem.children) &&
                                navItem.children.length > 0) ||
                            (Array.isArray(navItem.submenu) &&
                                navItem.submenu.length > 0);
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'crest-nav-link relative inline-flex shrink-0 items-center gap-1 px-2 py-2 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-200 2xl:px-2.5 2xl:text-[13px]',
                                    language === 'hi' && 'text-[13.5px]',
                                    active
                                        ? 'is-active font-semibold text-[#ec6221]'
                                        : 'text-[#111827] hover:text-[#ec6221]',
                                )}
                            >
                                <span>{translateWebsiteNavLabel(language, item.key)}</span>
                                {hasSubmenu && (
                                    <ChevronDown className="size-3 opacity-75" />
                                )}
                                {active && (
                                    <span
                                        className="absolute right-2 bottom-0 left-2 h-0.5 rounded-full"
                                        style={{ backgroundColor: palette.primary }}
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            )}

            {showActions && (
                <div className="hidden shrink-0 items-center gap-2 xl:flex">
                    <div className="inline-flex shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                onClick={() => setLanguage(option)}
                                className={cn(
                                    'rounded-md px-2 py-1 text-[11px] font-bold whitespace-nowrap transition',
                                    language === option
                                        ? 'bg-white text-[#2e4880] shadow-2xs'
                                        : 'text-slate-500 hover:text-slate-900',
                                )}
                            >
                                {option === 'en' ? 'EN' : 'हिंदी'}
                            </button>
                        ))}
                    </div>

                    <Link
                        href={authenticated ? links.dashboard : admissionsHref}
                        className="inline-flex shrink-0 items-center justify-center rounded-lg px-4 py-2 text-xs font-bold whitespace-nowrap text-white shadow-xs transition hover:opacity-95"
                        style={{ backgroundColor: palette.secondary }}
                    >
                        {authenticated
                            ? translatePortalLabel(language, true)
                            : translateWebsiteText(
                                  language,
                                  'Enrol Now',
                                  'प्रवेश लें',
                              )}
                    </Link>
                </div>
            )}
        </>
    );
}
