import { cn } from '@/lib/utils';
import {
    translateLoginRegisterLabel,
    translateOpenDashboardLabel,
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { Link } from '@inertiajs/react';
import {
    ChevronDown,
    LogIn,
    Search,
    Sparkles,
} from 'lucide-react';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function EduraThemeNavigation({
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
            <div className="mt-4 grid gap-3 rounded-[1.8rem] border border-[#d6e7ff] bg-white p-4 shadow-[0_24px_48px_-34px_rgba(13,63,145,0.35)] md:hidden">
                <div className="flex items-center gap-3 rounded-full border border-[#dce9ff] bg-[#f7fbff] px-4 py-3 text-sm text-[#7a8ba7]">
                    <span className="flex-1">
                        {translateWebsiteText(
                            language,
                            'Search school pages',
                            'स्कूल पेज खोजें',
                        )}
                    </span>
                    <Search className="size-4 text-[#165dff]" />
                </div>

                <div className="inline-flex w-fit overflow-hidden rounded-full border border-[#dce9ff] bg-[#f4f9ff] p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] uppercase transition',
                                option === 'hi' && 'text-sm tracking-normal normal-case',
                                language === option
                                    ? 'bg-[#165dff] text-white'
                                    : 'text-[#56708e]',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'Eng' : 'हिंदी'}
                        </button>
                    ))}
                </div>

                {page.nav.map((item, index) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'flex items-center justify-between rounded-[1.25rem] px-4 py-3 text-sm font-medium transition',
                            language === 'hi' && 'px-5 py-3.5 text-base',
                            item.key === page.name
                                ? 'bg-[#165dff] text-white'
                                : 'bg-[#f7fbff] text-[#28405d] hover:bg-[#eef5ff]',
                        )}
                    >
                        <span>
                            {translateWebsiteNavLabel(language, item.key)}
                        </span>
                        {index < 4 && <ChevronDown className="size-4 opacity-70" />}
                    </Link>
                ))}

                {!authenticated && (
                    <Link
                        href={links.login}
                        className="inline-flex items-center justify-center gap-2 rounded-[1.25rem] border border-[#dce9ff] bg-white px-4 py-3 text-sm font-semibold text-[#1c3658]"
                    >
                        <LogIn className="size-4" />
                        {translateLoginRegisterLabel(language)}
                    </Link>
                )}

                <Link
                    href={portalHref}
                    className="inline-flex items-center justify-center gap-2 rounded-[1.25rem] px-4 py-3 text-sm font-semibold text-white shadow-[0_22px_40px_-26px_rgba(22,93,255,0.72)]"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                >
                    <Sparkles className="size-4" />
                    {authenticated
                        ? translateOpenDashboardLabel(language)
                        : translateWebsiteText(
                              language,
                              'Contact us',
                              'हमसे संपर्क करें',
                          )}
                </Link>
            </div>
        );
    }

    const showNav = mode !== 'actions-only';
    const showActions = mode !== 'nav-only';

    return (
        <div className="hidden items-center gap-2.5 lg:flex">
            {showNav && (
                <nav className="flex min-w-0 flex-wrap items-center justify-center gap-1 lg:gap-1.5">
                {page.nav.map((item, index) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] font-semibold tracking-[0.12em] uppercase transition xl:px-3',
                            language === 'hi' && 'px-3.5 py-2 text-[14px] tracking-normal normal-case',
                            item.key === page.name
                                ? 'bg-[#eef5ff] text-[#165dff]'
                                : 'text-[#304560] hover:bg-[#f5f9ff] hover:text-[#10213a]',
                        )}
                    >
                        <span>
                            {translateWebsiteNavLabel(language, item.key)}
                        </span>
                        {index < 4 && <ChevronDown className="size-3.5 opacity-60" />}
                    </Link>
                ))}
                </nav>
            )}

            {showActions && (
                <>
            <div className="hidden min-w-[190px] items-center gap-3 rounded-full border border-[#dce9ff] bg-[#f8fbff] px-4 py-2 text-sm text-[#7a8ba7] xl:flex">
                <span className="flex-1">
                    {translateWebsiteText(
                        language,
                        'Search for course...',
                        'कोर्स खोजें...',
                    )}
                </span>
                <Search className="size-4 text-[#165dff]" />
            </div>

            <div className="inline-flex overflow-hidden rounded-full border border-[#dce9ff] bg-[#f4f9ff] p-0.5">
                {(['en', 'hi'] as const).map((option) => (
                    <button
                        key={option}
                        type="button"
                        className={cn(
                            'rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition',
                            option === 'hi' && 'text-sm tracking-normal normal-case',
                            language === option
                                ? 'bg-[#165dff] text-white'
                                : 'text-[#56708e]',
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
                    className="rounded-full px-2.5 py-1.5 text-[12px] font-semibold tracking-[0.12em] uppercase text-[#28405d] transition hover:bg-[#f5f9ff] hover:text-[#165dff]"
                >
                    {translateLoginRegisterLabel(language)}
                </Link>
            )}

            <Link
                href={portalHref}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[12px] font-semibold tracking-[0.12em] uppercase text-white shadow-[0_22px_40px_-26px_rgba(22,93,255,0.72)]"
                style={{
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                }}
                >
                    <Sparkles className="size-4" />
                    {authenticated
                        ? translateWebsiteText(
                              language,
                              'Dashboard',
                              'डैशबोर्ड',
                          )
                        : translateWebsiteText(
                              language,
                              'Contact Us',
                              'हमसे संपर्क करें',
                          )}
                </Link>
                </>
            )}
        </div>
    );
}
