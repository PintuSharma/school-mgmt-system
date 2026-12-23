import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    ChevronDown,
    GraduationCap,
    NotebookPen,
    Pencil,
    Ruler,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { TenantThemeHomeHeroProps } from '../types';

const SUNRISE_FALLBACK_BACKDROPS = [
    '/images/themes/sunrise/campus-hero.webp',
    '/images/themes/sunrise/classroom-books.webp',
    '/images/themes/sunrise/library-study.webp',
];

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
        }, 6000);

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
    const fallbackBackdrop =
        SUNRISE_FALLBACK_BACKDROPS[
            activeIndex % SUNRISE_FALLBACK_BACKDROPS.length
        ];
    const heroArtwork =
        activeImage?.image_url || activeSlide?.image_url || fallbackBackdrop;
    const cardPreviewArtwork =
        activeImage?.image_url ||
        activeSlide?.image_url ||
        SUNRISE_FALLBACK_BACKDROPS[
            (activeIndex + 1) % SUNRISE_FALLBACK_BACKDROPS.length
        ];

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
        }, 3500);

        return () => window.clearInterval(interval);
    }, [activeImages.length]);

    if (!activeSlide) {
        return null;
    }

    return (
        <section className="sunrise-home-hero relative flex min-h-[calc(100svh-4.75rem)] w-full items-center overflow-hidden bg-[#1a0803]">
            {/* Full-Bleed Cover Viewport Background Image */}
            <img
                key={heroArtwork}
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
                className="sunrise-ken-burns pointer-events-none absolute inset-0 size-full object-cover"
            />

            {/* Rich Warm Espresso & Amber Gradient Scrim */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(108deg, rgba(22,7,2,0.92) 0%, rgba(44,15,6,0.78) 46%, rgba(124,45,18,0.48) 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1a0803]/85 to-transparent"
                aria-hidden="true"
            />

            {/* Ambient Sunlit Glows */}
            <div
                className="sunrise-orb-animate pointer-events-none absolute -top-24 right-[12%] h-80 w-80 rounded-full bg-[#f59e0b]/25 blur-3xl"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute bottom-10 -left-20 h-72 w-72 rounded-full bg-[#ea580c]/25 blur-3xl"
                aria-hidden="true"
            />

            {/* Floating Animated School Stationery (Pencil, Copy/Notebook, Book, Ruler) */}
            <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                aria-hidden="true"
            >
                <div className="sunrise-pencil-sketch absolute top-16 right-[7%] hidden rounded-2xl border border-white/15 bg-white/10 p-3.5 text-[#fcd34d] shadow-lg backdrop-blur-md lg:flex">
                    <Pencil className="size-6 stroke-[1.8]" />
                </div>
                <div className="sunrise-float-a absolute bottom-24 left-[5%] hidden rounded-2xl border border-white/15 bg-white/10 p-3.5 text-[#fed7aa] shadow-lg backdrop-blur-md xl:flex">
                    <NotebookPen className="size-6 stroke-[1.8]" />
                </div>
                <div className="sunrise-float-b absolute right-[40%] bottom-16 hidden rounded-full border border-white/15 bg-[#9a3412]/40 p-3 text-[#fde68a] shadow-lg backdrop-blur-md lg:flex">
                    <BookOpen className="size-5 stroke-[1.8]" />
                </div>
                <div className="sunrise-float-a absolute top-20 left-[44%] hidden rounded-xl border border-white/12 bg-white/[0.07] p-2.5 text-white/70 backdrop-blur-sm xl:flex">
                    <Ruler className="size-5 stroke-[1.8]" />
                </div>
            </div>

            {/* Main Viewport Content */}
            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
                <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
                    {/* Left Editorial Copy */}
                    <div
                        key={`copy-${activeSlide.id}`}
                        className="sunrise-fade-up min-w-0"
                    >
                        <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-[#fcd34d]/30 bg-white/10 px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#ffedd5] uppercase shadow-sm backdrop-blur-md sm:text-xs">
                            <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f59e0b] to-[#ea580c] text-white">
                                <Sparkles className="size-3" />
                            </span>
                            <span className="truncate">
                                {slideBadge || schoolName}
                            </span>
                        </div>

                        <h1 className="mt-5 font-serif text-[2.2rem] leading-[1.06] font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[3.9rem]">
                            {slideTitle || schoolName}
                        </h1>

                        {renderAsList ? (
                            <ul className="mt-5 max-w-2xl space-y-2.5 text-[15px] leading-relaxed text-[#ffedd5]/95 sm:text-base">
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
                            <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-[#ffedd5]/90 sm:text-lg sm:leading-8">
                                {slideDescription ||
                                    translateWebsiteText(
                                        language,
                                        'Inspiring academic excellence, strong character, and joyful discovery in a warm, future-ready campus environment.',
                                        'प्रेरणादायक शिक्षा, मजबूत संस्कार और आधुनिक परिसर वातावरण में विद्यार्थियों का समग्र विकास।',
                                    )}
                            </p>
                        )}

                        {/* Actions */}
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                            <Button
                                asChild
                                size="lg"
                                className="h-12 w-full rounded-full border-0 bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-8 text-xs font-bold tracking-[0.12em] text-white uppercase shadow-[0_18px_38px_-12px_rgba(245,158,11,0.65)] transition hover:-translate-y-0.5 hover:brightness-110 sm:w-auto"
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
                                className="h-12 w-full rounded-full border-white/35 bg-white/10 px-8 text-xs font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-md transition hover:bg-white hover:text-[#2c0f06] sm:w-auto"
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

                        {/* School Stationery & Slide Controls Bar */}
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
                            <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-medium text-[#fed7aa]">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 backdrop-blur-sm">
                                    <Pencil className="size-3 text-[#f59e0b]" />
                                    {translateWebsiteText(
                                        language,
                                        'Academics',
                                        'शैक्षणिक',
                                    )}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 backdrop-blur-sm">
                                    <NotebookPen className="size-3 text-[#fcd34d]" />
                                    {translateWebsiteText(
                                        language,
                                        'Admissions',
                                        'प्रवेश',
                                    )}
                                </span>
                                {visibleSlides.length > 1 ? (
                                    <span className="px-2 font-semibold text-white/85 tabular-nums">
                                        {String(activeIndex + 1).padStart(
                                            2,
                                            '0',
                                        )}{' '}
                                        /{' '}
                                        {String(visibleSlides.length).padStart(
                                            2,
                                            '0',
                                        )}
                                    </span>
                                ) : null}
                            </div>

                            {visibleSlides.length > 1 ? (
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white hover:text-[#2c0f06]"
                                        onClick={() =>
                                            setActiveIndex((current) =>
                                                current === 0
                                                    ? visibleSlides.length - 1
                                                    : current - 1,
                                            )
                                        }
                                        aria-label="Show previous slide"
                                    >
                                        <ArrowLeft className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white hover:text-[#2c0f06]"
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

                    {/* Right Glassmorphic Campus Spotlight Card */}
                    <div className="relative mx-auto w-full max-w-[360px] lg:max-w-[420px]">
                        <div
                            className="absolute -inset-3 rotate-2 rounded-[28px] bg-gradient-to-br from-[#f59e0b]/35 to-[#9a3412]/25 blur-sm"
                            aria-hidden="true"
                        />
                        <div className="relative overflow-hidden rounded-[24px] border border-white/25 bg-[#1c0a04]/55 p-3 shadow-[0_32px_70px_-22px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                            <div className="relative overflow-hidden rounded-[18px]">
                                <img
                                    src={cardPreviewArtwork}
                                    alt={slideTitle || schoolName}
                                    className="aspect-[4/3] w-full object-cover transition duration-700 hover:scale-105 sm:aspect-[5/4]"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4">
                                    <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#fcd34d] uppercase">
                                        <GraduationCap className="size-3.5" />
                                        <span>{schoolName}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Animated Mini Stationery Strip inside Card */}
                            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs text-[#ffedd5]">
                                <span className="inline-flex items-center gap-2 font-medium">
                                    <BookOpen className="size-3.5 text-[#f59e0b]" />
                                    {translateWebsiteText(
                                        language,
                                        'Academic Session Active',
                                        'शैक्षणिक सत्र सक्रिय',
                                    )}
                                </span>
                                <span className="size-2 rounded-full bg-[#34d399]" />
                            </div>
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
                                                setActiveImageIndex(imageIndex)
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

            {/* Subtle Scroll Down Cue */}
            <div
                className="sunrise-scroll-cue pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 text-white/70 sm:flex"
                aria-hidden="true"
            >
                <ChevronDown className="size-5" />
            </div>
        </section>
    );
}
