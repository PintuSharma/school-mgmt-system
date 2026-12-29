import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Award,
    BookOpen,
    Compass,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { TenantThemeHomeHeroProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function ColourtrendThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolHeroTitle,
    schoolHeroDescription,
    authenticated,
}: TenantThemeHomeHeroProps) {
    const { language } = useWebsiteLanguage();
    const visibleSlides = slides.filter((slide) => slide.is_active);
    const [activeIndex, setActiveIndex] = React.useState(0);
    const [activeImageIndex, setActiveImageIndex] = React.useState(0);

    React.useEffect(() => {
        if (visibleSlides.length <= 1) return;
        const interval = window.setInterval(() => {
            setActiveIndex((c) => (c + 1) % visibleSlides.length);
        }, 5600);
        return () => window.clearInterval(interval);
    }, [visibleSlides.length]);

    React.useEffect(() => {
        setActiveImageIndex(0);
    }, [activeIndex]);

    const activeSlide = visibleSlides[activeIndex] ?? null;
    const activeImages = activeSlide?.images ?? [];
    const activeImage = activeImages[activeImageIndex] ?? null;
    const heroArtwork =
        activeImage?.image_url || activeSlide?.image_url || null;

    React.useEffect(() => {
        if (activeImages.length <= 1) return;
        const interval = window.setInterval(() => {
            setActiveImageIndex((c) => (c + 1) % activeImages.length);
        }, 3200);
        return () => window.clearInterval(interval);
    }, [activeImages.length]);

    const title =
        pickLocalizedValue(language, activeSlide?.title_en, activeSlide?.title_hi) ||
        schoolHeroTitle ||
        translateWebsiteText(
            language,
            'Precision in Learning. Excellence in Every Student.',
            'शिक्षा में सटीकता, हर विद्यार्थी में उत्कृष्टता।',
        );

    const description =
        pickLocalizedValue(
            language,
            activeSlide?.description_en,
            activeSlide?.description_hi,
        ) ||
        schoolHeroDescription ||
        translateWebsiteText(
            language,
            `Discover ${schoolName} — structured academics, inspired creative studios, and holistic student care.`,
            `${schoolName} में सुव्यवस्थित शिक्षा, आधुनिक प्रयोगशालाएं और समग्र विद्यार्थी विकास का अनुभव करें।`,
        );

    const primaryLabel =
        pickLocalizedValue(
            language,
            activeSlide?.primary_label_en,
            activeSlide?.primary_label_hi,
        ) ||
        translateWebsiteText(
            language,
            authenticated ? 'Open Dashboard' : 'Apply for Admission',
            authenticated ? 'डैशबोर्ड खोलें' : 'प्रवेश आवेदन करें',
        );

    const secondaryLabel =
        pickLocalizedValue(
            language,
            activeSlide?.secondary_label_en,
            activeSlide?.secondary_label_hi,
        ) || translateWebsiteText(language, 'Explore Campus', 'कैंपस देखें');

    const primaryHref = activeSlide?.primary_href || primaryFallbackHref;
    const secondaryHref = activeSlide?.secondary_href || secondaryFallbackHref;

    const benefits = [
        {
            icon: BookOpen,
            title: translateWebsiteText(language, 'Wide Curriculum', 'व्यापक पाठ्यक्रम'),
            sub: translateWebsiteText(language, 'K-12 structured learning', 'नर्सरी से 12वीं तक'),
        },
        {
            icon: Award,
            title: translateWebsiteText(language, 'Proven Results', 'उत्कृष्ट परिणाम'),
            sub: translateWebsiteText(language, 'Consistent board toppers', 'निरंतर श्रेष्ठ बोर्ड परिणाम'),
        },
        {
            icon: Compass,
            title: translateWebsiteText(language, 'Guided Tours', 'कैंपस भ्रमण'),
            sub: translateWebsiteText(language, 'Visit & meet faculty', 'शिक्षकों से मिलें'),
        },
        {
            icon: ShieldCheck,
            title: translateWebsiteText(language, 'Safe Campus', 'सुरक्षित परिसर'),
            sub: translateWebsiteText(language, 'CCTV & GPS transport', 'सीसीटीवी और सुरक्षित परिवहन'),
        },
        {
            icon: Sparkles,
            title: translateWebsiteText(language, 'Expert Support', 'विशेषज्ञ मार्गदर्शन'),
            sub: translateWebsiteText(language, 'Dedicated mentors', 'समर्पित शिक्षक टीम'),
        },
    ];

    return (
        <>
            {/* Full-Bleed Hero Carousel */}
            <section className="relative overflow-hidden bg-[#071D36]">
                <div className="relative min-h-[460px] w-full lg:min-h-[540px]">
                    {heroArtwork ? (
                        <img
                            src={heroArtwork}
                            alt={title}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700"
                        />
                    ) : (
                        <div
                            className="absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(135deg, #071D36 0%, #173B60 55%, #0757A3 100%)',
                            }}
                        />
                    )}

                    {/* Dark Left-to-Right Gradient Scrim */}
                    <div
                        className="absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(90deg, rgba(7, 29, 54, 0.92) 0%, rgba(7, 29, 54, 0.74) 48%, rgba(7, 29, 54, 0.34) 100%)',
                        }}
                    />

                    <div className="relative z-10 mx-auto flex min-h-[460px] max-w-[1600px] items-center px-4 py-14 sm:px-8 lg:min-h-[540px]">
                        <div className="ct-fade-up max-w-2xl">
                            <div className="ct-eyebrow">
                                {translateWebsiteText(
                                    language,
                                    `Welcome to ${schoolName}`,
                                    `${schoolName} में आपका स्वागत है`,
                                )}
                            </div>
                            <h1 className="mt-4 text-[clamp(34px,4.4vw,56px)] leading-[1.08] font-extrabold tracking-[-0.025em] text-white">
                                {title}
                            </h1>
                            <p className="ct-font-body-ui mt-4 max-w-xl text-sm leading-7 text-[#DCE4EE] sm:text-base">
                                {description}
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3.5">
                                <Link
                                    href={primaryHref}
                                    className="ct-font-ui inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold tracking-wider text-[#071D36] uppercase shadow-lg transition hover:bg-[#D8BC8A]"
                                    style={{ backgroundColor: palette.secondary }}
                                >
                                    {primaryLabel}
                                    <ArrowRight className="size-4" />
                                </Link>
                                <Link
                                    href={secondaryHref}
                                    className="ct-font-ui inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-xs transition hover:border-[#C5A46D] hover:bg-white/15"
                                >
                                    {secondaryLabel}
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Bottom-Right Carousel Arrows & Gold Pill Indicators */}
                    {visibleSlides.length > 1 && (
                        <div className="relative z-20 mx-auto max-w-[1600px] px-4 sm:px-8">
                            <div className="absolute right-4 bottom-6 flex items-center gap-3 sm:right-8">
                                <div className="flex items-center gap-1.5">
                                    {visibleSlides.map((slide, idx) => (
                                        <button
                                            key={slide.id}
                                            type="button"
                                            aria-label={`Slide ${idx + 1}`}
                                            onClick={() => setActiveIndex(idx)}
                                            className={`h-2 rounded-full transition-all ${
                                                idx === activeIndex
                                                    ? 'w-7 bg-[#C5A46D]'
                                                    : 'w-2 bg-white/40 hover:bg-white/70'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    aria-label="Previous Slide"
                                    onClick={() =>
                                        setActiveIndex(
                                            (c) =>
                                                (c - 1 + visibleSlides.length) %
                                                visibleSlides.length,
                                        )
                                    }
                                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/30 bg-[#071D36]/60 text-white backdrop-blur-xs transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
                                >
                                    <ArrowLeft className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Next Slide"
                                    onClick={() =>
                                        setActiveIndex(
                                            (c) => (c + 1) % visibleSlides.length,
                                        )
                                    }
                                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/30 bg-[#071D36]/60 text-white backdrop-blur-xs transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
                                >
                                    <ArrowRight className="size-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* 5-Column Benefits Strip directly beneath Hero */}
            <section className="border-b border-[#E2E8F0] bg-white">
                <div className="mx-auto grid max-w-[1600px] grid-cols-2 divide-y divide-[#E2E8F0] px-4 sm:grid-cols-3 sm:divide-y-0 sm:px-8 lg:grid-cols-5 lg:divide-x">
                    {benefits.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.title}
                                className="flex items-center gap-3.5 px-3 py-5 sm:px-5"
                            >
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#CBD5E1] text-[#0757A3]">
                                    <Icon className="size-4.5" />
                                </div>
                                <div className="min-w-0">
                                    <div className="truncate text-sm font-extrabold text-[#00205B]">
                                        {item.title}
                                    </div>
                                    <div className="ct-font-body-ui truncate text-xs text-[#64748B]">
                                        {item.sub}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </>
    );
}
