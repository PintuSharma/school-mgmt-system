import { Link } from '@inertiajs/react';
import { ArrowRight, HelpCircle, Menu } from 'lucide-react';
import * as React from 'react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { siteLinks } from './site-content';
import VidhyaleLogoMark from './vidhyale-logo';

type CentralNavbarProps = {
    currentPath: string;
    showProgressBar?: boolean;
};

function isActivePath(currentPath: string, href: string): boolean {
    if (href === '/') {
        return currentPath === '/';
    }

    return currentPath === href || currentPath.startsWith(`${href}/`);
}

export default function CentralNavbar({
    currentPath,
    showProgressBar = true,
}: CentralNavbarProps) {
    const [scrolled, setScrolled] = React.useState(false);
    const [progress, setProgress] = React.useState(0);
    const [mobileOpen, setMobileOpen] = React.useState(false);

    React.useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);

            if (!showProgressBar) {
                return;
            }

            const scrollable =
                document.documentElement.scrollHeight - window.innerHeight;

            if (scrollable > 0) {
                setProgress(
                    Math.min(1, Math.max(0, window.scrollY / scrollable)),
                );
            } else {
                setProgress(0);
            }
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, [showProgressBar]);

    return (
        <header className={cn('ub-header', scrolled && 'is-scrolled')}>
            {showProgressBar ? (
                <div
                    className="ub-scroll-progress"
                    aria-hidden="true"
                    style={{ transform: `scaleX(${progress})` }}
                />
            ) : null}

            <div className="ub-container ub-navbar-grid">
                {/* Left: Emblem + Two-line Brand Lockup */}
                <div className="flex min-w-0 items-center justify-self-start">
                    <Link
                        id="nav-brand-link"
                        href="/"
                        className="ub-brand-lockup group"
                    >
                        <span className="ub-brand-mark" aria-hidden="true">
                            <VidhyaleLogoMark className="size-5" />
                        </span>
                        <span className="flex min-w-0 flex-col">
                            <span className="ub-brand-eyebrow">
                                vidhyale.in
                            </span>
                            <span className="ub-brand-name">Vidhyale</span>
                        </span>
                    </Link>
                </div>

                {/* Center: Floating Pill Nav Track (Dead-Centered) */}
                <nav
                    aria-label="Primary navigation"
                    className="ub-pill-nav hidden lg:flex"
                >
                    {siteLinks.map((item) => {
                        const active = isActivePath(currentPath, item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'ub-pill-link',
                                    active && 'is-active',
                                )}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Right: Help + Primary CTA Pill */}
                <div className="hidden items-center justify-end gap-2 justify-self-end lg:flex">
                    <Link
                        id="header-help-btn"
                        href="/help"
                        aria-current={
                            isActivePath(currentPath, '/help')
                                ? 'page'
                                : undefined
                        }
                        className={cn(
                            'ub-header-login gap-1.5',
                            isActivePath(currentPath, '/help') &&
                                'bg-white/15 text-white',
                        )}
                    >
                        <HelpCircle
                            className="size-3.5 opacity-85"
                            aria-hidden="true"
                        />
                        <span>Help</span>
                    </Link>
                    <Link
                        id="header-request-btn"
                        href="/school-website-request"
                        className="ub-header-cta group"
                    >
                        <span>Request Website</span>
                        <ArrowRight
                            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </Link>
                </div>

                {/* Mobile / Tablet Actions */}
                <div className="flex items-center justify-end gap-2.5 justify-self-end lg:hidden">
                    <Link
                        href="/school-website-request"
                        className="ub-header-cta ub-header-cta-sm"
                    >
                        Request Website
                    </Link>
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <button
                                id="mobile-menu-trigger"
                                type="button"
                                aria-label="Open navigation menu"
                                className="ub-mobile-trigger"
                            >
                                <Menu className="size-5" />
                            </button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="ub-mobile-sheet w-[88vw] max-w-sm gap-0 overflow-y-auto border-l border-white/10 bg-[#000000] p-0 text-white"
                        >
                            <SheetHeader className="gap-1 border-b border-white/10 px-5 py-4 text-left">
                                <SheetTitle className="ub-brand-lockup text-white">
                                    <span
                                        className="ub-brand-mark size-9"
                                        aria-hidden="true"
                                    >
                                        <VidhyaleLogoMark className="size-[18px]" />
                                    </span>
                                    <span className="flex min-w-0 flex-col">
                                        <span className="ub-brand-eyebrow">
                                            vidhyale.in
                                        </span>
                                        <span className="ub-brand-name">
                                            Vidhyale
                                        </span>
                                    </span>
                                </SheetTitle>
                                <SheetDescription className="pt-0.5 text-[12.5px] leading-snug text-[#a1a1aa]">
                                    Custom school websites and multi-campus
                                    management portals.
                                </SheetDescription>
                            </SheetHeader>

                            <div className="flex flex-col gap-1 px-3.5 py-3">
                                {siteLinks.map((item) => {
                                    const active = isActivePath(
                                        currentPath,
                                        item.href,
                                    );

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            aria-current={
                                                active ? 'page' : undefined
                                            }
                                            onClick={() => setMobileOpen(false)}
                                            className={cn(
                                                'ub-mobile-link',
                                                active && 'is-active',
                                            )}
                                        >
                                            <span>{item.label}</span>
                                            {active ? (
                                                <span
                                                    className="size-1.5 rounded-full bg-black"
                                                    aria-hidden="true"
                                                />
                                            ) : null}
                                        </Link>
                                    );
                                })}

                                <div className="mt-3 flex flex-col gap-2.5 border-t border-white/10 pt-4">
                                    <Link
                                        href="/school-website-request"
                                        onClick={() => setMobileOpen(false)}
                                        className="ub-btn ub-btn-white w-full !rounded-full"
                                    >
                                        Request Website
                                        <ArrowRight className="size-4" />
                                    </Link>
                                    <Link
                                        href="/help"
                                        onClick={() => setMobileOpen(false)}
                                        className="ub-btn ub-btn-dark w-full !rounded-full"
                                    >
                                        <HelpCircle className="size-4" />
                                        Help
                                    </Link>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
