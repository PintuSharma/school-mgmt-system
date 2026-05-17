import { cn } from '@/lib/utils';
import {
    translateOpenDashboardLabel,
    translatePortalLabel,
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { Link } from '@inertiajs/react';
import { Search, Sparkles } from 'lucide-react';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function LavenderThemeNavigation({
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
            <div className="mt-4 grid gap-3 rounded-[2rem] border border-[#dcd9ff] bg-white/94 p-4 shadow-[0_24px_60px_-38px_rgba(55,47,160,0.58)] backdrop-blur-xl md:hidden">
                <div className="inline-flex overflow-hidden rounded-full border border-[#ddd8ff] bg-[#f3f1ff] p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] uppercase transition',
                                option === 'hi' && 'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-[#6f67f6] text-white shadow-sm'
                                    : 'text-[#5d5983]',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-2 rounded-full border border-[#ddd8ff] bg-[#fbfbff] px-4 py-2.5 text-sm text-[#9692af] shadow-inner">
                    <span className="flex-1">
                        {translateWebsiteText(language, 'Search', 'खोजें')}
                    </span>
                    <Search className="size-4 text-[#7a73ff]" />
                </div>

                {page.nav.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'rounded-[1.35rem] px-4 py-3 text-sm font-medium transition',
                            language === 'hi' && 'px-5 py-3.5 text-base',
                            item.key === page.name
                                ? 'bg-[#6f67f6] text-white shadow-sm'
                                : 'bg-[#f7f7ff] text-[#49456a] hover:bg-[#efedff]',
                        )}
                    >
                        {translateWebsiteNavLabel(language, item.key)}
                    </Link>
                ))}

                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="inline-flex items-center justify-center gap-2 rounded-[1.35rem] px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_38px_-24px_rgba(73,63,174,0.74)]"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                >
                    <Sparkles className="size-4" />
                    {authenticated
                        ? translateOpenDashboardLabel(language)
                        : translatePortalLabel(language, false)}
                </Link>
            </div>
        );
    }

    const showNav = mode !== 'actions-only';
    const showActions = mode !== 'nav-only';

    return (
        <div className="hidden items-center gap-2 md:flex">
            {showNav && (
                <div
                    className="flex min-w-0 items-center gap-2.5 rounded-full px-3 py-2 text-white shadow-[0_26px_60px_-40px_rgba(55,47,160,0.72)]"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                >
                    <nav className="flex min-w-0 items-center gap-1 overflow-x-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {page.nav.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'relative rounded-full px-2.5 py-1.5 text-[12px] font-semibold tracking-[0.12em] whitespace-nowrap uppercase transition lg:px-3',
                                language === 'hi' && 'px-3.5 py-2 text-[14px] tracking-normal normal-case',
                                item.key === page.name
                                    ? 'bg-white/10 text-white'
                                    : 'text-white/92 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            {item.key === page.name && (
                                <span className="absolute top-0 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-white/95" />
                            )}
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    ))}
                    </nav>
                </div>
            )}

            {showActions && (
                <>
                <div className="inline-flex overflow-hidden rounded-full border border-white/16 bg-white/10 p-0.5">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition',
                                option === 'hi' && 'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-white text-[#5f58e6]'
                                    : 'text-white/80 hover:text-white',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>

                <div className="hidden min-w-[220px] items-center gap-3 rounded-full bg-white px-4 py-2 text-sm text-[#9a95b6] shadow-inner xl:flex">
                    <span className="flex-1">
                        {translateWebsiteText(language, 'Search', 'खोजें')}
                    </span>
                    <Search className="size-4 text-[#726cf3]" />
                </div>
                </>
            )}
        </div>
    );
}
