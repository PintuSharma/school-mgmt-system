import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function ForestThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
}: TenantThemeNavigationProps) {
    if (mobile) {
        return (
            <div className="mt-4 grid gap-2 rounded-3xl border border-white/10 bg-emerald-950/92 p-4 text-white shadow-xl backdrop-blur md:hidden">
                <div className="mb-2 inline-flex overflow-hidden rounded-full border border-white/10 bg-white/8 ">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                language === option
                                    ? 'bg-white text-emerald-950'
                                    : 'text-emerald-50/80',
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
                            item.key === page.name
                                ? 'bg-white/14 text-white'
                                : 'text-emerald-50/85 hover:bg-white/8',
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="rounded-2xl px-3 py-2 text-sm font-semibold text-white"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                >
                    {authenticated ? 'Dashboard' : 'School Portal'}
                </Link>
            </div>
        );
    }

    return (
        <>
            <nav className="hidden items-center gap-3 md:flex">
                {page.nav.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'rounded-full px-4 py-2 text-sm font-medium transition',
                            item.key === page.name
                                ? 'bg-white/12 text-white'
                                : 'text-emerald-50/72 hover:bg-white/10 hover:text-white',
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="hidden items-center gap-2 md:flex">
                <div className="inline-flex overflow-hidden rounded-full border border-white/10 bg-white/8 backdrop-blur">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                language === option
                                    ? 'bg-white text-emerald-950'
                                    : 'text-emerald-50/72',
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
                        className="rounded-full px-4 py-2 text-sm font-semibold text-white/88 transition hover:bg-white/8"
                    >
                        Login
                    </Link>
                )}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="rounded-full px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-950/25"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                >
                    {authenticated ? 'Dashboard' : 'School Portal'}
                </Link>
            </div>
        </>
    );
}
