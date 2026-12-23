import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import { cn } from '@/lib/utils';
import type { TenantThemeHomeHeroProps } from '../types';

export default function HaloThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolBoard,
    schoolHeroTitle,
    schoolHeroDescription,
    stats = [],
}: TenantThemeHomeHeroProps) {
    const { language } = useWebsiteLanguage();
    const visibleSlides = slides.filter((slide) => slide.is_active);
    const [activeIndex, setActiveIndex] = React.useState(0);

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
    const heroImage =
        activeSlide?.images?.[0]?.image_url ||
        activeSlide?.image_url ||
        '/images/central-home/campus-hero.webp';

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

    const headline =
        slideTitle ||
        schoolHeroTitle ||
        translateWebsiteText(
            language,
            'Learning spaces built beautifully',
            'सुंदर एवं आधुनिक शिक्षा परिसर',
        );
    const words = headline.trim().split(/\s+/);
    const accentWord = words.length > 1 ? words.pop() : '';
    const leadingText = words.join(' ');

    const displayStats =
        stats.length > 0
            ? stats.slice(0, 4)
            : [
                  {
                      value: '99.4%',
                      label_en: 'Board Success',
                      label_hi: 'बोर्ड सफलता',
                  },
                  {
                      value: '3D Labs',
                      label_en: 'Interactive STEM',
                      label_hi: 'इंटरैक्टिव STEM',
                  },
                  {
                      value: '50+',
                      label_en: 'Mentor Faculty',
                      label_hi: 'मार्गदर्शक शिक्षक',
                  },
                  {
                      value: '24/7',
                      label_en: 'Parent Portal',
                      label_hi: 'अभिभावक पोर्टल',
                  },
              ];

    return (
        <section className="relative overflow-hidden border-b border-[var(--halo-border)] bg-[var(--halo-bg)]">
            {/* Full-Width 42/58 Edge-to-Edge Split Hero Banner */}
            <div className="grid min-h-[480px] lg:min-h-[580px] lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
                {/* Left Solid Editorial Panel */}
                <div className="flex flex-col justify-center px-6 py-14 sm:px-10 lg:px-14 xl:px-20">
                    <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.18em] text-[var(--halo-lime-text)] uppercase">
                        <span className="h-px w-5 bg-[var(--halo-lime-text)]" />
                        <span>
                            {slideBadge ||
                                schoolBoard ||
                                translateWebsiteText(
                                    language,
                                    schoolName.toUpperCase(),
                                    'आधुनिक शिक्षा',
                                )}
                        </span>
                    </div>

                    <h1 className="halo-hero-title mt-5 text-[var(--halo-ink)]">
                        {leadingText ? (
                            <>
                                {leadingText}{' '}
                                {accentWord ? (
                                    <span className="text-[var(--halo-lime-text)]">
                                        {accentWord}
                                    </span>
                                ) : null}
                            </>
                        ) : (
                            <span>{headline}</span>
                        )}
                    </h1>

                    <p className="mt-5 max-w-md text-[15px] leading-[1.65] text-[var(--halo-muted)] sm:text-[17px]">
                        {slideDescription ||
                            schoolHeroDescription ||
                            translateWebsiteText(
                                language,
                                `${schoolName} blends structured academics, smart classrooms, and personal mentorship for every student.`,
                                `${schoolName} अनुशासित शिक्षा, स्मार्ट कक्षाओं और व्यक्तिगत मार्गदर्शन का संगम है।`,
                            )}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
                        <Link
                            href={
                                activeSlide?.primary_href || primaryFallbackHref
                            }
                            data-halo-magnetic=""
                            className="inline-flex items-center justify-center rounded-lg bg-[var(--halo-btn-bg)] px-6 py-3.5 text-sm font-semibold text-[var(--halo-btn-text)] transition hover:bg-[var(--halo-btn-hover)]"
                        >
                            {primaryLabel ||
                                translateWebsiteText(
                                    language,
                                    'Start Admission',
                                    'प्रवेश प्रारंभ करें',
                                )}
                        </Link>
                        <Link
                            href={
                                activeSlide?.secondary_href ||
                                secondaryFallbackHref
                            }
                            data-halo-magnetic=""
                            className="inline-flex items-center justify-center rounded-lg border border-[var(--halo-border)] bg-transparent px-6 py-3.5 text-sm font-semibold text-[var(--halo-ink)] transition hover:border-[var(--halo-lime-text)]"
                        >
                            {secondaryLabel ||
                                translateWebsiteText(
                                    language,
                                    'See our campus',
                                    'परिसर देखें',
                                )}
                        </Link>
                    </div>
                </div>

                {/* Right Edge-to-Edge Full-Bleed Image Panel */}
                <div
                    data-halo-cursor="view"
                    className="relative min-h-[320px] overflow-hidden bg-[var(--halo-surface-elevated)] lg:min-h-full"
                >
                    <img
                        src={heroImage}
                        alt={slideTitle || schoolName}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

                    {/* Bottom-Right Carousel Controls (< — — — >) */}
                    {visibleSlides.length > 1 ? (
                        <div className="absolute right-6 bottom-6 z-10 flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveIndex(
                                        (current) =>
                                            (current -
                                                1 +
                                                visibleSlides.length) %
                                            visibleSlides.length,
                                    )
                                }
                                aria-label="Previous slide"
                                className="inline-flex size-9 items-center justify-center rounded-full border border-white/35 bg-black/45 text-white backdrop-blur-md transition hover:border-[#beff1a] hover:bg-black/65"
                            >
                                <ChevronLeft className="size-4" />
                            </button>

                            <div className="flex items-center gap-1.5">
                                {visibleSlides.map((slide, idx) => (
                                    <button
                                        key={slide.id ?? idx}
                                        type="button"
                                        onClick={() => setActiveIndex(idx)}
                                        aria-label={`Slide ${idx + 1}`}
                                        className={cn(
                                            'h-0.5 rounded-full transition-all',
                                            idx === activeIndex
                                                ? 'w-5 bg-[#beff1a]'
                                                : 'w-3.5 bg-white/55 hover:bg-white',
                                        )}
                                    />
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setActiveIndex(
                                        (current) =>
                                            (current + 1) %
                                            visibleSlides.length,
                                    )
                                }
                                aria-label="Next slide"
                                className="inline-flex size-9 items-center justify-center rounded-full border border-white/35 bg-black/45 text-white backdrop-blur-md transition hover:border-[#beff1a] hover:bg-black/65"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                        </div>
                    ) : null}
                </div>
            </div>

            {/* Glass Stats Strip */}
            <div className="relative z-10 border-t border-[var(--halo-border)] bg-[var(--halo-surface)]/60 backdrop-blur-md">
                <div className="mx-auto grid max-w-7xl divide-y divide-[var(--halo-border)] px-4 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4">
                    {displayStats.map((item) => (
                        <div key={item.label_en} className="px-4 py-7 sm:px-6">
                            <div className="halo-display text-3xl font-bold text-[var(--halo-lime-text)] sm:text-4xl">
                                {item.value}
                            </div>
                            <div className="mt-1.5 text-sm font-medium text-[var(--halo-muted)]">
                                {pickLocalizedValue(
                                    language,
                                    item.label_en,
                                    item.label_hi,
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
