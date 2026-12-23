import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, GraduationCap, Sparkles } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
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
        }, 5500);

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
        <div className="mx-auto w-full max-w-7xl px-3 pt-4 sm:px-5 sm:pt-6">
            <section
                className="sunrise-home-hero relative overflow-hidden rounded-[26px] border border-[#f59e0b]/25 shadow-[0_36px_80px_-42px_rgba(67,20,7,0.58)] sm:rounded-[36px]"
                style={{
                    background: `linear-gradient(135deg, #2c0f06 0%, ${palette.primary} 54%, #b45309 100%)`,
                }}
            >
                {/* Atmospheric Backdrop Image & Warm Editorial Vignette */}
                {heroArtwork ? (
                    <div
                        className="sunrise-home-hero__image-overlay pointer-events-none absolute inset-0 opacity-20 transition-opacity duration-700"
                        style={{
                            background: `url(${heroArtwork}) center/cover`,
                        }}
                    />
                ) : null}
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'linear-gradient(105deg, rgba(44,15,6,0.92) 0%, rgba(124,45,18,0.78) 55%, rgba(180,83,9,0.52) 100%)',
                    }}
                />
                <div
                    className="sunrise-orb-animate pointer-events-none absolute -top-24 right-10 h-72 w-72 rounded-full bg-[#f59e0b]/25 blur-3xl"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-[#ea580c]/20 blur-3xl"
                    aria-hidden="true"
                />

                <div className="sunrise-home-hero__content relative z-10 px-5 py-8 sm:px-8 sm:py-12 lg:px-14 lg:py-14">
                    <div className="grid items-center gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">
                        {/* Left Editorial Copy */}
                        <div className="sunrise-home-hero__copy min-w-0">
                            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#fed7aa]/30 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#ffedd5] uppercase backdrop-blur-md sm:text-xs">
                                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#f59e0b] text-[#2c0f06]">
                                    <Sparkles className="size-3" />
                                </span>
                                <span className="truncate">
                                    {slideBadge || schoolName}
                                </span>
                            </div>

                            <h1 className="sunrise-fade-up mt-5 font-serif text-[2rem] leading-[1.08] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.65rem]">
                                {slideTitle || schoolName}
                            </h1>

                            {renderAsList ? (
                                <ul className="mt-5 max-w-2xl space-y-2.5 text-[15px] leading-relaxed text-[#ffedd5]/90 sm:text-base">
                                    {bulletItems.map((item, index) => (
                                        <li
                                            key={`${item}-${index}`}
                                            className="flex items-start gap-2.5"
                                        >
                                            <span className="mt-2 size-2 shrink-0 rounded-full bg-[#f59e0b]" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-[#ffedd5]/90 sm:text-lg sm:leading-8">
                                    {slideDescription ||
                                        translateWebsiteText(
                                            language,
                                            'Keep campus updates, admissions, and academic announcements clear and accessible for every family.',
                                            'प्रवेश, शैक्षणिक कैलेंडर और विद्यालय की प्रमुख सूचनाएं हर परिवार तक सहजता से पहुंचाएं।',
                                        )}
                                </p>
                            )}

                            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:gap-4">
                                <Button
                                    asChild
                                    size="lg"
                                    className="h-12 w-full rounded-full border-0 bg-white px-7 text-xs font-bold tracking-[0.12em] text-[#9a3412] uppercase shadow-xl transition hover:-translate-y-0.5 hover:bg-[#fff7ed] sm:w-auto"
                                >
                                    <Link
                                        href={
                                            activeSlide.primary_href ||
                                            primaryFallbackHref
                                        }
                                    >
                                        {primaryLabel ||
                                            (authenticated
                                                ? translateWebsiteText(
                                                      language,
                                                      'Open Dashboard',
                                                      'डैशबोर्ड खोलें',
                                                  )
                                                : translateWebsiteText(
                                                      language,
                                                      'Enter Portal',
                                                      'पोर्टल खोलें',
                                                  ))}
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    size="lg"
                                    className="h-12 w-full rounded-full border-white/35 bg-white/10 px-7 text-xs font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-sm transition hover:bg-white/20 sm:w-auto"
                                >
                                    <Link
                                        href={
                                            activeSlide.secondary_href ||
                                            secondaryFallbackHref
                                        }
                                    >
                                        {secondaryLabel ||
                                            translateWebsiteText(
                                                language,
                                                'Contact School',
                                                'संपर्क करें',
                                            )}
                                    </Link>
                                </Button>
                            </div>

                            {/* Slide Controls + Trust Meta */}
                            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
                                <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-medium text-[#fed7aa]">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1">
                                        <GraduationCap className="size-3.5 text-[#f59e0b]" />
                                        {translateWebsiteText(
                                            language,
                                            'Admissions & Notices',
                                            'प्रवेश एवं सूचनाएं',
                                        )}
                                    </span>
                                    {visibleSlides.length > 1 ? (
                                        <span className="px-2 font-semibold text-white/80 tabular-nums">
                                            {String(activeIndex + 1).padStart(
                                                2,
                                                '0',
                                            )}{' '}
                                            /{' '}
                                            {String(
                                                visibleSlides.length,
                                            ).padStart(2, '0')}
                                        </span>
                                    ) : null}
                                </div>

                                {visibleSlides.length > 1 ? (
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white hover:text-[#2c0f06]"
                                            onClick={() =>
                                                setActiveIndex((current) =>
                                                    current === 0
                                                        ? visibleSlides.length -
                                                          1
                                                        : current - 1,
                                                )
                                            }
                                            aria-label="Show previous slide"
                                        >
                                            <ArrowLeft className="size-4" />
                                        </button>
                                        <button
                                            type="button"
                                            className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white hover:text-[#2c0f06]"
                                            onClick={() =>
                                                setActiveIndex(
                                                    (current) =>
                                                        (current + 1) %
                                                        visibleSlides.length,
                                                )
                                            }
                                            aria-label="Show next slide"
                                        >
                                            <ArrowRight className="size-4" />
                                        </button>
                                    </div>
                                ) : null}
                            </div>
                        </div>

                        {/* Right Layered Editorial Artwork */}
                        <div className="relative mx-auto w-full max-w-[340px] lg:max-w-[400px]">
                            <div
                                className="absolute inset-3 -rotate-3 rounded-[24px] bg-gradient-to-br from-[#f59e0b]/40 to-[#9a3412]/30 blur-[1px]"
                                aria-hidden="true"
                            />
                            <div className="relative overflow-hidden rounded-[22px] border border-white/25 bg-[#2c0f06]/40 p-2.5 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur-md">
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
                                        className="aspect-[4/3] w-full rounded-[16px] object-cover sm:aspect-square"
                                    />
                                ) : (
                                    <div className="flex aspect-[4/3] w-full items-center justify-center rounded-[16px] border border-white/15 bg-gradient-to-br from-[#431407] to-[#7c2d12] p-6 text-center text-white sm:aspect-square">
                                        <div>
                                            <div className="mx-auto mb-3 inline-flex size-12 items-center justify-center rounded-2xl bg-[#f59e0b]/20 text-[#fcd34d]">
                                                <GraduationCap className="size-6" />
                                            </div>
                                            <div className="text-[11px] font-semibold tracking-[0.22em] text-[#fed7aa] uppercase">
                                                {schoolName}
                                            </div>
                                            <div className="mt-2 font-serif text-xl font-bold">
                                                {slideTitle || schoolName}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {activeImages.length > 1 ? (
                                <div className="mt-4 flex flex-wrap justify-center gap-2">
                                    {activeImages.map((image, imageIndex) => {
                                        const isActiveImage =
                                            imageIndex === activeImageIndex;

                                        return (
                                            <button
                                                key={`${image.image_url}-${imageIndex}`}
                                                type="button"
                                                className={cn(
                                                    'h-2 rounded-full border-0 transition-all',
                                                    isActiveImage
                                                        ? 'w-8 bg-white'
                                                        : 'w-2.5 bg-white/40 hover:bg-white/65',
                                                )}
                                                onClick={() =>
                                                    setActiveImageIndex(
                                                        imageIndex,
                                                    )
                                                }
                                                aria-label={`Show image ${imageIndex + 1}`}
                                            />
                                        );
                                    })}
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
