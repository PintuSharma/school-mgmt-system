import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import {
    translateLoginLabel,
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';

export default function AuraThemeNavigation({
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
            <div className="flex flex-1 flex-col justify-between gap-5 p-4 text-white">
                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/[0.06] px-3.5 py-2.5">
                        <span className="text-xs font-bold tracking-[0.12em] text-[#d7a6ff] uppercase">
                            {language === 'hi' ? 'भाषा' : 'Language'}
                        </span>
                        <div className="inline-flex rounded-full border border-white/15 bg-black p-0.5">
                            {(['en', 'hi'] as const).map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    className={cn(
                                        'rounded-full px-3 py-1 text-xs font-semibold transition',
                                        language === option
                                            ? 'bg-white text-black'
                                            : 'text-white/75 hover:text-white',
                                    )}
                                    onClick={() => setLanguage(option)}
                                >
                                    {option === 'en' ? 'Eng' : 'हिंदी'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <nav className="flex flex-col gap-1">
                        {page.nav.map((item) => {
                            const active = item.key === page.name;

                            return (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className={cn(
                                        'flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium transition',
                                        active
                                            ? 'bg-white font-bold text-black'
                                            : 'text-white/85 hover:bg-white/10 hover:text-white',
                                    )}
                                >
                                    <span>
                                        {translateWebsiteNavLabel(
                                            language,
                                            item.key,
                                        )}
                                    </span>
                                    {active ? (
                                        <span className="size-1.5 rounded-full bg-black" />
                                    ) : null}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="flex flex-col gap-2.5 border-t border-white/12 pt-4">
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-black transition hover:bg-white/90"
                    >
                        <span>
                            {translatePortalLabel(language, authenticated)}
                        </span>
                        <ArrowRight className="size-4" />
                    </Link>
                    {!authenticated ? (
                        <Link
                            href={links.login}
                            className="inline-flex w-full items-center justify-center rounded-full bg-[#221f29] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6e00b3]"
                        >
                            {translateLoginLabel(language)}
                        </Link>
                    ) : null}
                </div>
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
                    className="aura-pill-nav hidden lg:flex"
                >
                    {page.nav.map((item) => {
                        const active = item.key === page.name;

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'aura-pill-link',
                                    active && 'is-active',
                                )}
                            >
                                {translateWebsiteNavLabel(language, item.key)}
                            </Link>
                        );
                    })}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2 lg:flex">
                    <div className="inline-flex overflow-hidden rounded-full border border-white/15 bg-white/[0.08] p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-full px-2.5 py-1 text-xs font-semibold transition',
                                    language === option
                                        ? 'bg-white text-black'
                                        : 'text-white/80 hover:text-white',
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
                            className="rounded-full px-3 py-1.5 text-[13px] font-medium text-white/85 transition hover:bg-white/10 hover:text-white"
                        >
                            {translateLoginLabel(language)}
                        </Link>
                    )}
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-bold text-black shadow-sm transition hover:bg-[#e4e4e7]"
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
