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
import campusHeroImg from './assets/images/campus-hero.jpg';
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
        activeImage?.image_url ||
        activeSlide?.image_url ||
        campusHeroImg;

    React.useEffect(() => {
        if (activeImages.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveImageIndex((c) => (c + 1) % activeImages.length);
        }, 3200);

        return () => window.clearInterval(interval);
    }, [activeImages.length]);

    const slideBadge =
        pickLocalizedValue(
            language,
            activeSlide?.badge_en,
            activeSlide?.badge_hi,
        ) ||
        schoolBoard ||
        translateWebsiteText(language, 'Campus Classic', 'कैंपस क्लासिक');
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
    const bullets = lines
        .map((l) => l.replace(/^[-*•]\s*/, ''))
        .filter(Boolean);
    const renderList =
        bullets.length > 1 || lines.some((l) => /^[-*•]\s+/.test(l));

    return (
        <section
            className="relative overflow-hidden border-b border-slate-200/80 text-white"
            style={{
                background: `linear-gradient(135deg, #071522 0%, #0b2c3d 52%, ${palette.primary} 100%)`,
            }}
        >
            {/* School Building Architectural Backdrop */}
            <img
                src={campusHeroImg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background: `radial-gradient(circle at 82% 18%, rgba(245, 158, 11, 0.16), transparent 36%), linear-gradient(135deg, rgba(7, 21, 34, 0.88) 0%, rgba(11, 44, 61, 0.78) 52%, rgba(15, 118, 110, 0.82) 100%)`,
                }}
                aria-hidden="true"
            />
            {/* Subtle Architectural Dot Grid */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                    backgroundImage:
                        'radial-gradient(#ffffff 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                }}
            />

            <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 lg:py-20">
                {/* Left Editorial Column */}
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.18em] text-amber-200 uppercase backdrop-blur-sm">
                        <GraduationCap className="size-3.5 text-amber-300" />
                        <span>{slideBadge}</span>
                    </div>

                    <h1 className="mt-5 font-serif text-4xl leading-[1.08] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
                        {slideTitle}
                    </h1>

                    {renderList ? (
                        <ul className="mt-6 space-y-2.5 text-sm text-white/85 sm:text-base">
                            {bullets.slice(0, 4).map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-2.5"
                                >
                                    <CheckCircle2
                                        className="mt-0.5 size-4 shrink-0"
                                        style={{ color: palette.secondary }}
                                    />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/80 sm:text-[17px]">
                            {slideDescription}
                        </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
                        <Link
                            href={
                                activeSlide?.primary_href || primaryFallbackHref
                            }
                            className="group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-slate-950 no-underline shadow-[0_14px_30px_-10px_rgba(245,158,11,0.55)] transition hover:-translate-y-0.5 hover:brightness-105"
                            style={{ backgroundColor: palette.secondary }}
                        >
                            <span>{primaryLabel}</span>
                            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </Link>
                        <Link
                            href={
                                activeSlide?.secondary_href ||
                                secondaryFallbackHref
                            }
                            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white no-underline backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/20"
                        >
                            <span>{secondaryLabel}</span>
                        </Link>
                    </div>

                    {visibleSlides.length > 1 && (
                        <div className="mt-9 flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                {visibleSlides.map((slide, idx) => (
                                    <button
                                        key={slide.id || idx}
                                        type="button"
                                        onClick={() => setActiveIndex(idx)}
                                        aria-label={`Go to slide ${idx + 1}`}
                                        className={cn(
                                            'h-1.5 rounded-full transition-all duration-300',
                                            idx === activeIndex
                                                ? 'w-9 bg-amber-400'
                                                : 'w-4 bg-white/25 hover:bg-white/45',
                                        )}
                                    />
                                ))}
                            </div>
                            <span className="text-xs font-semibold tracking-wider text-white/60 tabular-nums">
                                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                                {String(visibleSlides.length).padStart(2, '0')}
                            </span>
                        </div>
                    )}
                </div>

                {/* Right Editorial Showcase Frame */}
                <div className="relative">
                    <div
                        className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-teal-400/15 via-transparent to-amber-300/15 blur-xl"
                        aria-hidden="true"
                    />
                    <div className="relative overflow-hidden rounded-[1.75rem] border border-white/20 bg-slate-950/40 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.65)] ring-1 ring-white/10">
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
                                    background: `linear-gradient(135deg, ${palette.primary}, #071522)`,
                                }}
                            >
                                <GraduationCap className="size-16 text-amber-300/80" />
                                <div className="mt-4 font-serif text-2xl font-bold">
                                    {schoolName}
                                </div>
                            </div>
                        )}

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />

                        {/* Integrated Glass Campus Bar & Slide Controls */}
                        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-slate-950/60 px-4 py-2.5 backdrop-blur-md">
                            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/90">
                                {schoolLocation && (
                                    <span className="inline-flex min-w-0 items-center gap-1.5">
                                        <MapPin className="size-3.5 shrink-0 text-amber-300" />
                                        <span className="truncate font-medium">
                                            {schoolLocation}
                                        </span>
                                    </span>
                                )}
                                {schoolPhone && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Phone className="size-3.5 shrink-0 text-amber-300" />
                                        <span className="font-medium tabular-nums">
                                            {schoolPhone}
                                        </span>
                                    </span>
                                )}
                            </div>

                            {visibleSlides.length > 1 && (
                                <div className="flex shrink-0 items-center gap-1.5">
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
                                        className="inline-flex size-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                                        aria-label="Previous slide"
                                    >
                                        <ArrowLeft className="size-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveIndex(
                                                (activeIndex + 1) %
                                                    visibleSlides.length,
                                            )
                                        }
                                        className="inline-flex size-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                                        aria-label="Next slide"
                                    >
                                        <ArrowRight className="size-3.5" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
