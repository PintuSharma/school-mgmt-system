import { Link } from '@inertiajs/react';
import { ArrowUpRight, ChevronDown, GraduationCap } from 'lucide-react';
import * as React from 'react';
import {
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;
const ACADEMICS_SUB_KEYS = [
    'Academics',
    'Admissions',
    'Board Results',
    'Previous Year Papers',
] as const;

export default function SamsunDarkNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
    mode = 'full',
    scrolled = false,
}: TenantThemeNavigationProps & { scrolled?: boolean }) {
    const [academicsOpen, setAcademicsOpen] = React.useState(false);
    const academicsRef = React.useRef<HTMLDivElement | null>(null);

    const navItems = Array.isArray(page.nav) ? page.nav : [];
    const academicsSubItems = ACADEMICS_SUB_KEYS.map((key) =>
        navItems.find((item) => item.key === key),
    ).filter((item): item is (typeof navItems)[number] => Boolean(item));
    const hasAcademicsDropdown = academicsSubItems.length > 1;
    const subMenuKeys = new Set<string>(
        hasAcademicsDropdown
            ? academicsSubItems
                  .map((item) => item.key)
                  .filter((key) => key !== 'Academics')
            : [],
    );
    const topLevelItems = navItems.filter((item) => !subMenuKeys.has(item.key));
    const isAcademicsGroupActive = academicsSubItems.some(
        (item) => item.key === page.name,
    );

    React.useEffect(() => {
        if (!academicsOpen) {
            return;
        }

        const handleOutside = (event: MouseEvent) => {
            if (
                academicsRef.current &&
                !academicsRef.current.contains(event.target as Node)
            ) {
                setAcademicsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutside);

        return () => document.removeEventListener('mousedown', handleOutside);
    }, [academicsOpen]);

    if (mobile) {
        return (
            <div className="mt-2 space-y-2 rounded-2xl border border-white/15 bg-[#0d0d10] p-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                        {translateWebsiteText(language, 'Language', 'भाषा')}
                    </span>
                    <div
                        className="inline-flex overflow-hidden rounded-full border border-white/15 bg-black p-0"
                        style={{ borderRadius: '9999px' }}
                    >
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                style={{ borderRadius: '9999px' }}
                                className={cn(
                                    'rounded-full px-3 py-1 text-xs leading-none font-semibold transition',
                                    language === option
                                        ? 'bg-white text-black'
                                        : 'text-zinc-400 hover:text-white',
                                )}
                                onClick={() => setLanguage(option)}
                            >
                                {option === 'en' ? 'EN' : 'हिंदी'}
                            </button>
                        ))}
                    </div>
                </div>

                {topLevelItems.map((item) => {
                    const active = item.key === page.name;
                    const isAcademics =
                        hasAcademicsDropdown && item.key === 'Academics';

                    if (isAcademics) {
                        return (
                            <div key={item.key} className="space-y-1">
                                <Link
                                    href={item.href}
                                    className={cn(
                                        'sd-nav-link flex items-center justify-between rounded-xl px-3.5 py-2.5 no-underline transition',
                                        active
                                            ? 'is-active bg-white font-semibold'
                                            : 'hover:bg-white/10',
                                    )}
                                >
                                    <span>
                                        {translateWebsiteNavLabel(
                                            language,
                                            item.key,
                                        )}
                                    </span>
                                    {active && (
                                        <ArrowUpRight className="size-4 opacity-80" />
                                    )}
                                </Link>
                                <div className="space-y-1 border-l border-white/15 pl-3">
                                    {academicsSubItems.map((subItem) => {
                                        const subActive =
                                            subItem.key === page.name;

                                        return (
                                            <Link
                                                key={subItem.key}
                                                href={subItem.href}
                                                className={cn(
                                                    'sd-sub-link flex items-center justify-between rounded-xl px-3.5 py-2 no-underline transition',
                                                    subActive
                                                        ? 'is-active bg-[#2189ff] font-semibold'
                                                        : 'hover:bg-white/10',
                                                )}
                                            >
                                                <span>
                                                    {translateWebsiteNavLabel(
                                                        language,
                                                        subItem.key,
                                                    )}
                                                </span>
                                                {subActive && (
                                                    <ArrowUpRight className="size-4 opacity-80" />
                                                )}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    }

                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'sd-nav-link flex items-center justify-between rounded-xl px-3.5 py-2.5 no-underline transition',
                                active
                                    ? 'is-active bg-white font-semibold'
                                    : 'hover:bg-white/10',
                            )}
                        >
                            <span>
                                {translateWebsiteNavLabel(language, item.key)}
                            </span>
                            {active && (
                                <ArrowUpRight className="size-4 opacity-80" />
                            )}
                        </Link>
                    );
                })}

                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#2189ff] px-4 py-2.5 text-sm font-semibold text-white no-underline transition hover:bg-[#3b98ff]"
                >
                    <GraduationCap className="size-4" />
                    {authenticated
                        ? translateWebsiteText(language, 'Dashboard', 'डैशबोर्ड')
                        : translateWebsiteText(language, 'Portal Login', 'पोर्टल लॉगिन')}
                </Link>
            </div>
        );
    }

    const showNav = mode === 'full' || mode === 'nav-only';
    const showActions = mode === 'full' || mode === 'actions-only';

    return (
        <div className="flex items-center gap-3">
            {showNav && (
                <nav
                    className="hidden items-center gap-1 lg:flex"
                    aria-label="Primary Navigation"
                >
                    {topLevelItems.map((item) => {
                        const active = item.key === page.name;
                        const isAcademics =
                            hasAcademicsDropdown && item.key === 'Academics';

                        if (isAcademics) {
                            return (
                                <div
                                    key={item.key}
                                    ref={academicsRef}
                                    className="relative"
                                    onMouseEnter={() => setAcademicsOpen(true)}
                                    onMouseLeave={() => setAcademicsOpen(false)}
                                >
                                    <Link
                                        href={item.href}
                                        aria-expanded={academicsOpen}
                                        className={cn(
                                            'sd-nav-link relative inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 whitespace-nowrap transition',
                                            scrolled && 'is-scrolled',
                                            isAcademicsGroupActive
                                                ? scrolled
                                                    ? 'is-active bg-black shadow-xs'
                                                    : 'is-active bg-white shadow-xs'
                                                : academicsOpen
                                                  ? scrolled
                                                      ? 'bg-black/5'
                                                      : 'bg-white/10'
                                                  : scrolled
                                                    ? 'hover:bg-black/5'
                                                    : 'hover:bg-white/10',
                                        )}
                                    >
                                        <span>
                                            {translateWebsiteNavLabel(
                                                language,
                                                item.key,
                                            )}
                                        </span>
                                        <ChevronDown
                                            className={cn(
                                                'size-3.5 transition-transform duration-200',
                                                academicsOpen && 'rotate-180',
                                            )}
                                        />
                                    </Link>

                                    {academicsOpen && (
                                        <div className="absolute left-0 z-50 pt-2">
                                            <div className="w-56 overflow-hidden rounded-2xl border border-white/15 bg-[#0d0d10]/95 p-1.5 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.85)] backdrop-blur-xl">
                                                {academicsSubItems.map(
                                                    (subItem) => {
                                                        const subActive =
                                                            subItem.key ===
                                                            page.name;

                                                        return (
                                                            <Link
                                                                key={
                                                                    subItem.key
                                                                }
                                                                href={
                                                                    subItem.href
                                                                }
                                                                onClick={() =>
                                                                    setAcademicsOpen(
                                                                        false,
                                                                    )
                                                                }
                                                                className={cn(
                                                                    'sd-sub-link flex items-center justify-between rounded-xl px-3.5 py-2.5 no-underline transition',
                                                                    subActive
                                                                        ? 'is-active bg-[#2189ff]'
                                                                        : 'hover:bg-white/10',
                                                                )}
                                                            >
                                                                <span>
                                                                    {translateWebsiteNavLabel(
                                                                        language,
                                                                        subItem.key,
                                                                    )}
                                                                </span>
                                                                {subActive && (
                                                                    <span className="size-1.5 rounded-full bg-white" />
                                                                )}
                                                            </Link>
                                                        );
                                                    },
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        }

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'sd-nav-link relative rounded-full px-3.5 py-1.5 whitespace-nowrap transition',
                                    scrolled && 'is-scrolled',
                                    active
                                        ? scrolled
                                            ? 'is-active bg-black shadow-xs'
                                            : 'is-active bg-white shadow-xs'
                                        : scrolled
                                          ? 'hover:bg-black/5'
                                          : 'hover:bg-white/10',
                                )}
                            >
                                {translateWebsiteNavLabel(language, item.key)}
                            </Link>
                        );
                    })}
                </nav>
            )}

            {showActions && (
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap no-underline transition',
                        scrolled
                            ? 'bg-black text-white hover:bg-[#1428a0]'
                            : 'bg-white text-black hover:bg-[#2189ff] hover:text-white',
                    )}
                    style={{
                        boxShadow: `0 8px 24px -10px ${palette.primary}`,
                    }}
                >
                    <span>
                        {authenticated
                            ? translateWebsiteText(
                                  language,
                                  'Dashboard',
                                  'डैशबोर्ड',
                              )
                            : translateWebsiteText(language, 'Portal', 'पोर्टल')}
                    </span>
                    <ArrowUpRight className="size-3.5" />
                </Link>
            )}
        </div>
    );
}
