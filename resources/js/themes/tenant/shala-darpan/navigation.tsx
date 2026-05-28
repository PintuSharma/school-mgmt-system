import { Link } from '@inertiajs/react';
import {
    translateLoginLabel,
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function ShalaDarpanThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
    mode = 'full',
}: TenantThemeNavigationProps) {
    const pageNav = Array.isArray(page?.nav) ? page.nav : [];

    if (mobile) {
        return (
            <div className="mt-4 grid gap-2 rounded-[1.5rem] border border-[#c7d8e6] bg-white/98 p-4 shadow-lg md:hidden">
                <div className="inline-flex overflow-hidden rounded-full border border-[#d7e5f1] bg-[#f6fbff] p-0.5">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1.5 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                option === 'hi' && 'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-[#024d84] text-white'
                                    : 'text-[#024d84]',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>

                {pageNav.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'rounded-2xl px-3 py-2 text-sm font-medium transition',
                            language === 'hi' && 'px-4 py-2.5 text-base',
                            item.key === page.name
                                ? 'bg-[#024d84] text-white'
                                : 'text-[#24445f] hover:bg-[#eef5fb]',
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
                <nav className="hidden min-w-0 items-center justify-center gap-1 md:flex lg:gap-2">
                    {pageNav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'rounded-full px-3 py-1.5 text-[12px] font-semibold tracking-[0.12em] whitespace-nowrap uppercase transition lg:px-3.5',
                                language === 'hi' && 'px-3.5 py-2 text-[13px] tracking-normal normal-case',
                                item.key === page.name
                                    ? 'bg-[#024d84] text-white'
                                    : 'text-[#24445f] hover:bg-[#eef5fb] hover:text-[#024d84]',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                </nav>
            )}

            {showActions && (
                <div className="hidden items-center gap-2 md:flex">
                    <div className="inline-flex overflow-hidden rounded-full border border-[#c7d8e6] bg-white p-0.5 shadow-sm">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition',
                                    option === 'hi' && 'text-sm tracking-normal normal-case',
                                    language === option
                                        ? 'bg-[#024d84] text-white'
                                        : 'text-[#24445f]',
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
                                className="px-3 py-1.5 text-[12px] font-semibold tracking-[0.12em] uppercase text-[#024d84]"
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
