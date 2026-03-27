import type { InertiaLinkProps } from '@inertiajs/react';
import { Link, router, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import {
    Activity,
    ChevronLeft,
    ChevronRight,
    LogOut,
    Menu,
    MonitorCog,
    MoonStar,
    Shield,
    SunMedium,
    X,
} from 'lucide-react';
import React from 'react';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { toUrl } from '@/lib/utils';

type NavLink = {
    href: NonNullable<InertiaLinkProps['href']>;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
};

type FlashProps = {
    auth?: {
        user?: {
            name?: string;
            email?: string;
        };
    };
    flash?: {
        success?: string;
        error?: string;
    };
};

type DashboardShellProps = {
    children: React.ReactNode;
    title: string;
    subtitle: string;
    panelLabel: string;
    navLinks: NavLink[];
    accentClassName: string;
};

const themeOptions: {
    value: Appearance;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
}[] = [
    { value: 'light', label: 'Normal', icon: SunMedium },
    { value: 'dark', label: 'Dark', icon: MoonStar },
    { value: 'eye-protection', label: 'Eye', icon: Shield },
];

export default function DashboardShell({
    children,
    title,
    subtitle,
    panelLabel,
    navLinks,
    accentClassName,
}: DashboardShellProps) {
    const [collapsed, setCollapsed] = React.useState(false);
    const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
    const currentPath =
        typeof window === 'undefined' ? '/' : window.location.pathname;
    const host =
        typeof window === 'undefined' ? 'localhost' : window.location.host;
    const { flash } = usePage<FlashProps>().props;
    const user = usePage<FlashProps>().props.auth?.user;
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const handleLogout = () => {
        setMobileNavOpen(false);
        router.flushAll();
    };

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),transparent_35%),linear-gradient(180deg,var(--dashboard-page)_0%,var(--background)_58%,var(--background)_100%)] text-foreground">
            <div className="flex min-h-screen">
                <aside
                    className={clsx(
                        'hidden border-r border-white/10 bg-[var(--dashboard-sidebar)]/92 px-4 py-5 text-[var(--dashboard-sidebar-foreground)] shadow-[0_20px_60px_rgba(15,23,42,0.24)] backdrop-blur md:flex md:flex-col',
                        collapsed ? 'w-24' : 'w-80',
                    )}
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div
                                className={clsx(
                                    'flex size-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg',
                                    accentClassName,
                                )}
                            >
                                <MonitorCog className="size-5" />
                            </div>
                            {!collapsed && (
                                <div>
                                    <div className="text-xs font-semibold tracking-[0.28em] text-[var(--dashboard-sidebar-muted)] uppercase">
                                        {panelLabel}
                                    </div>
                                    <div className="text-lg font-semibold text-white">
                                        {title}
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => setCollapsed((value) => !value)}
                            className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-[var(--dashboard-sidebar-foreground)] transition hover:bg-white/10"
                            aria-label={
                                collapsed ? 'Open sidebar' : 'Close sidebar'
                            }
                        >
                            {collapsed ? (
                                <ChevronRight className="size-5" />
                            ) : (
                                <ChevronLeft className="size-5" />
                            )}
                        </button>
                    </div>

                    <div className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                        <div className="flex items-center gap-3">
                            <div
                                className={clsx(
                                    'flex size-11 items-center justify-center rounded-2xl text-white',
                                    accentClassName,
                                )}
                            >
                                <Activity className="size-5" />
                            </div>
                            {!collapsed && (
                                <div>
                                    <div className="text-sm font-semibold text-white">
                                        Live command center
                                    </div>
                                    <div className="text-xs text-[var(--dashboard-sidebar-muted)]">
                                        {subtitle}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {!collapsed && user && (
                        <div className="mt-4 rounded-[28px] border border-white/10 bg-white/5 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                            <div className="text-xs font-semibold tracking-[0.22em] text-[var(--dashboard-sidebar-muted)] uppercase">
                                Signed In
                            </div>
                            <div className="mt-3 truncate text-sm font-semibold text-white">
                                {user.name}
                            </div>
                            <div className="truncate text-xs text-[var(--dashboard-sidebar-muted)]">
                                {user.email}
                            </div>
                        </div>
                    )}

                    <nav className="mt-8 flex-1 space-y-2">
                        {navLinks.map((link) => {
                            const isActive = currentPath.startsWith(
                                new URL(
                                    toUrl(link.href),
                                    typeof window === 'undefined'
                                        ? 'http://localhost'
                                        : window.location.origin,
                                ).pathname,
                            );

                            return (
                                <Link
                                    key={toUrl(link.href)}
                                    href={link.href}
                                    className={clsx(
                                        'flex items-center rounded-2xl px-3 py-3 text-sm font-medium transition',
                                        collapsed ? 'justify-center' : 'gap-3',
                                        isActive
                                            ? 'bg-white text-slate-950 shadow-lg shadow-black/10'
                                            : 'text-[var(--dashboard-sidebar-foreground)]/78 hover:bg-white/8 hover:text-white',
                                    )}
                                    title={collapsed ? link.label : undefined}
                                >
                                    <link.icon className="size-5 shrink-0" />
                                    {!collapsed && <span>{link.label}</span>}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="space-y-4">
                        {!collapsed && (
                            <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                                <div className="text-xs font-semibold tracking-[0.22em] text-[var(--dashboard-sidebar-muted)] uppercase">
                                    Theme
                                </div>
                                <div className="mt-3 grid grid-cols-3 gap-2">
                                    {themeOptions.map(
                                        ({ value, label, icon: Icon }) => (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() =>
                                                    updateAppearance(value)
                                                }
                                                className={clsx(
                                                    'rounded-2xl border px-2 py-3 text-center text-xs font-semibold transition',
                                                    resolvedAppearance === value
                                                        ? 'border-white/50 bg-white text-slate-950'
                                                        : 'border-white/10 bg-white/5 text-white/74 hover:bg-white/10',
                                                )}
                                            >
                                                <Icon className="mx-auto mb-2 size-4" />
                                                {label}
                                            </button>
                                        ),
                                    )}
                                </div>
                            </div>
                        )}

                        <Link
                            href="/logout"
                            as="button"
                            method="post"
                            onClick={handleLogout}
                            className={clsx(
                                'flex w-full items-center rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-sm font-medium text-white transition hover:border-white/20 hover:bg-white/10',
                                collapsed ? 'justify-center' : 'gap-3',
                            )}
                        >
                            <LogOut className="size-5 shrink-0" />
                            {!collapsed && <span>Logout</span>}
                        </Link>
                    </div>
                </aside>

                <main className="flex-1">
                    <div className="px-4 py-4 sm:px-6 lg:px-8">
                        <div className="rounded-[32px] border border-white/50 bg-[var(--dashboard-panel)]/88 p-4 shadow-[0_28px_80px_rgba(15,23,42,0.12)] backdrop-blur xl:p-6">
                            <div className="pointer-events-none absolute inset-x-10 top-0 hidden h-px bg-gradient-to-r from-transparent via-white/70 to-transparent xl:block" />
                            <div className="mb-5 flex items-center justify-between gap-3 rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-3 md:hidden">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={clsx(
                                            'flex size-11 items-center justify-center rounded-2xl text-white shadow-lg',
                                            accentClassName,
                                        )}
                                    >
                                        <MonitorCog className="size-5" />
                                    </div>
                                    <div>
                                        <div className="text-xs tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                            {panelLabel}
                                        </div>
                                        <div className="font-semibold text-[var(--dashboard-heading)]">
                                            {title}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setMobileNavOpen((value) => !value)
                                    }
                                    className="inline-flex size-11 items-center justify-center rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]"
                                    aria-label={
                                        mobileNavOpen
                                            ? 'Close sidebar menu'
                                            : 'Open sidebar menu'
                                    }
                                >
                                    {mobileNavOpen ? (
                                        <X className="size-5" />
                                    ) : (
                                        <Menu className="size-5" />
                                    )}
                                </button>
                            </div>

                            {mobileNavOpen && (
                                <div className="mb-5 rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-4 md:hidden">
                                    <nav className="space-y-2">
                                        {navLinks.map((link) => {
                                            const isActive =
                                                currentPath.startsWith(
                                                    new URL(
                                                        toUrl(link.href),
                                                        typeof window ===
                                                            'undefined'
                                                            ? 'http://localhost'
                                                            : window.location
                                                                  .origin,
                                                    ).pathname,
                                                );

                                            return (
                                                <Link
                                                    key={`mobile-${toUrl(link.href)}`}
                                                    href={link.href}
                                                    className={clsx(
                                                        'flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium',
                                                        isActive
                                                            ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]'
                                                            : 'bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]',
                                                    )}
                                                    onClick={() =>
                                                        setMobileNavOpen(false)
                                                    }
                                                >
                                                    <link.icon className="size-5 shrink-0" />
                                                    <span>{link.label}</span>
                                                </Link>
                                            );
                                        })}
                                    </nav>
                                    <Link
                                        href="/logout"
                                        as="button"
                                        method="post"
                                        onClick={handleLogout}
                                        className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-3 text-sm font-medium text-[var(--dashboard-heading)]"
                                    >
                                        <LogOut className="size-5 shrink-0" />
                                        <span>Logout</span>
                                    </Link>
                                </div>
                            )}

                            <header className="flex flex-col gap-4 border-b border-[var(--dashboard-line)] pb-5 md:flex-row md:items-center md:justify-between">
                                <div>
                                    <div className="text-xs font-semibold tracking-[0.28em] text-[var(--dashboard-muted)] uppercase">
                                        {panelLabel}
                                    </div>
                                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                        {title}
                                    </h1>
                                    <p className="mt-2 max-w-2xl text-sm text-[var(--dashboard-muted)]">
                                        {subtitle}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="inline-flex rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
                                        {themeOptions.map(
                                            ({ value, label, icon: Icon }) => (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    onClick={() =>
                                                        updateAppearance(value)
                                                    }
                                                    className={clsx(
                                                        'inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition',
                                                        resolvedAppearance ===
                                                            value
                                                            ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)] shadow-sm'
                                                            : 'text-[var(--dashboard-muted)] hover:text-[var(--dashboard-heading)]',
                                                    )}
                                                >
                                                    <Icon className="size-4" />
                                                    <span>{label}</span>
                                                </button>
                                            ),
                                        )}
                                    </div>

                                    <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
                                        <div className="text-xs tracking-[0.24em] text-[var(--dashboard-muted)] uppercase">
                                            Workspace
                                        </div>
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {host}
                                        </div>
                                    </div>
                                </div>
                            </header>

                            {(flash?.success || flash?.error) && (
                                <div className="mt-5 space-y-3">
                                    {flash?.success && (
                                        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/12 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-200">
                                            {flash.success}
                                        </div>
                                    )}
                                    {flash?.error && (
                                        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/12 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
                                            {flash.error}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="mt-6">{children}</div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
