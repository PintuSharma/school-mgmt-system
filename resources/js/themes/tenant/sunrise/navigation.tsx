import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import {
    translateLoginLabel,
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';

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
            <div className="mt-3 grid gap-2 rounded-2xl border border-white/15 bg-[#1a0803] p-4 text-white shadow-2xl lg:hidden">
                <div className="inline-flex w-fit rounded-full border border-white/15 bg-white/[0.06] p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3.5 py-1 text-xs font-semibold tracking-[0.12em] uppercase transition',
                                option === 'hi' &&
                                    'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-gradient-to-r from-[#f59e0b] to-[#ea580c] text-white shadow-sm'
                                    : 'text-[#fed7aa] hover:text-white',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                <div className="mt-1 flex flex-col gap-0.5">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'rounded-xl px-3.5 py-2.5 text-sm font-semibold tracking-[0.06em] uppercase transition',
                                language === 'hi' &&
                                    'py-3 text-base tracking-normal normal-case',
                                item.key === page.name
                                    ? 'bg-gradient-to-r from-[#f59e0b] to-[#ea580c] text-white shadow-sm'
                                    : 'text-[#ffedd5]/85 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                </div>
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-center text-xs font-bold tracking-[0.12em] text-[#2c0f06] uppercase shadow-md transition hover:bg-[#ffedd5]"
                >
                    <span>{translatePortalLabel(language, authenticated)}</span>
                    <ArrowRight className="size-3.5" />
                </Link>
            </div>
        );
    }

    const showNav = mode !== 'actions-only';
    const showActions = mode !== 'nav-only';

    return (
        <>
            {showNav && (
                <nav className="hidden min-w-0 items-center justify-center gap-1 rounded-full border border-white/14 bg-white/[0.06] p-1 backdrop-blur-md lg:flex">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.06em] whitespace-nowrap uppercase transition xl:px-4 xl:text-[12px]',
                                language === 'hi' &&
                                    'px-3.5 py-1.5 text-[13.5px] tracking-normal normal-case xl:text-[14px]',
                                item.key === page.name
                                    ? 'bg-gradient-to-r from-[#f59e0b] to-[#ea580c] text-white shadow-[0_6px_16px_-6px_rgba(245,158,11,0.7)]'
                                    : 'text-[#ffedd5]/85 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2.5 lg:flex">
                    <div className="inline-flex overflow-hidden rounded-full border border-white/14 bg-white/[0.06] p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.1em] uppercase transition',
                                    option === 'hi' &&
                                        'text-sm tracking-normal normal-case',
                                    language === option
                                        ? 'bg-white text-[#2c0f06] shadow-sm'
                                        : 'text-[#fed7aa] hover:text-white',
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
                            className="rounded-full px-3 py-1.5 text-[12px] font-semibold tracking-[0.06em] text-[#fed7aa] uppercase transition hover:bg-white/10 hover:text-white"
                        >
                            {translateLoginLabel(language)}
                        </Link>
                    )}
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-5 py-2.5 text-[11.5px] font-bold tracking-[0.1em] text-white uppercase shadow-[0_10px_24px_-8px_rgba(245,158,11,0.6)] transition hover:-translate-y-0.5 hover:brightness-110"
                    >
                        <span>
                            {translatePortalLabel(language, authenticated)}
                        </span>
                        <ArrowRight className="size-3.5" />
                    </Link>
                </div>
            )}
        </>
    );
}
