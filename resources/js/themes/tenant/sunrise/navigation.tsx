import { Link } from '@inertiajs/react';
import {
    translateLoginLabel,
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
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
            <div className="mt-3 grid gap-2 rounded-2xl border border-[#ebd5be] bg-[#fffaf3] p-4 shadow-xl lg:hidden">
                <div className="inline-flex w-fit rounded-full border border-[#ebd5be] bg-[#fff3e4] p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase transition',
                                option === 'hi' &&
                                    'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-[#2c0f06] text-white shadow-sm'
                                    : 'text-[#7c2d12]',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                <div className="mt-1 flex flex-col">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'rounded-xl px-3 py-2.5 text-sm font-semibold tracking-[0.06em] uppercase transition',
                                language === 'hi' &&
                                    'py-3 text-base tracking-normal normal-case',
                                item.key === page.name
                                    ? 'bg-[#ffedd5] text-[#9a3412]'
                                    : 'text-[#7c2d12] hover:bg-[#fff3e4] hover:text-[#2c0f06]',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                </div>
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="mt-2 rounded-full px-4 py-3 text-center text-xs font-bold tracking-[0.12em] text-white uppercase shadow-md"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, #c2410c)`,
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
                <nav className="hidden min-w-0 items-center justify-center gap-2 lg:flex lg:gap-4 xl:gap-5">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'border-b-2 px-1.5 py-1 text-[11.5px] font-semibold tracking-[0.08em] whitespace-nowrap uppercase transition xl:text-[12px]',
                                language === 'hi' &&
                                    'px-2 py-1.5 text-[14px] tracking-normal normal-case xl:text-[14px]',
                                item.key === page.name
                                    ? 'border-[#c2410c] text-[#2c0f06]'
                                    : 'border-transparent text-[#7c2d12] hover:border-[#d97706] hover:text-[#2c0f06]',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2.5 lg:flex">
                    <div className="inline-flex overflow-hidden rounded-full border border-[#ebd5be] bg-[#fff3e4] p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.12em] uppercase transition',
                                    option === 'hi' &&
                                        'text-sm tracking-normal normal-case',
                                    language === option
                                        ? 'bg-[#2c0f06] text-white shadow-sm'
                                        : 'text-[#7c2d12] hover:text-[#2c0f06]',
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
                            className="rounded-full px-3 py-1.5 text-[12px] font-semibold tracking-[0.08em] text-[#7c2d12] uppercase transition hover:bg-[#ffedd5]/60 hover:text-[#2c0f06]"
                        >
                            {translateLoginLabel(language)}
                        </Link>
                    )}
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="rounded-full px-5 py-2.5 text-[11.5px] font-bold tracking-[0.1em] text-white uppercase shadow-[0_10px_24px_-10px_rgba(154,52,18,0.55)] transition hover:-translate-y-0.5"
                        style={{
                            background: `linear-gradient(135deg, ${palette.primary}, #c2410c)`,
                        }}
                    >
                        {translatePortalLabel(language, authenticated)}
                    </Link>
                </div>
            )}
        </>
    );
}
