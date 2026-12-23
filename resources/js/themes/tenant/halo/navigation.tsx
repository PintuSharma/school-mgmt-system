import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import {
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';

export default function HaloThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
    mode = 'full',
}: TenantThemeNavigationProps) {
    const portalHref = authenticated ? links.dashboard : links.login;
    const portalText = translatePortalLabel(language, authenticated);

    const renderNavLinks = (isMobile: boolean) => (
        <nav
            aria-label="Primary navigation"
            className={cn(
                isMobile
                    ? 'flex flex-col gap-1'
                    : 'flex items-center justify-center gap-4 xl:gap-6',
            )}
        >
            {page.nav.map((item) => {
                const isActive = item.key === page.name;

                return (
                    <Link
                        key={item.key}
                        href={item.href}
                        className={cn(
                            'whitespace-nowrap transition-colors duration-200',
                            isMobile
                                ? 'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium'
                                : 'rounded-full px-3 py-1.5 text-[13px] font-medium',
                            isActive
                                ? isMobile
                                    ? 'bg-indigo-500 text-white'
                                    : 'bg-white/12 font-semibold text-[#22d3ee]'
                                : isMobile
                                  ? 'text-slate-200 hover:bg-white/8'
                                  : 'text-slate-300 hover:bg-white/6 hover:text-white',
                        )}
                    >
                        <span>
                            {translateWebsiteNavLabel(language, item.key) ||
                                item.label}
                        </span>
                    </Link>
                );
            })}
        </nav>
    );

    const renderActions = (isMobile: boolean) => (
        <div
            className={cn(
                'flex items-center gap-3',
                isMobile
                    ? 'mt-4 flex-wrap justify-between border-t border-white/10 pt-4'
                    : '',
            )}
        >
            <div
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1 text-xs font-semibold"
                role="group"
                aria-label="Language switcher"
            >
                <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={cn(
                        'rounded-full px-2.5 py-1 transition-colors',
                        language === 'en'
                            ? 'bg-white text-slate-950'
                            : 'text-slate-300 hover:text-white',
                    )}
                >
                    EN
                </button>
                <button
                    type="button"
                    onClick={() => setLanguage('hi')}
                    className={cn(
                        'rounded-full px-2.5 py-1 transition-colors',
                        language === 'hi'
                            ? 'bg-white text-slate-950'
                            : 'text-slate-300 hover:text-white',
                    )}
                >
                    हिंदी
                </button>
            </div>

            <Link
                href={portalHref}
                data-halo-magnetic=""
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_10px_28px_-8px_rgba(34,211,238,0.55)] transition-transform duration-200 sm:text-sm"
            >
                <span>{portalText}</span>
                <ArrowRight className="size-3.5" />
            </Link>
        </div>
    );

    if (mobile) {
        return (
            <div>
                {renderNavLinks(true)}
                {renderActions(true)}
            </div>
        );
    }

    if (mode === 'nav-only') {
        return renderNavLinks(false);
    }

    if (mode === 'actions-only') {
        return renderActions(false);
    }

    return (
        <div className="flex w-full items-center justify-between gap-6">
            {renderNavLinks(false)}
            {renderActions(false)}
        </div>
    );
}
