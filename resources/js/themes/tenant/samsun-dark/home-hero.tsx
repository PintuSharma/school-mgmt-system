import { Link } from '@inertiajs/react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import { cn } from '@/lib/utils';
import campusHeroImg from '../ocean/assets/images/campus-hero.jpg';
import type { TenantThemeHomeHeroProps } from '../types';

export default function SamsunDarkHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolLocation,
    schoolBoard,
    schoolHeroTitle,
    schoolHeroDescription,
    authenticated,
}: TenantThemeHomeHeroProps) {
    const { language } = useWebsiteLanguage();
    const visibleSlides = slides.filter((slide) => slide.is_active);
    const [activeIndex, setActiveIndex] = React.useState(0);
    const [activeImageIndex, setActiveImageIndex] = React.useState(0);
    const [scrolled, setScrolled] = React.useState(false);

    React.useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 36);
        };

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    React.useEffect(() => {
        if (visibleSlides.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveIndex((c) => (c + 1) % visibleSlides.length);
        }, 5500);

        return () => window.clearInterval(interval);
    }, [visibleSlides.length]);

    React.useEffect(() => {
        setActiveImageIndex(0);
    }, [activeIndex]);

    const activeSlide = visibleSlides[activeIndex] ?? null;
    const activeImages = activeSlide?.images ?? [];
    const activeImage = activeImages[activeImageIndex] ?? null;
    const heroArtwork =
        activeImage?.image_url || activeSlide?.image_url || campusHeroImg;

    React.useEffect(() => {
        if (activeImages.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveImageIndex((c) => (c + 1) % activeImages.length);
        }, 3200);

        return () => window.clearInterval(interval);
    }, [activeImages.length]);

    const slideTitle =
        pickLocalizedValue(
            language,
            activeSlide?.title_en,
            activeSlide?.title_hi,
        ) ||
        schoolHeroTitle ||
        schoolName;
    const slideDescription =
        pickLocalizedValue(
            language,
            activeSlide?.description_en,
            activeSlide?.description_hi,
        ) ||
        schoolHeroDescription ||
        [schoolBoard, schoolLocation].filter(Boolean).join('  |  ');
    const primaryLabel =
        pickLocalizedValue(
            language,
            activeSlide?.primary_label_en,
            activeSlide?.primary_label_hi,
        ) ||
        translateWebsiteText(
            language,
            authenticated ? 'Open Dashboard' : 'School Portal',
            authenticated ? 'डैशबोर्ड खोलें' : 'स्कूल पोर्टल',
        );
    const secondaryLabel =
        pickLocalizedValue(
            language,
            activeSlide?.secondary_label_en,
            activeSlide?.secondary_label_hi,
        ) || translateWebsiteText(language, 'Learn more', 'अधिक जानें');

    const subtitleLine = slideDescription
        .split('\n')
        .map((l) => l.replace(/^[-*•]\s*/, '').trim())
        .filter(Boolean)
        .slice(0, 2)
        .join('  |  ');

    return (
        <div
            className={cn(
                'sd-scroll-morph',
                scrolled
                    ? 'mx-auto max-w-7xl px-4 pt-4 sm:px-6'
                    : 'w-full px-0 pt-0',
            )}
        >
            <section
                className={cn(
                    'sd-scroll-morph relative flex min-h-[540px] flex-col justify-center overflow-hidden bg-black text-white sm:min-h-[620px] lg:min-h-[680px]',
                    scrolled
                        ? 'rounded-2xl shadow-[0_28px_70px_-24px_rgba(0,0,0,0.45)]'
                        : 'rounded-none',
                )}
            >
                {/* Subtle Backdrop Texture */}
                <img
                    key={`${activeIndex}-${activeImageIndex}-${heroArtwork}`}
                    src={heroArtwork}
                    alt=""
                    aria-hidden="true"
                    className="sd-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-15"
                />

                {/* Vertical Spotlight Beam (Samsung "The First Look" Effect) */}
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'conic-gradient(from 168deg at 50% 34%, transparent 0deg, rgba(255, 255, 255, 0.34) 11deg, rgba(255, 255, 255, 0.52) 12deg, rgba(255, 255, 255, 0.12) 16deg, transparent 26deg, transparent 360deg)',
                    }}
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(circle at 50% 34%, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0) 42%), linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0.25) 100%)',
                    }}
                    aria-hidden="true"
                />

                {/* Centered Monumental Headline + Right-of-Center Subcopy & CTAs */}
                <div
                    key={`hero-copy-${activeIndex}`}
                    className="relative z-10 mx-auto w-full max-w-6xl px-4 py-16 sm:px-8"
                >
                    <h1 className="sd-display sd-fade-up text-center text-[clamp(2.5rem,7vw,5.5rem)] leading-[1.04] font-extrabold tracking-[-0.03em] text-white">
                        {slideTitle}
                    </h1>

                    <div className="sd-fade-up-delay-1 mx-auto mt-6 max-w-4xl text-center sm:pl-[46%] sm:text-left">
                        {subtitleLine && (
                            <p className="text-base leading-snug font-medium text-zinc-200 sm:text-[19px]">
                                {subtitleLine}
                            </p>
                        )}

                        <div className="mt-5 flex flex-wrap items-center justify-center gap-6 sm:justify-start">
                            <Link
                                href={
                                    activeSlide?.secondary_href ||
                                    secondaryFallbackHref
                                }
                                className="border-b border-white pb-0.5 text-xs font-semibold text-white no-underline transition hover:opacity-75 sm:text-sm"
                            >
                                {secondaryLabel}
                            </Link>

                            <Link
                                href={
                                    activeSlide?.primary_href ||
                                    primaryFallbackHref
                                }
                                className="rounded-full border border-white/70 px-5 py-2 text-xs font-semibold text-white no-underline transition hover:bg-white hover:text-black sm:text-sm"
                            >
                                {primaryLabel}
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Minimal Bottom Slide Progress Bar */}
                {visibleSlides.length > 1 && (
                    <div className="relative z-10 mx-auto mt-auto flex w-full max-w-md items-center gap-2 px-6 pb-6">
                        {visibleSlides.map((slide, idx) => {
                            const isActive = idx === activeIndex;

                            return (
                                <button
                                    key={slide.id || idx}
                                    type="button"
                                    onClick={() => setActiveIndex(idx)}
                                    aria-label={`Slide ${idx + 1}`}
                                    className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/20"
                                >
                                    {isActive && (
                                        <span
                                            key={`prog-${activeIndex}`}
                                            className="sd-slide-progress block h-full w-full bg-white"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
