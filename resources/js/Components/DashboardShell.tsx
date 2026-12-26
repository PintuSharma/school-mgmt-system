import type { InertiaLinkProps } from '@inertiajs/react';
import { Link, router, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import {
    Bell,
    CheckCheck,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Command,
    ExternalLink,
    Eye,
    LogOut,
    Menu,
    Moon,
    Palette,
    PencilLine,
    Search,
    Settings2,
    ShieldCheck,
    Sparkles,
    SunMedium,
    UserCircle2,
    X,
} from 'lucide-react';
import React from 'react';
import FlashToast from '@/Components/FlashToast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
    showHeaderBanner?: boolean;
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
            !link.roles || link.roles.some((role) => userRoles.includes(role));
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
        link.children?.length
            ? [link, ...flattenNavLinks(link.children)]
            : [link],
    );
}

function isNavLinkActive(link: NavLink, currentPath: string): boolean {
    const pathname = resolvePath(toUrl(link.href));

    if (isPathActive(currentPath, pathname, link.exact)) {
        return true;
    }

    return (
        link.children?.some((child) => isNavLinkActive(child, currentPath)) ??
        false
    );
}

export default function DashboardShell({
    children,
    title,
    subtitle,
    panelLabel,
    navLinks,
    accentClassName,
    activeItemClassName = 'bg-[linear-gradient(135deg,rgba(249,115,22,0.12),rgba(236,72,153,0.10))]',
    activeItemIconClassName = accentClassName,
    activeItemTextClassName = 'text-[var(--dashboard-heading)]',
    showHeaderBanner = true,
}: DashboardShellProps) {
    const [collapsed, setCollapsed] = React.useState(false);
    const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
    const [showNotifications, setShowNotifications] = React.useState(false);
    const [searchOpen, setSearchOpen] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState('');
    const page = usePage<FlashProps>();
    const currentUrl = page.url ?? '/';
    const [currentPath, setCurrentPath] = React.useState(() =>
        resolvePath(toUrl(currentUrl)),
    );
    const logoutUrl = currentPath.startsWith('/admin')
        ? '/admin/logout'
        : '/logout';
    const { auth } = page.props;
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

    const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(
        () => {
            const initial: Record<string, boolean> = {};
            visibleNavLinks.forEach((link) => {
                if (
                    link.children?.length &&
                    isNavLinkActive(link, currentPath)
                ) {
                    initial[toUrl(link.href)] = true;
                }
            });

            return initial;
        },
    );

    const appearanceOptions = [
        { label: 'Light', value: 'light' as const, icon: SunMedium },
        { label: 'Dark', value: 'dark' as const, icon: Moon },
        { label: 'Read', value: 'eye-protection' as const, icon: Eye },
    ];

    React.useEffect(() => {
        setCurrentPath(resolvePath(toUrl(currentUrl)));
    }, [currentUrl]);

    React.useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                setSearchOpen((prev) => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleLogout = () => {
        setMobileNavOpen(false);
        router.flushAll();
        router.post(logoutUrl);
    };

    const toggleGroup = (key: string) => {
        setOpenGroups((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const [readNotifications, setReadNotifications] = React.useState<string[]>(
        [],
    );

    const notificationItems = [
        {
            tag: 'Sync',
            title: 'Metrics & Records Synced',
            text: 'Dashboard metrics and daily records are up to date.',
            time: 'Just now',
            tone: 'emerald' as const,
        },
        {
            tag: 'Review',
            title: 'Pending Follow-Ups',
            text: 'Check pending approvals and daily follow-up queues.',
            time: 'Today',
            tone: 'amber' as const,
        },
        {
            tag: 'System',
            title: 'Portal Services Active',
            text: 'All portal services and notifications are running smoothly.',
            time: 'Active',
            tone: 'indigo' as const,
        },
    ];

    const unreadNotificationsCount = notificationItems.filter(
        (item) => !readNotifications.includes(item.tag),
    ).length;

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

    const searchableLinks = flatNavLinks.filter(
        (link) => !link.children?.length,
    );
    const filteredSearchLinks = searchableLinks.filter((link) =>
        link.label.toLowerCase().includes(searchQuery.trim().toLowerCase()),
    );

    const renderNavItem = (
        link: NavLink,
        isMobile = false,
        level = 0,
    ): React.ReactNode => {
        const linkKey = toUrl(link.href);
        const pathname = resolvePath(linkKey);
        const isActive = isNavLinkActive(link, currentPath);
        const hasChildren = Boolean(link.children?.length);
        const isGroupOpen = Boolean(openGroups[linkKey]);

        if (hasChildren) {
            return (
                <div
                    key={`${isMobile ? 'mobile-' : ''}${linkKey}`}
                    className="space-y-1"
                >
                    <button
                        type="button"
                        onClick={() => {
                            if (!isMobile && collapsed) {
                                setCollapsed(false);
                                setOpenGroups((prev) => ({
                                    ...prev,
                                    [linkKey]: true,
                                }));

                                return;
                            }

                            toggleGroup(linkKey);
                        }}
                        className={clsx(
                            'group flex w-full items-center rounded-xl border-0 bg-transparent px-3 py-2 text-left text-[13.5px] transition-all duration-200',
                            !isMobile && collapsed ? 'justify-center' : 'gap-3',
                            level > 0 &&
                                !collapsed &&
                                'px-2.5 py-1.5 text-[12.5px]',
                            isActive
                                ? clsx(
                                      activeItemClassName,
                                      activeItemTextClassName,
                                      'font-semibold',
                                  )
                                : 'font-medium text-[var(--dashboard-sidebar-foreground)] hover:bg-[var(--dashboard-chip)]/80 hover:text-[var(--dashboard-heading)]',
                        )}
                        title={!isMobile && collapsed ? link.label : undefined}
                    >
                        <span
                            className={clsx(
                                'flex shrink-0 items-center justify-center rounded-lg transition-all duration-200',
                                level > 0 ? 'size-6' : 'size-8',
                                isActive
                                    ? clsx(
                                          activeItemIconClassName,
                                          'text-white shadow-sm',
                                      )
                                    : 'border border-[var(--dashboard-line)]/50 bg-[var(--dashboard-sidebar-icon-bg)] text-[var(--dashboard-sidebar-icon-fg)] shadow-sm group-hover:opacity-90',
                            )}
                        >
                            <link.icon
                                className={level > 0 ? 'size-3.5' : 'size-4'}
                            />
                        </span>
                        {(isMobile || !collapsed) && (
                            <>
                                <span className="min-w-0 flex-1 truncate">
                                    {link.label}
                                </span>
                                <ChevronDown
                                    className={clsx(
                                        'size-4 shrink-0 text-[var(--dashboard-muted)] transition-transform duration-200',
                                        isGroupOpen && 'rotate-180',
                                    )}
                                />
                            </>
                        )}
                    </button>

                    {(isMobile || !collapsed) && isGroupOpen && (
                        <div className="ml-3.5 space-y-0.5 border-l border-[var(--dashboard-line)] py-0.5 pl-2.5">
                            {link.children?.map((child) =>
                                renderNavItem(child, isMobile, level + 1),
                            )}
                        </div>
                    )}
                </div>
            );
        }

        const isSubmenuItem = level > 0;

        return (
            <Link
                key={`${isMobile ? 'mobile-' : ''}${linkKey}`}
                href={link.href}
                onClick={() => {
                    setCurrentPath(pathname);

                    if (isMobile) {
                        setMobileNavOpen(false);
                    }
                }}
                className={clsx(
                    'group relative flex items-center transition-all duration-200',
                    isSubmenuItem
                        ? 'gap-2.5 rounded-lg px-2.5 py-1.5 text-[12.5px]'
                        : 'rounded-xl px-3 py-2 text-[13.5px]',
                    !isSubmenuItem &&
                        (!isMobile && collapsed ? 'justify-center' : 'gap-3'),
                    isActive
                        ? clsx(
                              activeItemClassName,
                              activeItemTextClassName,
                              'font-semibold',
                              !isSubmenuItem &&
                                  'ring-1 ring-[var(--dashboard-line)]',
                          )
                        : 'font-medium text-[var(--dashboard-sidebar-foreground)] hover:bg-[var(--dashboard-chip)]/80 hover:text-[var(--dashboard-heading)]',
                )}
                title={!isMobile && collapsed ? link.label : undefined}
            >
                {isSubmenuItem ? (
                    <span
                        className={clsx(
                            'size-1.5 shrink-0 rounded-full transition-colors',
                            isActive
                                ? 'bg-[var(--dashboard-accent-start)]'
                                : 'bg-[var(--dashboard-muted)]/45 group-hover:bg-[var(--dashboard-heading)]',
                        )}
                    />
                ) : (
                    <span
                        className={clsx(
                            'flex size-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200',
                            isActive
                                ? clsx(
                                      activeItemIconClassName,
                                      'text-white shadow-sm',
                                  )
                                : 'border border-[var(--dashboard-line)]/50 bg-[var(--dashboard-sidebar-icon-bg)] text-[var(--dashboard-sidebar-icon-fg)] shadow-sm group-hover:opacity-90',
                        )}
                    >
                        <link.icon className="size-4" />
                    </span>
                )}
                {(isMobile || !collapsed) && (
                    <span className="min-w-0 flex-1 truncate">
                        {link.label}
                    </span>
                )}
                {!isSubmenuItem && isActive && (isMobile || !collapsed) && (
                    <span className="size-1.5 shrink-0 rounded-full bg-gradient-to-r from-[var(--dashboard-accent-start)] to-[var(--dashboard-accent-mid)]" />
                )}
            </Link>
        );
    };

    return (
        <div className="dashboard-shell-root min-h-screen bg-[radial-gradient(ellipse_80%_45%_at_12%_-8%,var(--dashboard-brand-soft),transparent_55%),linear-gradient(180deg,var(--dashboard-page)_0%,var(--dashboard-page)_100%)] text-foreground">
            <div className="flex min-h-screen">
                <aside
                    className={clsx(
                        'sticky top-0 z-40 hidden h-screen shrink-0 flex-col bg-[var(--dashboard-sidebar)] transition-all duration-300 ease-out lg:flex',
                        collapsed ? 'w-[74px]' : 'w-[252px]',
                    )}
                >
                    <div
                        className={clsx(
                            'relative flex h-16 items-center border-b border-[var(--dashboard-topbar-line)]',
                            collapsed
                                ? 'justify-center px-3'
                                : 'justify-between px-4',
                        )}
                        style={{ background: 'var(--dashboard-topbar)' }}
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            <div
                                className={clsx(
                                    'brand-gradient-bg dashboard-3d-icon flex size-9 shrink-0 items-center justify-center rounded-xl text-white',
                                    accentClassName,
                                )}
                            >
                                <Sparkles className="size-4" />
                            </div>
                            {!collapsed && (
                                <div className="min-w-0">
                                    <div className="dashboard-display truncate text-sm font-bold tracking-tight text-[var(--dashboard-topbar-foreground)]">
                                        {panelLabel}
                                    </div>
                                    <div className="truncate text-[11px] font-medium text-[var(--dashboard-topbar-muted)]">
                                        Campus Workspace
                                    </div>
                                </div>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setCollapsed((value) => !value)}
                            style={{ borderRadius: '9999px' }}
                            className={clsx(
                                'inline-flex size-7 shrink-0 items-center justify-center rounded-full border transition',
                                collapsed
                                    ? 'absolute top-1/2 -right-3.5 z-40 -translate-y-1/2 border-[var(--dashboard-line)] bg-[var(--dashboard-card)] text-[var(--dashboard-muted)] shadow-md hover:bg-[var(--dashboard-chip)] hover:text-[var(--dashboard-heading)]'
                                    : 'border-[var(--dashboard-topbar-line)] bg-[var(--dashboard-topbar-chip)] text-[var(--dashboard-topbar-foreground)] hover:opacity-90',
                            )}
                            aria-label={
                                collapsed ? 'Open sidebar' : 'Collapse sidebar'
                            }
                        >
                            {collapsed ? (
                                <ChevronRight className="size-3.5" />
                            ) : (
                                <ChevronLeft className="size-3.5" />
                            )}
                        </button>
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col border-r border-[var(--dashboard-line)]">
                        <nav className="dashboard-sidebar-nav min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4">
                            {!collapsed && (
                                <div className="px-3 pb-2 text-[10px] font-bold tracking-[0.16em] text-[var(--dashboard-muted)] uppercase">
                                    Menu
                                </div>
                            )}
                            {visibleNavLinks.map((link) => renderNavItem(link))}
                        </nav>

                        {!collapsed && user && (
                            <div className="border-t border-[var(--dashboard-line)] p-3">
                                <div className="flex items-center gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-2.5">
                                    <Avatar className="size-9 shrink-0">
                                        <AvatarImage
                                            src={user.avatar}
                                            alt={user.name}
                                        />
                                        <AvatarFallback className="bg-[var(--dashboard-brand-soft)] text-xs font-semibold text-[var(--dashboard-accent-start)]">
                                            {getInitials(user.name ?? 'U')}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate text-xs font-semibold text-[var(--dashboard-heading)]">
                                            {user.name}
                                        </div>
                                        <div className="truncate text-[11px] text-[var(--dashboard-muted)]">
                                            {user.email}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header
                        className="sticky top-0 z-30 border-b border-[var(--dashboard-topbar-line)] text-[var(--dashboard-topbar-foreground)] backdrop-blur-xl"
                        style={{ background: 'var(--dashboard-topbar)' }}
                    >
                        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                            <div className="flex min-w-0 items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setMobileNavOpen((value) => !value)
                                    }
                                    className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--dashboard-topbar-line)] bg-[var(--dashboard-topbar-chip)] text-[var(--dashboard-topbar-foreground)] transition hover:opacity-90 lg:hidden"
                                    aria-label={
                                        mobileNavOpen
                                            ? 'Close sidebar menu'
                                            : 'Open sidebar menu'
                                    }
                                >
                                    {mobileNavOpen ? (
                                        <X className="size-4" />
                                    ) : (
                                        <Menu className="size-4" />
                                    )}
                                </button>

                                <div className="hidden items-center gap-2 text-sm md:flex">
                                    <span className="font-medium text-[var(--dashboard-topbar-muted)]">
                                        {panelLabel}
                                    </span>
                                    <ChevronRight className="size-3.5 text-[var(--dashboard-topbar-muted)]" />
                                    <span className="font-semibold text-[var(--dashboard-topbar-foreground)]">
                                        {currentSection}
                                    </span>
                                </div>

                                <div className="min-w-0 md:hidden">
                                    <div className="truncate text-[10px] font-semibold tracking-[0.18em] text-[var(--dashboard-topbar-muted)] uppercase">
                                        {panelLabel}
                                    </div>
                                    <div className="truncate text-sm font-semibold text-[var(--dashboard-topbar-foreground)]">
                                        {currentSection}
                                    </div>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setSearchOpen(true)}
                                    style={{ borderRadius: '9999px' }}
                                    className="hidden h-9 min-w-[220px] items-center justify-between gap-3 overflow-hidden rounded-full border border-[var(--dashboard-topbar-line)] bg-[var(--dashboard-topbar-chip)] px-3.5 text-xs text-[var(--dashboard-topbar-muted)] transition hover:text-[var(--dashboard-topbar-foreground)] md:inline-flex"
                                >
                                    <span className="flex items-center gap-2">
                                        <Search className="size-3.5" />
                                        <span>Search...</span>
                                    </span>
                                    <kbd
                                        style={{ borderRadius: '9999px' }}
                                        className="inline-flex items-center gap-0.5 rounded-full border border-[var(--dashboard-topbar-line)] bg-[var(--dashboard-topbar-chip)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--dashboard-topbar-foreground)]"
                                    >
                                        <Command className="size-2.5" />K
                                    </kbd>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSearchOpen(true)}
                                    style={{ borderRadius: '9999px' }}
                                    className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--dashboard-topbar-line)] bg-[var(--dashboard-topbar-chip)] text-[var(--dashboard-topbar-foreground)] transition hover:opacity-90 md:hidden"
                                    aria-label="Quick search"
                                >
                                    <Search className="size-4" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowNotifications((value) => !value)
                                    }
                                    style={{ borderRadius: '9999px' }}
                                    className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--dashboard-topbar-line)] bg-[var(--dashboard-topbar-chip)] text-[var(--dashboard-topbar-foreground)] transition hover:opacity-90"
                                    aria-label="Open notifications"
                                >
                                    <Bell className="size-4" />
                                    {unreadNotificationsCount > 0 && (
                                        <span className="dashboard-mono absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[var(--dashboard-accent-start)] text-[9px] font-bold text-white ring-2 ring-[var(--dashboard-topbar)]">
                                            {unreadNotificationsCount}
                                        </span>
                                    )}
                                </button>

                                <div
                                    className="inline-flex items-center gap-1 overflow-hidden rounded-full border border-[var(--dashboard-topbar-line)] bg-[var(--dashboard-topbar-chip)] p-1"
                                    style={{ borderRadius: '9999px' }}
                                    role="group"
                                    aria-label="Theme mode switch"
                                >
                                    {appearanceOptions.map(
                                        ({ label, value, icon: Icon }) => {
                                            const active =
                                                resolvedAppearance === value;

                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    onClick={() =>
                                                        updateAppearance(value)
                                                    }
                                                    title={`${label} mode`}
                                                    aria-label={`${label} mode`}
                                                    aria-pressed={active}
                                                    style={{
                                                        borderRadius: '9999px',
                                                    }}
                                                    className={clsx(
                                                        'inline-flex size-7 items-center justify-center rounded-full border-0 transition-all duration-200',
                                                        active
                                                            ? 'brand-gradient-bg dashboard-3d-icon text-white'
                                                            : 'bg-transparent text-[var(--dashboard-topbar-muted)] hover:bg-black/10 hover:text-[var(--dashboard-topbar-foreground)] dark:hover:bg-white/15',
                                                    )}
                                                >
                                                    <Icon className="size-3.5" />
                                                </button>
                                            );
                                        },
                                    )}
                                </div>

                                {user && (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button
                                                type="button"
                                                style={{
                                                    borderRadius: '9999px',
                                                }}
                                                className="inline-flex items-center gap-2 overflow-hidden rounded-full border border-[var(--dashboard-topbar-line)] bg-[var(--dashboard-topbar-chip)] p-1 pr-3 text-[var(--dashboard-topbar-foreground)] transition hover:opacity-90"
                                                aria-label="Open profile menu"
                                            >
                                                <Avatar className="size-7 ring-1 ring-[var(--dashboard-topbar-line)]">
                                                    <AvatarImage
                                                        src={user.avatar}
                                                        alt={user.name}
                                                    />
                                                    <AvatarFallback className="bg-[var(--dashboard-brand-soft)] text-[11px] font-semibold text-[var(--dashboard-topbar-foreground)]">
                                                        {getInitials(
                                                            user.name ?? 'U',
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="hidden max-w-[115px] truncate text-xs font-semibold text-[var(--dashboard-topbar-foreground)] sm:inline">
                                                    {user.name?.split(' ')[0]}
                                                </span>
                                                <ChevronDown className="hidden size-3.5 text-[var(--dashboard-topbar-muted)] sm:inline" />
                                            </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            sideOffset={10}
                                            className="w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                                        >
                                            {/* School Profile Header */}
                                            <DropdownMenuLabel className="p-0 font-normal">
                                                <div
                                                    className="px-4 py-4"
                                                    style={{
                                                        backgroundColor:
                                                            '#000000',
                                                        color: '#ffffff',
                                                    }}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="size-11 shrink-0 ring-2 ring-white/30">
                                                            <AvatarImage
                                                                src={
                                                                    user.avatar
                                                                }
                                                                alt={user.name}
                                                            />
                                                            <AvatarFallback className="bg-white/20 text-xs font-bold text-white">
                                                                {getInitials(
                                                                    user.name ??
                                                                        'U',
                                                                )}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="min-w-0 flex-1">
                                                            <div className="truncate text-sm font-bold text-white">
                                                                {user.name}
                                                            </div>
                                                            <div className="truncate text-[11px] text-slate-300">
                                                                {user.email}
                                                            </div>
                                                            <span className="mt-1.5 inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
                                                                {panelLabel}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </DropdownMenuLabel>

                                            {/* Account & School Shortcuts */}
                                            <div className="space-y-0.5 p-2">
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={editProfile()}
                                                        className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold !text-slate-800 no-underline transition hover:bg-slate-100 hover:!text-black dark:!text-slate-100 dark:hover:bg-slate-900 dark:hover:!text-white"
                                                        prefetch
                                                    >
                                                        <UserCircle2 className="size-4 text-slate-600 dark:text-slate-300" />
                                                        My Profile
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={editProfile()}
                                                        className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold !text-slate-800 no-underline transition hover:bg-slate-100 hover:!text-black dark:!text-slate-100 dark:hover:bg-slate-900 dark:hover:!text-white"
                                                    >
                                                        <PencilLine className="size-4 text-slate-600 dark:text-slate-300" />
                                                        Account Settings
                                                    </Link>
                                                </DropdownMenuItem>

                                                {userPermissions.includes(
                                                    'tenant.website-settings.manage',
                                                ) && (
                                                    <>
                                                        <DropdownMenuSeparator className="my-1.5 bg-slate-100 dark:bg-slate-800" />
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href="/website-settings"
                                                                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold !text-slate-800 no-underline transition hover:bg-slate-100 hover:!text-black dark:!text-slate-100 dark:hover:bg-slate-900 dark:hover:!text-white"
                                                            >
                                                                <Settings2 className="size-4 text-slate-600 dark:text-slate-300" />
                                                                School Website
                                                                Settings
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href="/website-theme"
                                                                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold !text-slate-800 no-underline transition hover:bg-slate-100 hover:!text-black dark:!text-slate-100 dark:hover:bg-slate-900 dark:hover:!text-white"
                                                            >
                                                                <Palette className="size-4 text-slate-600 dark:text-slate-300" />
                                                                Website Theme
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <a
                                                                href="/"
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold !text-slate-800 no-underline transition hover:bg-slate-100 hover:!text-black dark:!text-slate-100 dark:hover:bg-slate-900 dark:hover:!text-white"
                                                            >
                                                                <span className="flex items-center gap-2.5">
                                                                    <ExternalLink className="size-4 text-slate-600 dark:text-slate-300" />
                                                                    View Live
                                                                    School
                                                                    Website
                                                                </span>
                                                            </a>
                                                        </DropdownMenuItem>
                                                    </>
                                                )}
                                            </div>

                                            {/* Logout */}
                                            <div className="border-t border-slate-100 p-2 dark:border-slate-800">
                                                <DropdownMenuItem asChild>
                                                    <button
                                                        type="button"
                                                        onClick={handleLogout}
                                                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold !text-rose-600 transition hover:bg-rose-50 dark:!text-rose-400 dark:hover:bg-rose-950/40"
                                                    >
                                                        <LogOut className="size-4" />
                                                        Logout
                                                    </button>
                                                </DropdownMenuItem>
                                            </div>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                )}
                            </div>
                        </div>
                    </header>

                    <main className="mx-auto w-full max-w-[1600px] min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
                        {showHeaderBanner && (
                            <div className="dashboard-animate-in dashboard-3d-card relative mb-6 overflow-hidden rounded-2xl px-5 py-5 sm:px-6">
                                <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[var(--dashboard-brand-soft)] blur-3xl" />
                                <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="min-w-0">
                                        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-[var(--dashboard-muted)] uppercase">
                                            <Sparkles className="size-3 text-[var(--dashboard-accent-start)]" />
                                            {panelLabel}
                                        </div>
                                        <h1 className="dashboard-display mt-2.5 text-xl font-semibold tracking-tight text-[var(--dashboard-heading)] sm:text-2xl">
                                            {title}
                                        </h1>
                                        <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                                            {subtitle}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-3.5 py-2.5">
                                            <div className="text-[10px] font-semibold tracking-[0.16em] text-[var(--dashboard-muted)] uppercase">
                                                Section
                                            </div>
                                            <div className="mt-0.5 text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {currentSection}
                                            </div>
                                        </div>
                                        {user?.name && (
                                            <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-3.5 py-2.5">
                                                <div className="text-[10px] font-semibold tracking-[0.16em] text-[var(--dashboard-muted)] uppercase">
                                                    Signed in
                                                </div>
                                                <div className="mt-0.5 max-w-[160px] truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    {user.name}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {children}
                    </main>

                    <footer
                        className="border-t border-[var(--dashboard-topbar-line)] px-4 py-3.5 text-xs text-[var(--dashboard-topbar-muted)] sm:px-6 lg:px-8"
                        style={{ background: 'var(--dashboard-topbar)' }}
                    >
                        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-2 sm:flex-row">
                            <span>
                                © {new Date().getFullYear()} {panelLabel} ·
                                Unified School Management
                            </span>
                            <span className="dashboard-mono text-[11px] text-[var(--dashboard-topbar-foreground)]">
                                {currentSection}
                            </span>
                        </div>
                    </footer>
                </div>
            </div>

            <FlashToast />

            <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
                <DialogContent className="overflow-hidden rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-0 shadow-2xl sm:max-w-lg">
                    <DialogHeader className="sr-only">
                        <DialogTitle>Quick Navigation</DialogTitle>
                        <DialogDescription>
                            Search and jump to any available section.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex items-center gap-3 border-b border-[var(--dashboard-line)] px-4 py-3.5">
                        <Search className="size-4 text-[var(--dashboard-muted)]" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Jump to a section (e.g. Students, Attendance, Fees)..."
                            autoFocus
                            className="w-full bg-transparent text-sm text-[var(--dashboard-heading)] placeholder:text-[var(--dashboard-muted)] focus:outline-none"
                        />
                    </div>
                    <div className="max-h-72 overflow-y-auto p-2">
                        {filteredSearchLinks.length === 0 ? (
                            <div className="px-3 py-8 text-center text-sm text-[var(--dashboard-muted)]">
                                No matching sections found.
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {filteredSearchLinks.map((link) => {
                                    const linkKey = toUrl(link.href);
                                    const active = isNavLinkActive(
                                        link,
                                        currentPath,
                                    );

                                    return (
                                        <Link
                                            key={linkKey}
                                            href={link.href}
                                            onClick={() => {
                                                setCurrentPath(
                                                    resolvePath(linkKey),
                                                );
                                                setSearchOpen(false);
                                                setSearchQuery('');
                                            }}
                                            className={clsx(
                                                'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition',
                                                active
                                                    ? 'bg-[var(--dashboard-chip)] font-semibold text-[var(--dashboard-heading)]'
                                                    : 'text-[var(--dashboard-sidebar-foreground)] hover:bg-[var(--dashboard-chip)]/70',
                                            )}
                                        >
                                            <span className="flex items-center gap-3">
                                                <link.icon className="size-4 text-[var(--dashboard-muted)]" />
                                                <span>{link.label}</span>
                                            </span>
                                            <ChevronRight className="size-4 text-[var(--dashboard-muted)]" />
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
                <SheetContent
                    side="left"
                    className="flex h-full w-[86vw] max-w-[330px] flex-col overflow-hidden border-r border-[var(--dashboard-line)] bg-[var(--dashboard-sidebar)] p-0 text-[var(--dashboard-heading)]"
                >
                    <SheetHeader
                        className="shrink-0 border-b border-[var(--dashboard-topbar-line)] px-5 py-4 text-left"
                        style={{ background: 'var(--dashboard-topbar)' }}
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className={clsx(
                                    'flex size-9 items-center justify-center rounded-xl text-white',
                                    accentClassName,
                                )}
                            >
                                <Sparkles className="size-4" />
                            </div>
                            <div>
                                <SheetTitle className="dashboard-display text-base font-semibold text-[var(--dashboard-topbar-foreground)]">
                                    {panelLabel}
                                </SheetTitle>
                                <SheetDescription className="text-xs text-[var(--dashboard-topbar-muted)]">
                                    Navigate your workspace
                                </SheetDescription>
                            </div>
                        </div>
                    </SheetHeader>

                    <div className="flex-1 overflow-y-auto px-3 py-4 pb-8">
                        <nav className="dashboard-sidebar-nav space-y-1">
                            {visibleNavLinks.map((link) =>
                                renderNavItem(link, true),
                            )}
                        </nav>
                    </div>
                </SheetContent>
            </Sheet>

            <Sheet open={showNotifications} onOpenChange={setShowNotifications}>
                <SheetContent
                    side="right"
                    className="flex h-full w-[92vw] max-w-[400px] flex-col overflow-hidden border-l border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 [&>button]:top-4 [&>button]:right-4 [&>button]:rounded-full [&>button]:border [&>button]:border-white/20 [&>button]:bg-white/10 [&>button]:p-1.5 [&>button]:text-white [&>button]:opacity-100 [&>button]:hover:bg-white/20"
                >
                    <SheetHeader
                        className="shrink-0 px-5 py-4 text-left"
                        style={{
                            backgroundColor: '#000000',
                            color: '#ffffff',
                        }}
                    >
                        <div className="flex items-center gap-2.5 pr-8">
                            <span className="inline-flex size-8 items-center justify-center rounded-full bg-white/15 text-white">
                                <Bell className="size-4" />
                            </span>
                            <div>
                                <div className="flex items-center gap-2">
                                    <SheetTitle className="dashboard-display text-base font-bold text-white">
                                        Notifications
                                    </SheetTitle>
                                    <span className="inline-flex items-center rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white">
                                        {unreadNotificationsCount > 0
                                            ? `${unreadNotificationsCount} new`
                                            : 'All read'}
                                    </span>
                                </div>
                                <SheetDescription className="mt-0.5 text-xs text-slate-300">
                                    Recent updates and workspace activity.
                                </SheetDescription>
                            </div>
                        </div>
                    </SheetHeader>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
                        <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Activity Feed
                        </span>
                        {unreadNotificationsCount > 0 ? (
                            <button
                                type="button"
                                onClick={() =>
                                    setReadNotifications(
                                        notificationItems.map((i) => i.tag),
                                    )
                                }
                                style={{ borderRadius: '9999px' }}
                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-black hover:bg-black hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                                <CheckCheck className="size-3" />
                                Mark all read
                            </button>
                        ) : (
                            <span className="text-[11px] font-medium text-emerald-600">
                                All caught up
                            </span>
                        )}
                    </div>

                    {/* Notification Cards */}
                    <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
                        {notificationItems.map((item) => {
                            const isRead = readNotifications.includes(item.tag);
                            const Icon =
                                item.tone === 'emerald'
                                    ? CheckCircle2
                                    : item.tone === 'amber'
                                      ? Clock3
                                      : ShieldCheck;
                            const iconToneClass =
                                item.tone === 'emerald'
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                    : item.tone === 'amber'
                                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                      : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400';
                            const badgeToneClass =
                                item.tone === 'emerald'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300'
                                    : item.tone === 'amber'
                                      ? 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300'
                                      : 'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/50 dark:text-indigo-300';

                            return (
                                <button
                                    key={item.tag}
                                    type="button"
                                    onClick={() => {
                                        if (!isRead) {
                                            setReadNotifications((prev) => [
                                                ...prev,
                                                item.tag,
                                            ]);
                                        }
                                    }}
                                    className={clsx(
                                        'flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition',
                                        isRead
                                            ? 'border-slate-200/70 bg-white opacity-75 hover:opacity-100 dark:border-slate-800 dark:bg-slate-900/40'
                                            : 'border-slate-200 bg-slate-50/80 shadow-2xs hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/80',
                                    )}
                                >
                                    <span
                                        className={clsx(
                                            'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full',
                                            iconToneClass,
                                        )}
                                    >
                                        <Icon className="size-4" />
                                    </span>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1.5">
                                                <span
                                                    className={clsx(
                                                        'rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase',
                                                        badgeToneClass,
                                                    )}
                                                >
                                                    {item.tag}
                                                </span>
                                                {!isRead && (
                                                    <span className="size-2 rounded-full bg-indigo-600" />
                                                )}
                                            </div>
                                            <span className="text-[11px] font-medium text-slate-400">
                                                {item.time}
                                            </span>
                                        </div>

                                        <div className="mt-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                                            {item.title}
                                        </div>
                                        <p className="mt-0.5 mb-0 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                            {item.text}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/50">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                            <span className="size-2 rounded-full bg-emerald-500" />
                            All services operational
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowNotifications(false)}
                            style={{ borderRadius: '9999px' }}
                            className="inline-flex items-center rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
                        >
                            Done
                        </button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
