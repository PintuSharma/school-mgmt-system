import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Menu } from 'lucide-react';
import * as React from 'react';
import type { PropsWithChildren } from 'react';
import '../../../css/custom/superadmin-frontend.css';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { footerGroups, siteLinks } from './site-content';

type PremiumShellProps = PropsWithChildren<{
    title: string;
    description: string;
    currentPath: string;
}>;

function isActivePath(currentPath: string, href: string): boolean {
    if (href === '/') {
        return currentPath === '/';
    }

    return currentPath === href;
}

export default function PremiumShell({
    title,
    description,
    currentPath,
    children,
}: PremiumShellProps) {
    const [scrolled, setScrolled] = React.useState(false);
    const [progress, setProgress] = React.useState(0);

    React.useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 12);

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
    }, []);

    return (
        <div className="ub-backdrop">
            <div className="ub-shell">
                <Head title={title}>
                    <meta name="description" content={description} />
                </Head>

                <header className={cn('ub-header', scrolled && 'is-scrolled')}>
                    <div
                        className="ub-scroll-progress"
                        aria-hidden="true"
                        style={{ transform: `scaleX(${progress})` }}
                    />
                    <div className="ub-container flex h-16 items-center justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-7">
                            <Link
                                id="nav-brand-link"
                                href="/"
                                className="ub-wordmark shrink-0"
                            >
                                <span>SchoolMS</span>
                                <span
                                    className="ub-wordmark-dot"
                                    aria-hidden="true"
                                />
                            </Link>

                            <nav
                                aria-label="Primary navigation"
                                className="hidden items-center gap-1 lg:flex"
                            >
                                {siteLinks
                                    .filter((item) => item.href !== '/')
                                    .map((item) => {
                                        const active = isActivePath(
                                            currentPath,
                                            item.href,
                                        );

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={cn(
                                                    'ub-nav-link',
                                                    active && 'is-active',
                                                )}
                                            >
                                                {item.label}
                                            </Link>
                                        );
                                    })}
                            </nav>
                        </div>

                        <div className="hidden items-center gap-2 lg:flex">
                            <Link
                                id="header-login-btn"
                                href="/admin/login"
                                className="ub-nav-link"
                            >
                                Log in
                            </Link>
                            <Link
                                id="header-request-btn"
                                href="/school-website-request"
                                className="ub-btn ub-btn-white ub-btn-pill"
                            >
                                Request website
                            </Link>
                        </div>

                        <div className="flex items-center gap-2.5 lg:hidden">
                            <Link
                                href="/school-website-request"
                                className="ub-btn ub-btn-white ub-btn-pill hidden sm:inline-flex"
                            >
                                Request
                            </Link>
                            <Sheet>
                                <SheetTrigger asChild>
                                    <button
                                        id="mobile-menu-trigger"
                                        type="button"
                                        aria-label="Open navigation menu"
                                        className="inline-flex size-10 items-center justify-center rounded-full bg-[#1f1f1f] text-white transition hover:bg-[#333333]"
                                    >
                                        <Menu className="size-5" />
                                    </button>
                                </SheetTrigger>
                                <SheetContent
                                    side="right"
                                    className="w-[88vw] max-w-sm border-l border-[#222222] bg-black text-white"
                                >
                                    <SheetHeader className="text-left">
                                        <SheetTitle className="ub-wordmark text-white">
                                            <span>SchoolMS</span>
                                            <span
                                                className="ub-wordmark-dot"
                                                aria-hidden="true"
                                            />
                                        </SheetTitle>
                                        <SheetDescription className="text-[#afafaf]">
                                            Custom school websites and campus
                                            management portals.
                                        </SheetDescription>
                                    </SheetHeader>
                                    <div className="mt-4 flex flex-col gap-1 px-4 pb-6">
                                        {siteLinks.map((item) => {
                                            const active = isActivePath(
                                                currentPath,
                                                item.href,
                                            );

                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    className={cn(
                                                        'rounded-lg px-4 py-3 text-[15px] font-medium transition',
                                                        active
                                                            ? 'bg-white text-black'
                                                            : 'text-white/85 hover:bg-[#1e1e1e]',
                                                    )}
                                                >
                                                    {item.label}
                                                </Link>
                                            );
                                        })}
                                        <div className="mt-6 flex flex-col gap-3 border-t border-[#222222] pt-6">
                                            <Link
                                                href="/school-website-request"
                                                className="ub-btn ub-btn-white w-full"
                                            >
                                                Request school website
                                                <ArrowRight className="size-4" />
                                            </Link>
                                            <Link
                                                href="/admin/login"
                                                className="ub-btn ub-btn-dark w-full"
                                            >
                                                Log in to admin
                                            </Link>
                                        </div>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </div>
                </header>

                <main>{children}</main>

                <footer className="ub-footer">
                    <div className="ub-container py-16 md:py-20">
                        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#222222] pb-12 sm:flex-row sm:items-end">
                            <div>
                                <Link
                                    href="/"
                                    className="ub-wordmark text-[2rem]"
                                >
                                    <span>SchoolMS</span>
                                    <span
                                        className="ub-wordmark-dot !size-2.5"
                                        aria-hidden="true"
                                    />
                                </Link>
                                <div className="mt-4">
                                    <Link
                                        href="/contact"
                                        className="ub-underline-link ub-underline-link-light text-[15px]"
                                    >
                                        Visit Help &amp; Onboarding
                                    </Link>
                                </div>
                            </div>

                            <Link
                                href="/school-website-request"
                                className="ub-btn ub-btn-brand"
                            >
                                Request school website
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>

                        <div className="mt-12 grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-4">
                            {footerGroups.map((group) => (
                                <div key={group.title}>
                                    <h3 className="text-[14px] font-semibold text-white">
                                        {group.title}
                                    </h3>
                                    <ul className="mt-5 flex list-none flex-col gap-3.5 p-0">
                                        {group.links.map((item) => (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    className="ub-footer-link"
                                                >
                                                    {item.label}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                            <div>
                                <h3 className="text-[14px] font-semibold text-white">
                                    Architecture
                                </h3>
                                <ul className="mt-5 flex list-none flex-col gap-3.5 p-0 text-[14px] text-[#c8c8c8]">
                                    <li>Custom school domains</li>
                                    <li>Isolated tenant databases</li>
                                    <li>CBSE · ICSE · State Boards</li>
                                    <li>SSL-ready public sites</li>
                                </ul>
                            </div>
                        </div>

                        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#222222] pt-8 text-[12.5px] text-[#9a9a9a] sm:flex-row sm:items-center">
                            <div>
                                © {new Date().getFullYear()} SchoolMS Platform.
                            </div>
                            <div className="flex flex-wrap items-center gap-6">
                                <span>Multi-Tenant School SaaS</span>
                                <span>India</span>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}
