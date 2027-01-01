import { Link } from '@inertiajs/react';
import { ArrowUpRight, ChevronDown, Globe, GraduationCap } from 'lucide-react';
import * as React from 'react';
import {
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

const ACADEMICS_SUBMENU_KEYS = new Set([
    'Admissions',
    'Board Results',
    'Previous Papers',
    'Previous Year Papers',
]);

export default function OceanThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
    mode = 'full',
}: TenantThemeNavigationProps) {
    const [academicsOpen, setAcademicsOpen] = React.useState(false);
    const academicsRef = React.useRef<HTMLDivElement | null>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                academicsRef.current &&
                !academicsRef.current.contains(event.target as Node)
            ) {
                setAcademicsOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setAcademicsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    const academicsOverview = page.nav.find(
        (item) => item.key === 'Academics',
    );
    const academicsSubItems = page.nav.filter((item) =>
        ACADEMICS_SUBMENU_KEYS.has(item.key),
    );
    const hasAcademicsDropdown =
        Boolean(academicsOverview) && academicsSubItems.length > 0;

    const topLevelItems = hasAcademicsDropdown
        ? page.nav.filter((item) => !ACADEMICS_SUBMENU_KEYS.has(item.key))
        : page.nav;

    const isAcademicsGroupActive =
        page.name === 'Academics' || ACADEMICS_SUBMENU_KEYS.has(page.name);

    if (mobile) {
        return (
            <div className="mt-3 grid gap-1.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl lg:hidden">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        <Globe className="size-3.5" />
                        Language
                    </span>
                    <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-md px-3 py-1 text-xs font-semibold transition',
                                    language === option
                                        ? 'text-white shadow-xs'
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
                                        'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium no-underline transition',
                                        active
                                            ? 'font-semibold text-white'
                                            : 'text-slate-700 hover:bg-slate-50',
                                    )}
                                    style={
                                        active
                                            ? { backgroundColor: palette.ink }
                                            : undefined
                                    }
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
                                <div className="space-y-1 border-l-2 border-slate-200 pl-3">
                                    {academicsSubItems.map((subItem) => {
                                        const subActive =
                                            subItem.key === page.name;

                                        return (
                                            <Link
                                                key={subItem.key}
                                                href={subItem.href}
                                                className={cn(
                                                    'flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium no-underline transition',
                                                    subActive
                                                        ? 'font-semibold text-white'
                                                        : 'text-slate-700 hover:bg-slate-50',
                                                )}
                                                style={
                                                    subActive
                                                        ? {
                                                              backgroundColor:
                                                                  palette.ink,
                                                          }
                                                        : undefined
                                                }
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
                                'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium no-underline transition',
                                active
                                    ? 'font-semibold text-white'
                                    : 'text-slate-700 hover:bg-slate-50',
                            )}
                            style={
                                active
                                    ? { backgroundColor: palette.ink }
                                    : undefined
                            }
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
                    className="mt-2 flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-white no-underline shadow-sm"
                    style={{ backgroundColor: palette.primary }}
                >
                    <span>{translatePortalLabel(language, authenticated)}</span>
                    <ArrowUpRight className="size-4" />
                </Link>
            </div>
        );
    }

    const showNav = mode !== 'actions-only';
    const showActions = mode !== 'nav-only';

    return (
        <>
            {showNav && (
                <nav
                    aria-label="Primary navigation"
                    className="hidden min-w-0 items-center justify-center gap-0.5 lg:flex xl:gap-1"
                >
                    {topLevelItems.map((item) => {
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
                                            'ocean-nav-link relative inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 tracking-wide whitespace-nowrap transition',
                                            language === 'hi' && '!text-[14px]',
                                            isAcademicsGroupActive
                                                ? 'is-active bg-[#073b4c] shadow-xs'
                                                : academicsOpen
                                                  ? 'bg-slate-100'
                                                  : 'hover:bg-slate-100/80',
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
                                        {isAcademicsGroupActive && (
                                            <span
                                                className="absolute right-3.5 bottom-0.5 left-3.5 h-0.5 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        palette.secondary,
                                                }}
                                            />
                                        )}
                                    </Link>

                                    {academicsOpen && (
                                        <div className="absolute left-0 z-50 pt-1.5">
                                            <div className="w-56 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_18px_40px_-16px_rgba(15,23,42,0.28)]">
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
                                                                    'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] font-semibold no-underline transition',
                                                                    subActive
                                                                        ? 'bg-[#073b4c] text-white'
                                                                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950',
                                                                )}
                                                            >
                                                                <span>
                                                                    {translateWebsiteNavLabel(
                                                                        language,
                                                                        subItem.key,
                                                                    )}
                                                                </span>
                                                                {subActive && (
                                                                    <span
                                                                        className="size-1.5 rounded-full"
                                                                        style={{
                                                                            backgroundColor:
                                                                                palette.secondary,
                                                                        }}
                                                                    />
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

                        const active = item.key === page.name;

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'ocean-nav-link relative rounded-full px-3.5 py-1.5 tracking-wide whitespace-nowrap transition',
                                    language === 'hi' && '!text-[14px]',
                                    active
                                        ? 'is-active bg-[#073b4c] shadow-xs'
                                        : 'hover:bg-slate-100/80',
                                )}
                            >
                                <span>
                                    {translateWebsiteNavLabel(
                                        language,
                                        item.key,
                                    )}
                                </span>
                                {active && (
                                    <span
                                        className="absolute right-3.5 bottom-0.5 left-3.5 h-0.5 rounded-full"
                                        style={{
                                            backgroundColor: palette.secondary,
                                        }}
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2.5 lg:flex">
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="inline-flex items-center gap-2 rounded-full border border-amber-400/70 bg-[#073b4c] px-4 py-2 text-xs font-bold tracking-wider text-white uppercase no-underline shadow-sm transition hover:-translate-y-0.5 hover:bg-[#094a5e] hover:shadow-md"
                    >
                        <GraduationCap className="size-4 text-amber-300" />
                        <span>
                            {translatePortalLabel(language, authenticated)}
                        </span>
                        <ArrowUpRight className="size-3.5 text-amber-300" />
                    </Link>
                </div>
            )}
        </>
    );
}
