import { Link } from '@inertiajs/react';
import { ArrowUpRight, Globe } from 'lucide-react';
import {
    translatePortalLabel,
    translateWebsiteNavLabel,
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
    if (mobile) {
        return (
            <div className="mt-3 grid gap-1.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl md:hidden">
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
                                'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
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
                            <span>{translateWebsiteNavLabel(language, item.key)}</span>
                            {active && <ArrowUpRight className="size-4 opacity-80" />}
                        </Link>
                    );
                })}

                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="mt-2 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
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
                <nav className="hidden min-w-0 items-center justify-center gap-1 lg:flex xl:gap-2">
                    {page.nav.map((item) => {
                        const active = item.key === page.name;
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'relative px-2.5 py-2 text-[13px] font-semibold tracking-wide whitespace-nowrap transition',
                                    language === 'hi' && 'text-[14px]',
                                    active
                                        ? 'text-slate-950'
                                        : 'text-slate-600 hover:text-slate-950',
                                )}
                            >
                                {translateWebsiteNavLabel(language, item.key)}
                                {active && (
                                    <span
                                        className="absolute right-2.5 bottom-0 left-2.5 h-0.5 rounded-full"
                                        style={{ backgroundColor: palette.secondary }}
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
                        className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition hover:opacity-95"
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
