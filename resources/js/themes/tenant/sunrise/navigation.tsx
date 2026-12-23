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
            <div className="mt-3 grid gap-2.5 rounded-2xl border border-[#ebd5be] bg-[#fffaf3] p-4 text-[#2c0f06] shadow-xl lg:hidden">
                <div className="flex items-center justify-between gap-3 border-b border-[#f1d5bd] pb-3">
                    <span className="text-xs font-semibold tracking-[0.08em] text-[#9a3412] uppercase">
                        Language
                    </span>
                    <div className="inline-flex rounded-lg border border-[#ebd5be] bg-white p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-md px-3 py-1 text-xs font-semibold transition',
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

                <div className="grid grid-cols-2 gap-1.5">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'rounded-xl px-3 py-2 text-[13px] font-semibold transition',
                                item.key === page.name
                                    ? 'bg-[#ffedd5] text-[#9a3412]'
                                    : 'text-[#5c220d] hover:bg-[#fff3e4] hover:text-[#2c0f06]',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                </div>

                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9a3412] to-[#d97706] px-4 py-3 text-center text-[13px] font-bold text-white shadow-md transition hover:brightness-105"
                >
                    <span>{translatePortalLabel(language, authenticated)}</span>
                    <ArrowRight className="size-4" />
                </Link>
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
                                    'sunrise-nav-link py-1.5 text-[13px] font-semibold whitespace-nowrap transition',
                                    language === 'hi' && 'text-[14px]',
                                    isActive
                                        ? 'is-active text-[#9a3412]'
                                        : 'text-[#5c220d] hover:text-[#9a3412]',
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
                                    'rounded-md px-2.5 py-1 text-xs font-semibold transition',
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
                            className="rounded-lg px-3 py-1.5 text-[13px] font-semibold text-[#7c2d12] transition hover:bg-[#ffedd5]/60 hover:text-[#2c0f06]"
                        >
                            {translateLoginLabel(language)}
                        </Link>
                    )}
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#9a3412] to-[#d97706] px-4 py-2 text-[13px] font-bold text-white shadow-[0_8px_20px_-8px_rgba(154,52,18,0.55)] transition hover:-translate-y-0.5 hover:brightness-105"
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
