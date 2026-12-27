import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    GraduationCap,
    MapPin,
    Phone,
} from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import { cn } from '@/lib/utils';
import type { TenantThemeHomeHeroProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function OceanThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolPhone,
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

    React.useEffect(() => {
        if (visibleSlides.length <= 1) return;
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
        translateWebsiteText(language, 'Campus Classic', 'कैंपस क्लासिक');
    const slideTitle =
        pickLocalizedValue(language, activeSlide?.title_en, activeSlide?.title_hi) ||
        schoolHeroTitle ||
        schoolName;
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
            authenticated ? 'Open Dashboard' : 'School Portal',
            authenticated ? 'डैशबोर्ड खोलें' : 'स्कूल पोर्टल',
        );
    const secondaryLabel =
        pickLocalizedValue(
            language,
            activeSlide?.secondary_label_en,
            activeSlide?.secondary_label_hi,
        ) || translateWebsiteText(language, 'Contact Office', 'संपर्क करें');

    const lines = slideDescription
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
    const bullets = lines.map((l) => l.replace(/^[-*•]\s*/, '')).filter(Boolean);
    const renderList =
        bullets.length > 1 || lines.some((l) => /^[-*•]\s+/.test(l));

    return (
        <section
            className="relative overflow-hidden border-b border-slate-200 text-white"
            style={{
                background: `linear-gradient(135deg, ${palette.ink} 0%, #0d3b4c 55%, ${palette.primary} 100%)`,
            }}
        >
            <div
                className="pointer-events-none absolute inset-0 opacity-10"
                style={{
                    backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
                    backgroundSize: '26px 26px',
                }}
            />

            <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
                <div>
                    <div
                        className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-300/10 px-3.5 py-1.5 text-xs font-bold tracking-[0.18em] uppercase"
                        style={{ color: palette.accent }}
                    >
                        <GraduationCap className="size-3.5" />
                        {slideBadge}
                    </div>

                    <h1 className="mt-5 font-serif text-3xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-[3.35rem]">
                        {slideTitle}
                    </h1>

                    {renderList ? (
                        <ul className="mt-5 space-y-2.5 text-sm text-white/85 sm:text-base">
                            {bullets.slice(0, 4).map((item) => (
                                <li key={item} className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 size-4 shrink-0"
                                        style={{ color: palette.secondary }}
                                    />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
                            {slideDescription}
                        </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
                        <Link
                            href={activeSlide?.primary_href || primaryFallbackHref}
                            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-105"
                            style={{ backgroundColor: palette.secondary }}
                        >
                            {primaryLabel}
                            <ArrowRight className="size-4" />
                        </Link>
                        <Link
                            href={activeSlide?.secondary_href || secondaryFallbackHref}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
                        >
                            {secondaryLabel}
                        </Link>
                    </div>

                    {visibleSlides.length > 1 && (
                        <div className="mt-8 flex flex-wrap items-center gap-2">
                            {visibleSlides.map((slide, idx) => (
                                <button
                                    key={slide.id || idx}
                                    type="button"
                                    onClick={() => setActiveIndex(idx)}
                                    className={cn(
                                        'rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
                                        idx === activeIndex
                                            ? 'border-amber-300 bg-amber-300/20 text-amber-200'
                                            : 'border-white/15 bg-white/5 text-white/65 hover:text-white',
                                    )}
                                >
                                    0{idx + 1}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="relative">
                    <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-slate-900/40 shadow-2xl">
                        {heroArtwork ? (
                            <img
                                src={heroArtwork}
                                alt={slideTitle}
                                className="aspect-[4/3] w-full object-cover transition duration-700"
                            />
                        ) : (
                            <div
                                className="flex aspect-[4/3] w-full flex-col items-center justify-center p-8 text-center"
                                style={{
                                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.ink})`,
                                }}
                            >
                                <GraduationCap className="size-16 text-amber-300/80" />
                                <div className="mt-4 font-serif text-2xl font-bold">
                                    {schoolName}
                                </div>
                            </div>
                        )}

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/80 to-transparent" />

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
                                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-slate-950/60 text-white backdrop-blur transition hover:bg-slate-950"
                                    aria-label="Previous slide"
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
                                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-slate-950/60 text-white backdrop-blur transition hover:bg-slate-950"
                                    aria-label="Next slide"
                                >
                                    <ArrowRight className="size-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Floating Campus Card */}
                    <div className="mt-4 grid gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md sm:grid-cols-2">
                        {schoolLocation && (
                            <div className="flex items-center gap-2.5 text-xs text-white/90">
                                <MapPin className="size-4 shrink-0 text-amber-300" />
                                <span className="truncate">{schoolLocation}</span>
                            </div>
                        )}
                        {schoolPhone && (
                            <div className="flex items-center gap-2.5 text-xs text-white/90">
                                <Phone className="size-4 shrink-0 text-amber-300" />
                                <span className="truncate">{schoolPhone}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
