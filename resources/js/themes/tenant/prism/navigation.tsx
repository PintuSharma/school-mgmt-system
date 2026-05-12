import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { LogIn, Sparkles } from 'lucide-react';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function PrismThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
    mode = 'full',
}: TenantThemeNavigationProps) {
    const portalHref = authenticated ? links.dashboard : links.login;

    if (mobile) {
        return (
            <div className="mt-4 grid gap-3 rounded-[1.9rem] border border-white/20 bg-[#0b1226]/88 p-4 text-white shadow-[0_28px_60px_-34px_rgba(2,8,23,0.72)] backdrop-blur-2xl md:hidden">
                <div className="inline-flex w-fit overflow-hidden rounded-full border border-white/12 bg-white/6 p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase transition',
                                language === option
                                    ? 'bg-white text-slate-950'
                                    : 'text-white/68',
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
                            'rounded-[1.15rem] px-4 py-3 text-sm font-medium transition',
                            item.key === page.name
                                ? 'bg-white text-slate-950'
                                : 'bg-white/6 text-white/78 hover:bg-white/10',
                        )}
                    >
                        {item.label}
                    </Link>
                ))}

                {!authenticated && (
                    <Link
                        href={links.login}
                        className="inline-flex items-center justify-center gap-2 rounded-[1.15rem] border border-white/14 bg-white/6 px-4 py-3 text-sm font-semibold text-white"
                    >
                        <LogIn className="size-4" />
                        Login
                    </Link>
                )}

                <Link
                    href={portalHref}
                    className="inline-flex items-center justify-center gap-2 rounded-[1.15rem] px-4 py-3 text-sm font-semibold text-white shadow-[0_22px_50px_-28px_rgba(14,165,233,0.6)]"
                    style={{
                        background: `linear-gradient(135deg, ${palette.secondary}, ${palette.accent})`,
                    }}
                >
                    <Sparkles className="size-4" />
                    {authenticated ? 'Open Dashboard' : 'School Portal'}
                </Link>
            </div>
        );
    }

    const showNav = mode !== 'actions-only';
    const showActions = mode !== 'nav-only';

    return (
        <div className="hidden items-center gap-3 lg:flex">
            {showNav && (
                <nav className="flex min-w-0 flex-wrap items-center justify-center gap-1 rounded-full border border-white/10 bg-white/7 px-2 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'rounded-full px-3 py-2 text-[12px] font-semibold tracking-[0.14em] uppercase transition xl:px-4',
                                item.key === page.name
                                    ? 'bg-white text-slate-950 shadow-lg'
                                    : 'text-white/72 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
            )}

            {showActions && (
                <>
                    <div className="inline-flex overflow-hidden rounded-full border border-white/12 bg-white/7 p-1 backdrop-blur">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition',
                                    language === option
                                        ? 'bg-white text-slate-950'
                                        : 'text-white/65',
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
                            className="rounded-full px-3 py-2 text-[12px] font-semibold tracking-[0.14em] text-white/72 uppercase transition hover:text-white"
                        >
                            Login
                        </Link>
                    )}

                    <Link
                        href={portalHref}
                        className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[12px] font-semibold tracking-[0.14em] text-white uppercase shadow-[0_22px_50px_-28px_rgba(14,165,233,0.65)]"
                        style={{
                            background: `linear-gradient(135deg, ${palette.secondary}, ${palette.accent})`,
                        }}
                    >
                        <Sparkles className="size-4" />
                        {authenticated ? 'Dashboard' : 'Portal'}
                    </Link>
                </>
            )}
        </div>
    );
}
