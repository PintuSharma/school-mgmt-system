import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Globe,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { TenantThemeHomeHeroProps } from '../types';

export default function AuraThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolBoard,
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
        activeImage?.image_url ||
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

    if (!activeSlide) {
        return null;
    }

    return (
        <section className="aura-hero-canvas border-b border-[#ece9f4] pt-10 pb-12 md:pt-14 md:pb-16">
            <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-10">
                <div className="grid items-center gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14">
                    {/* Left Editorial Copy */}
                    <div className="min-w-0">
                        <div className="aura-kicker mb-4">
                            {slideBadge || schoolBoard || schoolName}
                        </div>
                        <h1 className="aura-display text-[2.25rem] leading-[1.04] font-bold text-black sm:text-5xl lg:text-[3.8rem]">
                            {slideTitle || schoolName}
                        </h1>
                        <p className="mt-5 max-w-xl text-base leading-relaxed text-[#52525b] sm:text-lg">
                            {slideDescription ||
                                translateWebsiteText(
                                    language,
                                    'A modern digital campus built for families, students, and faculty — with clear admissions, live notices, and academic updates.',
                                    'अभिभावकों, विद्यार्थियों और शिक्षकों के लिए आधुनिक डिजिटल विद्यालय मंच — प्रवेश, सूचनाएं और शैक्षणिक अपडेट्स एक साथ।',
                                )}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-4">
                            <Link
                                href={
                                    activeSlide.primary_href ||
                                    primaryFallbackHref
                                }
                                className="aura-btn aura-btn-brand px-7 py-3.5 text-sm"
                            >
                                <span>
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
                                </span>
                                <ArrowRight className="size-4" />
                            </Link>
                            <Link
                                href={
                                    activeSlide.secondary_href ||
                                    secondaryFallbackHref
                                }
                                className="border-b-2 border-[#d4d4d8] pb-1 text-sm font-semibold text-black transition hover:border-[#6e00b3] hover:text-[#6e00b3]"
                            >
                                {secondaryLabel ||
                                    translateWebsiteText(
                                        language,
                                        'Contact School',
                                        'संपर्क करें',
                                    )}
                            </Link>
                        </div>

                        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece9f4] pt-5">
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-[#52525b]">
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="size-4 text-[#6e00b3]" />
                                    {schoolBoard || 'CBSE · ICSE · RBSE'}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="size-4 text-[#6e00b3]" />
                                    {translateWebsiteText(
                                        language,
                                        'Admissions & Notices',
                                        'प्रवेश एवं सूचनाएं',
                                    )}
                                </span>
                            </div>

                            {visibleSlides.length > 1 ? (
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        aria-label="Previous slide"
                                        onClick={() =>
                                            setActiveIndex((current) =>
                                                current === 0
                                                    ? visibleSlides.length - 1
                                                    : current - 1,
                                            )
                                        }
                                        className="inline-flex size-9 items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-black shadow-xs transition hover:border-[#6e00b3] hover:bg-[#6e00b3] hover:text-white"
                                    >
                                        <ArrowLeft className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label="Next slide"
                                        onClick={() =>
                                            setActiveIndex(
                                                (current) =>
                                                    (current + 1) %
                                                    visibleSlides.length,
                                            )
                                        }
                                        className="inline-flex size-9 items-center justify-center rounded-full border border-[#e4e4e7] bg-white text-black shadow-xs transition hover:border-[#6e00b3] hover:bg-[#6e00b3] hover:text-white"
                                    >
                                        <ArrowRight className="size-4" />
                                    </button>
                                </div>
                            ) : null}
                        </div>
                    </div>

                    {/* Right Layered Campus Stage */}
                    <div className="aura-hero-stage min-w-0">
                        <div className="aura-hero-plate" aria-hidden="true" />
                        <div className="aura-hero-curtain">
                            <img
                                src={heroArtwork}
                                alt={slideTitle || schoolName}
                                className="size-full object-cover"
                            />
                        </div>

                        <div className="absolute top-5 right-6 hidden items-center gap-2 rounded-full border border-white bg-white/95 px-4 py-2 text-xs font-semibold text-black shadow-lg backdrop-blur-md sm:flex">
                            <Globe className="size-3.5 text-[#6e00b3]" />
                            <span>{schoolName}</span>
                        </div>

                        <div className="absolute right-3 bottom-4 left-3 rounded-2xl border border-white/14 bg-[#0a0a0d]/90 p-4 text-white shadow-2xl backdrop-blur-xl sm:right-auto sm:-left-4 sm:min-w-[20rem]">
                            <div className="flex items-center justify-between gap-4">
                                <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.08em] uppercase">
                                    <span className="size-2 rounded-full bg-[#05a357]" />
                                    {translateWebsiteText(
                                        language,
                                        'Campus Portal Live',
                                        'विद्यालय पोर्टल सक्रिय',
                                    )}
                                </span>
                                <Sparkles className="size-3.5 text-[#d7a6ff]" />
                            </div>
                            <div className="mt-2.5 flex items-center gap-2.5 text-xs font-medium text-white">
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Admissions',
                                        'प्रवेश',
                                    )}
                                </span>
                                <span className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-[#6e00b3] to-[#b14dff]" />
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Academics',
                                        'शैक्षणिक',
                                    )}
                                </span>
                                <span className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-[#b14dff] to-[#05a357]" />
                                <span className="font-semibold text-[#3fd284]">
                                    {translateWebsiteText(
                                        language,
                                        'Active',
                                        'सक्रिय',
                                    )}
                                </span>
                            </div>
                        </div>

                        {activeImages.length > 1 ? (
                            <div className="mt-4 flex justify-center gap-2">
                                {activeImages.map((img, i) => (
                                    <button
                                        key={`${img.image_url}-${i}`}
                                        type="button"
                                        onClick={() => setActiveImageIndex(i)}
                                        aria-label={`Show image ${i + 1}`}
                                        className={`h-2 rounded-full transition-all ${
                                            i === activeImageIndex
                                                ? 'w-7 bg-[#6e00b3]'
                                                : 'w-2 bg-[#d4d4d8]'
                                        }`}
                                    />
                                ))}
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </section>
    );
}
