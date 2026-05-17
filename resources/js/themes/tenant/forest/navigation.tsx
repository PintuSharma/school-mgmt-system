import { cn } from '@/lib/utils';
import {
    translateLoginLabel,
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { Link } from '@inertiajs/react';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function ForestThemeNavigation({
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
            <div className="mt-4 grid gap-2 rounded-3xl border border-white/10 bg-emerald-950/92 p-4 text-white shadow-xl backdrop-blur md:hidden">
                <div className="mb-2 inline-flex overflow-hidden rounded-full border border-white/10 bg-white/8 ">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                option === 'hi' && 'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-white text-emerald-950'
                                    : 'text-emerald-50/80',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                {page.nav.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'rounded-2xl px-3 py-2 text-sm font-medium transition',
                            language === 'hi' && 'px-4 py-2.5 text-base',
                            item.key === page.name
                                ? 'bg-white/14 text-white'
                                : 'text-emerald-50/85 hover:bg-white/8',
                        )}
                    >
                        {translateWebsiteNavLabel(language, item.key)}
                    </Link>
                ))}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="rounded-2xl px-3 py-2 text-sm font-semibold text-white"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                >
                    {translatePortalLabel(language, authenticated)}
                </Link>
            </div>
        );
    }

    const showNav = mode !== 'actions-only';
    const showActions = mode !== 'nav-only';

    return (
        <>
            {showNav && (
                <nav className="hidden min-w-0 items-center justify-center gap-1.5 md:flex lg:gap-2">
                {page.nav.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'rounded-full px-2.5 py-1.5 text-[12px] font-semibold tracking-[0.12em] whitespace-nowrap uppercase transition lg:px-3',
                            language === 'hi' && 'px-3.5 py-2 text-[14px] tracking-normal normal-case',
                            item.key === page.name
                                ? 'bg-white/12 text-white'
                                : 'text-emerald-50/72 hover:bg-white/10 hover:text-white',
                        )}
                    >
                        {translateWebsiteNavLabel(language, item.key)}
                    </Link>
                ))}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2 md:flex">
                <div className="inline-flex overflow-hidden rounded-full border border-white/10 bg-white/8 p-0.5 backdrop-blur">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition',
                                option === 'hi' && 'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-white text-emerald-950'
                                    : 'text-emerald-50/72',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                {!authenticated && (
                    <Link
                        href={links.login}
                        className="rounded-full px-3 py-1.5 text-[12px] font-semibold tracking-[0.12em] uppercase text-white/88 transition hover:bg-white/8"
                    >
                        {translateLoginLabel(language)}
                    </Link>
                )}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="rounded-full px-4 py-2.5 text-[12px] font-semibold tracking-[0.12em] uppercase text-white shadow-lg shadow-emerald-950/25"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                >
                    {translatePortalLabel(language, authenticated)}
                </Link>
                </div>
            )}
        </>
    );
}
