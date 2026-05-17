import { Button } from '@/components/ui/button';
import {
    translateLoginLabel,
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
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
            <div className="mt-4 grid gap-2 rounded-3xl border border-black/5 bg-white/95 p-4 shadow-lg shadow-slate-900/5 md:hidden">
                <div className="mb-2 inline-flex overflow-hidden rounded-full border border-black/10 bg-slate-50 ">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                option === 'hi' && 'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-slate-900 text-white'
                                    : 'text-slate-600',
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
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-700 hover:bg-slate-100',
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
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:bg-white hover:text-slate-950',
                        )}
                    >
                        {translateWebsiteNavLabel(language, item.key)}
                    </Link>
                ))}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2 md:flex">
                <div className="inline-flex overflow-hidden rounded-full border border-black/10 bg-white p-0.5">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition',
                                option === 'hi' && 'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-slate-900 text-white'
                                    : 'text-slate-600',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                {!authenticated && (
                    <Button asChild variant="ghost">
                        <Link
                            className="px-3 py-1.5 text-[12px] font-semibold tracking-[0.12em] uppercase"
                            href={links.login}
                        >
                            {translateLoginLabel(language)}
                        </Link>
                    </Button>
                )}
                <Button
                    asChild
                    className="h-auto rounded-full border-0 px-4 py-2.5 text-[12px] font-semibold tracking-[0.12em] uppercase text-white"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                >
                    <Link href={authenticated ? links.dashboard : links.login}>
                        {translatePortalLabel(language, authenticated)}
                    </Link>
                </Button>
                </div>
            )}
        </>
    );
}
