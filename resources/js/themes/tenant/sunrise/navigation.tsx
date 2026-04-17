import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function SunriseThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
}: TenantThemeNavigationProps) {
    if (mobile) {
        return (
            <div className="mt-4 grid gap-3 border border-[#f1d5bd] bg-[#fffaf3] p-4 shadow-xl md:hidden">
                <div className="inline-flex border border-[#f1d5bd] bg-[#fff7ed] p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                language === option
                                    ? 'bg-[#431407] text-white'
                                    : 'text-[#7c2d12]',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'English' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                {page.nav.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'border-b px-0 py-3 text-sm font-semibold uppercase tracking-[0.12em] transition',
                            item.key === page.name
                                ? 'border-[#d97706] text-[#431407]'
                                : 'border-[#f4d9bf] text-[#7c2d12] hover:text-[#431407]',
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="px-3 py-3 text-center text-sm font-semibold uppercase tracking-[0.12em] text-white"
                    style={{ backgroundColor: palette.primary }}
                >
                    {authenticated ? 'Dashboard' : 'School Portal'}
                </Link>
            </div>
        );
    }

    return (
        <>
            <nav className="hidden items-center gap-5 md:flex">
                {page.nav.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'border-b-2 pb-1 text-sm font-semibold uppercase tracking-[0.14em] transition',
                            item.key === page.name
                                ? 'border-[#d97706] text-[#431407]'
                                : 'border-transparent text-[#7c2d12] hover:border-[#d97706] hover:text-[#431407]',
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="hidden items-center gap-3 md:flex">
                <div className="inline-flex border border-[#f1d5bd] bg-[#fff7ed] p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                language === option
                                    ? 'bg-[#431407] text-white'
                                    : 'text-[#7c2d12]',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'English' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                {!authenticated && (
                    <Link
                        href={links.login}
                        className="text-sm font-semibold uppercase tracking-[0.14em] text-[#7c2d12]"
                    >
                        Login
                    </Link>
                )}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-white"
                    style={{ backgroundColor: palette.primary }}
                >
                    {authenticated ? 'Dashboard' : 'School Portal'}
                </Link>
            </div>
        </>
    );
}
