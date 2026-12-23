import { Link } from '@inertiajs/react';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import {
    translatePortalLabel,
    translateWebsiteNavLabel,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';
import { useHaloColorMode } from './color-mode';

export default function HaloThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
    mode = 'full',
}: TenantThemeNavigationProps) {
    const { mode: colorMode, toggleMode } = useHaloColorMode();
    const portalHref = authenticated ? links.dashboard : links.login;
    const portalText = translatePortalLabel(language, authenticated);

    const renderNavLinks = (isMobile: boolean) => (
        <nav
            aria-label="Primary navigation"
            className={cn(
                isMobile
                    ? 'flex flex-col gap-1'
                    : 'flex items-center justify-end gap-5 xl:gap-6',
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
                                : 'relative py-1 text-[13px] font-medium',
                            isActive
                                ? isMobile
                                    ? 'bg-[#c8ff29] font-bold text-[#101114]'
                                    : 'font-semibold text-[var(--halo-lime-text)]'
                                : isMobile
                                  ? 'text-[var(--halo-ink)] hover:bg-[var(--halo-surface-elevated)]'
                                  : 'text-[var(--halo-muted)] hover:text-[var(--halo-ink)]',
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
                'flex items-center gap-2.5',
                isMobile
                    ? 'mt-4 flex-wrap justify-between border-t border-[var(--halo-border)] pt-4'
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
                onClick={toggleMode}
                className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] text-[var(--halo-ink)] transition-colors hover:border-[#c8ff29]"
                aria-label={
                    colorMode === 'dark'
                        ? 'Switch to light mode'
                        : 'Switch to dark mode'
                }
                title={
                    colorMode === 'dark'
                        ? 'Switch to light mode'
                        : 'Switch to dark mode'
                }
            >
                {colorMode === 'dark' ? (
                    <Moon className="size-4" />
                ) : (
                    <Sun className="size-4" />
                )}
            </button>

            <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] text-xs font-bold text-[var(--halo-ink)] transition-colors hover:border-[#c8ff29]"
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
