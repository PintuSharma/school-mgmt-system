import { Link } from '@inertiajs/react';
import { ArrowUpRight, ChevronDown, Globe } from 'lucide-react';
import * as React from 'react';
import {
    translatePortalLabel,
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function OceanThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
    mode = 'full',
}: TenantThemeNavigationProps) {
    const [moreOpen, setMoreOpen] = React.useState(false);
    const moreRef = React.useRef<HTMLDivElement | null>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                moreRef.current &&
                !moreRef.current.contains(event.target as Node)
            ) {
                setMoreOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMoreOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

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

                {page.nav.map((item) => {
                    const active = item.key === page.name;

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
    const maxInline = 6;
    const primaryLinks =
        page.nav.length > maxInline ? page.nav.slice(0, maxInline) : page.nav;
    const overflowLinks =
        page.nav.length > maxInline ? page.nav.slice(maxInline) : [];
    const hasActiveOverflow = overflowLinks.some(
        (item) => item.key === page.name,
    );

    return (
        <>
            {showNav && (
                <nav
                    aria-label="Primary navigation"
                    className="hidden min-w-0 items-center justify-center gap-1 lg:flex xl:gap-1.5"
                >
                    {primaryLinks.map((item) => {
                        const active = item.key === page.name;

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'relative rounded-full px-3 py-1.5 text-[13px] font-semibold tracking-wide whitespace-nowrap no-underline transition',
                                    language === 'hi' && 'text-[14px]',
                                    active
                                        ? 'bg-slate-100 text-slate-950'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950',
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
                                        className="absolute right-3 bottom-0.5 left-3 h-0.5 rounded-full"
                                        style={{
                                            backgroundColor: palette.secondary,
                                        }}
                                    />
                                )}
                            </Link>
                        );
                    })}

                    {overflowLinks.length > 0 && (
                        <div ref={moreRef} className="relative">
                            <button
                                type="button"
                                aria-expanded={moreOpen}
                                onClick={() => setMoreOpen((prev) => !prev)}
                                className={cn(
                                    'inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-semibold tracking-wide whitespace-nowrap transition',
                                    hasActiveOverflow || moreOpen
                                        ? 'bg-slate-100 text-slate-950'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950',
                                )}
                            >
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'More',
                                        'अधिक',
                                    )}
                                </span>
                                <ChevronDown
                                    className={cn(
                                        'size-3.5 transition-transform duration-200',
                                        moreOpen && 'rotate-180',
                                    )}
                                />
                            </button>

                            {moreOpen && (
                                <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_18px_40px_-16px_rgba(15,23,42,0.28)]">
                                    {overflowLinks.map((item) => {
                                        const active = item.key === page.name;

                                        return (
                                            <Link
                                                key={item.key}
                                                href={item.href}
                                                onClick={() =>
                                                    setMoreOpen(false)
                                                }
                                                className={cn(
                                                    'flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-semibold no-underline transition',
                                                    active
                                                        ? 'bg-slate-900 text-white'
                                                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950',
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
                                                        className="size-1.5 rounded-full"
                                                        style={{
                                                            backgroundColor:
                                                                palette.secondary,
                                                        }}
                                                    />
                                                )}
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2.5 lg:flex">
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold tracking-wider text-white uppercase no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        style={{ backgroundColor: palette.primary }}
                    >
                        <span>{translatePortalLabel(language, authenticated)}</span>
                        <ArrowUpRight className="size-3.5" />
                    </Link>
                </div>
            )}
        </>
    );
}
