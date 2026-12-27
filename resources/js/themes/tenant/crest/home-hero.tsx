import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Award,
    Calendar,
    ClipboardList,
    GraduationCap,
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
        <section className="bg-white pt-10 pb-8 sm:pt-14 sm:pb-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
                    <div>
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
                                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105"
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
                                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
                            >
                                <span>{secondaryLabel}</span>
                                <Calendar className="size-4 text-slate-600" />
                            </Link>
                        </div>
                    </div>

                    {/* Right Framed Campus Photo with Curved Bottom-Left Corner */}
                    <div className="relative">
                        <div className="relative overflow-hidden rounded-tl-2xl rounded-tr-2xl rounded-br-2xl rounded-bl-[5.5rem] bg-slate-100 shadow-lg">
                            {heroArtwork ? (
                                <img
                                    src={heroArtwork}
                                    alt={rawTitle}
                                    className="aspect-[16/10] w-full object-cover"
                                />
                            ) : (
                                <div
                                    className="flex aspect-[16/10] w-full flex-col items-center justify-center p-8 text-center text-white"
                                    style={{
                                        background: `linear-gradient(135deg, ${palette.secondary}, ${palette.primary})`,
                                    }}
                                >
                                    <GraduationCap className="size-16 text-white/90" />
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
                                                (activeIndex -
                                                    1 +
                                                    visibleSlides.length) %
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
                                                (activeIndex + 1) %
                                                    visibleSlides.length,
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
                    </div>
                </div>

                {/* 4-Card Feature Strip below Hero (Screenshot 1) */}
                <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {featureCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={card.title}
                                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_12px_36px_-14px_rgba(15,23,42,0.12)] transition hover:-translate-y-0.5"
                            >
                                <span
                                    className="inline-flex size-10 items-center justify-center rounded-xl"
                                    style={{
                                        backgroundColor: card.orange
                                            ? palette.accent
                                            : '#eef2ff',
                                        color: card.orange
                                            ? palette.primary
                                            : palette.secondary,
                                    }}
                                >
                                    <Icon className="size-5" />
                                </span>
                                <h3
                                    className="mt-4 text-base font-bold"
                                    style={{ color: palette.secondary }}
                                >
                                    {card.title}
                                </h3>
                                <p className="mt-1 text-xs font-medium text-slate-500">
                                    {card.sub}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
