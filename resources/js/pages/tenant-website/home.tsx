import { Link } from '@inertiajs/react';
import {
    CalendarDays,
    FileQuestion,
    Heart,
    ImageIcon,
    MapPin,
    MessageCircle,
    Quote,
} from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import {
    useWebsiteLanguage,
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import {
    schoolBoard,
    schoolHeroDescription,
    schoolHeroTitle,
    schoolLocation,
    schoolName,
    schoolOverview,
    schoolHighlights,
    programDescription,
    programTitle,
} from '@/components/school/website-localized';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteHome(props: SchoolWebsiteProps) {
    return (
        <WebsiteLanguageProvider>
            <TenantWebsiteHomeContent {...props} />
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteHomeContent(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();
    const pageNav = Array.isArray(props.page?.nav) ? props.page.nav : [];
    const contactHref =
        pageNav.find((item) => item.key === 'Contact')?.href ??
        props.links.login;
    const galleryHref =
        pageNav.find((item) => item.key === 'Gallery')?.href ?? '/gallery';
    const theme = resolveTenantTheme(school.theme.key);
    const HomeHero = theme.HomeHero;
    const HomeSections = theme.HomeSections;
    const HomeTestimonials = theme.HomeTestimonials;

    if (HomeSections) {
        return (
            <TenantWebsiteLayout
                {...props}
                eyebrow={translateWebsiteText(
                    language,
                    'School Website',
                    'स्कूल वेबसाइट',
                )}
                title={schoolHeroTitle(school, language)}
                intro={schoolHeroDescription(school, language)}
                heroContent={
                    <HomeHero
                        slides={school.hero_slides}
                        primaryFallbackHref={
                            props.authenticated
                                ? props.links.dashboard
                                : props.links.login
                        }
                        secondaryFallbackHref={contactHref}
                        schoolName={schoolName(school, language)}
                        schoolPhone={school.phone}
                        schoolEmail={school.email}
                        schoolLocation={schoolLocation(school, language)}
                        schoolBoard={schoolBoard(school, language)}
                        schoolHeroTitle={schoolHeroTitle(school, language)}
                        schoolHeroDescription={schoolHeroDescription(
                            school,
                            language,
                        )}
                        theme={school.theme}
                        stats={sections.stats}
                        authenticated={props.authenticated}
                    />
                }
            >
                <HomeSections
                    school={school}
                    sections={sections}
                    page={props.page}
                    links={props.links}
                    authenticated={props.authenticated}
                />
                {HomeTestimonials ? (
                    <HomeTestimonials
                        school={school}
                        sections={sections}
                        page={props.page}
                        links={props.links}
                        authenticated={props.authenticated}
                    />
                ) : (
                    <StaffTestimonialsSection {...props} />
                )}
            </TenantWebsiteLayout>
        );
    }

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(
                language,
                'School Website',
                'स्कूल वेबसाइट',
            )}
            title={schoolHeroTitle(school, language)}
            intro={schoolHeroDescription(school, language)}
            heroContent={
                <HomeHero
                    slides={school.hero_slides}
                    primaryFallbackHref={
                        props.authenticated
                            ? props.links.dashboard
                            : props.links.login
                    }
                    secondaryFallbackHref={contactHref}
                    schoolName={schoolName(school, language)}
                    schoolPhone={school.phone}
                    schoolEmail={school.email}
                    schoolLocation={schoolLocation(school, language)}
                    schoolBoard={schoolBoard(school, language)}
                    schoolHeroTitle={schoolHeroTitle(school, language)}
                    schoolHeroDescription={schoolHeroDescription(
                        school,
                        language,
                    )}
                    theme={school.theme}
                    stats={sections.stats}
                    authenticated={props.authenticated}
                />
            }
        >
            <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr]">
                <Card className="rounded-[32px] border-black/5 px-6 py-6 shadow-sm sm:px-8 sm:py-8">
                    <div
                        className="text-sm font-semibold tracking-[0.22em] uppercase"
                        style={{ color: school.theme.primary }}
                    >
                        {translateWebsiteText(
                            language,
                            'About The School',
                            'स्कूल के बारे में',
                        )}
                    </div>
                    <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                        {translateWebsiteText(
                            language,
                            `A complete digital front door for ${school.short_name}.`,
                            `${school.short_name} के लिए एक संपूर्ण डिजिटल परिचय।`,
                        )}
                    </h2>
                    <p className="mt-4 text-base leading-7 text-slate-600">
                        {schoolOverview(school, language)}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        {schoolHighlights(sections, language).map((item) => (
                            <span
                                key={item}
                                className="rounded-full px-3 py-2 text-xs font-medium break-words sm:px-4 sm:py-2 sm:text-sm"
                                style={{
                                    backgroundColor: school.theme.accent,
                                    color: school.theme.ink,
                                }}
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                </Card>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {sections.programs.map((program) => (
                        <Card
                            key={program.title_en}
                            className="rounded-[28px] px-5 py-5 shadow-sm sm:px-6 sm:py-6"
                        >
                            <h3
                                className="text-lg font-semibold sm:text-xl"
                                style={{ color: school.theme.ink }}
                            >
                                {programTitle(program, language)}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {programDescription(program, language)}
                            </p>
                        </Card>
                    ))}
                </div>
            </div>

            <section className="mt-8">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div
                            className="text-sm font-semibold tracking-[0.22em] uppercase"
                            style={{ color: school.theme.primary }}
                        >
                            {translateWebsiteText(
                                language,
                                'Recent Events',
                                'हाल के कार्यक्रम',
                            )}
                        </div>
                        <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                            {translateWebsiteText(
                                language,
                                'Fresh moments from campus life.',
                                'कैंपस जीवन के नए पल।',
                            )}
                        </h2>
                    </div>
                    <Button
                        asChild
                        variant="ghost"
                        className="w-fit px-3 text-xs sm:px-4 sm:text-sm"
                    >
                        <Link href={galleryHref}>
                            {translateWebsiteText(
                                language,
                                'Open gallery',
                                'गैलरी खोलें',
                            )}
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {sections.recent_gallery_events.map((event) => (
                        <Card
                            key={event.slug}
                            className="overflow-hidden rounded-[30px] border-black/5 p-0 shadow-sm"
                        >
                            <div className="aspect-[4/3] bg-slate-100">
                                {event.cover_image_url ? (
                                    <img
                                        src={event.cover_image_url}
                                        alt={event.title}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div
                                        className="flex h-full items-center justify-center text-white"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        <ImageIcon className="size-10" />
                                    </div>
                                )}
                            </div>
                            <div className="px-5 py-5 sm:px-6 sm:py-6">
                                <div className="flex flex-wrap gap-2 text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                    <span className="rounded-full bg-slate-100 px-2 py-1 sm:px-3 sm:py-1">
                                        {event.images_count}{' '}
                                        {translateWebsiteText(
                                            language,
                                            'images',
                                            'तस्वीरें',
                                        )}
                                    </span>
                                    <span className="rounded-full bg-slate-100 px-2 py-1 sm:px-3 sm:py-1">
                                        {event.videos_count}{' '}
                                        {translateWebsiteText(
                                            language,
                                            'videos',
                                            'वीडियो',
                                        )}
                                    </span>
                                </div>
                                <h3 className="mt-4 text-lg font-semibold text-slate-950 sm:text-xl">
                                    {event.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                    {event.excerpt}
                                </p>
                                <div className="mt-4 grid gap-2 text-sm text-slate-500">
                                    <div className="flex items-center gap-2 break-words">
                                        <CalendarDays className="size-4 flex-shrink-0" />
                                        <span>
                                            {event.event_date ??
                                                translateWebsiteText(
                                                    language,
                                                    'Recent event',
                                                    'हाल का कार्यक्रम',
                                                )}
                                        </span>
                                    </div>
                                    {event.location && (
                                        <div className="flex items-center gap-2 break-words">
                                            <MapPin className="size-4 flex-shrink-0" />
                                            <span>{event.location}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-500">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 whitespace-nowrap sm:px-3 sm:py-1">
                                        <Heart className="size-4 flex-shrink-0" />
                                        {event.likes_count}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 whitespace-nowrap sm:px-3 sm:py-1">
                                        <MessageCircle className="size-4 flex-shrink-0" />
                                        {event.comments_count}
                                    </span>
                                </div>
                                <div className="mt-6">
                                    <Link
                                        href={event.show_url}
                                        className="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-white no-underline shadow-lg sm:px-5 sm:py-3"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        {translateWebsiteText(
                                            language,
                                            'View event',
                                            'कार्यक्रम देखें',
                                        )}
                                    </Link>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </section>

            {HomeTestimonials ? (
                <HomeTestimonials
                    school={school}
                    sections={sections}
                    page={props.page}
                    links={props.links}
                    authenticated={props.authenticated}
                />
            ) : (
                <StaffTestimonialsSection {...props} />
            )}

            {props.previous_year_papers &&
            props.previous_year_papers.items.length > 0 ? (
                <section className="mt-8">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div
                                className="text-sm font-semibold tracking-[0.22em] uppercase"
                                style={{ color: school.theme.primary }}
                            >
                                Previous Year Papers
                            </div>
                            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                                Board-wise papers ready for practice.
                            </h2>
                        </div>
                        <Button
                            asChild
                            variant="ghost"
                            className="w-fit px-3 text-xs sm:px-4 sm:text-sm"
                        >
                            <Link href={props.previous_year_papers.index_url}>
                                Open paper library
                            </Link>
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {props.previous_year_papers.items.map((paper) => (
                            <Card
                                key={paper.id}
                                className="rounded-[28px] border-black/5 px-5 py-5 shadow-sm sm:px-6 sm:py-6"
                            >
                                <div
                                    className="inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase"
                                    style={{
                                        backgroundColor: school.theme.accent,
                                        color: school.theme.ink,
                                    }}
                                >
                                    {paper.exam_session.replaceAll('_', ' ')}
                                </div>
                                <h3 className="mt-4 text-lg font-semibold text-slate-950 sm:text-xl">
                                    {paper.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                    {paper.board} • {paper.exam_year}
                                    {paper.subject_name
                                        ? ` • ${paper.subject_name}`
                                        : ''}
                                </p>
                                <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                    {paper.class_name ? (
                                        <span className="rounded-full bg-slate-100 px-3 py-1">
                                            {paper.class_name}
                                        </span>
                                    ) : null}
                                    <span className="rounded-full bg-slate-100 px-3 py-1">
                                        {paper.language}
                                    </span>
                                </div>
                                <div className="mt-6">
                                    <Link
                                        href={paper.show_url}
                                        className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white no-underline shadow-lg sm:px-5 sm:py-3"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        <FileQuestion className="size-4" />
                                        View paper
                                    </Link>
                                </div>
                            </Card>
                        ))}
                    </div>
                </section>
            ) : null}
        </TenantWebsiteLayout>
    );
}

function StaffTestimonialsSection({ school, sections }: SchoolWebsiteProps) {
    const testimonials = buildStaffTestimonials(sections.staff_testimonials);
    const [activeIndex, setActiveIndex] = React.useState(0);

    React.useEffect(() => {
        if (testimonials.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % testimonials.length);
        }, 3200);

        return () => window.clearInterval(interval);
    }, [testimonials.length]);

    const visibleTestimonials = arrangeTestimonials(testimonials, activeIndex);

    return (
        <section className="mt-8 overflow-hidden rounded-[32px]">
            <div
                className="relative overflow-hidden rounded-[32px] px-6 py-8 text-white sm:px-8 sm:py-8 lg:px-10"
                style={{
                    background: `radial-gradient(circle at top, ${withAlpha(
                        school.theme.accent,
                        0.26,
                    )}, transparent 32%), linear-gradient(135deg, ${school.theme.primary} 0%, ${school.theme.secondary} 100%)`,
                    boxShadow: `0 30px 80px -40px ${withAlpha(
                        school.theme.primary,
                        0.6,
                    )}`,
                }}
            >
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div
                        className="absolute -top-18 left-[4%] h-56 w-56 rounded-full blur-3xl"
                        style={{
                            background: `radial-gradient(circle, ${withAlpha(
                                school.theme.accent,
                                0.42,
                            )} 0%, transparent 72%)`,
                        }}
                    />
                    <div
                        className="absolute top-[10%] right-[6%] h-72 w-72 rounded-full blur-3xl"
                        style={{
                            background: `radial-gradient(circle, ${withAlpha(
                                school.theme.secondary,
                                0.28,
                            )} 0%, transparent 74%)`,
                        }}
                    />
                    <div
                        className="absolute bottom-[-4rem] left-[16%] h-64 w-64 rounded-full blur-3xl"
                        style={{
                            background: `radial-gradient(circle, ${withAlpha(
                                school.theme.primary,
                                0.24,
                            )} 0%, transparent 72%)`,
                        }}
                    />
                    <div
                        className="absolute inset-y-[12%] left-[9%] w-px"
                        style={{
                            background: `linear-gradient(180deg, transparent, ${withAlpha(
                                '#ffffff',
                                0.18,
                            )}, transparent)`,
                        }}
                    />
                    <div
                        className="absolute inset-y-[18%] right-[11%] w-px"
                        style={{
                            background: `linear-gradient(180deg, transparent, ${withAlpha(
                                '#ffffff',
                                0.16,
                            )}, transparent)`,
                        }}
                    />
                    <div
                        className="absolute top-[28%] right-[12%] left-[12%] h-px"
                        style={{
                            background: `linear-gradient(90deg, transparent, ${withAlpha(
                                '#ffffff',
                                0.12,
                            )}, transparent)`,
                        }}
                    />
                    <div
                        className="absolute right-[18%] bottom-[22%] left-[18%] h-px"
                        style={{
                            background: `linear-gradient(90deg, transparent, ${withAlpha(
                                '#ffffff',
                                0.1,
                            )}, transparent)`,
                        }}
                    />
                    <div
                        className="absolute top-[18%] -left-8 h-40 w-40 rounded-[40px] border backdrop-blur-sm"
                        style={{
                            borderColor: withAlpha('#ffffff', 0.14),
                            background:
                                'linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.03))',
                            transform:
                                activeIndex % 2 === 0
                                    ? 'rotate(-18deg) scale(1)'
                                    : 'rotate(-10deg) scale(1.06)',
                            transition: 'transform 900ms ease',
                        }}
                    />
                    <div
                        className="absolute -right-10 bottom-[14%] h-44 w-44 rounded-full border backdrop-blur-sm"
                        style={{
                            borderColor: withAlpha('#ffffff', 0.12),
                            background:
                                'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.18), rgba(255,255,255,0.02) 70%)',
                            transform:
                                activeIndex % 2 === 0
                                    ? 'scale(1.02)'
                                    : 'scale(0.94)',
                            transition: 'transform 900ms ease',
                        }}
                    />
                </div>

                <div
                    className="relative z-10 mx-auto flex min-h-[23rem] max-w-6xl items-center justify-center"
                    style={{ perspective: '1800px' }}
                >
                    {visibleTestimonials.map((testimonial, index) => (
                        <article
                            key={`${testimonial.name}-${index}`}
                            className={`absolute flex min-h-[18rem] w-full max-w-[21rem] flex-col justify-center overflow-hidden rounded-[32px] border px-6 py-7 text-center backdrop-blur-xl transition-[transform,opacity,box-shadow] duration-700 ease-out sm:min-h-[20rem] sm:max-w-[24rem] sm:px-7 sm:py-8 ${
                                testimonial.featured ? '' : 'hidden sm:block'
                            }`}
                            style={{
                                left: '50%',
                                top: testimonial.position.top,
                                transform: testimonial.position.transform,
                                opacity: testimonial.featured ? 1 : 0.44,
                                zIndex: testimonial.featured ? 3 : 1,
                                background: testimonial.featured
                                    ? 'linear-gradient(180deg, rgba(255,255,255,0.99), rgba(255,255,255,0.95))'
                                    : 'linear-gradient(180deg, rgba(255,255,255,0.38), rgba(255,255,255,0.18))',
                                borderColor: testimonial.featured
                                    ? withAlpha(school.theme.accent, 0.48)
                                    : 'rgba(255,255,255,0.2)',
                                boxShadow: testimonial.featured
                                    ? `0 34px 80px -36px ${withAlpha(
                                          school.theme.ink,
                                          0.52,
                                      )}, 0 0 0 1px ${withAlpha(
                                          school.theme.accent,
                                          0.18,
                                      )}, inset 0 1px 0 rgba(255,255,255,0.92)`
                                    : `0 22px 48px -34px ${withAlpha(
                                          school.theme.ink,
                                          0.48,
                                      )}, inset 0 1px 0 rgba(255,255,255,0.38)`,
                            }}
                        >
                            <div
                                className={`pointer-events-none absolute -inset-8 ${
                                    testimonial.featured
                                        ? 'animate-[spin_7s_linear_infinite]'
                                        : 'animate-[spin_14s_linear_infinite]'
                                }`}
                                style={{
                                    background: `conic-gradient(from 90deg, ${withAlpha(
                                        school.theme.accent,
                                        testimonial.featured ? 0.72 : 0.18,
                                    )}, transparent 18%, ${withAlpha(
                                        school.theme.secondary,
                                        testimonial.featured ? 0.58 : 0.14,
                                    )}, transparent 44%, ${withAlpha(
                                        school.theme.primary,
                                        testimonial.featured ? 0.62 : 0.16,
                                    )}, transparent 72%, ${withAlpha(
                                        school.theme.accent,
                                        testimonial.featured ? 0.72 : 0.18,
                                    )})`,
                                    filter: testimonial.featured
                                        ? 'blur(24px)'
                                        : 'blur(30px)',
                                    opacity: testimonial.featured ? 0.9 : 0.42,
                                }}
                            />
                            <div
                                className={`pointer-events-none absolute inset-0 ${
                                    testimonial.featured ? 'animate-pulse' : ''
                                }`}
                                style={{
                                    background: testimonial.featured
                                        ? `radial-gradient(circle at top, ${withAlpha(
                                              school.theme.accent,
                                              0.18,
                                          )}, transparent 38%)`
                                        : 'none',
                                }}
                            />
                            <div
                                className="pointer-events-none absolute inset-0"
                                style={{
                                    background: testimonial.featured
                                        ? 'linear-gradient(135deg, rgba(255,255,255,0.46), transparent 26%, transparent 68%, rgba(255,255,255,0.12) 100%)'
                                        : 'linear-gradient(135deg, rgba(255,255,255,0.18), transparent 24%, transparent 70%, rgba(255,255,255,0.06) 100%)',
                                }}
                            />
                            <div
                                className="pointer-events-none absolute inset-[1px] rounded-[30px] border"
                                style={{
                                    borderColor: testimonial.featured
                                        ? 'rgba(255,255,255,0.72)'
                                        : 'rgba(255,255,255,0.22)',
                                }}
                            />
                            <div
                                className="pointer-events-none absolute inset-[10px] rounded-[24px]"
                                style={{
                                    boxShadow: testimonial.featured
                                        ? `inset 0 0 0 1px ${withAlpha(
                                              school.theme.accent,
                                              0.18,
                                          )}, inset 0 18px 32px -26px rgba(255,255,255,0.92)`
                                        : `inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 16px 28px -26px rgba(255,255,255,0.34)`,
                                }}
                            />
                            <div
                                className="relative mx-auto flex size-20 items-center justify-center overflow-hidden rounded-full text-lg font-semibold text-white"
                                style={{
                                    background: `linear-gradient(135deg, ${school.theme.primary} 0%, ${school.theme.secondary} 60%, ${school.theme.accent} 100%)`,
                                    boxShadow: `0 20px 38px -20px ${withAlpha(
                                        school.theme.ink,
                                        0.8,
                                    )}, inset 0 1px 0 rgba(255,255,255,0.42)`,
                                }}
                            >
                                {testimonial.photo_url ? (
                                    <img
                                        src={testimonial.photo_url}
                                        alt={testimonial.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    testimonial.initials
                                )}
                            </div>

                            <Quote
                                className={`mx-auto mt-4 ${
                                    testimonial.featured
                                        ? 'text-slate-400'
                                        : 'text-white/64'
                                }`}
                                size={18}
                            />

                            <p
                                className={`mt-5 text-sm leading-7 ${
                                    testimonial.featured
                                        ? 'text-slate-700'
                                        : 'text-white/78'
                                }`}
                            >
                                "{testimonial.quote}"
                            </p>

                            <div
                                className={`mt-6 text-lg font-semibold ${
                                    testimonial.featured
                                        ? 'text-slate-950'
                                        : 'text-white'
                                }`}
                            >
                                {testimonial.name}
                            </div>
                            <div
                                className={`mt-1 text-xs font-semibold tracking-[0.22em] uppercase ${
                                    testimonial.featured
                                        ? 'text-slate-400'
                                        : 'text-white/54'
                                }`}
                            >
                                {testimonial.role}
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

function buildStaffTestimonials(
    testimonials: SchoolWebsiteProps['sections']['staff_testimonials'],
) {
    const items = testimonials;
    const fallback = [
        {
            name: 'School Staff',
            role: 'Faculty',
            quote: 'Our team is committed to student growth and a welcoming school experience.',
            photo_url: null,
        },
    ];

    return (items.length > 0 ? items : fallback).map((testimonial, index) => ({
        ...testimonial,
        initials: testimonial.name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join(''),
        originalIndex: index,
    }));
}

function arrangeTestimonials(
    testimonials: Array<ReturnType<typeof buildStaffTestimonials>[number]>,
    activeIndex: number,
) {
    const positions = [
        {
            featured: false,
            top: '50%',
            transform:
                'translate3d(calc(-50% - clamp(10rem, 18vw, 13rem)), calc(-50% + 0.75rem), -120px) rotateY(24deg) scale(0.9)',
        },
        {
            featured: true,
            top: '50%',
            transform: 'translate3d(-50%, -50%, 0) rotateY(0deg) scale(1)',
        },
        {
            featured: false,
            top: '50%',
            transform:
                'translate3d(calc(-50% + clamp(10rem, 18vw, 13rem)), calc(-50% + 0.75rem), -120px) rotateY(-24deg) scale(0.9)',
        },
    ];

    if (testimonials.length <= 1) {
        return testimonials.map((testimonial) => ({
            ...testimonial,
            position: positions[1],
            featured: true,
        }));
    }

    const previousIndex =
        (activeIndex - 1 + testimonials.length) % testimonials.length;
    const nextIndex = (activeIndex + 1) % testimonials.length;
    const visibleIndexes =
        testimonials.length === 2
            ? [activeIndex, activeIndex, nextIndex]
            : [previousIndex, activeIndex, nextIndex];

    return visibleIndexes.map((testimonialIndex, positionIndex) => ({
        ...testimonials[testimonialIndex],
        position: positions[positionIndex],
        featured: positions[positionIndex].featured,
    }));
}

function withAlpha(color: string, alpha: number) {
    const normalized = color.trim();

    if (normalized.startsWith('#')) {
        const hex = normalized.slice(1);
        const value =
            hex.length === 3
                ? hex
                      .split('')
                      .map((char) => char + char)
                      .join('')
                : hex;

        if (value.length === 6) {
            const red = parseInt(value.slice(0, 2), 16);
            const green = parseInt(value.slice(2, 4), 16);
            const blue = parseInt(value.slice(4, 6), 16);

            return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
        }
    }

    return normalized;
}
