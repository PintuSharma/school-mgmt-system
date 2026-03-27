import type { InertiaLinkProps } from '@inertiajs/react';
import { Link, router, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import {
    Activity,
    Bell,
    ChevronLeft,
    ChevronRight,
    Eye,
    LogOut,
    Menu,
    MonitorCog,
    Moon,
    PencilLine,
    SunMedium,
    UserCircle2,
    X,
} from 'lucide-react';
import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAppearance } from '@/hooks/use-appearance';
import { useInitials } from '@/hooks/use-initials';
import { toUrl } from '@/lib/utils';
import { edit as editProfile } from '@/routes/profile';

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
    const [showNotifications, setShowNotifications] = React.useState(false);
    const currentPath =
        typeof window === 'undefined' ? '/' : window.location.pathname;
    const logoutUrl = currentPath.startsWith('/admin')
        ? '/admin/logout'
        : '/logout';
    const host =
        typeof window === 'undefined' ? 'localhost' : window.location.host;
    const { auth, flash } = usePage<FlashProps>().props;
    const user = auth?.user;
    const getInitials = useInitials();
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const handleLogout = () => {
        setMobileNavOpen(false);
        router.flushAll();
        router.post(logoutUrl);
    };

    const notificationItems = [
        '2 new school website requests need review.',
        'Profile settings are ready for an update.',
        'System activity summary refreshed just now.',
    ];

    const appearanceOptions = [
        { label: 'Normal', value: 'light' as const, icon: SunMedium },
        { label: 'Dark', value: 'dark' as const, icon: Moon },
        { label: 'Eye', value: 'eye-protection' as const, icon: Eye },
    ];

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
                                    <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
                                        <div className="text-xs tracking-[0.24em] text-[var(--dashboard-muted)] uppercase">
                                            Workspace
                                        </div>
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {host}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowNotifications(
                                                (value) => !value,
                                            )
                                        }
                                        className="inline-flex size-11 items-center justify-center rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition hover:border-[var(--dashboard-line)]/80"
                                        aria-label="Open notifications"
                                    >
                                        <Bell className="size-5" />
                                    </button>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button
                                                type="button"
                                                className="inline-flex size-11 items-center justify-center rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition hover:border-[var(--dashboard-line)]/80"
                                                aria-label="Open appearance menu"
                                            >
                                                {resolvedAppearance ===
                                                'dark' ? (
                                                    <Moon className="size-5" />
                                                ) : resolvedAppearance ===
                                                  'eye-protection' ? (
                                                    <Eye className="size-5" />
                                                ) : (
                                                    <SunMedium className="size-5" />
                                                )}
                                            </button>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent
                                            align="end"
                                            className="w-52 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-2 shadow-[0_20px_60px_rgba(15,23,42,0.16)]"
                                        >
                                            <DropdownMenuLabel className="px-3 py-2 text-[var(--dashboard-heading)]">
                                                Appearance
                                            </DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            {appearanceOptions.map(
                                                ({
                                                    label,
                                                    value,
                                                    icon: Icon,
                                                }) => (
                                                    <DropdownMenuItem
                                                        key={value}
                                                        className={clsx(
                                                            'cursor-pointer rounded-xl px-3 py-2 text-[var(--dashboard-heading)]',
                                                            resolvedAppearance ===
                                                                value &&
                                                                'bg-[var(--dashboard-chip)] font-semibold',
                                                        )}
                                                        onClick={() =>
                                                            updateAppearance(
                                                                value,
                                                            )
                                                        }
                                                    >
                                                        <Icon className="mr-2 size-4" />
                                                        {label}
                                                    </DropdownMenuItem>
                                                ),
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    {user && (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button
                                                    type="button"
                                                    className="inline-flex size-11 items-center justify-center rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition hover:border-[var(--dashboard-line)]/80"
                                                    aria-label="Open profile menu"
                                                >
                                                    <Avatar className="size-9 ring-2 ring-white/40">
                                                        <AvatarImage
                                                            src={
                                                                user.avatar as
                                                                    | string
                                                                    | undefined
                                                            }
                                                            alt={user.name}
                                                        />
                                                        <AvatarFallback className="bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]">
                                                            {getInitials(
                                                                user.name ??
                                                                    'U',
                                                            )}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                </button>
                                            </DropdownMenuTrigger>

                                            <DropdownMenuContent
                                                align="end"
                                                className="w-72 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-2 shadow-[0_20px_60px_rgba(15,23,42,0.16)]"
                                            >
                                                <DropdownMenuLabel className="px-3 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="size-11">
                                                            <AvatarImage
                                                                src={
                                                                    user.avatar as
                                                                        | string
                                                                        | undefined
                                                                }
                                                                alt={user.name}
                                                            />
                                                            <AvatarFallback className="bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]">
                                                                {getInitials(
                                                                    user.name ??
                                                                        'U',
                                                                )}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="min-w-0">
                                                            <div className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                                                {user.name}
                                                            </div>
                                                            <div className="truncate text-xs text-[var(--dashboard-muted)]">
                                                                {user.email}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={editProfile()}
                                                        className="cursor-pointer rounded-xl px-3 py-2 text-[var(--dashboard-heading)]"
                                                        prefetch
                                                        onClick={() =>
                                                            setMobileNavOpen(
                                                                false,
                                                            )
                                                        }
                                                    >
                                                        <UserCircle2 className="mr-2 size-4" />
                                                        Show Profile
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={editProfile()}
                                                        className="cursor-pointer rounded-xl px-3 py-2 text-[var(--dashboard-heading)]"
                                                    >
                                                        <PencilLine className="mr-2 size-4" />
                                                        Update Profile
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem asChild>
                                                    <button
                                                        type="button"
                                                        onClick={handleLogout}
                                                        className="w-full cursor-pointer rounded-xl px-3 py-2 text-left text-red-600 dark:text-red-300"
                                                    >
                                                        <LogOut className="mr-2 size-4" />
                                                        Logout
                                                    </button>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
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

                            {showNotifications && (
                                <div className="mt-5 rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] ring-1 ring-white/30">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="text-xs font-semibold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                                Notification Details
                                            </div>
                                            <h2 className="mt-2 text-lg font-semibold text-[var(--dashboard-heading)]">
                                                Recent account and dashboard
                                                alerts
                                            </h2>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowNotifications(false)
                                            }
                                            className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-sm text-[var(--dashboard-heading)]"
                                        >
                                            Close
                                        </button>
                                    </div>

                                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                                        {notificationItems.map((item) => (
                                            <div
                                                key={item}
                                                className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-4 text-sm text-[var(--dashboard-heading)]"
                                            >
                                                {item}
                                            </div>
                                        ))}
                                    </div>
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
