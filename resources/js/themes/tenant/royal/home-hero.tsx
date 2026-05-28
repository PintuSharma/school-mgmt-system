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

export default function RoyalThemeHomeHero({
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
        }, 5600);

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
        }, 3400);

        return () => window.clearInterval(interval);
    }, [activeImages.length]);

    if (!activeSlide) {
        return null;
    }

    return (
        <section
            className="royal-home-hero relative overflow-hidden rounded-[40px] border border-[#d4e0ff]/60 shadow-[0_44px_108px_-62px_rgba(29,78,216,0.58)] ring-1 ring-black/5"
            style={{
                background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.secondary} 100%)`,
            }}
        >
            <div
                className="royal-home-hero__overlay absolute inset-0"
                style={{
                    background: heroArtwork
                        ? `linear-gradient(90deg, rgba(15,23,42,0.52) 0%, rgba(30,41,59,0.18) 42%, rgba(255,255,255,0.06) 100%), url(${heroArtwork}) center/cover`
                        : `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    opacity: heroArtwork ? 0.24 : 1,
                }}
            />
            <div
                className="royal-home-hero__accent absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 18% 24%, rgba(219,234,254,0.18), transparent 28%), radial-gradient(circle at 82% 26%, rgba(255,255,255,0.12), transparent 24%)',
                }}
            />
            <div
                className="royal-home-hero__side-glow absolute inset-y-0 left-0 hidden w-[52%] lg:block"
                style={
                    heroArtwork
                        ? {
                              background: `radial-gradient(circle at left center, rgba(255,255,255,0.24), transparent 62%), url(${heroArtwork}) center/cover`,
                              opacity: 0.9,
                              mixBlendMode: 'screen',
                              clipPath: 'ellipse(72% 86% at 34% 50%)',
                          }
                        : {
                              background:
                                  'radial-gradient(circle at left center, rgba(255,255,255,0.24), transparent 62%)',
                              opacity: 0.9,
                              mixBlendMode: 'screen',
                              clipPath: 'ellipse(72% 86% at 34% 50%)',
                          }
                }
            />
            <div className="royal-home-hero__nav royal-home-hero__nav--prev absolute inset-y-0 left-6 z-20 hidden items-center lg:flex">
                {visibleSlides.length > 1 && (
                    <button
                        type="button"
                        className="royal-home-hero__nav-button inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/8 text-white backdrop-blur transition hover:bg-white/16"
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
            <div className="royal-home-hero__nav royal-home-hero__nav--next absolute inset-y-0 right-6 z-20 hidden items-center lg:flex">
                {visibleSlides.length > 1 && (
                    <button
                        type="button"
                        className="royal-home-hero__nav-button inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/8 text-white backdrop-blur transition hover:bg-white/16"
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
            <div className="royal-home-hero__content relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 md:px-8 md:py-16 lg:px-16 lg:py-16">
                <div className="royal-home-hero__layout grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] lg:items-center lg:gap-14">
                    <div className="royal-home-hero__copy max-w-3xl">
                        <div className="royal-home-hero__badge inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-white/18 bg-white/12 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] text-white uppercase shadow-lg backdrop-blur sm:gap-3 sm:px-5 sm:py-3 sm:text-sm">
                            <span className="royal-home-hero__badge-mark inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/30 text-xs">
                                ROYAL
                            </span>
                            <span>{slideBadge || schoolName}</span>
                        </div>

                        <h1 className="royal-home-hero__title mt-6 max-w-3xl text-[2.05rem] leading-[0.95] font-black tracking-tight text-white sm:text-5xl lg:text-[4.55rem]">
                            {slideTitle || schoolName}
                        </h1>

                        {renderAsList ? (
                            <ul className="royal-home-hero__description-list mt-6 max-w-2xl space-y-3 text-base leading-7 text-white/92 sm:text-lg">
                                {bulletItems.map((item, index) => (
                                    <li
                                        key={`${item}-${index}`}
                                        className="royal-home-hero__description-item flex items-start gap-3"
                                    >
                                        <span className="royal-home-hero__description-dot mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#dbeafe]" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="royal-home-hero__description mt-6 max-w-2xl text-base leading-8 text-white/88 sm:text-[1.16rem]">
                                {slideDescription ||
                                    'A polished royal-style homepage that feels premium, clear, and high-trust.'}
                            </p>
                        )}

                        <div className="royal-home-hero__actions mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
                            <Button
                                asChild
                                size="lg"
                                className="royal-home-hero__primary-action h-14 rounded-full border-0 bg-white px-8 text-sm font-semibold tracking-[0.18em] text-[#1d4ed8] uppercase shadow-xl shadow-blue-900/20 hover:bg-white/95"
                                style={{
                                    background: `linear-gradient(135deg, #ffffff, ${palette.accent})`,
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
                                            ? 'Open dashboard'
                                            : 'Start enquiry')}
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="royal-home-hero__secondary-action h-14 rounded-full border-white/40 bg-white/8 px-8 text-sm font-semibold tracking-[0.18em] text-white uppercase backdrop-blur hover:bg-white/16"
                            >
                                <Link
                                    href={
                                        activeSlide.secondary_href ||
                                        secondaryFallbackHref
                                    }
                                >
                                    {secondaryLabel || 'Explore school'}
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="royal-home-hero__artwork relative mx-auto w-full max-w-[320px] sm:max-w-[360px]">
                        <div className="royal-home-hero__artwork-frame relative rounded-[34px] border border-white/18 bg-white/10 p-4 shadow-[0_28px_60px_rgba(23,37,84,0.25)] backdrop-blur-xl">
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
                                    className="royal-home-hero__artwork-image aspect-square w-full rounded-[26px] object-cover shadow-2xl"
                                />
                            ) : (
                                <div className="royal-home-hero__artwork-fallback flex aspect-square w-full items-center justify-center rounded-[26px] border border-white/24 bg-black/16 text-center text-white/88">
                                    <div>
                                        <div className="text-xs tracking-[0.3em] text-white/55 uppercase">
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
                            <div className="royal-home-hero__slide-indicators mt-8 flex items-center justify-center gap-5 text-sm font-semibold text-white/85">
                                {visibleSlides.map((slide, index) => {
                                    const active = index === activeIndex;

                                    return (
                                        <button
                                            key={slide.id}
                                            type="button"
                                            className="royal-home-hero__slide-indicator relative min-w-5 text-center transition"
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
                                                )}
                                            >
                                                {index + 1}
                                            </span>
                                            {active && (
                                                <span className="royal-home-hero__slide-indicator-ring absolute top-1/2 left-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {activeImages.length > 1 && (
                            <div className="royal-home-hero__image-dots mt-4 flex flex-wrap justify-center gap-2">
                                {activeImages.map((image, imageIndex) => {
                                    const isActiveImage =
                                        imageIndex === activeImageIndex;

                                    return (
                                        <button
                                            key={`${image.image_url}-${imageIndex}`}
                                            type="button"
                                            className={cn(
                                                'royal-home-hero__image-dot h-2.5 w-10 rounded-full border-0 transition',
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
