import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    MapPin,
    Megaphone,
    Phone,
    Play,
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

function splitAccentTitle(title: string): { lead: string; accent: string } {
    const words = title.trim().split(/\s+/).filter(Boolean);

    if (words.length <= 1) {
        return { lead: title, accent: '' };
    }

    const accent = words.pop() ?? '';

    return {
        lead: words.join(' '),
        accent,
    };
}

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
    const { lead: titleLead, accent: titleAccent } =
        splitAccentTitle(slideTitle);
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
        <section className="relative overflow-hidden bg-[#062736] text-white">
            {/* School Building Architectural Backdrop */}
            <img
                src={campusHeroImg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(96deg, rgba(6, 39, 54, 0.92) 0%, rgba(7, 56, 72, 0.72) 44%, rgba(15, 118, 110, 0.25) 100%)',
                }}
                aria-hidden="true"
            />

            <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pt-10 pb-16 sm:gap-10 sm:px-6 sm:pt-16 sm:pb-24 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:pt-20 lg:pb-28">
                {/* Left Editorial Column */}
                <div className="min-w-0">
                    <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-amber-400/65 bg-[#062736]/60 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-white uppercase backdrop-blur-sm sm:px-4 sm:tracking-[0.18em]">
                        <Megaphone className="size-3.5 shrink-0 text-amber-400" />
                        <span className="truncate">{slideBadge}</span>
                    </div>

                    <h1 className="ocean-page-title mt-4 text-white drop-shadow-sm sm:mt-5 sm:!text-[2.85rem] lg:!text-[3.35rem]">
                        <span>{titleLead}</span>
                        {titleAccent ? (
                            <>
                                {' '}
                                <span className="text-[#fbbf24]">
                                    {titleAccent}
                                </span>
                            </>
                        ) : null}
                    </h1>

                    {renderList ? (
                        <ul className="mt-5 space-y-2.5 text-sm text-white/90 sm:text-base">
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
                        <p className="ocean-page-intro mt-4 max-w-lg text-white/90">
                            {slideDescription}
                        </p>
                    )}

                    <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-3.5">
                        <Link
                            href={
                                activeSlide?.primary_href || primaryFallbackHref
                            }
                            className="ocean-btn-text group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#facc15] px-5 py-2.5 text-[#072536] no-underline shadow-[0_14px_28px_-10px_rgba(250,204,21,0.55)] transition hover:-translate-y-0.5 hover:bg-[#fde047] sm:w-auto sm:px-6 sm:py-3"
                        >
                            <span>{primaryLabel}</span>
                            <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                        <Link
                            href={
                                activeSlide?.secondary_href ||
                                secondaryFallbackHref
                            }
                            className="ocean-btn-text inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/45 bg-[#062736]/45 px-5 py-2.5 text-white no-underline backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-[#062736]/65 sm:w-auto sm:px-6 sm:py-3"
                        >
                            <Play className="size-3.5 fill-amber-400 text-amber-400" />
                            <span>{secondaryLabel}</span>
                        </Link>
                    </div>

                    {visibleSlides.length > 1 && (
                        <div className="mt-7 flex items-center gap-4 sm:mt-8">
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
                                                ? 'w-9 bg-[#facc15]'
                                                : 'w-4 bg-white/30 hover:bg-white/50',
                                        )}
                                    />
                                ))}
                            </div>
                            <span className="text-xs font-semibold tracking-wider text-white/80 tabular-nums">
                                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                                {String(visibleSlides.length).padStart(2, '0')}
                            </span>
                        </div>
                    )}
                </div>

                {/* Right Editorial Showcase Frame */}
                <div className="relative min-w-0">
                    <div className="relative overflow-hidden rounded-[22px] border-2 border-white/90 bg-slate-950/40 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.68)]">
                        <img
                            src={heroArtwork}
                            alt={slideTitle}
                            className="aspect-[16/10] w-full object-cover transition duration-700"
                        />

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-28 bg-gradient-to-t from-[#051822]/90 via-[#051822]/40 to-transparent sm:block" />

                        {/* Integrated Glass Campus Bar & Slide Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/15 bg-[#051822]/90 px-3.5 py-2.5 backdrop-blur-md sm:absolute sm:inset-x-3 sm:bottom-3 sm:gap-3 sm:rounded-xl sm:border sm:border-white/20 sm:bg-[#051822]/75 sm:px-4">
                            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/95">
                                {schoolLocation && (
                                    <span className="inline-flex min-w-0 items-center gap-1.5">
                                        <MapPin className="size-3.5 shrink-0 text-amber-400" />
                                        <span className="truncate font-medium">
                                            {schoolLocation}
                                        </span>
                                    </span>
                                )}
                                {schoolPhone && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Phone className="size-3.5 shrink-0 text-amber-400" />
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
                                        className="inline-flex size-7 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition hover:bg-white/20"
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
                                        className="inline-flex size-7 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition hover:bg-white/20"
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

            {/* Bottom Curved Teal + Gold Wave Transition */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 leading-none">
                <svg
                    viewBox="0 0 1440 68"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                    className="h-10 w-full sm:h-14"
                >
                    <path
                        d="M0 30C320 68 740 -8 1120 26C1280 40 1380 44 1440 34V68H0V30Z"
                        fill="#f3f8fa"
                    />
                    <path
                        d="M0 30C320 68 740 -8 1120 26C1280 40 1380 44 1440 34"
                        stroke="#f59e0b"
                        strokeWidth="2.5"
                        strokeOpacity="0.9"
                    />
                </svg>
            </div>
        </section>
    );
}
