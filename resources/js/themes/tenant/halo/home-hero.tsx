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
    const stageRef = React.useRef<HTMLDivElement>(null);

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

    const onStageMove = (event: React.MouseEvent<HTMLDivElement>) => {
        const el = stageRef.current;

        if (!el) {
            return;
        }

        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        el.style.transform = `perspective(1100px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateZ(8px)`;
    };

    const onStageLeave = () => {
        if (stageRef.current) {
            stageRef.current.style.transform = '';
        }
    };

    return (
        <section className="relative overflow-hidden border-b border-[var(--halo-border)] bg-[var(--halo-bg)]">
            {/* Atmospheric Full-Bleed Hero Background Image */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <img
                    src={heroImage}
                    alt=""
                    className="h-full w-full scale-105 object-cover opacity-[0.16] blur-[2px]"
                />
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'linear-gradient(95deg, var(--halo-bg) 28%, transparent 78%, var(--halo-bg) 100%), linear-gradient(180deg, var(--halo-bg) 0%, transparent 25%, var(--halo-bg) 100%)',
                    }}
                />
                <div
                    className="absolute -top-24 right-10 size-[420px] rounded-full opacity-20 blur-[120px]"
                    style={{ backgroundColor: 'var(--halo-lime)' }}
                />
            </div>

            <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12 lg:py-24">
                {/* Left Column: Enlarged Editorial Typography */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-[var(--halo-lime-text)] uppercase">
                        <span className="h-px w-6 bg-[var(--halo-lime-text)]" />
                        <span>
                            {slideBadge ||
                                schoolBoard ||
                                translateWebsiteText(
                                    language,
                                    `DIGITAL CAMPUS · ${schoolName.toUpperCase()}`,
                                    'डिजिटल कैंपस · आधुनिक शिक्षा',
                                )}
                        </span>
                    </div>

                    <h1 className="halo-hero-title text-[var(--halo-ink)]">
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
                            <span className="text-[var(--halo-ink)]">
                                {headline}
                            </span>
                        )}
                    </h1>

                    <p className="max-w-xl text-base leading-[1.65] text-[var(--halo-muted)] sm:text-xl">
                        {slideDescription ||
                            schoolHeroDescription ||
                            translateWebsiteText(
                                language,
                                `${schoolName} is a modern learning campus for academics, STEM labs, and student growth. We help ambitious learners think sharper and achieve more.`,
                                `${schoolName} शैक्षणिक उत्कृष्टता, विज्ञान प्रयोगशालाओं और विद्यार्थियों के सर्वांगीण विकास का आधुनिक केंद्र है।`,
                            )}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                        <Link
                            href={
                                activeSlide?.primary_href || primaryFallbackHref
                            }
                            data-halo-magnetic=""
                            className="inline-flex items-center gap-2.5 rounded-full bg-[var(--halo-btn-bg)] px-7 py-3.5 text-sm font-semibold text-[var(--halo-btn-text)] shadow-lg transition hover:bg-[var(--halo-btn-hover)] sm:text-[15px]"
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
                            className="inline-flex items-center gap-2.5 rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)]/85 px-7 py-3.5 text-sm font-semibold text-[var(--halo-ink)] backdrop-blur-md transition hover:border-[var(--halo-lime-text)] sm:text-[15px]"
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

                {/* Right Column: 3D Tilt Hero Image Stage */}
                <div className="relative">
                    <div
                        ref={stageRef}
                        onMouseMove={onStageMove}
                        onMouseLeave={onStageLeave}
                        data-halo-cursor="view"
                        className="halo-glass-card relative overflow-hidden rounded-[32px] p-3 transition-transform duration-300 ease-out will-change-transform"
                    >
                        <div className="relative aspect-[16/11] overflow-hidden rounded-[24px]">
                            <img
                                src={heroImage}
                                alt={slideTitle || schoolName}
                                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                                <div className="min-w-0">
                                    <div className="text-[11px] font-bold tracking-[0.16em] text-[#beff1a] uppercase">
                                        {schoolBoard ||
                                            translateWebsiteText(
                                                language,
                                                'Campus Spotlight',
                                                'परिसर झलक',
                                            )}
                                    </div>
                                    <div className="halo-display mt-1 truncate text-lg font-bold text-white sm:text-xl">
                                        {schoolName}
                                    </div>
                                </div>

                                {visibleSlides.length > 1 ? (
                                    <div className="flex items-center gap-2">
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
                                            className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition hover:border-[#beff1a] hover:text-[#beff1a]"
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
                                            className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition hover:border-[#beff1a] hover:text-[#beff1a]"
                                        >
                                            <ArrowRight className="size-4" />
                                        </button>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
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
