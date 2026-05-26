import { Link } from '@inertiajs/react';
import { LogIn, Sparkles } from 'lucide-react';
import {
    translateLoginLabel,
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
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
            <div className="grid gap-3 rounded-[1.6rem] border border-white/10 bg-white/5 p-4 text-white backdrop-blur-2xl">
                <div className="inline-flex w-fit overflow-hidden rounded-full border border-white/10 bg-white/6 p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase transition',
                                option === 'hi' &&
                                    'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-white text-slate-950'
                                    : 'text-white/64',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>

                <div className="grid gap-2">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'rounded-[1rem] px-4 py-3 text-sm transition',
                                language === 'hi' && 'px-5 py-3.5 text-base',
                                item.key === page.name
                                    ? 'bg-white text-slate-950'
                                    : 'text-white/76 hover:bg-white/8 hover:text-white',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                </div>

                {!authenticated ? (
                    <Link
                        href={links.login}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 py-3 text-sm font-medium text-white"
                    >
                        <LogIn className="size-4" />
                        {translateLoginLabel(language)}
                    </Link>
                ) : null}

                <Link
                    href={portalHref}
                    className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-white"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary} 62%, ${palette.accent})`,
                    }}
                >
                    <Sparkles className="size-4" />
                    {translatePortalLabel(language, authenticated)}
                </Link>
            </div>
        );
    }

    const showNav = mode !== 'actions-only';
    const showActions = mode !== 'nav-only';

    return (
        <>
            {showNav ? (
                <nav className="flex min-w-0 items-center gap-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'shrink-0 rounded-full px-3 py-2 text-sm whitespace-nowrap transition',
                                language === 'hi' && 'px-4 py-2.5 text-base',
                                item.key === page.name
                                    ? 'bg-white/12 text-white'
                                    : 'text-white/62 hover:bg-white/6 hover:text-white',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                </nav>
            ) : null}

            {showActions ? (
                <div className="flex items-center gap-3">
                    <div className="inline-flex overflow-hidden rounded-full border border-white/10 bg-white/6 p-1">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase transition',
                                    option === 'hi' &&
                                        'text-sm tracking-normal normal-case',
                                    language === option
                                        ? 'bg-white text-slate-950'
                                        : 'text-white/62',
                                )}
                                onClick={() => setLanguage(option)}
                            >
                                {option === 'en' ? 'Eng' : 'हिंदी'}
                            </button>
                        ))}
                    </div>

                    {!authenticated ? (
                        <Link
                            href={links.login}
                            className="text-sm text-white/68 transition hover:text-white"
                        >
                            {translateLoginLabel(language)}
                        </Link>
                    ) : null}

                    <Link
                        href={portalHref}
                        className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white"
                        style={{
                            background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary} 62%, ${palette.accent})`,
                        }}
                    >
                        <Sparkles className="size-4" />
                        {translatePortalLabel(language, authenticated)}
                    </Link>
                </div>
            ) : null}
        </>
    );
}
