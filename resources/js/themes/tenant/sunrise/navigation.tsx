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
            <div className="flex flex-1 flex-col justify-between gap-5 p-5 text-[#2c0f06]">
                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ebd5be] bg-[#fff5e8] px-3.5 py-2.5">
                        <span className="text-[13px] font-bold tracking-[0.06em] text-[#9a3412] uppercase">
                            {language === 'hi' ? 'भाषा' : 'Language'}
                        </span>
                        <div className="inline-flex rounded-lg border border-[#ebd5be] bg-white p-0.5">
                            {(['en', 'hi'] as const).map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    className={cn(
                                        'rounded-md px-3.5 py-1.5 text-[13px] font-bold transition',
                                        language === option
                                            ? 'bg-[#9a3412] text-white shadow-xs'
                                            : 'text-[#7c2d12] hover:text-[#2c0f06]',
                                    )}
                                    onClick={() => setLanguage(option)}
                                >
                                    {option === 'en' ? 'Eng' : 'हिंदी'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <nav className="flex flex-col gap-1">
                        {page.nav.map((item) => (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-semibold transition',
                                    item.key === page.name
                                        ? 'bg-[#ffedd5] text-[#9a3412]'
                                        : 'text-[#2c0f06] hover:bg-[#fff3e4] hover:text-[#9a3412]',
                                )}
                            >
                                <span>
                                    {translateWebsiteNavLabel(
                                        language,
                                        item.key,
                                    )}
                                </span>
                                {item.key === page.name ? (
                                    <span className="size-2 rounded-full bg-[#9a3412]" />
                                ) : null}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="border-t border-[#ebd5be] pt-4">
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9a3412] to-[#d97706] px-5 py-3.5 text-center text-[14px] font-bold text-white shadow-md transition hover:brightness-105"
                    >
                        <span>
                            {translatePortalLabel(language, authenticated)}
                        </span>
                        <ArrowRight className="size-4" />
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
                <nav className="hidden min-w-0 items-center justify-center gap-3.5 lg:flex xl:gap-5">
                    {page.nav.map((item) => {
                        const isActive = item.key === page.name;

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'sunrise-nav-link py-1.5 text-[14px] font-semibold whitespace-nowrap transition',
                                    language === 'hi' && 'text-[15px]',
                                    isActive
                                        ? 'is-active text-[#9a3412]'
                                        : 'text-[#2c0f06] hover:text-[#9a3412]',
                                )}
                            >
                                {translateWebsiteNavLabel(language, item.key)}
                            </Link>
                        );
                    })}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2.5 lg:flex">
                    <div className="inline-flex overflow-hidden rounded-lg border border-[#ebd5be] bg-[#fff5e8] p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-md px-3 py-1 text-[13px] font-bold transition',
                                    language === option
                                        ? 'bg-[#2c0f06] text-white shadow-xs'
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
                            className="rounded-lg px-3 py-1.5 text-[14px] font-semibold text-[#7c2d12] transition hover:bg-[#ffedd5]/60 hover:text-[#2c0f06]"
                        >
                            {translateLoginLabel(language)}
                        </Link>
                    )}
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#9a3412] to-[#d97706] px-4 py-2 text-[14px] font-bold text-white shadow-[0_8px_20px_-8px_rgba(154,52,18,0.55)] transition hover:-translate-y-0.5 hover:brightness-105"
                    >
                        <span>
                            {translatePortalLabel(language, authenticated)}
                        </span>
                        <ArrowRight className="size-4" />
                    </Link>
                </div>
            )}
        </>
    );
}
