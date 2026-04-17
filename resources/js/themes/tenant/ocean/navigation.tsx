import { Button } from '@/components/ui/button';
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
                            item.key === page.name
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-700 hover:bg-slate-100',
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
            <nav className="hidden items-center gap-4 md:flex">
                {page.nav.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'rounded-full px-4 py-2 text-sm font-medium transition',
                            item.key === page.name
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:bg-white hover:text-slate-950',
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="hidden items-center gap-2 md:flex">
                <div className="inline-flex overflow-hidden rounded-full border border-black/10 bg-white">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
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
                        <Link href={links.login}>Login</Link>
                    </Button>
                )}
                <Button
                    asChild
                    className="border-0 text-white"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                >
                    <Link href={authenticated ? links.dashboard : links.login}>
                        {authenticated ? 'Dashboard' : 'School Portal'}
                    </Link>
                </Button>
            </div>
        </>
    );
}
