import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import {
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';

export default function NovaThemeNavigation({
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
                                : 'text-[13px] font-medium tracking-[-0.01em]',
                            isActive
                                ? isMobile
                                    ? 'bg-[#161616] text-[#fffdf9]'
                                    : 'font-semibold text-[#161616] underline decoration-[#b98b6e] decoration-2 underline-offset-8'
                                : isMobile
                                  ? 'text-[#161616] hover:bg-[#f4f0e9]'
                                  : 'text-[#68635d] hover:text-[#161616]',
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
                    ? 'mt-4 flex-wrap justify-between border-t border-[#161616]/10 pt-4'
                    : '',
            )}
        >
            <div
                className="inline-flex items-center gap-1 rounded-full border border-[#161616]/12 bg-[#f7f3ed] px-2.5 py-1 text-xs font-semibold"
                role="group"
                aria-label="Language switcher"
            >
                <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={cn(
                        'rounded-full px-2 py-0.5 transition-colors',
                        language === 'en'
                            ? 'bg-[#161616] text-[#fffdf9]'
                            : 'text-[#68635d] hover:text-[#161616]',
                    )}
                >
                    EN
                </button>
                <button
                    type="button"
                    onClick={() => setLanguage('hi')}
                    className={cn(
                        'rounded-full px-2 py-0.5 transition-colors',
                        language === 'hi'
                            ? 'bg-[#161616] text-[#fffdf9]'
                            : 'text-[#68635d] hover:text-[#161616]',
                    )}
                >
                    हिंदी
                </button>
            </div>

            <Link
                href={portalHref}
                className="nova-btn-dark px-4 py-2 text-xs sm:text-sm"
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
