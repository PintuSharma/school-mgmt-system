import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import * as React from 'react';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { TenantThemeHomeHeroProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function SunriseThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    authenticated,
}: TenantThemeHomeHeroProps) {
    const { language } = useWebsiteLanguage();
    const visibleSlides = slides.filter((slide) => slide.is_active);
    const [activeIndex, setActiveIndex] = React.useState(0);
    const [activeImageIndex, setActiveImageIndex] = React.useState(0);

    React.useEffect(() => {
        if (visibleSlides.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % visibleSlides.length);
        }, 5000);

        return () => window.clearInterval(interval);
    }, [visibleSlides.length]);

    React.useEffect(() => {
        if (activeIndex >= visibleSlides.length) {
            setActiveIndex(0);
        }
    }, [activeIndex, visibleSlides.length]);

    const activeSlide = visibleSlides[activeIndex] ?? null;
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
        <section
            className="sunrise-home-hero relative overflow-hidden rounded-[42px] border border-[#fed7aa]/70 shadow-[0_42px_100px_-60px_rgba(124,45,18,0.62)] ring-1 ring-black/5"
            style={{
                background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.secondary} 100%)`,
            }}
        >
            <div
                className="sunrise-home-hero__image-overlay absolute inset-0"
                style={{
                    background: heroArtwork
                        ? `linear-gradient(90deg, rgba(24,10,3,0.55) 0%, rgba(24,10,3,0.28) 38%, rgba(24,10,3,0.16) 100%), url(${heroArtwork}) center/cover`
                        : `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    opacity: heroArtwork ? 0.24 : 1,
                }}
            />
            <div
                className="sunrise-home-hero__accent-overlay absolute inset-0"
                style={{
                    background:
                        'linear-gradient(90deg, rgba(255,145,0,0.72) 0%, rgba(242,105,32,0.56) 45%, rgba(220,76,43,0.5) 100%)',
                }}
            />
            <div
                className="sunrise-home-hero__side-glow absolute inset-y-0 left-0 hidden w-[52%] lg:block"
                style={
                    heroArtwork
                        ? {
                              background: `linear-gradient(90deg, rgba(255,145,0,0.32), rgba(255,145,0,0.08)), url(${heroArtwork}) center/cover`,
                              opacity: 0.4,
                              mixBlendMode: 'screen',
                              clipPath: 'ellipse(72% 86% at 34% 50%)',
                          }
                        : {
                              background: 'none',
                              opacity: 0,
                          }
                }
            />
            <div className="sunrise-home-hero__nav sunrise-home-hero__nav--prev absolute inset-y-0 left-6 z-20 hidden items-center lg:flex">
                {visibleSlides.length > 1 && (
                    <button
                        type="button"
                        className="sunrise-home-hero__nav-button inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/8 text-white backdrop-blur transition hover:bg-white/16"
                        onClick={() =>
                            setActiveIndex((current) =>
                                current === 0
                                    ? visibleSlides.length - 1
                                    : current - 1,
                            )
                        }
                        aria-label="Show previous slide"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </button>
                )}
            </div>
            <div className="sunrise-home-hero__nav sunrise-home-hero__nav--next absolute inset-y-0 right-6 z-20 hidden items-center lg:flex">
                {visibleSlides.length > 1 && (
                    <button
                        type="button"
                        className="sunrise-home-hero__nav-button inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/8 text-white backdrop-blur transition hover:bg-white/16"
                        onClick={() =>
                            setActiveIndex(
                                (current) =>
                                    (current + 1) % visibleSlides.length,
                            )
                        }
                        aria-label="Show next slide"
                    >
                        <ArrowRight className="h-6 w-6" />
                    </button>
                )}
            </div>
            <div
                className="sunrise-home-hero__center-glow absolute top-1/2 left-[52%] hidden h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/18 lg:block"
                style={{}}
            />
            <div className="sunrise-home-hero__corner-glow absolute bottom-12 left-1/2 hidden h-28 w-28 -translate-x-[12rem] rounded-full border border-white/10 bg-white/8 lg:block" />
            <div className="sunrise-home-hero__content relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 md:px-8 md:py-16 lg:min-h-[580px] lg:px-16">
                <div className="sunrise-home-hero__stage flex min-h-[auto] items-center sm:min-h-[440px]">
                    <div className="sunrise-home-hero__grid grid w-full gap-8 sm:gap-10 lg:grid-cols-[minmax(0,1.1fr)_360px] lg:items-center lg:gap-12">
                        <div className="sunrise-home-hero__copy max-w-3xl">
                            <div className="sunrise-home-hero__badge inline-flex max-w-full flex-wrap items-center gap-2 rounded-full bg-white px-3 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#d9541e] uppercase shadow-lg sm:gap-3 sm:px-4 sm:py-3 sm:text-sm sm:tracking-[0.16em]">
                                <span className="sunrise-home-hero__badge-mark inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#f59f7b] text-xs sm:h-8 sm:w-8 sm:text-sm">
                                    PLAY
                                </span>
                                <span>{slideBadge || schoolName}</span>
                            </div>
                            <h1 className="sunrise-home-hero__title mt-6 max-w-3xl text-[2rem] leading-[0.98] font-black tracking-tight text-white uppercase sm:mt-7 sm:text-5xl lg:text-[4.6rem]">
                                {slideTitle || schoolName}
                            </h1>
                            {renderAsList ? (
                                <ul className="sunrise-home-hero__description-list mt-6 max-w-2xl space-y-3 text-base leading-7 text-white/92 sm:text-lg">
                                    {bulletItems.map((item, index) => (
                                        <li
                                            key={`${item}-${index}`}
                                            className="sunrise-home-hero__description-item flex items-start gap-3"
                                        >
                                            <span className="sunrise-home-hero__description-dot mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#fff7ed]" />
                                            <span className="leading-7">
                                                {item}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="sunrise-home-hero__description mt-5 max-w-2xl text-base leading-7 text-white/88 sm:text-[1.32rem] sm:leading-8">
                                    {slideDescription ||
                                        'Keep homepage updates fresh with admissions ads and important school announcements.'}
                                </p>
                            )}

                            <div className="sunrise-home-hero__actions mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:gap-4">
                                <Button
                                    asChild
                                    size="lg"
                                    className="sunrise-home-hero__primary-action h-12 w-full rounded-full border-0 bg-white px-6 text-sm font-semibold tracking-[0.18em] text-[#da5a23] uppercase shadow-xl hover:bg-white/95 sm:h-14 sm:w-auto sm:px-8 sm:tracking-[0.22em]"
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
                                    className="sunrise-home-hero__secondary-action h-12 w-full rounded-full border-white/70 bg-transparent px-6 text-sm font-semibold tracking-[0.18em] text-white uppercase hover:bg-white/10 sm:h-14 sm:w-auto sm:px-8 sm:tracking-[0.22em]"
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

                            <div className="sunrise-home-hero__meta mt-8 flex flex-wrap items-center gap-3 text-white/75 sm:mt-10 sm:gap-4">
                                <div className="sunrise-home-hero__meta-pill text-xs font-semibold tracking-[0.18em] uppercase sm:text-sm sm:tracking-[0.24em]">
                                    IOS
                                </div>
                                <div className="sunrise-home-hero__meta-pill text-xs font-semibold tracking-[0.18em] uppercase sm:text-sm sm:tracking-[0.24em]">
                                    APK
                                </div>
                                <div className="sunrise-home-hero__meta-pill rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[11px] font-semibold tracking-[0.18em] text-white/90 uppercase backdrop-blur sm:px-4 sm:text-xs sm:tracking-[0.24em]">
                                    Smart layered slider
                                </div>
                            </div>
                        </div>

                        <div className="sunrise-home-hero__artwork relative mx-auto w-full max-w-[280px] sm:max-w-[320px] lg:max-w-[360px]">
                            <div className="sunrise-home-hero__artwork-halo absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/16" />
                            <div className="sunrise-home-hero__artwork-frame relative rounded-[10px] bg-[#2e1b16]/18 p-3 shadow-[0_28px_60px_rgba(40,14,5,0.25)]">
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
                                        className="sunrise-home-hero__artwork-image aspect-square w-full rounded-[4px] object-cover shadow-2xl"
                                    />
                                ) : (
                                    <div className="sunrise-home-hero__artwork-fallback flex aspect-square w-full items-center justify-center rounded-[4px] border border-white/20 bg-black/20 text-center text-white/80">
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
                                <div className="sunrise-home-hero__slide-indicators mt-8 flex items-center justify-center gap-5 text-sm font-semibold text-white/85">
                                    {visibleSlides.map((slide, index) => {
                                        const active = index === activeIndex;

                                        return (
                                            <button
                                                key={slide.id}
                                                type="button"
                                                className="sunrise-home-hero__slide-indicator relative min-w-5 text-center transition"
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
                                                    <span className="sunrise-home-hero__slide-indicator-ring absolute top-1/2 left-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {activeImages.length > 1 && (
                            <div className="sunrise-home-hero__image-dots mt-2 flex flex-wrap justify-center gap-2 lg:justify-start">
                                {activeImages.map((image, imageIndex) => {
                                    const isActiveImage =
                                        imageIndex === activeImageIndex;

                                    return (
                                        <button
                                            key={`${image.image_url}-${imageIndex}`}
                                            type="button"
                                            className={cn(
                                                'sunrise-home-hero__image-dot h-2.5 w-10 rounded-full border-0 transition',
                                                isActiveImage
                                                    ? 'bg-white'
                                                    : 'bg-white/35',
                                            )}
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
        </section>
    );
}
