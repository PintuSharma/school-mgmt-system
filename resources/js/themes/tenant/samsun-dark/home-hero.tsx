import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    MapPin,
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
import campusHeroImg from '../ocean/assets/images/campus-hero.jpg';
import type { TenantThemeHomeHeroProps } from '../types';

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

export default function SamsunDarkHomeHero({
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

    const slideBadge =
        pickLocalizedValue(
            language,
            activeSlide?.badge_en,
            activeSlide?.badge_hi,
        ) ||
        schoolBoard ||
        translateWebsiteText(language, 'Flagship Campus', 'प्रमुख परिसर');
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
        <div
            className={cn(
                'sd-scroll-morph',
                scrolled
                    ? 'mx-auto max-w-7xl px-4 pt-6 sm:px-6'
                    : 'w-full px-0 pt-0',
            )}
        >
            <section
                className={cn(
                    'sd-scroll-morph relative overflow-hidden',
                    scrolled
                        ? 'rounded-[28px] border border-black/10 bg-white text-black shadow-[0_28px_70px_-24px_rgba(0,0,0,0.45)]'
                        : 'rounded-none border-b border-white/10 bg-black text-white',
                )}
            >
                {/* Full-bleed Ken Burns Backdrop */}
                <img
                    key={`${activeIndex}-${activeImageIndex}-${heroArtwork}`}
                    src={heroArtwork}
                    alt=""
                    aria-hidden="true"
                    className={cn(
                        'sd-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500',
                        scrolled ? 'opacity-10' : 'opacity-50',
                    )}
                />
                <div
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                    style={{
                        opacity: scrolled ? 0 : 1,
                        background:
                            'radial-gradient(circle at 75% 30%, rgba(33, 137, 255, 0.22), transparent 50%), linear-gradient(96deg, rgba(0, 0, 0, 0.96) 0%, rgba(0, 0, 0, 0.78) 48%, rgba(0, 0, 0, 0.45) 100%)',
                    }}
                    aria-hidden="true"
                />

                <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pt-12 pb-16 sm:gap-10 sm:px-8 sm:pt-16 sm:pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pt-20 lg:pb-24">
                    {/* Left Editorial Column */}
                    <div key={`copy-${activeIndex}`} className="min-w-0">
                        <div
                            className={cn(
                                'sd-fade-up inline-flex max-w-full items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold tracking-[0.18em] uppercase backdrop-blur-sm transition-colors duration-300',
                                scrolled
                                    ? 'border-[#1428a0]/25 bg-[#1428a0]/10 text-[#1428a0]'
                                    : 'border-[#2189ff]/45 bg-[#2189ff]/10 text-[#60a5fa]',
                            )}
                        >
                            <span
                                className={cn(
                                    'size-1.5 shrink-0 rounded-full',
                                    scrolled ? 'bg-[#1428a0]' : 'bg-[#2189ff]',
                                )}
                            />
                            <span className="truncate">{slideBadge}</span>
                        </div>

                        <h1
                            className={cn(
                                'sd-hero-title sd-fade-up-delay-1 mt-5 transition-colors duration-300',
                                scrolled ? 'text-black' : 'text-white',
                            )}
                        >
                            <span>{titleLead}</span>
                            {titleAccent ? (
                                <>
                                    {' '}
                                    <span className="bg-gradient-to-r from-[#2189ff] to-[#1428a0] bg-clip-text text-transparent">
                                        {titleAccent}
                                    </span>
                                </>
                            ) : null}
                        </h1>

                        {renderList ? (
                            <ul
                                className={cn(
                                    'sd-fade-up-delay-2 mt-5 space-y-2.5 text-sm transition-colors duration-300 sm:text-base',
                                    scrolled ? 'text-zinc-700' : 'text-zinc-300',
                                )}
                            >
                                {bullets.slice(0, 4).map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-start gap-2.5"
                                    >
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#2189ff]" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p
                                className={cn(
                                    'sd-body sd-fade-up-delay-2 mt-4 max-w-lg transition-colors duration-300',
                                    scrolled ? 'text-zinc-600' : 'text-zinc-300',
                                )}
                            >
                                {slideDescription}
                            </p>
                        )}

                        <div className="sd-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-3.5">
                            <Link
                                href={
                                    activeSlide?.primary_href ||
                                    primaryFallbackHref
                                }
                                className={cn(
                                    'group inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold no-underline transition duration-300 hover:-translate-y-0.5 sm:w-auto',
                                    scrolled
                                        ? 'bg-black text-white hover:bg-[#1428a0]'
                                        : 'bg-white text-black hover:bg-[#2189ff] hover:text-white',
                                )}
                            >
                                <span>{primaryLabel}</span>
                                <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </Link>
                            <Link
                                href={
                                    activeSlide?.secondary_href ||
                                    secondaryFallbackHref
                                }
                                className={cn(
                                    'inline-flex w-full items-center justify-center gap-2 rounded-full border px-6 py-3 text-sm font-bold no-underline backdrop-blur-md transition duration-300 hover:-translate-y-0.5 sm:w-auto',
                                    scrolled
                                        ? 'border-black/20 bg-zinc-100 text-black hover:bg-zinc-200'
                                        : 'border-white/25 bg-white/[0.06] text-white hover:border-white/50 hover:bg-white/15',
                                )}
                            >
                                <Play className="size-3.5 fill-[#2189ff] text-[#2189ff]" />
                                <span>{secondaryLabel}</span>
                            </Link>
                        </div>
                    </div>

                    {/* Right Samsung-Style Showcase Frame */}
                    <div className="relative min-w-0">
                        <div className="sd-card-hover relative overflow-hidden rounded-[24px] border border-white/15 bg-[#0d0d10] shadow-[0_32px_70px_-24px_rgba(0,0,0,0.75)]">
                            <img
                                src={heroArtwork}
                                alt={slideTitle}
                                className="sd-card-img aspect-[16/10] w-full object-cover"
                            />

                            <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-28 bg-gradient-to-t from-black/90 via-black/40 to-transparent sm:block" />

                            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-black/90 px-4 py-3 backdrop-blur-xl sm:absolute sm:inset-x-3 sm:bottom-3 sm:rounded-2xl sm:border sm:border-white/15 sm:bg-black/75">
                                <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-200">
                                    {schoolLocation && (
                                        <span className="inline-flex min-w-0 items-center gap-1.5">
                                            <MapPin className="size-3.5 shrink-0 text-[#2189ff]" />
                                            <span className="truncate font-medium">
                                                {schoolLocation}
                                            </span>
                                        </span>
                                    )}
                                    {schoolPhone && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <Phone className="size-3.5 shrink-0 text-[#2189ff]" />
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
                                            className="inline-flex size-7 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white hover:text-black"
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
                                            className="inline-flex size-7 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white hover:text-black"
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

                {/* Samsung-style Animated Slide Progress Tabs */}
                {visibleSlides.length > 1 && (
                    <div
                        className={cn(
                            'relative border-t backdrop-blur-md transition-colors duration-300',
                            scrolled
                                ? 'border-black/10 bg-zinc-50/90'
                                : 'border-white/10 bg-black/70',
                        )}
                    >
                        <div className="mx-auto flex max-w-7xl items-center gap-3 overflow-x-auto px-4 py-3 sm:px-8">
                            {visibleSlides.map((slide, idx) => {
                                const isActive = idx === activeIndex;
                                const tabLabel =
                                    pickLocalizedValue(
                                        language,
                                        slide.badge_en,
                                        slide.badge_hi,
                                    ) || `Slide ${idx + 1}`;

                                return (
                                    <button
                                        key={slide.id || idx}
                                        type="button"
                                        onClick={() => setActiveIndex(idx)}
                                        className={cn(
                                            'group relative min-w-[130px] flex-1 pt-2 text-left transition',
                                            isActive
                                                ? scrolled
                                                    ? 'text-black'
                                                    : 'text-white'
                                                : scrolled
                                                  ? 'text-zinc-500 hover:text-zinc-800'
                                                  : 'text-zinc-500 hover:text-zinc-300',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'absolute top-0 right-0 left-0 h-0.5 overflow-hidden rounded-full',
                                                scrolled
                                                    ? 'bg-black/10'
                                                    : 'bg-white/15',
                                            )}
                                        >
                                            {isActive && (
                                                <span
                                                    key={`prog-${activeIndex}`}
                                                    className="sd-slide-progress block h-full w-full bg-[#2189ff]"
                                                />
                                            )}
                                        </span>
                                        <span className="block truncate text-xs font-semibold">
                                            {tabLabel}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}
