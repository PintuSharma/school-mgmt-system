import { cn } from '@/lib/utils';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, GraduationCap, Menu, Phone } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useWebsiteLanguage } from '@/components/school/website-language';
import type {
    TenantThemeLayoutProps,
    TenantThemeNavigationProps,
} from '../types';

export type ThemeShellConfig = {
    pageClassName?: string;
    pageStyle?: React.CSSProperties;
    headerClassName?: string;
    brandMarkStyle?: React.CSSProperties;
    brandMarkClassName?: string;
    brandKickerClassName?: string;
    brandNameClassName?: string;
    mobileMenuButtonClassName?: string;
    navClassName?: string;
    navLinkClassName?: string;
    navLinkActiveClassName?: string;
    languageGroupClassName?: string;
    languageButtonClassName?: string;
    languageButtonActiveClassName?: string;
    portalButtonClassName?: string;
    portalButtonStyle?: React.CSSProperties;
    mobilePanelClassName?: string;
    mobilePanelLinkClassName?: string;
    mobilePortalLinkClassName?: string;
    eyebrowClassName?: string;
    eyebrowStyle?: React.CSSProperties;
    titleClassName?: string;
    introClassName?: string;
    primaryButtonClassName?: string;
    primaryButtonStyle?: React.CSSProperties;
    secondaryButtonClassName?: string;
    statCardClassName?: string;
    statLabelClassName?: string;
    statValueClassName?: string;
    heroInfoCardClassName?: string;
    heroInfoHeaderClassName?: string;
    heroInfoHeaderStyle?: React.CSSProperties;
    heroInfoTaglineClassName?: string;
    heroInfoTitleClassName?: string;
    heroInfoBodyClassName?: string;
    planBadgeClassName?: string;
    planBadgeStyle?: React.CSSProperties;
    announcementCardClassName?: string;
    announcementTitleClassName?: string;
    announcementItemClassName?: string;
    announcementIconClassName?: string;
    announcementIconStyle?: React.CSSProperties;
    contentSectionClassName?: string;
    ctaCardClassName?: string;
    ctaLeftClassName?: string;
    ctaLabelClassName?: string;
    ctaLabelStyle?: React.CSSProperties;
    ctaTitleClassName?: string;
    ctaBodyClassName?: string;
    ctaPrimaryButtonClassName?: string;
    ctaPrimaryButtonStyle?: React.CSSProperties;
    ctaSecondaryButtonClassName?: string;
    ctaRightClassName?: string;
    contactEyebrowClassName?: string;
    contactTitleClassName?: string;
    contactInfoInverted?: boolean;
    footerClassName?: string;
    footerNameClassName?: string;
    footerMetaClassName?: string;
    footerLinksClassName?: string;
    footerLinkClassName?: string;
};

export default function ThemeShell({
    children,
    authenticated,
    links,
    school,
    sections,
    page,
    eyebrow,
    title,
    intro,
    heroContent,
    config,
    Navigation = DefaultThemeNavigation,
}: TenantThemeLayoutProps & {
    config?: ThemeShellConfig;
    Navigation?: React.ComponentType<TenantThemeNavigationProps>;
}) {
    const [menuOpen, setMenuOpen] = React.useState(false);
    const { language, setLanguage } = useWebsiteLanguage();
    const contactHref =
        page.nav.find((item) => item.key === 'Contact')?.href ?? links.login;
    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;

    return (
        <div
            className={cn('min-h-screen text-slate-900', config?.pageClassName)}
            style={
                config?.pageStyle ?? {
                    backgroundImage: `radial-gradient(circle at top left, ${school.theme.accent}, transparent 22%), linear-gradient(180deg, #ffffff 0%, ${school.theme.surface} 58%, #ffffff 100%)`,
                }
            }
        >
            <Head title={`${page.name} | ${school.short_name}`} />

            <header
                className={cn(
                    'sticky top-0 z-40 border-b border-black/5 bg-white/85 backdrop-blur',
                    config?.headerClassName,
                )}
            >
                <div className="mx-auto max-w-7xl px-5 py-4">
                    <div className="flex items-center justify-between gap-4">
                        <Link
                            href={page.nav[0]?.href ?? '/'}
                            className="flex items-center gap-3"
                        >
                            <span
                                className={cn(
                                    'inline-flex size-12 items-center justify-center rounded-2xl text-white shadow-lg',
                                    config?.brandMarkClassName,
                                )}
                                style={
                                    config?.brandMarkStyle ?? {
                                        background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                    }
                                }
                            >
                                <GraduationCap className="size-5" />
                            </span>
                            <div>
                                <div
                                    className={cn(
                                        'text-xs font-semibold tracking-[0.24em] text-slate-500 uppercase',
                                        config?.brandKickerClassName,
                                    )}
                                >
                                    {school.short_name}
                                </div>
                                <div
                                    className={cn(
                                        'text-lg font-semibold',
                                        config?.brandNameClassName,
                                    )}
                                >
                                    {school.name}
                                </div>
                            </div>
                        </Link>

                        <button
                            type="button"
                            className={cn(
                                'inline-flex rounded-xl border p-2 md:hidden',
                                config?.mobileMenuButtonClassName,
                            )}
                            onClick={() => setMenuOpen((value) => !value)}
                        >
                            <Menu className="size-5" />
                        </button>

                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                        />
                    </div>

                    {menuOpen && (
                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                            mobile
                        />
                    )}
                </div>
            </header>

            <main>
                {heroContent ? (
                    <>
                        <section className="relative overflow-hidden">
                            {heroContent}
                        </section>
                        <section className="relative overflow-hidden">
                            <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[1.15fr_0.85fr]">
                                <div>
                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                        {sections.stats.map((item) => (
                                            <Card
                                                key={item.label}
                                                className={cn(
                                                    'rounded-[28px] border-white/70 bg-white/90 px-5 py-5 shadow-sm',
                                                    config?.statCardClassName,
                                                )}
                                            >
                                                <div
                                                    className={cn(
                                                        'text-xs tracking-[0.2em] text-slate-500 uppercase',
                                                        config?.statLabelClassName,
                                                    )}
                                                >
                                                    {item.label}
                                                </div>
                                                <div
                                                    className={cn(
                                                        'mt-2 text-3xl font-semibold',
                                                        config?.statValueClassName,
                                                    )}
                                                >
                                                    {item.value}
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                </div>

                                <Card
                                    className={cn(
                                        'overflow-hidden rounded-[32px] border-white/70 bg-white/92 p-0 shadow-xl',
                                        config?.heroInfoCardClassName,
                                    )}
                                >
                                    <div
                                        className={cn(
                                            'px-8 py-7 text-white',
                                            config?.heroInfoHeaderClassName,
                                        )}
                                        style={
                                            config?.heroInfoHeaderStyle ?? {
                                                background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                            }
                                        }
                                    >
                                        <div
                                            className={cn(
                                                'text-sm tracking-[0.24em] text-white/75 uppercase',
                                                config?.heroInfoTaglineClassName,
                                            )}
                                        >
                                            {school.slogan}
                                        </div>
                                        <div
                                            className={cn(
                                                'mt-3 text-2xl font-semibold',
                                                config?.heroInfoTitleClassName,
                                            )}
                                        >
                                            {school.hero_description}
                                        </div>
                                    </div>
                                    <div
                                        className={cn(
                                            'space-y-5 p-8',
                                            config?.heroInfoBodyClassName,
                                        )}
                                    >
                                        <InfoRow
                                            label="Location"
                                            value={school.location}
                                        />
                                        <InfoRow
                                            label="Established"
                                            value={school.established}
                                        />
                                        <InfoRow
                                            label="Principal"
                                            value={school.principal}
                                        />
                                        <InfoRow
                                            label="Domain"
                                            value={school.domain}
                                        />
                                        {school.plan_label && (
                                            <div
                                                className={cn(
                                                    'inline-flex rounded-full px-4 py-2 text-sm font-semibold',
                                                    config?.planBadgeClassName,
                                                )}
                                                style={
                                                    config?.planBadgeStyle ?? {
                                                        backgroundColor:
                                                            school.theme.accent,
                                                        color: school.theme.ink,
                                                    }
                                                }
                                            >
                                                Package: {school.plan_label}
                                            </div>
                                        )}
                                        <div
                                            className={cn(
                                                'rounded-[28px] border px-5 py-5',
                                                config?.announcementCardClassName,
                                            )}
                                            style={{
                                                backgroundColor:
                                                    school.theme.surface,
                                            }}
                                        >
                                            <div
                                                className={cn(
                                                    'text-sm font-semibold',
                                                    config?.announcementTitleClassName,
                                                )}
                                                style={{ color: school.theme.ink }}
                                            >
                                                Latest Announcements
                                            </div>
                                            <div className="mt-4 space-y-3">
                                                {sections.announcements.map(
                                                    (item) => (
                                                        <div
                                                            key={item}
                                                            className={cn(
                                                                'flex items-start gap-3 text-sm text-slate-700',
                                                                config?.announcementItemClassName,
                                                            )}
                                                        >
                                                            <span
                                                                className={cn(
                                                                    'mt-1 inline-flex size-6 items-center justify-center rounded-full text-white',
                                                                    config?.announcementIconClassName,
                                                                )}
                                                                style={
                                                                    config?.announcementIconStyle ??
                                                                    {
                                                                        backgroundColor:
                                                                            school
                                                                                .theme
                                                                                .primary,
                                                                    }
                                                                }
                                                            >
                                                                <ArrowRight className="size-3.5" />
                                                            </span>
                                                            <span>{item}</span>
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </section>
                    </>
                ) : (
                    <section className="relative overflow-hidden">
                        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.15fr_0.85fr] md:py-18">
                            <div>
                                <div
                                    className={cn(
                                        'inline-flex rounded-full border border-white/70 px-4 py-2 text-xs font-semibold tracking-[0.24em] uppercase',
                                        config?.eyebrowClassName,
                                    )}
                                    style={
                                        config?.eyebrowStyle ?? {
                                            backgroundColor: '#ffffffd6',
                                            color: school.theme.ink,
                                        }
                                    }
                                >
                                    {eyebrow ?? school.board}
                                </div>
                                <h1
                                    className={cn(
                                        'mt-6 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl',
                                        config?.titleClassName,
                                    )}
                                >
                                    {title}
                                </h1>
                                <p
                                    className={cn(
                                        'mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg',
                                        config?.introClassName,
                                    )}
                                >
                                    {intro}
                                </p>

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        size="lg"
                                        className={cn(
                                            'border-0 text-white',
                                            config?.primaryButtonClassName,
                                        )}
                                        style={
                                            config?.primaryButtonStyle ?? {
                                                background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                            }
                                        }
                                    >
                                        <Link
                                            href={
                                                authenticated
                                                    ? links.dashboard
                                                    : links.login
                                            }
                                        >
                                            {authenticated
                                                ? 'Open Dashboard'
                                                : 'Enter Portal'}
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="lg"
                                        className={cn(
                                            'bg-white/80',
                                            config?.secondaryButtonClassName,
                                        )}
                                    >
                                        <Link href={contactHref}>
                                            Contact School
                                        </Link>
                                    </Button>
                                </div>

                                <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    {sections.stats.map((item) => (
                                        <Card
                                            key={item.label}
                                            className={cn(
                                                'rounded-[28px] border-white/70 bg-white/90 px-5 py-5 shadow-sm',
                                                config?.statCardClassName,
                                            )}
                                        >
                                            <div
                                                className={cn(
                                                    'text-xs tracking-[0.2em] text-slate-500 uppercase',
                                                    config?.statLabelClassName,
                                                )}
                                            >
                                                {item.label}
                                            </div>
                                            <div
                                                className={cn(
                                                    'mt-2 text-3xl font-semibold',
                                                    config?.statValueClassName,
                                                )}
                                            >
                                                {item.value}
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            </div>

                            <Card
                                className={cn(
                                    'overflow-hidden rounded-[32px] border-white/70 bg-white/92 p-0 shadow-xl',
                                    config?.heroInfoCardClassName,
                                )}
                            >
                                <div
                                    className={cn(
                                        'px-8 py-7 text-white',
                                        config?.heroInfoHeaderClassName,
                                    )}
                                    style={
                                        config?.heroInfoHeaderStyle ?? {
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }
                                    }
                                >
                                    <div
                                        className={cn(
                                            'text-sm tracking-[0.24em] text-white/75 uppercase',
                                            config?.heroInfoTaglineClassName,
                                        )}
                                    >
                                        {school.slogan}
                                    </div>
                                    <div
                                        className={cn(
                                            'mt-3 text-2xl font-semibold',
                                            config?.heroInfoTitleClassName,
                                        )}
                                    >
                                        {school.hero_description}
                                    </div>
                                </div>
                                <div
                                    className={cn(
                                        'space-y-5 p-8',
                                        config?.heroInfoBodyClassName,
                                    )}
                                >
                                    <InfoRow
                                        label="Location"
                                        value={school.location}
                                    />
                                    <InfoRow
                                        label="Established"
                                        value={school.established}
                                    />
                                    <InfoRow
                                        label="Principal"
                                        value={school.principal}
                                    />
                                    <InfoRow
                                        label="Domain"
                                        value={school.domain}
                                    />
                                    {school.plan_label && (
                                        <div
                                            className={cn(
                                                'inline-flex rounded-full px-4 py-2 text-sm font-semibold',
                                                config?.planBadgeClassName,
                                            )}
                                            style={
                                                config?.planBadgeStyle ?? {
                                                    backgroundColor:
                                                        school.theme.accent,
                                                    color: school.theme.ink,
                                                }
                                            }
                                        >
                                            Package: {school.plan_label}
                                        </div>
                                    )}
                                    <div
                                        className={cn(
                                            'rounded-[28px] border px-5 py-5',
                                            config?.announcementCardClassName,
                                        )}
                                        style={{
                                            backgroundColor: school.theme.surface,
                                        }}
                                    >
                                        <div
                                            className={cn(
                                                'text-sm font-semibold',
                                                config?.announcementTitleClassName,
                                            )}
                                            style={{ color: school.theme.ink }}
                                        >
                                            Latest Announcements
                                        </div>
                                        <div className="mt-4 space-y-3">
                                            {sections.announcements.map(
                                                (item) => (
                                                    <div
                                                        key={item}
                                                        className={cn(
                                                            'flex items-start gap-3 text-sm text-slate-700',
                                                            config?.announcementItemClassName,
                                                        )}
                                                    >
                                                        <span
                                                            className={cn(
                                                                'mt-1 inline-flex size-6 items-center justify-center rounded-full text-white',
                                                                config?.announcementIconClassName,
                                                            )}
                                                            style={
                                                                config?.announcementIconStyle ??
                                                                {
                                                                    backgroundColor:
                                                                        school
                                                                            .theme
                                                                            .primary,
                                                                }
                                                            }
                                                        >
                                                            <ArrowRight className="size-3.5" />
                                                        </span>
                                                        <span>{item}</span>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </section>
                )}

                <section
                    className={cn(
                        'mx-auto max-w-7xl px-5 pb-14',
                        config?.contentSectionClassName,
                    )}
                >
                    {children}
                </section>

                <section className="mx-auto max-w-7xl px-5 pb-16">
                    <Card
                        className={cn(
                            'overflow-hidden rounded-[34px] border-0 p-0 shadow-xl',
                            config?.ctaCardClassName,
                        )}
                    >
                        <div className="grid md:grid-cols-[1.1fr_0.9fr]">
                            <div
                                className={cn(
                                    'bg-white px-8 py-10',
                                    config?.ctaLeftClassName,
                                )}
                            >
                                <div
                                    className={cn(
                                        'text-sm font-semibold tracking-[0.22em] uppercase',
                                        config?.ctaLabelClassName,
                                    )}
                                    style={
                                        config?.ctaLabelStyle ?? {
                                            color: school.theme.primary,
                                        }
                                    }
                                >
                                    Admissions & Portal
                                </div>
                                <h2
                                    className={cn(
                                        'mt-4 text-3xl font-semibold',
                                        config?.ctaTitleClassName,
                                    )}
                                    style={{ color: school.theme.ink }}
                                >
                                    Join {school.short_name} and stay connected
                                    from the first enquiry.
                                </h2>
                                <p
                                    className={cn(
                                        'mt-4 text-sm leading-7 text-slate-600',
                                        config?.ctaBodyClassName,
                                    )}
                                >
                                    {school.admission_note}
                                </p>
                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        className={cn(
                                            'border-0 text-white',
                                            config?.ctaPrimaryButtonClassName,
                                        )}
                                        style={
                                            config?.ctaPrimaryButtonStyle ?? {
                                                background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                            }
                                        }
                                    >
                                        <Link href={admissionsHref}>
                                            View Admissions
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="outline"
                                        className={cn(
                                            config?.ctaSecondaryButtonClassName,
                                        )}
                                    >
                                        <Link
                                            href={
                                                authenticated
                                                    ? links.dashboard
                                                    : links.login
                                            }
                                        >
                                            {authenticated
                                                ? 'Open Dashboard'
                                                : 'Portal Login'}
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                            <div
                                className={cn(
                                    'px-8 py-10 text-white',
                                    config?.ctaRightClassName,
                                )}
                                style={{
                                    background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                }}
                            >
                                <div
                                    className={cn(
                                        'inline-flex items-center gap-2 text-sm tracking-[0.22em] text-white/75 uppercase',
                                        config?.contactEyebrowClassName,
                                    )}
                                >
                                    <Phone className="size-4" />
                                    Reach The School
                                </div>
                                <div className="mt-6 space-y-4">
                                    <InfoRow
                                        inverted={config?.contactInfoInverted ?? true}
                                        label="Phone"
                                        value={school.phone}
                                    />
                                    <InfoRow
                                        inverted={config?.contactInfoInverted ?? true}
                                        label="Email"
                                        value={school.email}
                                    />
                                    <InfoRow
                                        inverted={config?.contactInfoInverted ?? true}
                                        label="Office Hours"
                                        value={
                                            sections.contact_hours[
                                                'School Office'
                                            ]
                                        }
                                    />
                                    <InfoRow
                                        inverted={config?.contactInfoInverted ?? true}
                                        label="Location"
                                        value={school.location}
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>
                </section>
            </main>

            <footer
                className={cn(
                    'border-t border-black/5 bg-white/85',
                    config?.footerClassName,
                )}
            >
                <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm md:flex-row md:items-center md:justify-between">
                    <div>
                        <div
                            className={cn(
                                'font-semibold text-slate-900',
                                config?.footerNameClassName,
                            )}
                        >
                            {school.name}
                        </div>
                        <div
                            className={cn(
                                'text-slate-600',
                                config?.footerMetaClassName,
                            )}
                        >
                            {school.board}
                        </div>
                    </div>
                    <div
                        className={cn(
                            'flex flex-wrap gap-4',
                            config?.footerLinksClassName,
                        )}
                    >
                        {page.nav.map((item) => (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={cn(
                                    'text-slate-600 hover:text-slate-950',
                                    config?.footerLinkClassName,
                                )}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}

function InfoRow({
    label,
    value,
    inverted = false,
}: {
    label: string;
    value: string;
    inverted?: boolean;
}) {
    return (
        <div
            className={`flex items-center justify-between gap-4 border-b pb-3 text-sm ${inverted ? 'border-white/20' : 'border-slate-200'}`}
        >
            <span className={inverted ? 'text-white/70' : 'text-slate-500'}>
                {label}
            </span>
            <span
                className={cn(
                    'font-medium',
                    inverted ? 'text-white' : 'text-slate-900',
                )}
            >
                {value}
            </span>
        </div>
    );
}

function DefaultThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
}: TenantThemeNavigationProps) {
    if (mobile) {
        return (
            <div className="mt-4 grid gap-2 rounded-3xl border border-black/5 bg-white p-4 md:hidden">
                <div className="mb-2 inline-flex rounded-full border border-black/10 bg-slate-50 p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                language === option
                                    ? 'bg-slate-900 text-white'
                                    : 'text-slate-600',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'English' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                {page.nav.map((item) => (
                    <Link
                        key={item.key}
                        href={item.href}
                        className="rounded-2xl px-3 py-2 text-sm font-medium text-slate-700"
                    >
                        {item.label}
                    </Link>
                ))}
                <Link
                    href={authenticated ? links.dashboard : links.login}
                    className="rounded-2xl px-3 py-2 text-sm font-semibold text-slate-950"
                >
                    {authenticated ? 'Dashboard' : 'School Portal'}
                </Link>
            </div>
        );
    }

    return (
        <>
            <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 md:flex">
                {page.nav.map((item) => {
                    const isActive = item.key === page.name;

                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'transition',
                                isActive
                                    ? 'text-slate-950'
                                    : 'hover:text-slate-950',
                            )}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="hidden items-center gap-2 md:flex">
                <div className="inline-flex rounded-full border border-black/10 bg-white p-1">
                    {(['en', 'hi'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            className={cn(
                                'rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition',
                                language === option
                                    ? 'bg-slate-900 text-white'
                                    : 'text-slate-600',
                            )}
                            onClick={() => setLanguage(option)}
                        >
                            {option === 'en' ? 'English' : 'हिंदी'}
                        </button>
                    ))}
                </div>
                {!authenticated && (
                    <Button asChild variant="ghost">
                        <Link href={links.login}>Login</Link>
                    </Button>
                )}
                <Button
                    asChild
                    className="border-0 text-white"
                    style={{
                        background:
                            'linear-gradient(135deg, #0f766e, #f59e0b)',
                    }}
                >
                    <Link href={authenticated ? links.dashboard : links.login}>
                        {authenticated ? 'Dashboard' : 'School Portal'}
                    </Link>
                </Button>
            </div>
        </>
    );
}
