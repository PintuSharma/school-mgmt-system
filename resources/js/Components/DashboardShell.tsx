import type { InertiaLinkProps } from '@inertiajs/react';
import { Link, router, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import {
    Bell,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Command,
    Eye,
    LogOut,
    Menu,
    Moon,
    Palette,
    PencilLine,
    Search,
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

    const [brandTheme, setBrandTheme] = React.useState<
        'sunrise' | 'stripe' | 'emerald' | 'linear'
    >(() => {
        if (typeof window === 'undefined') {
            return 'sunrise';
        }

        const saved = window.localStorage.getItem('dashboard_brand_theme');

        if (
            saved === 'sunrise' ||
            saved === 'stripe' ||
            saved === 'emerald' ||
            saved === 'linear'
        ) {
            return saved;
        }

        return 'sunrise';
    });

    const brandThemeOptions = [
        {
            id: 'sunrise' as const,
            label: 'Sunrise',
            swatch: 'from-orange-500 to-rose-500',
        },
        {
            id: 'stripe' as const,
            label: 'Stripe Indigo',
            swatch: 'from-indigo-500 to-cyan-500',
        },
        {
            id: 'emerald' as const,
            label: 'Emerald Mint',
            swatch: 'from-emerald-500 to-teal-500',
        },
        {
            id: 'linear' as const,
            label: 'Linear Mono',
            swatch: 'from-zinc-700 to-indigo-500',
        },
    ];

    React.useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.setAttribute(
                'data-brand-theme',
                brandTheme,
            );
            window.localStorage.setItem('dashboard_brand_theme', brandTheme);
        }
    }, [brandTheme]);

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

    const notificationItems = [
        {
            tag: 'Sync',
            text: 'Dashboard metrics and daily records are up to date.',
            time: 'Just now',
        },
        {
            tag: 'Review',
            text: 'Check pending approvals and daily follow-up queues.',
            time: 'Today',
        },
        {
            tag: 'System',
            text: 'All portal services and notifications are running smoothly.',
            time: 'Active',
        },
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
                            'group flex w-full items-center rounded-xl px-3 py-2 text-left text-[13.5px] transition-all duration-200',
                            !isMobile && collapsed ? 'justify-center' : 'gap-3',
                            level > 0 && !collapsed && 'pl-6',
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
                                'flex size-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200',
                                isActive
                                    ? clsx(
                                          activeItemIconClassName,
                                          'text-white shadow-sm',
                                      )
                                    : 'bg-[var(--dashboard-chip)] text-[var(--dashboard-muted)] group-hover:text-[var(--dashboard-heading)]',
                            )}
                        >
                            <link.icon className="size-4" />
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
                        <div className="ml-4 space-y-1 border-l border-[var(--dashboard-line)] pl-3">
                            {link.children?.map((child) =>
                                renderNavItem(child, isMobile, level + 1),
                            )}
                        </div>
                    )}
                </div>
            );
        }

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
                    'group relative flex items-center rounded-xl px-3 py-2 text-[13.5px] transition-all duration-200',
                    !isMobile && collapsed ? 'justify-center' : 'gap-3',
                    isActive
                        ? clsx(
                              activeItemClassName,
                              activeItemTextClassName,
                              'font-semibold ring-1 ring-[var(--dashboard-line)]',
                          )
                        : 'font-medium text-[var(--dashboard-sidebar-foreground)] hover:bg-[var(--dashboard-chip)]/80 hover:text-[var(--dashboard-heading)]',
                )}
                title={!isMobile && collapsed ? link.label : undefined}
            >
                <span
                    className={clsx(
                        'flex size-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200',
                        isActive
                            ? clsx(
                                  activeItemIconClassName,
                                  'text-white shadow-sm',
                              )
                            : 'bg-[var(--dashboard-chip)] text-[var(--dashboard-muted)] group-hover:text-[var(--dashboard-heading)]',
                    )}
                >
                    <link.icon className="size-4" />
                </span>
                {(isMobile || !collapsed) && (
                    <span className="min-w-0 flex-1 truncate">
                        {link.label}
                    </span>
                )}
                {isActive && (isMobile || !collapsed) && (
                    <span className="size-1.5 shrink-0 rounded-full bg-gradient-to-r from-[var(--dashboard-accent-start)] to-[var(--dashboard-accent-mid)]" />
                )}
            </Link>
        );
    };

    return (
        <div
            data-brand-theme={brandTheme}
            className="dashboard-shell-root min-h-screen bg-[radial-gradient(ellipse_80%_45%_at_12%_-8%,var(--dashboard-brand-soft),transparent_55%),linear-gradient(180deg,var(--dashboard-page)_0%,var(--dashboard-page)_100%)] text-foreground"
        >
            <div className="flex min-h-screen">
                <aside
                    className={clsx(
                        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[var(--dashboard-line)] bg-[var(--dashboard-sidebar)] transition-all duration-300 ease-out lg:flex',
                        collapsed ? 'w-[78px]' : 'w-[264px]',
                    )}
                >
                    <div className="flex h-16 items-center justify-between border-b border-[var(--dashboard-line)] px-4">
                        <div className="flex min-w-0 items-center gap-3">
                            <div
                                className={clsx(
                                    'brand-gradient-bg flex size-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm',
                                    accentClassName,
                                )}
                            >
                                <Sparkles className="size-4" />
                            </div>
                            {!collapsed && (
                                <div className="min-w-0">
                                    <div className="dashboard-display truncate text-sm font-semibold tracking-tight text-[var(--dashboard-heading)]">
                                        {panelLabel}
                                    </div>
                                    <div className="truncate text-[11px] font-medium text-[var(--dashboard-muted)]">
                                        Campus Workspace
                                    </div>
                                </div>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setCollapsed((value) => !value)}
                            className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] text-[var(--dashboard-muted)] transition hover:bg-[var(--dashboard-chip)] hover:text-[var(--dashboard-heading)]"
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

                    <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4">
                        {visibleNavLinks.map((link) => renderNavItem(link))}
                    </nav>

                    {!collapsed && user && (
                        <div className="border-t border-[var(--dashboard-line)] p-3">
                            <div className="flex items-center gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-2.5 shadow-xs">
                                <Avatar className="size-9 shrink-0">
                                    <AvatarImage
                                        src={user.avatar}
                                        alt={user.name}
                                    />
                                    <AvatarFallback className="bg-gradient-to-br from-orange-500/15 to-rose-500/15 text-xs font-semibold text-[var(--dashboard-heading)]">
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
                </aside>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header
                        className="sticky top-0 z-30 border-b border-[var(--dashboard-line)] backdrop-blur-xl"
                        style={{ background: 'var(--dashboard-topbar)' }}
                    >
                        <div className="h-[2px] w-full bg-gradient-to-r from-[var(--dashboard-accent-start)] via-[var(--dashboard-accent-mid)] to-[var(--dashboard-accent-end)] opacity-80" />
                        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                            <div className="flex min-w-0 items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setMobileNavOpen((value) => !value)
                                    }
                                    className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)] lg:hidden"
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
                                    <span className="font-medium text-[var(--dashboard-muted)]">
                                        {panelLabel}
                                    </span>
                                    <ChevronRight className="size-3.5 text-[var(--dashboard-muted)]/60" />
                                    <span className="font-semibold text-[var(--dashboard-heading)]">
                                        {currentSection}
                                    </span>
                                </div>

                                <div className="min-w-0 md:hidden">
                                    <div className="truncate text-[10px] font-semibold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                        {panelLabel}
                                    </div>
                                    <div className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                        {currentSection}
                                    </div>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setSearchOpen(true)}
                                    className="hidden h-9 min-w-[220px] items-center justify-between gap-3 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)]/90 px-3 text-xs text-[var(--dashboard-muted)] transition hover:border-[var(--dashboard-muted)]/40 hover:text-[var(--dashboard-heading)] md:inline-flex"
                                >
                                    <span className="flex items-center gap-2">
                                        <Search className="size-3.5" />
                                        <span>Quick jump...</span>
                                    </span>
                                    <kbd className="inline-flex items-center gap-0.5 rounded-md border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--dashboard-muted)]">
                                        <Command className="size-2.5" />K
                                    </kbd>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSearchOpen(true)}
                                    className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)] md:hidden"
                                    aria-label="Quick search"
                                >
                                    <Search className="size-4" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowNotifications((value) => !value)
                                    }
                                    className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]"
                                    aria-label="Open notifications"
                                >
                                    <Bell className="size-4" />
                                    <span className="absolute top-2 right-2 size-1.5 rounded-full bg-orange-500 ring-2 ring-[var(--dashboard-card)]" />
                                </button>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button
                                            type="button"
                                            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 text-xs font-medium text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]"
                                            aria-label="Select brand theme"
                                        >
                                            <Palette className="size-3.5 text-[var(--dashboard-accent-start)]" />
                                            <span className="hidden xl:inline">
                                                {
                                                    brandThemeOptions.find(
                                                        (t) =>
                                                            t.id === brandTheme,
                                                    )?.label
                                                }
                                            </span>
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="w-48 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-1.5 shadow-xl"
                                    >
                                        <DropdownMenuLabel className="px-2 py-1.5 text-xs font-semibold text-[var(--dashboard-muted)]">
                                            Brand Theme
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {brandThemeOptions.map((theme) => (
                                            <DropdownMenuItem
                                                key={theme.id}
                                                className={clsx(
                                                    'flex cursor-pointer items-center justify-between rounded-lg text-sm text-[var(--dashboard-heading)]',
                                                    brandTheme === theme.id &&
                                                        'bg-[var(--dashboard-chip)] font-semibold',
                                                )}
                                                onClick={() =>
                                                    setBrandTheme(theme.id)
                                                }
                                            >
                                                <span className="flex items-center gap-2.5">
                                                    <span
                                                        className={`size-3.5 rounded-full bg-gradient-to-br ${theme.swatch}`}
                                                    />
                                                    {theme.label}
                                                </span>
                                                {brandTheme === theme.id && (
                                                    <Check className="size-3.5 text-[var(--dashboard-accent-start)]" />
                                                )}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                <div
                                    className="hidden items-center gap-0.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/75 p-0.5 sm:inline-flex"
                                    role="group"
                                    aria-label="Display mode"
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
                                                    className={clsx(
                                                        'inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-all duration-150',
                                                        active
                                                            ? 'bg-[var(--dashboard-card)] text-[var(--dashboard-heading)] shadow-xs ring-1 ring-[var(--dashboard-line)]'
                                                            : 'text-[var(--dashboard-muted)] hover:text-[var(--dashboard-heading)]',
                                                    )}
                                                >
                                                    <Icon className="size-3.5" />
                                                    <span className="hidden xl:inline">
                                                        {label}
                                                    </span>
                                                </button>
                                            );
                                        },
                                    )}
                                </div>

                                <div className="sm:hidden">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button
                                                type="button"
                                                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]"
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
                                            className="w-44 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-1.5 shadow-xl"
                                        >
                                            <DropdownMenuLabel className="px-2 py-1.5 text-xs font-semibold text-[var(--dashboard-muted)]">
                                                Mode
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
                                                            'cursor-pointer rounded-lg text-sm text-[var(--dashboard-heading)]',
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
                                </div>

                                {user && (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button
                                                type="button"
                                                className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-0.5 pr-2.5 transition hover:bg-[var(--dashboard-chip)]"
                                                aria-label="Open profile menu"
                                            >
                                                <Avatar className="size-8">
                                                    <AvatarImage
                                                        src={user.avatar}
                                                        alt={user.name}
                                                    />
                                                    <AvatarFallback className="bg-gradient-to-br from-orange-500/20 to-rose-500/20 text-xs font-semibold text-[var(--dashboard-heading)]">
                                                        {getInitials(
                                                            user.name ?? 'U',
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="hidden max-w-[110px] truncate text-xs font-medium text-[var(--dashboard-heading)] sm:inline">
                                                    {user.name?.split(' ')[0]}
                                                </span>
                                                <ChevronDown className="hidden size-3.5 text-[var(--dashboard-muted)] sm:inline" />
                                            </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="w-64 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-1.5 shadow-xl"
                                        >
                                            <DropdownMenuLabel className="px-2.5 py-2.5">
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="size-10">
                                                        <AvatarImage
                                                            src={user.avatar}
                                                            alt={user.name}
                                                        />
                                                        <AvatarFallback className="bg-gradient-to-br from-orange-500/20 to-rose-500/20 text-xs font-semibold text-[var(--dashboard-heading)]">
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
                                                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-[var(--dashboard-heading)]"
                                                    prefetch
                                                >
                                                    <UserCircle2 className="mr-2 size-4" />
                                                    Show Profile
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href={editProfile()}
                                                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-[var(--dashboard-heading)]"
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
                                                    className="w-full cursor-pointer rounded-lg px-2.5 py-2 text-left text-sm text-rose-600 dark:text-rose-400"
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
                    </header>

                    <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
                        {showHeaderBanner && (
                            <div className="dashboard-animate-in relative mb-6 overflow-hidden rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-5 py-5 shadow-[var(--dashboard-shadow)] sm:px-6">
                                <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-gradient-to-br from-orange-400/15 via-rose-400/10 to-indigo-400/10 blur-3xl" />
                                <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="min-w-0">
                                        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-[var(--dashboard-muted)] uppercase">
                                            <Sparkles className="size-3 text-orange-500" />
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
                    <SheetHeader className="shrink-0 border-b border-[var(--dashboard-line)] px-5 py-4 text-left">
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
                                <SheetTitle className="dashboard-display text-base font-semibold text-[var(--dashboard-heading)]">
                                    {panelLabel}
                                </SheetTitle>
                                <SheetDescription className="text-xs text-[var(--dashboard-muted)]">
                                    Navigate your workspace
                                </SheetDescription>
                            </div>
                        </div>
                    </SheetHeader>

                    <div className="flex-1 overflow-y-auto px-3 py-4 pb-8">
                        <nav className="space-y-1">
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
                    className="flex h-full w-[92vw] max-w-[400px] flex-col overflow-hidden border-l border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-0 text-[var(--dashboard-heading)]"
                >
                    <SheetHeader className="shrink-0 border-b border-[var(--dashboard-line)] px-5 py-4 text-left">
                        <SheetTitle className="dashboard-display text-base font-semibold text-[var(--dashboard-heading)]">
                            Notifications
                        </SheetTitle>
                        <SheetDescription className="text-xs text-[var(--dashboard-muted)]">
                            Recent updates and workspace activity.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="flex-1 space-y-3 overflow-y-auto p-5">
                        {notificationItems.map((item) => (
                            <div
                                key={item.tag}
                                className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-4 transition hover:bg-[var(--dashboard-chip)]"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-md bg-orange-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-orange-600 uppercase dark:text-orange-400">
                                        {item.tag}
                                    </span>
                                    <span className="text-[11px] text-[var(--dashboard-muted)]">
                                        {item.time}
                                    </span>
                                </div>
                                <div className="mt-2 text-sm leading-5 text-[var(--dashboard-heading)]">
                                    {item.text}
                                </div>
                            </div>
                        ))}
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
