import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function RoseThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
}: TenantThemeNavigationProps) {
    if (mobile) {
        return (
            <div className="mt-4 grid gap-2 rounded-[2rem] border border-rose-100 bg-white/92 p-4 shadow-xl backdrop-blur md:hidden">
                <div className="mb-2 inline-flex overflow-hidden rounded-full border border-rose-100 bg-white/74">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                language === option
                                    ? 'bg-rose-900 text-white'
                                    : 'text-rose-700',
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
                                ? 'bg-rose-100 text-rose-950'
                                : 'text-rose-800/72 hover:bg-rose-50 hover:text-rose-950',
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="rounded-2xl px-3 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-rose-900/12"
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
                                ? 'bg-rose-100 text-rose-950'
                                : 'text-rose-800/70 hover:bg-rose-50 hover:text-rose-950',
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="hidden items-center gap-2 md:flex">
                <div className="inline-flex overflow-hidden rounded-full border border-rose-100 bg-white/72 p-1 backdrop-blur">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                language === option
                                    ? 'bg-rose-900 text-white'
                                    : 'text-rose-700',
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
                        className="rounded-full px-4 py-2 text-sm font-semibold text-rose-900 transition hover:bg-rose-50"
                    >
                        Login
                    </Link>
                )}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="rounded-full px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-900/12"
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
