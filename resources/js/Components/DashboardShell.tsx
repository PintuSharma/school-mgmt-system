import type { InertiaLinkProps } from '@inertiajs/react';
import { Link, router, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import {
    Bell,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Eye,
    LogOut,
    Menu,
    MonitorCog,
    Moon,
    PencilLine,
    Search,
    Sparkles,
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
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useAppearance } from '@/hooks/use-appearance';
import { useInitials } from '@/hooks/use-initials';
import { toUrl } from '@/lib/utils';
import { edit as editProfile } from '@/routes/profile';

type NavLink = {
    href: NonNullable<InertiaLinkProps['href']>;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    permissions?: string[];
    roles?: string[];
    feature?: string;
    exact?: boolean;
    children?: NavLink[];
};

type FlashProps = {
    auth?: {
        user?: {
            name?: string;
            email?: string;
            avatar?: string;
            roles?: string[];
            permissions?: string[];
        };
    };
    flash?: {
        success?: string;
        error?: string;
    };
    tenantContext?: {
        features?: string[];
    } | null;
    url?: string;
};

type DashboardShellProps = {
    children: React.ReactNode;
    title: string;
    subtitle: string;
    panelLabel: string;
    navLinks: NavLink[];
    accentClassName: string;
    activeItemClassName?: string;
    activeItemIconClassName?: string;
    activeItemTextClassName?: string;
};

function isPathActive(
    currentPath: string,
    targetPath: string,
    exact = false,
): boolean {
    if (targetPath === '/') {
        return currentPath === '/';
    }

    if (exact) {
        return currentPath === targetPath;
    }

    return (
        currentPath === targetPath || currentPath.startsWith(`${targetPath}/`)
    );
}

function resolvePath(url: string): string {
    return new URL(
        url,
        typeof window === 'undefined'
            ? 'http://localhost'
            : window.location.origin,
    ).pathname;
}

function filterVisibleNavLinks(
    links: NavLink[],
    userRoles: string[],
    userPermissions: string[],
    tenantFeatures: string[],
): NavLink[] {
    return links.reduce<NavLink[]>((visible, link) => {
            const roleAllowed =
                !link.roles ||
                link.roles.some((role) => userRoles.includes(role));
            const permissionAllowed =
                !link.permissions ||
                link.permissions.some((permission) =>
                    userPermissions.includes(permission),
                );
            const featureAllowed =
                !link.feature || tenantFeatures.includes(link.feature);
            const accessAllowed =
                link.roles && link.permissions
                    ? roleAllowed || permissionAllowed
                    : roleAllowed && permissionAllowed;
            const visibleChildren = link.children
                ? filterVisibleNavLinks(
                      link.children,
                      userRoles,
                      userPermissions,
                      tenantFeatures,
                  )
                : undefined;

            if ((!accessAllowed || !featureAllowed) && !visibleChildren?.length) {
                return visible;
            }

            visible.push({
                ...link,
                children: visibleChildren,
            });

            return visible;
        }, []);
}

function flattenNavLinks(links: NavLink[]): NavLink[] {
    return links.flatMap((link) =>
        link.children?.length ? [link, ...flattenNavLinks(link.children)] : [link],
    );
}

function isNavLinkActive(link: NavLink, currentPath: string): boolean {
    const pathname = resolvePath(toUrl(link.href));

    if (isPathActive(currentPath, pathname, link.exact)) {
        return true;
    }

    return link.children?.some((child) => isNavLinkActive(child, currentPath)) ?? false;
}

export default function DashboardShell({
    children,
    title,
    subtitle,
    panelLabel,
    navLinks,
    accentClassName,
    activeItemClassName = 'bg-[linear-gradient(135deg,rgba(109,40,217,0.12),rgba(79,70,229,0.18))]',
    activeItemIconClassName = accentClassName,
    activeItemTextClassName = 'text-[var(--dashboard-heading)]',
}: DashboardShellProps) {
    const [collapsed, setCollapsed] = React.useState(false);
    const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
    const [showNotifications, setShowNotifications] = React.useState(false);
    const page = usePage<FlashProps>();
    const currentUrl = page.url ?? '/';
    const [currentPath, setCurrentPath] = React.useState(() =>
        resolvePath(toUrl(currentUrl)),
    );
    const logoutUrl = currentPath.startsWith('/admin')
        ? '/admin/logout'
        : '/logout';
    const { auth, flash } = page.props;
    const user = auth?.user;
    const userRoles = user?.roles ?? [];
    const userPermissions = user?.permissions ?? [];
    const tenantFeatures = page.props.tenantContext?.features ?? [];
    const getInitials = useInitials();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const visibleNavLinks = filterVisibleNavLinks(
        navLinks,
        userRoles,
        userPermissions,
        tenantFeatures,
    );
    const flatNavLinks = flattenNavLinks(visibleNavLinks);

    const appearanceOptions = [
        { label: 'Normal', value: 'light' as const, icon: SunMedium },
        { label: 'Dark', value: 'dark' as const, icon: Moon },
        { label: 'Read', value: 'eye-protection' as const, icon: Eye },
    ];

    React.useEffect(() => {
        setCurrentPath(resolvePath(toUrl(currentUrl)));
    }, [currentUrl]);

    const handleLogout = () => {
        setMobileNavOpen(false);
        router.flushAll();
        router.post(logoutUrl);
    };

    const notificationItems = [
        'New dashboard insights were synced.',
        'Two approvals are waiting for review.',
        'Your latest school metrics are now ready.',
    ];

    const currentSection =
        flatNavLinks.find((link) => {
            const pathname = new URL(
                toUrl(link.href),
                typeof window === 'undefined'
                    ? 'http://localhost'
                    : window.location.origin,
            ).pathname;

            return isPathActive(currentPath, pathname, link.exact);
        })?.label ?? 'Overview';

    const renderNavItem = (
        link: NavLink,
        isMobile = false,
        level = 0,
    ): React.ReactNode => {
        const pathname = resolvePath(toUrl(link.href));
        const isActive = isNavLinkActive(link, currentPath);
        const hasChildren = Boolean(link.children?.length);

        if (hasChildren) {
            return (
                <div key={`${isMobile ? 'mobile-' : ''}${toUrl(link.href)}`}>
                    <div
                        className={clsx(
                            'flex items-center rounded-[18px] px-4 py-3 text-sm',
                            level > 0 && 'ml-4',
                            isActive
                                ? clsx(
                                      activeItemClassName,
                                      activeItemTextClassName,
                                      'shadow-sm',
                                  )
                                : 'text-[var(--dashboard-sidebar-foreground)] hover:bg-white/70 dark:hover:bg-white/5',
                        )}
                    >
                        <span
                            className={clsx(
                                'flex size-10 shrink-0 items-center justify-center rounded-[14px]',
                                isActive
                                    ? activeItemIconClassName
                                    : 'bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]',
                            )}
                        >
                            <link.icon
                                className={clsx('size-4', isActive && 'text-white')}
                            />
                        </span>
                        <div className="min-w-0 flex-1 pl-3">
                            <div className="truncate font-semibold">
                                {link.label}
                            </div>
                            <div className="truncate text-xs text-[var(--dashboard-sidebar-muted)]">
                                Menu section
                            </div>
                        </div>
                        <ChevronDown className="size-4 opacity-70" />
                    </div>

                    <div className={clsx('mt-2 space-y-2', level > 0 && 'ml-4')}>
                        {link.children?.map((child) =>
                            renderNavItem(child, isMobile, level + 1),
                        )}
                    </div>
                </div>
            );
        }

        return (
            <Link
                key={`${isMobile ? 'mobile-' : ''}${toUrl(link.href)}`}
                href={link.href}
                onClick={() => {
                    setCurrentPath(pathname);
                    if (isMobile) {
                        setMobileNavOpen(false);
                    }
                }}
                className={clsx(
                    'flex items-center rounded-[18px] px-4 py-3 text-sm transition duration-200',
                    isMobile || collapsed ? 'gap-3' : 'gap-3',
                    !isMobile && collapsed ? 'justify-center' : '',
                    level > 0 && !collapsed && 'ml-6',
                    isActive
                        ? clsx(
                              activeItemClassName,
                              activeItemTextClassName,
                              'shadow-sm',
                          )
                        : isMobile
                          ? 'bg-[var(--dashboard-chip)]/80 text-[var(--dashboard-heading)]'
                          : 'text-[var(--dashboard-sidebar-foreground)] hover:bg-white/70 dark:hover:bg-white/5',
                )}
                title={!isMobile && collapsed ? link.label : undefined}
            >
                <span
                    className={clsx(
                        'flex size-10 shrink-0 items-center justify-center rounded-[14px]',
                        isActive
                            ? activeItemIconClassName
                            : isMobile
                              ? 'bg-white/80 dark:bg-white/5'
                              : 'bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]',
                    )}
                >
                    <link.icon className={clsx('size-4', isActive && 'text-white')} />
                </span>
                {(isMobile || !collapsed) && (
                    <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold">{link.label}</div>
                        <div
                            className={clsx(
                                'truncate text-xs',
                                isMobile
                                    ? 'text-[var(--dashboard-muted)]'
                                    : 'text-[var(--dashboard-sidebar-muted)]',
                            )}
                        >
                            {isActive ? 'Currently active' : 'Open section'}
                        </div>
                    </div>
                )}
            </Link>
        );
    };

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.7),transparent_28%),radial-gradient(circle_at_top_right,rgba(109,40,217,0.15),transparent_30%),linear-gradient(180deg,var(--dashboard-page)_0%,color-mix(in_srgb,var(--dashboard-page)_84%,white)_100%)] text-foreground">
            <div className="flex min-h-screen overflow-x-hidden">
                <aside
                    className={clsx(
                        'relative hidden min-h-screen border-r border-white/60 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--dashboard-sidebar)_92%,white)_0%,var(--dashboard-sidebar)_100%)] backdrop-blur lg:flex lg:flex-col',
                        collapsed ? 'w-24' : 'w-80',
                    )}
                >
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.8),transparent_26%)] dark:bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.12),transparent_26%)]" />
                    <div className="relative flex items-center justify-between border-b border-[var(--dashboard-line)]/70 px-5 py-5">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div
                                className={clsx(
                                    'flex size-11 items-center justify-center rounded-[18px] text-white shadow-lg shadow-violet-900/20',
                                    accentClassName,
                                )}
                            >
                                <MonitorCog className="size-5" />
                            </div>
                            {!collapsed && (
                                <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Premium Console
                                    </div>
                                    <div className="truncate text-xs text-[var(--dashboard-muted)]">
                                        {panelLabel}
                                    </div>
                                </div>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setCollapsed((value) => !value)}
                            className="inline-flex size-10 items-center justify-center rounded-[14px] border border-[var(--dashboard-line)] bg-white/70 text-[var(--dashboard-muted)] shadow-sm dark:bg-white/5"
                            aria-label={
                                collapsed ? 'Open sidebar' : 'Collapse sidebar'
                            }
                        >
                            {collapsed ? (
                                <ChevronRight className="size-4" />
                            ) : (
                                <ChevronLeft className="size-4" />
                            )}
                        </button>
                    </div>

                    {!collapsed && (
                        <div className="relative px-5 py-5">
                            <div className="overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,rgba(255,255,255,0.88),rgba(244,238,255,0.92))] p-4 shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(135deg,rgba(23,37,61,0.96),rgba(19,31,51,0.92))]">
                                <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.24em] text-[var(--dashboard-muted)] uppercase">
                                    <Sparkles className="size-3.5" />
                                    Premium Workspace
                                </div>
                                <div className="mt-3 text-lg font-semibold text-[var(--dashboard-heading)]">
                                    Clear metrics, faster decisions.
                                </div>
                                <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                                    Everything important is surfaced in a
                                    calmer, mobile-friendly control room.
                                </p>
                            </div>
                        </div>
                    )}

                    <nav className="relative min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-2">
                        {visibleNavLinks.map((link) => renderNavItem(link))}
                    </nav>

                    {!collapsed && user && (
                        <div className="relative border-t border-[var(--dashboard-line)]/70 px-5 py-5">
                            <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-white/70 p-4 dark:bg-white/5">
                                <div className="text-[11px] font-bold tracking-[0.24em] text-[var(--dashboard-muted)] uppercase">
                                    Signed in
                                </div>
                                <div className="mt-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    {user.name}
                                </div>
                                <div className="truncate text-xs text-[var(--dashboard-muted)]">
                                    {user.email}
                                </div>
                            </div>
                        </div>
                    )}
                </aside>

                <main className="relative min-w-0 flex-1 overflow-x-hidden">
                    <div className="sticky top-0 z-30 border-b border-white/20 bg-[color:var(--dashboard-topbar-foreground)]/0 px-3 py-3 text-[var(--dashboard-topbar-foreground)] sm:px-6 lg:px-8">
                        <div
                            className="overflow-hidden rounded-[28px] border border-white/10 px-4 py-4 shadow-[0_24px_60px_rgba(76,29,149,0.24)] sm:px-6 lg:px-7"
                            style={{ background: 'var(--dashboard-topbar)' }}
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setMobileNavOpen((value) => !value)
                                        }
                                        className="inline-flex size-11 items-center justify-center rounded-[16px] bg-black/10 ring-1 ring-white/10 lg:hidden"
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
                                    <div className="hidden min-w-[220px] items-center gap-3 rounded-[18px] bg-black/10 px-4 py-3 ring-1 ring-white/10 md:flex">
                                        <Search className="size-4 text-white/80" />
                                        <span className="text-sm text-white/85">
                                            Search dashboard, schools, plans, or
                                            updates
                                        </span>
                                    </div>
                                    <div className="min-w-0 md:hidden">
                                        <div className="truncate text-[11px] font-semibold tracking-[0.2em] text-white/70 uppercase">
                                            {panelLabel}
                                        </div>
                                        <div className="truncate text-sm font-semibold text-white">
                                            {currentSection}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                                    <div className="hidden min-w-0 text-right md:block">
                                        <div className="text-xs text-white/70">
                                            Workspace
                                        </div>
                                        <div className="truncate text-sm font-semibold text-white">
                                            {title}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowNotifications(
                                                (value) => !value,
                                            )
                                        }
                                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-black/10 ring-1 ring-white/10 sm:size-11 sm:rounded-[16px]"
                                        aria-label="Open notifications"
                                    >
                                        <Bell className="size-4" />
                                    </button>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button
                                                type="button"
                                                className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-black/10 ring-1 ring-white/10 sm:size-11 sm:rounded-[16px]"
                                                aria-label="Open appearance menu"
                                            >
                                                {resolvedAppearance ===
                                                'dark' ? (
                                                    <Moon className="size-4" />
                                                ) : resolvedAppearance ===
                                                  'eye-protection' ? (
                                                    <Eye className="size-4" />
                                                ) : (
                                                    <SunMedium className="size-4" />
                                                )}
                                            </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="w-48 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-2"
                                        >
                                            <DropdownMenuLabel className="text-[var(--dashboard-heading)]">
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
                                                            'cursor-pointer rounded-[12px] text-[var(--dashboard-heading)]',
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
                                                    className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full sm:size-11"
                                                    aria-label="Open profile menu"
                                                >
                                                    <Avatar className="size-10 sm:size-11">
                                                        <AvatarImage
                                                            src={user.avatar}
                                                            alt={user.name}
                                                        />
                                                        <AvatarFallback className="bg-violet-100 text-violet-700">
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
                                                className="w-72 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-2"
                                            >
                                                <DropdownMenuLabel className="px-3 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="size-11">
                                                            <AvatarImage
                                                                src={
                                                                    user.avatar
                                                                }
                                                                alt={user.name}
                                                            />
                                                            <AvatarFallback className="bg-violet-100 text-violet-700">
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
                                                        className="cursor-pointer rounded-[12px] px-3 py-2 text-[var(--dashboard-heading)]"
                                                        prefetch
                                                    >
                                                        <UserCircle2 className="mr-2 size-4" />
                                                        Show Profile
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={editProfile()}
                                                        className="cursor-pointer rounded-[12px] px-3 py-2 text-[var(--dashboard-heading)]"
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
                                                        className="w-full cursor-pointer rounded-[12px] px-3 py-2 text-left text-red-600 dark:text-red-300"
                                                    >
                                                        <LogOut className="mr-2 size-4" />
                                                        Logout
                                                    </button>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-hidden px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
                        <div className="relative mb-6 overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(246,240,255,0.9))] px-5 py-5 shadow-[var(--dashboard-shadow)] sm:px-6 sm:py-6 dark:bg-[linear-gradient(135deg,rgba(17,26,44,0.98),rgba(22,34,56,0.94))]">
                            <div className="pointer-events-none absolute top-0 right-0 h-40 w-40 rounded-full bg-white/35 blur-3xl dark:bg-sky-400/10" />
                            <div className="relative grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px] xl:items-center">
                                <div>
                                    <div className="inline-flex items-center gap-2 rounded-full bg-[var(--dashboard-chip)]/70 px-3 py-1.5 text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase ring-1 ring-[var(--dashboard-line)]">
                                        <Sparkles className="size-3.5" />
                                        {panelLabel}
                                    </div>
                                    <h1 className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-[var(--dashboard-heading)] sm:text-3xl">
                                        {title}
                                    </h1>
                                    <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--dashboard-muted)] sm:text-[15px]">
                                        {subtitle}
                                    </p>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                                    <div className="rounded-[22px] bg-[var(--dashboard-chip)]/65 px-4 py-4 ring-1 ring-[var(--dashboard-line)]">
                                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                            Active section
                                        </div>
                                        <div className="mt-2 text-lg font-semibold text-[var(--dashboard-heading)]">
                                            {currentSection}
                                        </div>
                                    </div>
                                    <div className="rounded-[22px] bg-[var(--dashboard-chip)]/65 px-4 py-4 ring-1 ring-[var(--dashboard-line)]">
                                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                            Welcome back
                                        </div>
                                        <div className="mt-2 truncate text-lg font-semibold text-[var(--dashboard-heading)]">
                                            {user?.name ?? 'Admin'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {(flash?.success || flash?.error) && (
                            <div className="mb-6 space-y-3">
                                {flash?.success && (
                                    <div className="rounded-[18px] border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                                        {flash.success}
                                    </div>
                                )}
                                {flash?.error && (
                                    <div className="rounded-[18px] border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                                        {flash.error}
                                    </div>
                                )}
                            </div>
                        )}

                        {children}
                    </div>
                </main>
            </div>

            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
                <SheetContent
                    side="left"
                    className="flex h-full w-[88vw] max-w-[360px] flex-col overflow-hidden border-r border-[var(--dashboard-line)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--dashboard-sidebar)_92%,white)_0%,var(--dashboard-sidebar)_100%)] p-0 text-[var(--dashboard-heading)]"
                >
                    <SheetHeader className="shrink-0 border-b border-[var(--dashboard-line)] px-5 py-5 text-left">
                        <SheetTitle className="text-[var(--dashboard-heading)]">
                            Navigation
                        </SheetTitle>
                        <SheetDescription className="text-[var(--dashboard-muted)]">
                            Switch sections from the mobile sidebar.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="h-full overflow-y-auto px-4 py-4 pb-8">
                        <div className="mb-4 overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,rgba(255,255,255,0.88),rgba(244,238,255,0.92))] p-4 shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(135deg,rgba(23,37,61,0.96),rgba(19,31,51,0.92))]">
                            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.24em] text-[var(--dashboard-muted)] uppercase">
                                <Sparkles className="size-3.5" />
                                {panelLabel}
                            </div>
                            <div className="mt-3 text-lg font-semibold text-[var(--dashboard-heading)]">
                                {title}
                            </div>
                        </div>

                        <nav className="space-y-2">
                            {visibleNavLinks.map((link) => renderNavItem(link, true))}
                        </nav>
                    </div>
                </SheetContent>
            </Sheet>

            <Sheet open={showNotifications} onOpenChange={setShowNotifications}>
                <SheetContent
                    side="right"
                    className="flex h-full w-[92vw] max-w-[420px] flex-col overflow-hidden border-l border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,241,255,0.96))] p-0 text-[var(--dashboard-heading)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(17,26,44,0.96))]"
                >
                    <SheetHeader className="shrink-0 border-b border-[var(--dashboard-line)] px-5 py-5 text-left">
                        <SheetTitle className="text-[var(--dashboard-heading)]">
                            Notifications
                        </SheetTitle>
                        <SheetDescription className="text-[var(--dashboard-muted)]">
                            Recent updates and dashboard alerts.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="h-full space-y-3 overflow-y-auto px-5 py-5 pb-8">
                        {notificationItems.map((item, index) => (
                            <div
                                key={item}
                                className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-4"
                            >
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Alert 0{index + 1}
                                </div>
                                <div className="mt-2 text-sm leading-6 text-[var(--dashboard-heading)]">
                                    {item}
                                </div>
                            </div>
                        ))}
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
