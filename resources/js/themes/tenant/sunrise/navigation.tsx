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

export default function SunriseThemeNavigation({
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
            <div className="mt-4 grid gap-3 border border-[#f1d5bd] bg-[#fffaf3] p-4 shadow-xl md:hidden">
                <div className="inline-flex border border-[#f1d5bd] bg-[#fff7ed] p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                option === 'hi' && 'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-[#431407] text-white'
                                    : 'text-[#7c2d12]',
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
                            'border-b px-0 py-3 text-sm font-semibold tracking-[0.12em] uppercase transition',
                            language === 'hi' && 'px-1 py-3.5 text-base tracking-normal normal-case',
                            item.key === page.name
                                ? 'border-[#d97706] text-[#431407]'
                                : 'border-[#f4d9bf] text-[#7c2d12] hover:text-[#431407]',
                        )}
                    >
                        {translateWebsiteNavLabel(language, item.key)}
                    </Link>
                ))}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="px-3 py-3 text-center text-sm font-semibold tracking-[0.12em] text-white uppercase"
                    style={{ backgroundColor: palette.primary }}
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
                <nav className="hidden min-w-0 items-center justify-center gap-2 lg:flex lg:gap-4 xl:gap-5">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'border-b-2 px-1 pb-1 text-[11px] font-semibold tracking-[0.09em] whitespace-nowrap uppercase transition xl:text-[12px] xl:tracking-[0.11em]',
                                language === 'hi' && 'px-2 pb-1.5 text-[14px] tracking-normal normal-case xl:text-[14px] xl:tracking-normal',
                                item.key === page.name
                                    ? 'border-[#d97706] text-[#431407]'
                                    : 'border-transparent text-[#7c2d12] hover:border-[#d97706] hover:text-[#431407]',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2 lg:flex">
                    <div className="inline-flex overflow-hidden rounded-full border border-[#f1d5bd] bg-[#fff7ed] p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition',
                                    option === 'hi' && 'text-sm tracking-normal normal-case',
                                    language === option
                                        ? 'bg-[#431407] text-white'
                                        : 'text-[#7c2d12]',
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
                            className="rounded-full px-2.5 py-1.5 text-[12px] font-semibold tracking-[0.11em] text-[#7c2d12] uppercase"
                        >
                            {translateLoginLabel(language)}
                        </Link>
                    )}
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="rounded-full px-4 py-2.5 text-[12px] font-semibold tracking-[0.11em] text-white uppercase"
                        style={{ backgroundColor: palette.primary }}
                    >
                        {translatePortalLabel(language, authenticated)}
                    </Link>
                </div>
            )}
        </>
    );
}
