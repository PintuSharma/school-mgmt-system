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
                    : 'flex items-center justify-center gap-5 xl:gap-7',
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
                                : 'text-[13px] font-medium',
                            isActive
                                ? isMobile
                                    ? 'bg-[#c8ff29] font-bold text-[#101114]'
                                    : 'font-semibold text-[#c8ff29]'
                                : isMobile
                                  ? 'text-slate-200 hover:bg-white/8'
                                  : 'text-slate-300 hover:text-white',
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
            <Link
                href={portalHref}
                data-halo-magnetic=""
                className="inline-flex items-center gap-2 rounded-full bg-[#c8ff29] px-5 py-2.5 text-xs font-bold text-[#101114] shadow-[0_10px_28px_-8px_rgba(200,255,41,0.55)] transition-transform duration-200 hover:bg-[#d6ff59] sm:text-sm"
            >
                <span>{portalText}</span>
                <ArrowRight className="size-3.5" />
            </Link>

            <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="inline-flex size-10 items-center justify-center rounded-full border border-white/18 bg-[#16181d] text-xs font-bold text-white transition-colors hover:border-[#c8ff29] hover:text-[#c8ff29]"
                aria-label="Toggle language"
                title={
                    language === 'en' ? 'Switch to Hindi' : 'Switch to English'
                }
            >
                {language === 'en' ? 'हिं' : 'EN'}
            </button>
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
