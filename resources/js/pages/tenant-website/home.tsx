import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolWebsiteProps } from '@/types/school';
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

export default function TenantWebsiteHome(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const contactHref =
        props.page.nav.find((item) => item.key === 'Contact')?.href ??
        props.links.login;
    const galleryHref =
        props.page.nav.find((item) => item.key === 'Gallery')?.href ??
        '/gallery';
    const theme = resolveTenantTheme(school.theme.key);
    const HomeHero = theme.HomeHero;
    const HomeSections = theme.HomeSections;

    if (HomeSections) {
        return (
            <TenantWebsiteLayout
                {...props}
                eyebrow="School Website"
                title={school.hero_title}
                intro={school.hero_description}
                heroContent={
                    <HomeHero
                        slides={school.hero_slides}
                        primaryFallbackHref={
                            props.authenticated
                                ? props.links.dashboard
                                : props.links.login
                        }
                        secondaryFallbackHref={contactHref}
                        schoolName={school.short_name}
                        schoolPhone={school.phone}
                        schoolEmail={school.email}
                        schoolLocation={school.location}
                        schoolBoard={school.board}
                        schoolHeroTitle={school.hero_title}
                        schoolHeroDescription={school.hero_description}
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
                <StaffTestimonialsSection {...props} />
            </TenantWebsiteLayout>
        );
    }

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="School Website"
            title={school.hero_title}
            intro={school.hero_description}
            heroContent={
                <HomeHero
                    slides={school.hero_slides}
                    primaryFallbackHref={
                        props.authenticated
                            ? props.links.dashboard
                            : props.links.login
                    }
                    secondaryFallbackHref={contactHref}
                    schoolName={school.short_name}
                    schoolPhone={school.phone}
                    schoolEmail={school.email}
                    schoolLocation={school.location}
                    schoolBoard={school.board}
                    schoolHeroTitle={school.hero_title}
                    schoolHeroDescription={school.hero_description}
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
                        About The School
                    </div>
                    <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                        A complete digital front door for {school.short_name}.
                    </h2>
                    <p className="mt-4 text-base leading-7 text-slate-600">
                        {school.overview}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        {sections.highlights.map((item) => (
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
                            key={program.title}
                            className="rounded-[28px] px-5 py-5 shadow-sm sm:px-6 sm:py-6"
                        >
                            <h3
                                className="text-lg font-semibold sm:text-xl"
                                style={{ color: school.theme.ink }}
                            >
                                {program.title}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {program.description}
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
                            Recent Events
                        </div>
                        <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                            Fresh moments from campus life.
                        </h2>
                    </div>
                    <Button
                        asChild
                        variant="ghost"
                        className="w-fit px-3 text-xs sm:px-4 sm:text-sm"
                    >
                        <Link href={galleryHref}>Open gallery</Link>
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
                                        {event.images_count} images
                                    </span>
                                    <span className="rounded-full bg-slate-100 px-2 py-1 sm:px-3 sm:py-1">
                                        {event.videos_count} videos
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
                                            {event.event_date ?? 'Recent event'}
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
                                        View event
                                    </Link>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </section>

            <StaffTestimonialsSection {...props} />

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

    return (
        <section className="mt-8 overflow-hidden rounded-[32px]">
            <div
                className="relative overflow-hidden rounded-[32px] px-6 py-10 text-white sm:px-8 sm:py-14 lg:px-10"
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
                <div className="mx-auto max-w-3xl text-center">
                    <div className="text-xs font-semibold tracking-[0.28em] uppercase text-white/64">
                        Staff Voices
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                        Families trust the people
                        <br className="hidden sm:block" /> behind the school.
                    </h2>
                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/72 sm:text-base">
                        A testimonial block styled from the active theme so it
                        feels native across every school website.
                    </p>
                </div>

                <div className="relative mx-auto mt-12 flex min-h-[22rem] max-w-5xl items-center justify-center">
                    {testimonials.map((testimonial, index) => (
                        <article
                            key={`${testimonial.name}-${index}`}
                            className={`absolute w-full max-w-[18rem] rounded-[28px] border p-5 text-center shadow-[0_24px_60px_-36px_rgba(15,23,42,0.62)] backdrop-blur-xl sm:max-w-[20rem] sm:p-6 ${
                                testimonial.featured ? '' : 'hidden sm:block'
                            }`}
                            style={{
                                left: '50%',
                                top: testimonial.position.top,
                                transform: testimonial.position.transform,
                                opacity: testimonial.featured ? 1 : 0.44,
                                zIndex: testimonial.featured ? 3 : 1,
                                background: testimonial.featured
                                    ? 'linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,255,255,0.93))'
                                    : 'linear-gradient(180deg, rgba(255,255,255,0.3), rgba(255,255,255,0.18))',
                                borderColor: testimonial.featured
                                    ? withAlpha(school.theme.accent, 0.34)
                                    : 'rgba(255,255,255,0.16)',
                            }}
                        >
                            <div
                                className="mx-auto flex size-16 items-center justify-center overflow-hidden rounded-full text-lg font-semibold text-white"
                                style={{
                                    background: `linear-gradient(135deg, ${school.theme.primary} 0%, ${school.theme.secondary} 60%, ${school.theme.accent} 100%)`,
                                    boxShadow: `0 18px 34px -22px ${withAlpha(
                                        school.theme.ink,
                                        0.8,
                                    )}`,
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
                                className={`mt-4 text-sm leading-7 ${
                                    testimonial.featured
                                        ? 'text-slate-700'
                                        : 'text-white/78'
                                }`}
                            >
                                "{testimonial.quote}"
                            </p>

                            <div
                                className={`mt-5 text-lg font-semibold ${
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

function buildStaffTestimonials(testimonials: SchoolWebsiteProps['sections']['staff_testimonials']) {
    const items = testimonials.slice(0, 3);
    const fallback = [
        { name: 'School Staff', role: 'Faculty', quote: 'Our team is committed to student growth and a welcoming school experience.' },
    ];
    const positions = [
        {
            featured: false,
            top: '4.75rem',
            transform: 'translateX(calc(-50% - clamp(9rem, 18vw, 12rem))) scale(0.88)',
        },
        {
            featured: true,
            top: '0',
            transform: 'translateX(-50%)',
        },
        {
            featured: false,
            top: '4.75rem',
            transform: 'translateX(calc(-50% + clamp(9rem, 18vw, 12rem))) scale(0.88)',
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
        position: positions[index] ?? positions[1],
        featured: positions[index]?.featured ?? true,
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
