import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { SchoolHeroSlide, SchoolWebsiteProps } from '@/types/school';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CalendarDays, Heart, ImageIcon, MapPin, MessageCircle } from 'lucide-react';
import React from 'react';

export default function TenantWebsiteHome(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const contactHref =
        props.page.nav.find((item) => item.key === 'Contact')?.href ??
        props.links.login;
    const galleryHref =
        props.page.nav.find((item) => item.key === 'Gallery')?.href ?? '/gallery';

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="School Website"
            title={school.hero_title}
            intro={school.hero_description}
            heroContent={
                <HomepageHeroSlider
                    slides={school.hero_slides}
                    primaryFallbackHref={
                        props.authenticated
                            ? props.links.dashboard
                            : props.links.login
                    }
                    secondaryFallbackHref={contactHref}
                    schoolName={school.short_name}
                    theme={school.theme}
                    authenticated={props.authenticated}
                />
            }
        >
            <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr]">
                <Card className="rounded-[32px] border-black/5 px-8 py-8 shadow-sm">
                    <div
                        className="text-sm font-semibold tracking-[0.22em] uppercase"
                        style={{ color: school.theme.primary }}
                    >
                        About The School
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                        A complete digital front door for {school.short_name}.
                    </h2>
                    <p className="mt-4 text-base leading-7 text-slate-600">
                        {school.overview}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        {sections.highlights.map((item) => (
                            <span
                                key={item}
                                className="rounded-full px-4 py-2 text-sm font-medium"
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

                <div className="grid gap-6 sm:grid-cols-2">
                    {sections.programs.map((program) => (
                        <Card
                            key={program.title}
                            className="rounded-[28px] px-6 py-6 shadow-sm"
                        >
                            <h3
                                className="text-xl font-semibold"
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
                        <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                            Fresh moments from campus life.
                        </h2>
                    </div>
                    <Button asChild variant="ghost">
                        <Link href={galleryHref}>Open gallery</Link>
                    </Button>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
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
                            <div className="px-6 py-6">
                                <div className="flex flex-wrap gap-2 text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                    <span className="rounded-full bg-slate-100 px-3 py-1">
                                        {event.images_count} images
                                    </span>
                                    <span className="rounded-full bg-slate-100 px-3 py-1">
                                        {event.videos_count} videos
                                    </span>
                                </div>
                                <h3 className="mt-4 text-xl font-semibold text-slate-950">
                                    {event.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                    {event.excerpt}
                                </p>
                                <div className="mt-4 grid gap-2 text-sm text-slate-500">
                                    <div className="flex items-center gap-2">
                                        <CalendarDays className="size-4" />
                                        <span>{event.event_date ?? 'Recent event'}</span>
                                    </div>
                                    {event.location && (
                                        <div className="flex items-center gap-2">
                                            <MapPin className="size-4" />
                                            <span>{event.location}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-500">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
                                        <Heart className="size-4" />
                                        {event.likes_count}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
                                        <MessageCircle className="size-4" />
                                        {event.comments_count}
                                    </span>
                                </div>
                                <div className="mt-6">
                                    <Link
                                        href={event.show_url}
                                        className="inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold text-white no-underline shadow-lg"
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
        </TenantWebsiteLayout>
    );
}

function HomepageHeroSlider({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    theme,
    authenticated,
}: {
    slides: SchoolHeroSlide[];
    primaryFallbackHref: string;
    secondaryFallbackHref: string;
    schoolName: string;
    theme: SchoolWebsiteProps['school']['theme'];
    authenticated: boolean;
}) {
    const { language } = useWebsiteLanguage();
    const [activeIndex, setActiveIndex] = React.useState(0);
    const [activeImageIndex, setActiveImageIndex] = React.useState(0);
    const visibleSlides = slides.filter((slide) => slide.is_active);
    const goToPreviousSlide = React.useCallback(() => {
        if (visibleSlides.length <= 1) {
            return;
        }

        setActiveIndex((current) =>
            current === 0 ? visibleSlides.length - 1 : current - 1,
        );
    }, [visibleSlides.length]);

    const goToNextSlide = React.useCallback(() => {
        if (visibleSlides.length <= 1) {
            return;
        }

        setActiveIndex((current) => (current + 1) % visibleSlides.length);
    }, [visibleSlides.length]);

    React.useEffect(() => {
        if (visibleSlides.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            goToNextSlide();
        }, 5000);

        return () => window.clearInterval(interval);
    }, [goToNextSlide, visibleSlides.length]);

    React.useEffect(() => {
        if (activeIndex >= visibleSlides.length) {
            setActiveIndex(0);
        }
    }, [activeIndex, visibleSlides.length]);

    const activeSlide = visibleSlides[activeIndex];
    const activeImages = activeSlide?.images ?? [];
    const activeImage = activeImages[activeImageIndex] ?? null;
    const heroArtwork =
        activeImage?.image_url || activeSlide?.image_url || null;
    const slideBadge = pickLocalizedValue(
        language,
        activeSlide?.badge_en,
        activeSlide?.badge_hi,
    );
    const slideTitle = pickLocalizedValue(
        language,
        activeSlide?.title_en,
        activeSlide?.title_hi,
    );
    const slideDescription = pickLocalizedValue(
        language,
        activeSlide?.description_en,
        activeSlide?.description_hi,
    );
    const primaryLabel = pickLocalizedValue(
        language,
        activeSlide?.primary_label_en,
        activeSlide?.primary_label_hi,
    );
    const secondaryLabel = pickLocalizedValue(
        language,
        activeSlide?.secondary_label_en,
        activeSlide?.secondary_label_hi,
    );
    const descriptionLines = (slideDescription ?? '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    const bulletItems = descriptionLines
        .map((line) => line.replace(/^[-*•]\s*/, ''))
        .filter(Boolean);
    const renderAsList =
        bulletItems.length > 1 ||
        descriptionLines.some((line) => /^[-*•]\s+/.test(line));

    React.useEffect(() => {
        setActiveImageIndex(0);
    }, [activeIndex]);

    React.useEffect(() => {
        if (activeImageIndex >= activeImages.length) {
            setActiveImageIndex(0);
        }
    }, [activeImageIndex, activeImages.length]);

    React.useEffect(() => {
        if (activeImages.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveImageIndex(
                (current) => (current + 1) % activeImages.length,
            );
        }, 3200);

        return () => window.clearInterval(interval);
    }, [activeImages.length]);

    if (!activeSlide) {
        return null;
    }

    return (
        <div
            className="relative overflow-hidden rounded-[40px] shadow-2xl ring-1 ring-black/5"
            style={{
                background: `linear-gradient(120deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
            }}
        >
            <div
                className="absolute inset-0"
                style={{
                    background: heroArtwork
                        ? `linear-gradient(90deg, rgba(24,10,3,0.55) 0%, rgba(24,10,3,0.28) 38%, rgba(24,10,3,0.16) 100%), url(${heroArtwork}) center/cover`
                        : `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                    opacity: heroArtwork ? 0.24 : 1,
                }}
            />
            <div
                className="absolute inset-0"
                style={{
                    background: `linear-gradient(90deg, rgba(255,145,0,0.72) 0%, rgba(242,105,32,0.56) 45%, rgba(220,76,43,0.5) 100%)`,
                }}
            />
            <div
                className="absolute inset-y-0 left-0 hidden w-[52%] lg:block"
                style={{
                    background: heroArtwork
                        ? `linear-gradient(90deg, rgba(255,145,0,0.32), rgba(255,145,0,0.08)), url(${heroArtwork}) center/cover`
                        : 'none',
                    opacity: heroArtwork ? 0.4 : 0,
                    mixBlendMode: 'screen',
                    clipPath: 'ellipse(72% 86% at 34% 50%)',
                }}
            />
            <div className="absolute inset-y-0 left-6 z-20 hidden items-center lg:flex">
                {visibleSlides.length > 1 && (
                    <button
                        type="button"
                        className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/8 text-white backdrop-blur transition hover:bg-white/16"
                        onClick={goToPreviousSlide}
                        aria-label="Show previous slide"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </button>
                )}
            </div>
            <div className="absolute inset-y-0 right-6 z-20 hidden items-center lg:flex">
                {visibleSlides.length > 1 && (
                    <button
                        type="button"
                        className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/8 text-white backdrop-blur transition hover:bg-white/16"
                        onClick={goToNextSlide}
                        aria-label="Show next slide"
                    >
                        <ArrowRight className="h-6 w-6" />
                    </button>
                )}
            </div>
            <div className="absolute top-1/2 left-[52%] hidden h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/18 lg:block" />
            <div className="absolute bottom-12 left-1/2 hidden h-28 w-28 -translate-x-[12rem] rounded-full border border-white/10 bg-white/8 lg:block" />
            <div className="relative z-10 mx-auto max-w-7xl px-6 py-14 md:px-8 md:py-16 lg:min-h-[580px] lg:px-16">
                <div className="flex min-h-[440px] items-center">
                    <div className="grid w-full gap-12 lg:grid-cols-[minmax(0,1.1fr)_360px] lg:items-center">
                        <div className="max-w-3xl">
                            <div className="inline-flex items-center gap-3 rounded-full bg-white px-4 py-3 text-sm font-semibold tracking-[0.16em] text-[#d9541e] uppercase shadow-lg">
                                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#f59f7b] text-sm">
                                    PLAY
                                </span>
                                <span>{slideBadge || schoolName}</span>
                            </div>
                            <h1 className="mt-7 max-w-3xl text-4xl leading-[0.95] font-black tracking-tight text-white uppercase sm:text-5xl lg:text-[4.6rem]">
                                {slideTitle || schoolName}
                            </h1>
                            {renderAsList ? (
                                <ul className="mt-6 max-w-2xl space-y-3 text-base leading-7 text-white/92 sm:text-lg">
                                    {bulletItems.map((item, index) => (
                                        <li
                                            key={`${item}-${index}`}
                                            className="flex items-start gap-3"
                                        >
                                            <span
                                                className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full"
                                                style={{
                                                    backgroundColor: '#fff7ed',
                                                }}
                                            />
                                            <span className="leading-7">
                                                {item}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-5 max-w-2xl text-lg leading-8 text-white/88 sm:text-[1.32rem]">
                                    {slideDescription ||
                                        'Keep homepage updates fresh with admissions ads and important school announcements.'}
                                </p>
                            )}

                            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                                <Button
                                    asChild
                                    size="lg"
                                    className="h-14 rounded-full border-0 bg-white px-8 text-sm font-semibold tracking-[0.22em] text-[#da5a23] uppercase shadow-xl hover:bg-white/95"
                                    style={{
                                        background: '#ffffff',
                                    }}
                                >
                                    <Link
                                        href={
                                            activeSlide.primary_href ||
                                            primaryFallbackHref
                                        }
                                    >
                                        {primaryLabel ||
                                            (authenticated
                                                ? 'Open Dashboard'
                                                : 'Enter Portal')}
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    size="lg"
                                    className="h-14 rounded-full border-white/70 bg-transparent px-8 text-sm font-semibold tracking-[0.22em] text-white uppercase hover:bg-white/10"
                                >
                                    <Link
                                        href={
                                            activeSlide.secondary_href ||
                                            secondaryFallbackHref
                                        }
                                    >
                                        {secondaryLabel || 'Contact School'}
                                    </Link>
                                </Button>
                            </div>

                            <div className="mt-10 flex flex-wrap items-center gap-4 text-white/75">
                                <div className="text-sm font-semibold tracking-[0.24em] uppercase">
                                    IOS
                                </div>
                                <div className="text-sm font-semibold tracking-[0.24em] uppercase">
                                    APK
                                </div>
                                <div className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.24em] text-white/90 uppercase backdrop-blur">
                                    Smart layered slider
                                </div>
                            </div>
                        </div>
                        <div className="relative mx-auto w-full max-w-[360px]">
                            <div className="absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/16" />
                            <div className="relative rounded-[10px] bg-[#2e1b16]/18 p-3 shadow-[0_28px_60px_rgba(40,14,5,0.25)]">
                                {heroArtwork ? (
                                    <img
                                        src={heroArtwork}
                                        alt={
                                            pickLocalizedValue(
                                                language,
                                                activeImage?.alt_text_en,
                                                activeImage?.alt_text_hi,
                                            ) ||
                                            slideTitle ||
                                            schoolName
                                        }
                                        className="aspect-square w-full rounded-[4px] object-cover shadow-2xl"
                                    />
                                ) : (
                                    <div className="flex aspect-square w-full items-center justify-center rounded-[4px] border border-white/20 bg-black/20 text-center text-white/80">
                                        <div>
                                            <div className="text-xs tracking-[0.3em] text-white/60 uppercase">
                                                Featured Slide
                                            </div>
                                            <div className="mt-3 px-6 text-2xl font-bold">
                                                {slideTitle || schoolName}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                            {visibleSlides.length > 1 && (
                                <div className="mt-8 flex items-center justify-center gap-5 text-sm font-semibold text-white/85">
                                    {visibleSlides.map((slide, index) => {
                                        const active = index === activeIndex;

                                        return (
                                            <button
                                                key={slide.id}
                                                type="button"
                                                className="relative min-w-5 text-center transition"
                                                onClick={() =>
                                                    setActiveIndex(index)
                                                }
                                                aria-label={`Show slide ${index + 1}`}
                                            >
                                                <span
                                                    className={
                                                        active
                                                            ? 'text-white'
                                                            : 'text-white/65'
                                                    }
                                                >
                                                    {index + 1}
                                                </span>
                                                {active && (
                                                    <span className="absolute top-1/2 left-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {activeImages.length > 1 && (
                            <div className="mt-2 flex flex-wrap justify-center gap-2 lg:justify-start">
                                {activeImages.map((image, imageIndex) => {
                                    const isActiveImage =
                                        imageIndex === activeImageIndex;

                                    return (
                                        <button
                                            key={`${image.image_url}-${imageIndex}`}
                                            type="button"
                                            className="h-2.5 w-10 rounded-full border-0 transition"
                                            style={{
                                                backgroundColor: isActiveImage
                                                    ? '#ffffff'
                                                    : 'rgba(255,255,255,0.35)',
                                            }}
                                            onClick={() =>
                                                setActiveImageIndex(imageIndex)
                                            }
                                            aria-label={`Show image ${imageIndex + 1}`}
                                        />
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
