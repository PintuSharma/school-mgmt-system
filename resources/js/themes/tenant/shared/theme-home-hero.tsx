import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { TenantThemeHomeHeroProps } from '../types';

export type ThemeHomeHeroConfig = {
    rootClassName?: string;
    rootStyle?: React.CSSProperties;
    imageOverlayStyle?: React.CSSProperties;
    accentOverlayStyle?: React.CSSProperties;
    sideGlowClassName?: string;
    sideGlowStyle?: React.CSSProperties;
    centerGlowClassName?: string;
    centerGlowStyle?: React.CSSProperties;
    cornerGlowClassName?: string;
    cornerGlowStyle?: React.CSSProperties;
    navButtonClassName?: string;
    badgeClassName?: string;
    badgeStyle?: React.CSSProperties;
    badgeIconClassName?: string;
    badgeIconStyle?: React.CSSProperties;
    titleClassName?: string;
    descriptionClassName?: string;
    bulletClassName?: string;
    bulletDotStyle?: React.CSSProperties;
    primaryButtonClassName?: string;
    primaryButtonStyle?: React.CSSProperties;
    secondaryButtonClassName?: string;
    metaWrapClassName?: string;
    metaPillClassName?: string;
    mediaWrapClassName?: string;
    mediaHaloClassName?: string;
    mediaHaloStyle?: React.CSSProperties;
    mediaFrameClassName?: string;
    mediaFrameStyle?: React.CSSProperties;
    mediaImageClassName?: string;
    mediaFallbackClassName?: string;
    slideIndicatorClassName?: string;
    slideIndicatorActiveClassName?: string;
    slideIndicatorRingClassName?: string;
    imageDotActiveStyle?: React.CSSProperties;
    imageDotInactiveStyle?: React.CSSProperties;
};

export default function ThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    theme,
    authenticated,
    config,
}: TenantThemeHomeHeroProps & { config?: ThemeHomeHeroConfig }) {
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
            className={cn(
                'relative overflow-hidden rounded-[40px] shadow-2xl ring-1 ring-black/5',
                config?.rootClassName,
            )}
            style={
                config?.rootStyle ?? {
                    background: `linear-gradient(120deg, ${theme.primary} 0%, ${theme.secondary} 100%)`,
                }
            }
        >
            <div
                className="absolute inset-0"
                style={
                    config?.imageOverlayStyle ?? {
                        background: heroArtwork
                            ? `linear-gradient(90deg, rgba(24,10,3,0.55) 0%, rgba(24,10,3,0.28) 38%, rgba(24,10,3,0.16) 100%), url(${heroArtwork}) center/cover`
                            : `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                        opacity: heroArtwork ? 0.24 : 1,
                    }
                }
            />
            <div
                className="absolute inset-0"
                style={
                    config?.accentOverlayStyle ?? {
                        background:
                            'linear-gradient(90deg, rgba(255,145,0,0.72) 0%, rgba(242,105,32,0.56) 45%, rgba(220,76,43,0.5) 100%)',
                    }
                }
            />
            <div
                className={cn(
                    'absolute inset-y-0 left-0 hidden w-[52%] lg:block',
                    config?.sideGlowClassName,
                )}
                style={
                    config?.sideGlowStyle ?? {
                        background: heroArtwork
                            ? `linear-gradient(90deg, rgba(255,145,0,0.32), rgba(255,145,0,0.08)), url(${heroArtwork}) center/cover`
                            : 'none',
                        opacity: heroArtwork ? 0.4 : 0,
                        mixBlendMode: 'screen',
                        clipPath: 'ellipse(72% 86% at 34% 50%)',
                    }
                }
            />
            <div className="absolute inset-y-0 left-6 z-20 hidden items-center lg:flex">
                {visibleSlides.length > 1 && (
                    <button
                        type="button"
                        className={cn(
                            'inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/8 text-white backdrop-blur transition hover:bg-white/16',
                            config?.navButtonClassName,
                        )}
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
                        className={cn(
                            'inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/8 text-white backdrop-blur transition hover:bg-white/16',
                            config?.navButtonClassName,
                        )}
                        onClick={goToNextSlide}
                        aria-label="Show next slide"
                    >
                        <ArrowRight className="h-6 w-6" />
                    </button>
                )}
            </div>
            <div
                className={cn(
                    'absolute top-1/2 left-[52%] hidden h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/18 lg:block',
                    config?.centerGlowClassName,
                )}
                style={config?.centerGlowStyle}
            />
            <div
                className={cn(
                    'absolute bottom-12 left-1/2 hidden h-28 w-28 -translate-x-[12rem] rounded-full border border-white/10 bg-white/8 lg:block',
                    config?.cornerGlowClassName,
                )}
                style={config?.cornerGlowStyle}
            />
            <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 md:px-8 md:py-16 lg:min-h-[580px] lg:px-16">
                <div className="flex min-h-[auto] items-center sm:min-h-[440px]">
                    <div className="grid w-full gap-8 sm:gap-10 lg:grid-cols-[minmax(0,1.1fr)_360px] lg:items-center lg:gap-12">
                        <div className="max-w-3xl">
                            <div
                                className={cn(
                                    'inline-flex max-w-full flex-wrap items-center gap-2 rounded-full bg-white px-3 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#d9541e] uppercase shadow-lg sm:gap-3 sm:px-4 sm:py-3 sm:text-sm sm:tracking-[0.16em]',
                                    config?.badgeClassName,
                                )}
                                style={config?.badgeStyle}
                            >
                                <span
                                    className={cn(
                                        'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#f59f7b] text-xs sm:h-8 sm:w-8 sm:text-sm',
                                        config?.badgeIconClassName,
                                    )}
                                    style={config?.badgeIconStyle}
                                >
                                    PLAY
                                </span>
                                <span>{slideBadge || schoolName}</span>
                            </div>
                            <h1
                                className={cn(
                                    'mt-6 max-w-3xl text-[2rem] leading-[0.98] font-black tracking-tight text-white uppercase sm:mt-7 sm:text-5xl lg:text-[4.6rem]',
                                    config?.titleClassName,
                                )}
                            >
                                {slideTitle || schoolName}
                            </h1>
                            {renderAsList ? (
                                <ul className="mt-6 max-w-2xl space-y-3 text-base leading-7 text-white/92 sm:text-lg">
                                    {bulletItems.map((item, index) => (
                                        <li
                                            key={`${item}-${index}`}
                                            className={cn(
                                                'flex items-start gap-3',
                                                config?.bulletClassName,
                                            )}
                                        >
                                            <span
                                                className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full"
                                                style={
                                                    config?.bulletDotStyle ?? {
                                                        backgroundColor:
                                                            '#fff7ed',
                                                    }
                                                }
                                            />
                                            <span className="leading-7">
                                                {item}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p
                                    className={cn(
                                        'mt-5 max-w-2xl text-base leading-7 text-white/88 sm:text-[1.32rem] sm:leading-8',
                                        config?.descriptionClassName,
                                    )}
                                >
                                    {slideDescription ||
                                        'Keep homepage updates fresh with admissions ads and important school announcements.'}
                                </p>
                            )}

                            <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:gap-4">
                                <Button
                                    asChild
                                    size="lg"
                                    className={cn(
                                        'h-12 w-full rounded-full border-0 bg-white px-6 text-sm font-semibold tracking-[0.18em] text-[#da5a23] uppercase shadow-xl hover:bg-white/95 sm:h-14 sm:w-auto sm:px-8 sm:tracking-[0.22em]',
                                        config?.primaryButtonClassName,
                                    )}
                                    style={config?.primaryButtonStyle}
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
                                    className={cn(
                                        'h-12 w-full rounded-full border-white/70 bg-transparent px-6 text-sm font-semibold tracking-[0.18em] text-white uppercase hover:bg-white/10 sm:h-14 sm:w-auto sm:px-8 sm:tracking-[0.22em]',
                                        config?.secondaryButtonClassName,
                                    )}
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

                            <div
                                className={cn(
                                    'mt-8 flex flex-wrap items-center gap-3 text-white/75 sm:mt-10 sm:gap-4',
                                    config?.metaWrapClassName,
                                )}
                            >
                                <div
                                    className={cn(
                                        'text-xs font-semibold tracking-[0.18em] uppercase sm:text-sm sm:tracking-[0.24em]',
                                        config?.metaPillClassName,
                                    )}
                                >
                                    IOS
                                </div>
                                <div
                                    className={cn(
                                        'text-xs font-semibold tracking-[0.18em] uppercase sm:text-sm sm:tracking-[0.24em]',
                                        config?.metaPillClassName,
                                    )}
                                >
                                    APK
                                </div>
                                <div
                                    className={cn(
                                        'rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[11px] font-semibold tracking-[0.18em] text-white/90 uppercase backdrop-blur sm:px-4 sm:text-xs sm:tracking-[0.24em]',
                                        config?.metaPillClassName,
                                    )}
                                >
                                    Smart layered slider
                                </div>
                            </div>
                        </div>
                        <div
                            className={cn(
                                'relative mx-auto w-full max-w-[280px] sm:max-w-[320px] lg:max-w-[360px]',
                                config?.mediaWrapClassName,
                            )}
                        >
                            <div
                                className={cn(
                                    'absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/16',
                                    config?.mediaHaloClassName,
                                )}
                                style={config?.mediaHaloStyle}
                            />
                            <div
                                className={cn(
                                    'relative rounded-[10px] bg-[#2e1b16]/18 p-3 shadow-[0_28px_60px_rgba(40,14,5,0.25)]',
                                    config?.mediaFrameClassName,
                                )}
                                style={config?.mediaFrameStyle}
                            >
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
                                        className={cn(
                                            'aspect-square w-full rounded-[4px] object-cover shadow-2xl',
                                            config?.mediaImageClassName,
                                        )}
                                    />
                                ) : (
                                    <div
                                        className={cn(
                                            'flex aspect-square w-full items-center justify-center rounded-[4px] border border-white/20 bg-black/20 text-center text-white/80',
                                            config?.mediaFallbackClassName,
                                        )}
                                    >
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
                                                    className={cn(
                                                        active
                                                            ? 'text-white'
                                                            : 'text-white/65',
                                                        config?.slideIndicatorClassName,
                                                        active &&
                                                            config?.slideIndicatorActiveClassName,
                                                    )}
                                                >
                                                    {index + 1}
                                                </span>
                                                {active && (
                                                    <span
                                                        className={cn(
                                                            'absolute top-1/2 left-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80',
                                                            config?.slideIndicatorRingClassName,
                                                        )}
                                                    />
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
                                            style={
                                                isActiveImage
                                                    ? (config?.imageDotActiveStyle ?? {
                                                          backgroundColor:
                                                              '#ffffff',
                                                      })
                                                    : (config?.imageDotInactiveStyle ?? {
                                                          backgroundColor:
                                                              'rgba(255,255,255,0.35)',
                                                      })
                                            }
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
