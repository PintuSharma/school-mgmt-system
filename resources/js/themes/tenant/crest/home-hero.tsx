import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Award,
    Calendar,
    ClipboardList,
    UserCheck,
    Wifi,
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

    const rawTitle =
        pickLocalizedValue(language, activeSlide?.title_en, activeSlide?.title_hi) ||
        schoolHeroTitle ||
        translateWebsiteText(
            language,
            'Nurturing Young Minds',
            'उज्ज्वल भविष्य का निर्माण',
        );

    const words = rawTitle.trim().split(/\s+/);
    const splitAt = words.length > 2 ? words.length - 2 : words.length - 1;
    const firstPart = splitAt > 0 ? words.slice(0, splitAt).join(' ') : rawTitle;
    const accentPart = splitAt > 0 ? words.slice(splitAt).join(' ') : '';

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
            activeSlide?.secondary_label_en,
            activeSlide?.secondary_label_hi,
        ) || translateWebsiteText(language, 'Book a Tour', 'कैंपस विज़िट');
    const secondaryLabel =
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

    const featureCards = [
        {
            icon: ClipboardList,
            orange: true,
            title: translateWebsiteText(
                language,
                'Admissions Open',
                'प्रवेश प्रारंभ',
            ),
            sub: translateWebsiteText(language, 'Enrol Now', 'अभी आवेदन करें'),
        },
        {
            icon: UserCheck,
            orange: false,
            title: translateWebsiteText(
                language,
                'Student-Centred Learning',
                'छात्र-केंद्रित शिक्षा',
            ),
            sub: translateWebsiteText(
                language,
                'Personalised Learning',
                'व्यक्तिगत मार्गदर्शन',
            ),
        },
        {
            icon: Wifi,
            orange: true,
            title: translateWebsiteText(
                language,
                'Smart Campus',
                'स्मार्ट कैंपस',
            ),
            sub: translateWebsiteText(
                language,
                'Future-Ready Facilities',
                'आधुनिक सुविधाएं',
            ),
        },
        {
            icon: Award,
            orange: false,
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
    ];

    return (
        <section className="relative flex min-h-[calc(100svh-4.5rem)] flex-col justify-between bg-white pt-8 sm:pt-12">
            <div className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 sm:px-6">
                <div className="grid w-full items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="crest-fade-up">
                        <h1
                            className="text-4xl leading-[1.12] font-extrabold tracking-tight sm:text-5xl lg:text-[3.5rem]"
                            style={{ color: palette.secondary }}
                        >
                            {firstPart}{' '}
                            {accentPart && (
                                <span style={{ color: palette.primary }}>
                                    {accentPart}
                                </span>
                            )}
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                            {slideDescription}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-3.5">
                            <Link
                                href={
                                    activeSlide?.secondary_href ||
                                    secondaryFallbackHref
                                }
                                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:brightness-105"
                                style={{ backgroundColor: palette.primary }}
                            >
                                <span>{primaryLabel}</span>
                                <ArrowRight className="size-4" />
                            </Link>
                            <Link
                                href={
                                    activeSlide?.primary_href ||
                                    primaryFallbackHref
                                }
                                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-sm"
                            >
                                <span>{secondaryLabel}</span>
                                <Calendar className="size-4 text-slate-600" />
                            </Link>
                        </div>
                    </div>

                    {/* Right Framed Campus Photo with Curved Bottom-Left Corner */}
                    <div className="crest-fade-up relative" style={{ animationDelay: '120ms' }}>
                        <div className="crest-float-slow group relative overflow-hidden rounded-tl-2xl rounded-tr-2xl rounded-br-2xl rounded-bl-[5.5rem] bg-slate-100 shadow-lg">
                            <img
                                src={heroArtwork || '/images/central-home/campus-hero.webp'}
                                alt={rawTitle}
                                className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />

                            {visibleSlides.length > 1 && (
                                <div className="absolute right-4 bottom-4 flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveIndex(
                                                (activeIndex -
                                                    1 +
                                                    visibleSlides.length) %
                                                    visibleSlides.length,
                                            )
                                        }
                                        className="inline-flex size-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition hover:scale-105 hover:bg-white"
                                        aria-label="Previous"
                                    >
                                        <ArrowLeft className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveIndex(
                                                (activeIndex + 1) %
                                                    visibleSlides.length,
                                            )
                                        }
                                        className="inline-flex size-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition hover:scale-105 hover:bg-white"
                                        aria-label="Next"
                                    >
                                        <ArrowRight className="size-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* 4-Card Premium Feature Strip below Hero with half-below full-bleed orange backdrop */}
            <div className="relative mt-12 pb-10 sm:pb-12">
                <div
                    className="pointer-events-none absolute inset-x-0 top-1/2 bottom-0"
                    style={{ backgroundColor: palette.primary }}
                />
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {featureCards.map((card, idx) => {
                            const Icon = card.icon;
                            const accentColor = card.orange
                                ? palette.primary
                                : palette.secondary;
                            const softBg = card.orange ? palette.accent : '#eef2ff';
                            return (
                                <div
                                    key={card.title}
                                    className="crest-fade-up crest-card-lift group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-6"
                                    style={{ animationDelay: `${idx * 90}ms` }}
                                >
                                    {/* Top gradient accent bar */}
                                    <div
                                        className="absolute inset-x-0 top-0 h-1 transition-all duration-300 group-hover:h-1.5"
                                        style={{
                                            background: card.orange
                                                ? `linear-gradient(90deg, ${palette.primary}, #f59e0b)`
                                                : `linear-gradient(90deg, ${palette.secondary}, #3b82f6)`,
                                        }}
                                    />

                                    {/* Subtle corner glow */}
                                    <div
                                        className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full opacity-40 blur-2xl transition-opacity duration-300 group-hover:opacity-80"
                                        style={{ backgroundColor: softBg }}
                                    />

                                    <div className="relative flex items-center justify-between">
                                        <span
                                            className="inline-flex size-12 items-center justify-center rounded-2xl shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                                            style={{
                                                backgroundColor: softBg,
                                                color: accentColor,
                                            }}
                                        >
                                            <Icon className="size-5" />
                                        </span>
                                        <span className="font-mono text-xs font-bold text-slate-300 transition-colors group-hover:text-slate-400">
                                            0{idx + 1}
                                        </span>
                                    </div>

                                    <h3
                                        className="relative mt-5 text-base font-extrabold tracking-tight"
                                        style={{ color: palette.secondary }}
                                    >
                                        {card.title}
                                    </h3>
                                    <p className="relative mt-1.5 text-xs font-medium text-slate-500">
                                        {card.sub}
                                    </p>

                                    <div
                                        className="relative mt-4 h-0.5 w-8 rounded-full transition-all duration-300 group-hover:w-16"
                                        style={{ backgroundColor: accentColor }}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
