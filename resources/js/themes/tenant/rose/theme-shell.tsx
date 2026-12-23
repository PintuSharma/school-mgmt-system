import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Clock3,
    GraduationCap,
    Mail,
    MapPin,
    Menu,
    Phone,
} from 'lucide-react';
import * as React from 'react';
import {
    translateEnterPortalLabel,
    translateLoginLabel,
    translateOpenDashboardLabel,
    translatePortalLabel,
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    schoolAdmissionNote,
    schoolBoard,
    schoolHeroDescription,
    schoolHeroTitle,
    schoolLocation,
    schoolOverview,
    schoolPrincipal,
    schoolShortName,
    schoolSlogan,
    schoolHighlights,
    schoolContactHours,
    schoolAnnouncements,
    programDescription,
    programTitle,
    statLabel,
} from '@/components/school/website-localized';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { resolveTenantPageBanner } from '../page-banner-artwork';
import type {
    TenantThemeLayoutProps,
    TenantThemeNavigationProps,
} from '../types';

export type ThemeShellConfig = {
    themeClassName?: string;
    sectionClassName?: string;
    headingClassName?: string;
    paragraphClassName?: string;
    cardClassName?: string;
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
    hidePageHero,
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
    const officeHours =
        Object.entries(schoolContactHours(sections, language)).find(
            ([, value]) => value,
        )?.[1] ??
        translateWebsiteText(
            language,
            'Mon - Sat, 8 AM to 3 PM',
            'सोम - शनि, सुबह 8 से दोपहर 3 बजे',
        );
    const footerSummary = getFooterSummary(
        schoolOverview(school, language),
        schoolSlogan(school, language),
        schoolHighlights(sections, language),
        language,
    );
    const footerPills = [
        schoolBoard(school, language),
        school.established
            ? translateWebsiteText(
                  language,
                  `Since ${school.established}`,
                  `${school.established} से`,
              )
            : '',
        school.plan_label || '',
    ].filter(Boolean);
    const footerReachItems = [
        {
            label: translateWebsiteText(language, 'Phone', 'फोन'),
            value: school.phone,
            icon: Phone,
        },
        {
            label: translateWebsiteText(language, 'Email', 'ईमेल'),
            value: school.email,
            icon: Mail,
        },
        {
            label: translateWebsiteText(
                language,
                'Office Hours',
                'कार्यालय समय',
            ),
            value: officeHours,
            icon: Clock3,
        },
        {
            label: translateWebsiteText(language, 'Location', 'स्थान'),
            value: schoolLocation(school, language),
            icon: MapPin,
        },
    ].filter((item) => item.value);

    return (
        <div
            className={cn(
                'min-h-screen overflow-x-hidden text-slate-900',
                config?.themeClassName,
                config?.pageClassName,
            )}
            style={
                config?.pageStyle ?? {
                    backgroundImage: `radial-gradient(circle at top left, ${school.theme.accent}, transparent 22%), linear-gradient(180deg, #ffffff 0%, ${school.theme.surface} 58%, #ffffff 100%)`,
                }
            }
        >
            <Head
                title={`${page.name} | ${schoolShortName(school, language)}`}
            />

            <header
                className={cn(
                    'sticky top-0 z-40 overflow-x-hidden border-b border-black/5 bg-white/85 backdrop-blur',
                    config?.headerClassName,
                )}
            >
                <div className="w-full px-3 py-3 sm:px-5">
                    <div className="flex items-center gap-3 sm:gap-5">
                        <Link
                            href={page.nav[0]?.href ?? '/'}
                            className="flex min-w-0 flex-shrink-0 items-center gap-2 sm:gap-2.5"
                        >
                            <span
                                className={cn(
                                    'inline-flex size-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl text-white shadow-lg sm:size-10',
                                    config?.brandMarkClassName,
                                )}
                                style={
                                    config?.brandMarkStyle ?? {
                                        background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                    }
                                }
                            >
                                {school.logo_url ? (
                                    <img
                                        src={school.logo_url}
                                        alt={schoolShortName(school, language)}
                                        className="h-full w-full bg-white object-contain p-1.5"
                                    />
                                ) : (
                                    <GraduationCap className="size-4 sm:size-5" />
                                )}
                            </span>
                            <div className="hidden min-w-0 flex-shrink-0 sm:block">
                                <div
                                    className={cn(
                                        'truncate text-xs font-bold tracking-wider text-slate-700 uppercase',
                                        config?.brandKickerClassName,
                                    )}
                                >
                                    {schoolShortName(school, language)}
                                </div>
                            </div>
                        </Link>

                        <div className="hidden min-w-0 flex-1 lg:flex lg:justify-center">
                            <div className="w-full max-w-7xl min-w-0">
                                <Navigation
                                    page={page}
                                    authenticated={authenticated}
                                    links={links}
                                    school={school}
                                    language={language}
                                    setLanguage={setLanguage}
                                    mode="nav-only"
                                />
                            </div>
                        </div>

                        <div className="hidden flex-shrink-0 items-center lg:flex">
                            <Navigation
                                page={page}
                                authenticated={authenticated}
                                links={links}
                                school={school}
                                language={language}
                                setLanguage={setLanguage}
                                mode="actions-only"
                            />
                        </div>

                        <button
                            type="button"
                            className={cn(
                                'rounded-lg border border-black/10 p-2 hover:bg-slate-50 lg:hidden',
                                config?.mobileMenuButtonClassName,
                            )}
                            onClick={() => setMenuOpen((value) => !value)}
                        >
                            <Menu className="size-5" />
                        </button>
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
                        <section
                            className={cn(
                                'relative overflow-hidden',
                                config?.sectionClassName,
                            )}
                        >
                            {heroContent}
                        </section>
                        <section
                            className={cn(
                                'relative overflow-hidden',
                                config?.sectionClassName,
                            )}
                        >
                            <div
                                className="school-home-spotlight mx-auto w-full max-w-7xl gap-7 px-3 py-10 sm:px-5 sm:py-12 md:grid md:grid-cols-[1.1fr_0.9fr] md:items-stretch"
                                style={
                                    {
                                        '--school-primary':
                                            school.theme.primary,
                                        '--school-secondary':
                                            school.theme.secondary,
                                        '--school-accent': school.theme.accent,
                                        '--school-ink': school.theme.ink,
                                        '--school-surface':
                                            school.theme.surface,
                                    } as React.CSSProperties
                                }
                            >
                                <div className="school-home-spotlight__left">
                                    <div className="school-home-stats-grid grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                        {sections.stats.map((item) => (
                                            <Card
                                                key={item.label_en}
                                                className={cn(
                                                    'school-home-stat-card rounded-[28px] border-white/70 bg-white/90 px-4 py-4 shadow-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 sm:px-5 sm:py-5',
                                                    config?.statCardClassName,
                                                )}
                                                style={
                                                    {
                                                        animationDelay: `${
                                                            sections.stats.findIndex(
                                                                (stat) =>
                                                                    stat.label_en ===
                                                                    item.label_en,
                                                            ) * 90
                                                        }ms`,
                                                    } as React.CSSProperties
                                                }
                                            >
                                                <div
                                                    className={cn(
                                                        'text-xs tracking-[0.2em] text-slate-500 uppercase',
                                                        config?.statLabelClassName,
                                                    )}
                                                >
                                                    {statLabel(item, language)}
                                                </div>
                                                <div
                                                    className={cn(
                                                        'mt-2 text-2xl font-semibold sm:text-3xl',
                                                        config?.statValueClassName,
                                                    )}
                                                >
                                                    {item.value}
                                                </div>
                                            </Card>
                                        ))}
                                    </div>

                                    {(schoolHighlights(sections, language)
                                        .length > 0 ||
                                        sections.programs.length > 0) && (
                                        <Card className="school-home-feature-card mt-5 overflow-hidden rounded-[28px] border-white/70 bg-white/88 px-4 py-4 shadow-sm motion-safe:animate-in motion-safe:duration-700 motion-safe:slide-in-from-left-5 motion-safe:fade-in sm:rounded-[32px] sm:px-6 sm:py-6">
                                            <div className="school-home-feature-glow" />
                                            <div className="school-home-feature-grid relative z-10 grid gap-5 lg:grid-cols-[minmax(0,1.12fr)_minmax(260px,0.88fr)] lg:items-start">
                                                <div>
                                                    <div className="school-home-kicker text-xs font-semibold tracking-[0.24em] uppercase">
                                                        {translateWebsiteText(
                                                            language,
                                                            'Why Families Choose Us',
                                                            'परिवार हमें क्यों चुनते हैं',
                                                        )}
                                                    </div>
                                                    <h3 className="mt-3 max-w-xl text-[1.5rem] leading-tight font-semibold tracking-[-0.04em] text-slate-950 sm:text-[2rem]">
                                                        {translateWebsiteText(
                                                            language,
                                                            'A warmer first impression with a stronger school identity.',
                                                            'मजबूत स्कूल पहचान के साथ और भी भरोसेमंद पहली छाप।',
                                                        )}
                                                    </h3>
                                                    <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                                                        {translateWebsiteText(
                                                            language,
                                                            'Everything here is tuned to make the homepage feel more premium, more alive, and easier to trust at a glance.',
                                                            'यह सब कुछ इस तरह बनाया गया है कि होमपेज अधिक प्रभावशाली, जीवंत और पहली नजर में भरोसेमंद लगे।',
                                                        )}
                                                    </p>

                                                    <div className="mt-5 flex flex-wrap gap-2.5">
                                                        {schoolHighlights(
                                                            sections,
                                                            language,
                                                        )
                                                            .slice(0, 4)
                                                            .map((item) => (
                                                                <span
                                                                    key={item}
                                                                    className="school-home-highlight-pill rounded-full px-3 py-2 text-sm font-medium"
                                                                    style={{
                                                                        backgroundColor:
                                                                            school
                                                                                .theme
                                                                                .surface,
                                                                        color: school
                                                                            .theme
                                                                            .ink,
                                                                    }}
                                                                >
                                                                    {item}
                                                                </span>
                                                            ))}
                                                    </div>
                                                </div>

                                                {sections.programs.length >
                                                    0 && (
                                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                                        {sections.programs
                                                            .slice(0, 2)
                                                            .map((program) => (
                                                                <div
                                                                    key={
                                                                        program.title_en
                                                                    }
                                                                    className="school-home-program-card rounded-[24px] border border-slate-200/80 bg-slate-50/80 px-4 py-4"
                                                                >
                                                                    <div className="text-sm font-semibold text-slate-900">
                                                                        {programTitle(
                                                                            program,
                                                                            language,
                                                                        )}
                                                                    </div>
                                                                    <div className="mt-2 text-sm leading-6 text-slate-600">
                                                                        {programDescription(
                                                                            program,
                                                                            language,
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                    </div>
                                                )}
                                            </div>
                                        </Card>
                                    )}
                                </div>

                                <Card
                                    className={cn(
                                        'school-home-profile-card mt-6 overflow-hidden rounded-[28px] border-white/70 bg-white/92 p-0 shadow-xl motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-right-6 sm:rounded-[32px] md:mt-0 md:h-full md:max-w-[29rem] md:justify-self-end',
                                        config?.heroInfoCardClassName,
                                    )}
                                >
                                    <div
                                        className={cn(
                                            'school-home-profile-header px-6 py-6 text-white sm:px-8 sm:py-7',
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
                                            {schoolSlogan(school, language)}
                                        </div>
                                        <div
                                            className={cn(
                                                'mt-3 text-xl font-semibold sm:text-2xl',
                                                config?.heroInfoTitleClassName,
                                            )}
                                        >
                                            {schoolHeroDescription(
                                                school,
                                                language,
                                            )}
                                        </div>
                                    </div>
                                    <div
                                        className={cn(
                                            'school-home-profile-body space-y-4 p-6 sm:p-7',
                                            config?.heroInfoBodyClassName,
                                        )}
                                    >
                                        <InfoRow
                                            label="Location"
                                            value={schoolLocation(
                                                school,
                                                language,
                                            )}
                                        />
                                        <InfoRow
                                            label="Established"
                                            value={school.established}
                                        />
                                        <InfoRow
                                            label="Principal"
                                            value={schoolPrincipal(
                                                school,
                                                language,
                                            )}
                                        />
                                        <InfoRow
                                            label="Domain"
                                            value={school.domain}
                                        />
                                        {school.plan_label && (
                                            <div
                                                className={cn(
                                                    'school-home-plan-badge inline-flex rounded-full px-4 py-2 text-sm font-semibold',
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
                                                'school-home-announcement-card rounded-[28px] border px-4 py-4 sm:px-5 sm:py-4',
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
                                                style={{
                                                    color: school.theme.ink,
                                                }}
                                            >
                                                {translateWebsiteText(
                                                    language,
                                                    'Latest Announcements',
                                                    'ताज़ा सूचनाएं',
                                                )}
                                            </div>
                                            <div className="mt-4 space-y-3">
                                                {schoolAnnouncements(
                                                    sections,
                                                    language,
                                                ).map((item) => (
                                                    <div
                                                        key={item}
                                                        className={cn(
                                                            'school-home-announcement-item flex items-start gap-3 text-sm text-slate-700',
                                                            config?.announcementItemClassName,
                                                        )}
                                                    >
                                                        <span
                                                            className={cn(
                                                                'mt-1 inline-flex size-6 flex-shrink-0 items-center justify-center rounded-full text-white',
                                                                config?.announcementIconClassName,
                                                            )}
                                                            style={
                                                                config?.announcementIconStyle ?? {
                                                                    backgroundColor:
                                                                        school
                                                                            .theme
                                                                            .primary,
                                                                }
                                                            }
                                                        >
                                                            <ArrowRight className="size-3.5" />
                                                        </span>
                                                        <span className="break-words">
                                                            {item}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </section>
                    </>
                ) : hidePageHero ? null : (
                    <section className="relative overflow-hidden">
                        <div className="mx-auto w-full max-w-7xl gap-8 px-3 py-10 sm:px-5 sm:py-12 md:grid md:grid-cols-[1.15fr_0.85fr] md:gap-10 md:py-18">
                            <div>
                                <div
                                    className={cn(
                                        'inline-flex rounded-full border border-white/70 px-3 py-2 text-xs font-semibold tracking-[0.24em] uppercase sm:px-4 sm:py-2',
                                        config?.eyebrowClassName,
                                    )}
                                    style={
                                        config?.eyebrowStyle ?? {
                                            backgroundColor: '#ffffffd6',
                                            color: school.theme.ink,
                                        }
                                    }
                                >
                                    {eyebrow ?? schoolBoard(school, language)}
                                </div>
                                <h1
                                    className={cn(
                                        'mt-6 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl',
                                        config?.headingClassName,
                                        config?.titleClassName,
                                    )}
                                >
                                    {title}
                                </h1>
                                <p
                                    className={cn(
                                        'mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg',
                                        config?.paragraphClassName,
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
                                            'border-0 text-sm text-white sm:text-base',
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
                                                ? translateOpenDashboardLabel(
                                                      language,
                                                  )
                                                : translateEnterPortalLabel(
                                                      language,
                                                  )}
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="lg"
                                        className={cn(
                                            'bg-white/80 text-sm sm:text-base',
                                            config?.secondaryButtonClassName,
                                        )}
                                    >
                                        <Link href={contactHref}>
                                            {translateWebsiteText(
                                                language,
                                                'Contact School',
                                                'स्कूल से संपर्क करें',
                                            )}
                                        </Link>
                                    </Button>
                                </div>

                                <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    {sections.stats.map((item) => (
                                        <Card
                                            key={item.label_en}
                                            className={cn(
                                                'rounded-[28px] border-white/70 bg-white/90 px-4 py-4 shadow-sm sm:px-5 sm:py-5',
                                                config?.cardClassName,
                                                config?.statCardClassName,
                                            )}
                                        >
                                            <div
                                                className={cn(
                                                    'text-xs tracking-[0.2em] text-slate-500 uppercase',
                                                    config?.statLabelClassName,
                                                )}
                                            >
                                                {statLabel(item, language)}
                                            </div>
                                            <div
                                                className={cn(
                                                    'mt-2 text-2xl font-semibold sm:text-3xl',
                                                    config?.statValueClassName,
                                                )}
                                            >
                                                {item.value}
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="overflow-hidden rounded-[28px] border border-white/75 bg-white/85 p-2 shadow-xl backdrop-blur">
                                    <div className="relative aspect-[16/9] overflow-hidden rounded-[22px]">
                                        <img
                                            src={resolveTenantPageBanner(
                                                page.name,
                                                school,
                                            )}
                                            alt={localizedTitle || school.name}
                                            className="h-full w-full object-cover"
                                        />
                                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
                                    </div>
                                </div>

                                <Card
                                    className={cn(
                                        'overflow-hidden rounded-[32px] border-white/70 bg-white/92 p-0 shadow-xl',
                                        config?.cardClassName,
                                        config?.heroInfoCardClassName,
                                    )}
                                >
                                    <div
                                        className={cn(
                                            'px-5 py-4 text-white sm:px-6 sm:py-5',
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
                                                'text-xs tracking-[0.22em] text-white/75 uppercase',
                                                config?.paragraphClassName,
                                                config?.heroInfoTaglineClassName,
                                            )}
                                        >
                                            {schoolSlogan(school, language)}
                                        </div>
                                        <div
                                            className={cn(
                                                'mt-2 text-lg font-semibold sm:text-xl',
                                                config?.headingClassName,
                                                config?.heroInfoTitleClassName,
                                            )}
                                        >
                                            {schoolHeroTitle(
                                                school,
                                                language,
                                            ) ||
                                                schoolShortName(
                                                    school,
                                                    language,
                                                )}
                                        </div>
                                    </div>
                                    <div
                                        className={cn(
                                            'space-y-4 p-5 sm:p-6',
                                            config?.heroInfoBodyClassName,
                                        )}
                                    >
                                        <InfoRow
                                            label="Location"
                                            value={schoolLocation(
                                                school,
                                                language,
                                            )}
                                        />
                                        <InfoRow
                                            label="Principal"
                                            value={schoolPrincipal(
                                                school,
                                                language,
                                            )}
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
                                                'rounded-[28px] border px-4 py-4 sm:px-5 sm:py-5',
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
                                                style={{
                                                    color: school.theme.ink,
                                                }}
                                            >
                                                {translateWebsiteText(
                                                    language,
                                                    'Latest Announcements',
                                                    'ताज़ा सूचनाएं',
                                                )}
                                            </div>
                                            <div className="mt-4 space-y-3">
                                                {schoolAnnouncements(
                                                    sections,
                                                    language,
                                                )
                                                    .slice(0, 2)
                                                    .map((item) => (
                                                        <div
                                                            key={item}
                                                            className={cn(
                                                                'flex items-start gap-3 text-sm text-slate-700',
                                                                config?.announcementItemClassName,
                                                            )}
                                                        >
                                                            <span
                                                                className={cn(
                                                                    'mt-1 inline-flex size-6 flex-shrink-0 items-center justify-center rounded-full text-white',
                                                                    config?.announcementIconClassName,
                                                                )}
                                                                style={
                                                                    config?.announcementIconStyle ?? {
                                                                        backgroundColor:
                                                                            school
                                                                                .theme
                                                                                .primary,
                                                                    }
                                                                }
                                                            >
                                                                <ArrowRight className="size-3.5" />
                                                            </span>
                                                            <span className="break-words">
                                                                {item}
                                                            </span>
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </section>
                )}

                <section
                    className={cn(
                        'mx-auto w-full max-w-7xl px-3 pb-12 sm:px-5 sm:pb-14',
                        config?.sectionClassName,
                        config?.contentSectionClassName,
                    )}
                >
                    {children}
                </section>

                <section
                    className={cn(
                        'mx-auto w-full max-w-7xl px-3 pb-12 sm:px-5 sm:pb-16',
                        config?.sectionClassName,
                    )}
                >
                    <Card
                        className={cn(
                            'overflow-hidden rounded-[34px] border-0 p-0 shadow-xl',
                            config?.cardClassName,
                            config?.ctaCardClassName,
                        )}
                    >
                        <div className="grid md:grid-cols-[1.1fr_0.9fr]">
                            <div
                                className={cn(
                                    'bg-white px-5 py-8 sm:px-8 sm:py-10',
                                    config?.cardClassName,
                                    config?.ctaLeftClassName,
                                )}
                            >
                                <div
                                    className={cn(
                                        'text-xs font-semibold tracking-[0.24em] text-slate-500 uppercase',
                                        config?.paragraphClassName,
                                        config?.ctaLabelClassName,
                                    )}
                                    style={config?.ctaLabelStyle}
                                >
                                    {translatePortalLabel(language)}
                                </div>
                                <h3
                                    className={cn(
                                        'mt-3 max-w-xl text-2xl font-semibold tracking-tight text-slate-950 sm:text-[2rem]',
                                        config?.headingClassName,
                                        config?.ctaTitleClassName,
                                    )}
                                >
                                    {schoolAdmissionNote(school, language) ||
                                        translateWebsiteText(
                                            language,
                                            'Admissions and updates live together on the same school website.',
                                            'प्रवेश और अपडेट्स एक ही स्कूल वेबसाइट पर साथ रहते हैं।',
                                        )}
                                </h3>
                                <p
                                    className={cn(
                                        'mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base',
                                        config?.paragraphClassName,
                                        config?.ctaBodyClassName,
                                    )}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'Give families a cleaner path to find forms, news, and important contact information.',
                                        'परिवारों को फॉर्म, समाचार और महत्वपूर्ण संपर्क जानकारी ढूंढने का एक साफ़ रास्ता दें।',
                                    )}
                                </p>

                                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        size="lg"
                                        className={cn(
                                            'border-0 text-sm text-white sm:text-base',
                                            config?.ctaPrimaryButtonClassName,
                                        )}
                                        style={
                                            config?.ctaPrimaryButtonStyle ?? {
                                                background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                            }
                                        }
                                    >
                                        <Link
                                            href={
                                                authenticated
                                                    ? links.dashboard
                                                    : admissionsHref
                                            }
                                        >
                                            {authenticated
                                                ? translateOpenDashboardLabel(
                                                      language,
                                                  )
                                                : translateEnterPortalLabel(
                                                      language,
                                                  )}
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="lg"
                                        className={cn(
                                            'bg-white text-sm sm:text-base',
                                            config?.ctaSecondaryButtonClassName,
                                        )}
                                    >
                                        <Link href={contactHref}>
                                            {translateLoginLabel(language)}
                                        </Link>
                                    </Button>
                                </div>
                            </div>

                            <div
                                className={cn(
                                    'flex items-center justify-center bg-slate-950 px-5 py-8 text-white sm:px-8 sm:py-10',
                                    config?.ctaRightClassName,
                                )}
                                style={{
                                    background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                    color: school.theme.surface,
                                }}
                            >
                                <div className="max-w-sm text-center md:text-left">
                                    <div className="text-xs font-semibold tracking-[0.24em] uppercase opacity-80">
                                        {translateWebsiteNavLabel(language)}
                                    </div>
                                    <div className="mt-3 text-xl font-semibold sm:text-2xl">
                                        {schoolShortName(school, language)}
                                    </div>
                                    <div className="mt-4 text-sm leading-7 opacity-90">
                                        {footerSummary}
                                    </div>

                                    <div className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
                                        {footerPills.map((item) => (
                                            <span
                                                key={item}
                                                className="rounded-full bg-white/12 px-3 py-2 text-[11px] font-semibold tracking-[0.2em] uppercase"
                                            >
                                                {item}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                        {footerReachItems.map((item) => {
                                            const Icon = item.icon;

                                            return (
                                                <div
                                                    key={item.label}
                                                    className="rounded-2xl border border-white/12 bg-white/10 px-4 py-3 text-left"
                                                >
                                                    <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase opacity-75">
                                                        <Icon className="size-3.5" />
                                                        {item.label}
                                                    </div>
                                                    <div className="mt-2 text-sm leading-6">
                                                        {item.value}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>
                </section>

                <footer
                    className={cn(
                        'border-t border-black/5 bg-white/90',
                        config?.footerClassName,
                    )}
                >
                    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-3 py-8 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <div
                                className={cn(
                                    'text-sm font-semibold text-slate-950',
                                    config?.footerNameClassName,
                                )}
                            >
                                {schoolShortName(school, language)}
                            </div>
                            <div
                                className={cn(
                                    'mt-2 max-w-2xl text-sm leading-7 text-slate-600',
                                    config?.footerMetaClassName,
                                )}
                            >
                                {schoolOverview(school, language)}
                            </div>
                        </div>
                        <div
                            className={cn(
                                'flex flex-wrap gap-3 text-sm text-slate-600',
                                config?.footerLinksClassName,
                            )}
                        >
                            {page.nav.slice(0, 4).map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className={cn(
                                        'transition hover:text-slate-950',
                                        config?.footerLinkClassName,
                                    )}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                </footer>
            </main>
        </div>
    );
}

function getFooterSummary(
    overview: string,
    slogan: string,
    highlights: string[],
    language: 'en' | 'hi',
) {
    const intro = [overview, slogan].filter(Boolean).join(' ');
    const highlightText = highlights.slice(0, 3).join(' · ');

    if (highlightText) {
        return translateWebsiteText(
            language,
            `${intro} ${highlightText}`.trim(),
            `${intro} ${highlightText}`.trim(),
        );
    }

    return intro;
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
    if (!value) {
        return null;
    }

    return (
        <div className="flex items-start justify-between gap-4 border-b border-black/5 pb-3 last:border-b-0 last:pb-0">
            <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">
                {label}
            </div>
            <div className="max-w-[65%] text-right text-sm font-medium text-slate-900">
                {value}
            </div>
        </div>
    );
}

function DefaultThemeNavigation() {
    return null;
}
