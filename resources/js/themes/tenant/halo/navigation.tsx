import { Link } from '@inertiajs/react';
import { Moon, Sun } from 'lucide-react';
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
                                : 'py-1 text-[13px] font-medium',
                            isActive
                                ? isMobile
                                    ? 'bg-[var(--halo-btn-bg)] font-bold text-[var(--halo-btn-text)]'
                                    : 'font-semibold text-[var(--halo-lime-text)]'
                                : isMobile
                                  ? 'text-[var(--halo-ink)] hover:bg-[var(--halo-surface-elevated)]'
                                  : 'text-[var(--halo-ink)]/85 hover:text-[var(--halo-lime-text)]',
                        )}
                    >
                        <span>
                            {translateWebsiteNavLabel(language, item.key) ||
                                item.label}
                        </span>
                    </Link>
                );
            })}

            {!isMobile ? (
                <button
                    type="button"
                    onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                    className="py-1 text-[12px] font-semibold whitespace-nowrap text-[var(--halo-muted)] transition-colors hover:text-[var(--halo-ink)]"
                    aria-label="Toggle language"
                >
                    {language === 'en' ? 'हिंदी' : 'EN'}
                </button>
            ) : null}
        </nav>
    );

    const renderActions = (isMobile: boolean) => (
        <div
            className={cn(
                'flex items-center gap-3',
                isMobile
                    ? 'mt-4 flex-wrap justify-between border-t border-[var(--halo-border)] pt-4'
                    : '',
            )}
        >
            {isMobile ? (
                <button
                    type="button"
                    onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                    className="rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--halo-ink)]"
                >
                    {language === 'en' ? 'हिंदी' : 'English'}
                </button>
            ) : null}

            <Link
                href={portalHref}
                data-halo-magnetic=""
                className="inline-flex items-center justify-center rounded-full bg-[var(--halo-btn-bg)] px-5 py-2.5 text-[13px] font-semibold text-[var(--halo-btn-text)] transition-colors duration-200 hover:bg-[var(--halo-btn-hover)]"
            >
                {portalText}
            </Link>

            <button
                type="button"
                onClick={toggleMode}
                className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--halo-border)] bg-transparent text-[var(--halo-ink)] transition-colors hover:border-[var(--halo-lime-text)]"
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
