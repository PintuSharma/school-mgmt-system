import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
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
            'We shape minds that move',
            'हम गढ़ते हैं भविष्य जो आगे बढ़े',
        );
    const words = headline.trim().split(' ');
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
            <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:py-20">
                <div className="space-y-6">
                    <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.16em] text-[var(--halo-lime-text)] uppercase">
                        <span className="h-px w-5 bg-[var(--halo-lime-text)]" />
                        <span>
                            {slideBadge ||
                                schoolBoard ||
                                translateWebsiteText(
                                    language,
                                    `DIGITAL CAMPUS / ${schoolName.toUpperCase()}`,
                                    'डिजिटल कैंपस / आधुनिक शिक्षा',
                                )}
                        </span>
                    </div>

                    <h1 className="halo-display text-4xl font-bold tracking-[-0.04em] text-[var(--halo-ink)] sm:text-5xl lg:text-[4.25rem]">
                        {leadingText}{' '}
                        {accentWord ? (
                            <span className="text-[var(--halo-lime-text)]">
                                {accentWord}
                            </span>
                        ) : null}
                    </h1>

                    <p className="max-w-[30rem] text-[15px] leading-[1.6] text-[var(--halo-muted)] sm:text-[17px]">
                        {slideDescription ||
                            schoolHeroDescription ||
                            translateWebsiteText(
                                language,
                                `${schoolName} is a modern learning campus for academics, STEM labs, and student growth. We help ambitious learners think sharper and achieve more.`,
                                `${schoolName} शैक्षणिक उत्कृष्टता, विज्ञान प्रयोगशालाओं और विद्यार्थियों के सर्वांगीण विकास का आधुनिक केंद्र है।`,
                            )}
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 pt-2">
                        <Link
                            href={
                                activeSlide?.primary_href || primaryFallbackHref
                            }
                            data-halo-magnetic=""
                            className="inline-flex items-center gap-2 rounded-full bg-[var(--halo-btn-bg)] px-6 py-3 text-[13.5px] font-semibold text-[var(--halo-btn-text)] transition hover:bg-[var(--halo-btn-hover)]"
                        >
                            <span>
                                {primaryLabel ||
                                    translateWebsiteText(
                                        language,
                                        'Start Admission',
                                        'प्रवेश प्रारंभ करें',
                                    )}
                            </span>
                            <ArrowRight className="size-4" />
                        </Link>
                        <Link
                            href={
                                activeSlide?.secondary_href ||
                                secondaryFallbackHref
                            }
                            data-halo-magnetic=""
                            className="inline-flex items-center gap-2 rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] px-6 py-3 text-[13.5px] font-semibold text-[var(--halo-ink)] transition hover:border-[var(--halo-lime-text)]"
                        >
                            <span>
                                {secondaryLabel ||
                                    translateWebsiteText(
                                        language,
                                        'See our campus',
                                        'परिसर देखें',
                                    )}
                            </span>
                        </Link>
                    </div>
                </div>

                {/* Hero Image Stage */}
                <div className="relative">
                    <div
                        data-halo-cursor="view"
                        className="halo-glass-card overflow-hidden rounded-[28px] p-2.5"
                    >
                        <div className="relative aspect-[4/3] overflow-hidden rounded-[20px]">
                            <img
                                src={heroImage}
                                alt={slideTitle || schoolName}
                                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                        </div>
                    </div>

                    {visibleSlides.length > 1 ? (
                        <div className="mt-4 flex items-center justify-end gap-2">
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
                                className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] text-[var(--halo-ink)] transition hover:border-[var(--halo-lime-text)]"
                            >
                                <ArrowLeft className="size-4" />
                            </button>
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
                                className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] text-[var(--halo-ink)] transition hover:border-[var(--halo-lime-text)]"
                            >
                                <ArrowRight className="size-4" />
                            </button>
                        </div>
                    ) : null}
                </div>
            </div>

            {/* Glass Stats Strip */}
            <div className="border-t border-[var(--halo-border)] bg-[var(--halo-surface)]/45">
                <div className="mx-auto grid max-w-7xl divide-y divide-[var(--halo-border)] px-4 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4">
                    {displayStats.map((item) => (
                        <div key={item.label_en} className="px-4 py-7 sm:px-6">
                            <div className="halo-display text-3xl font-bold text-[var(--halo-lime-text)]">
                                {item.value}
                            </div>
                            <div className="mt-1.5 text-sm text-[var(--halo-muted)]">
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
