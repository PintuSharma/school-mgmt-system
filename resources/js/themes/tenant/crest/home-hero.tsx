import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Award,
    CheckCircle2,
    GraduationCap,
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

export default function CrestThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolBoard,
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
        }, 5200);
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

    const slideBadge =
        pickLocalizedValue(language, activeSlide?.badge_en, activeSlide?.badge_hi) ||
        schoolBoard ||
        translateWebsiteText(language, 'Admissions Open', 'प्रवेश प्रारंभ');
    const slideTitle =
        pickLocalizedValue(language, activeSlide?.title_en, activeSlide?.title_hi) ||
        schoolHeroTitle ||
        translateWebsiteText(
            language,
            'Nurturing Young Minds',
            'उज्ज्वल भविष्य का निर्माण',
        );
    const slideDescription =
        pickLocalizedValue(
            language,
            activeSlide?.description_en,
            activeSlide?.description_hi,
        ) ||
        schoolHeroDescription ||
        '';
    const primaryLabel =
        pickLocalizedValue(
            language,
            activeSlide?.primary_label_en,
            activeSlide?.primary_label_hi,
        ) ||
        translateWebsiteText(
            language,
            authenticated ? 'Open Dashboard' : 'Enrol Now',
            authenticated ? 'डैशबोर्ड खोलें' : 'प्रवेश लें',
        );
    const secondaryLabel =
        pickLocalizedValue(
            language,
            activeSlide?.secondary_label_en,
            activeSlide?.secondary_label_hi,
        ) || translateWebsiteText(language, 'Book a Tour', 'कैंपस विज़िट');

    return (
        <section
            className="relative overflow-hidden border-b border-slate-200/80"
            style={{
                background: `radial-gradient(circle at 85% 15%, ${palette.accent}, transparent 35%), linear-gradient(180deg, ${palette.surface} 0%, #ffffff 100%)`,
            }}
        >
            <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
                <div>
                    <span
                        className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold tracking-wider text-white uppercase shadow-xs"
                        style={{ backgroundColor: palette.primary }}
                    >
                        <Sparkles className="size-3.5" />
                        {slideBadge}
                    </span>

                    <h1 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.4rem]">
                        {slideTitle}
                    </h1>

                    <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                        {slideDescription}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3.5">
                        <Link
                            href={activeSlide?.primary_href || primaryFallbackHref}
                            className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-110"
                            style={{ backgroundColor: palette.primary }}
                        >
                            {primaryLabel}
                            <ArrowRight className="size-4" />
                        </Link>
                        <Link
                            href={activeSlide?.secondary_href || secondaryFallbackHref}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-bold text-slate-900 transition hover:bg-slate-50"
                        >
                            {secondaryLabel}
                        </Link>
                    </div>

                    {/* 3-Pillar Feature Strip */}
                    <div className="mt-8 grid gap-3 sm:grid-cols-3">
                        {[
                            {
                                title: translateWebsiteText(
                                    language,
                                    'Student-Centred',
                                    'छात्र-केंद्रित',
                                ),
                                sub: translateWebsiteText(
                                    language,
                                    'Personalised Learning',
                                    'व्यक्तिगत ध्यान',
                                ),
                            },
                            {
                                title: translateWebsiteText(
                                    language,
                                    'Smart Campus',
                                    'स्मार्ट कैंपस',
                                ),
                                sub: translateWebsiteText(
                                    language,
                                    'Future-Ready Labs',
                                    'आधुनिक प्रयोगशालाएं',
                                ),
                            },
                            {
                                title: translateWebsiteText(
                                    language,
                                    'Academic Excellence',
                                    'शैक्षणिक उत्कृष्टता',
                                ),
                                sub: translateWebsiteText(
                                    language,
                                    'Proven Results',
                                    'उत्कृष्ट परिणाम',
                                ),
                            },
                        ].map((item) => (
                            <div
                                key={item.title}
                                className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white/90 p-3.5 shadow-2xs"
                            >
                                <CheckCircle2
                                    className="mt-0.5 size-4 shrink-0"
                                    style={{ color: palette.primary }}
                                />
                                <div>
                                    <div className="text-xs font-bold text-slate-950">
                                        {item.title}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                        {item.sub}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Hero Slider Frame */}
                <div className="relative">
                    <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-slate-100 shadow-2xl">
                        {heroArtwork ? (
                            <img
                                src={heroArtwork}
                                alt={slideTitle}
                                className="aspect-[4/3] w-full object-cover"
                            />
                        ) : (
                            <div
                                className="flex aspect-[4/3] w-full flex-col items-center justify-center p-8 text-center text-white"
                                style={{
                                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.ink})`,
                                }}
                            >
                                <GraduationCap className="size-16 text-amber-300" />
                                <div className="mt-3 text-xl font-extrabold">
                                    {schoolName}
                                </div>
                            </div>
                        )}

                        {visibleSlides.length > 1 && (
                            <div className="absolute right-4 bottom-4 flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveIndex(
                                            (activeIndex - 1 + visibleSlides.length) %
                                                visibleSlides.length,
                                        )
                                    }
                                    className="inline-flex size-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition hover:bg-white"
                                    aria-label="Previous"
                                >
                                    <ArrowLeft className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveIndex(
                                            (activeIndex + 1) % visibleSlides.length,
                                        )
                                    }
                                    className="inline-flex size-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition hover:bg-white"
                                    aria-label="Next"
                                >
                                    <ArrowRight className="size-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Floating Admissions Pill */}
                    <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <span
                                className="inline-flex size-9 items-center justify-center rounded-xl text-white"
                                style={{ backgroundColor: palette.secondary }}
                            >
                                <Award className="size-5" />
                            </span>
                            <div>
                                <div className="text-xs font-bold text-slate-950">
                                    {translateWebsiteText(
                                        language,
                                        'Admissions Open',
                                        'प्रवेश प्रारंभ',
                                    )}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    {schoolName}
                                </div>
                            </div>
                        </div>
                        <Link
                            href={primaryFallbackHref}
                            className="rounded-full px-4 py-1.5 text-xs font-bold text-white"
                            style={{ backgroundColor: palette.primary }}
                        >
                            {translateWebsiteText(language, 'Apply', 'आवेदन')}
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
