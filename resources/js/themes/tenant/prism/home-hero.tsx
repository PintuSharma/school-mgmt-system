import { Link } from '@inertiajs/react';
import { ArrowRight, BadgeCheck, Sparkles } from 'lucide-react';
import * as React from 'react';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import { Button } from '@/components/ui/button';
import type { SchoolStat } from '@/types/school';
import type { TenantThemeHomeHeroProps } from '../types';

export default function PrismThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolBoard,
    schoolHeroTitle,
    schoolHeroDescription,
    stats = [],
}: TenantThemeHomeHeroProps) {
    const { language } = useWebsiteLanguage();
    const visibleSlides = slides.filter((slide) => slide.is_active);
    const [activeIndex, setActiveIndex] = React.useState(0);

    React.useEffect(() => {
        if (visibleSlides.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % visibleSlides.length);
        }, 6200);

        return () => window.clearInterval(interval);
    }, [visibleSlides.length]);

    React.useEffect(() => {
        if (activeIndex >= visibleSlides.length) {
            setActiveIndex(0);
        }
    }, [activeIndex, visibleSlides.length]);

    const activeSlide = visibleSlides[activeIndex] ?? null;
    const heroArtwork =
        activeSlide?.images?.[0]?.image_url ?? activeSlide?.image_url ?? null;
    const badge = pickLocalizedValue(
        language,
        activeSlide?.badge_en,
        activeSlide?.badge_hi,
    );
    const title = pickLocalizedValue(
        language,
        activeSlide?.title_en,
        activeSlide?.title_hi,
    );
    const description = pickLocalizedValue(
        language,
        activeSlide?.description_en,
        activeSlide?.description_hi,
    );

    const resolvedBadge = badge || 'Introducing Prism 3D';
    const resolvedTitle = title || schoolHeroTitle || schoolName;
    const resolvedDescription =
        description ||
        schoolHeroDescription ||
        'A more cinematic school website with large-scale storytelling, immersive visuals, and a stronger first impression.';
    const statItems = buildStatItems(stats, schoolBoard);

    return (
        <section className="relative overflow-hidden px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24">
            <div className="absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(circle_at_50%_12%,rgba(56,189,248,0.16),transparent_28%),radial-gradient(circle_at_50%_36%,rgba(129,140,248,0.12),transparent_24%)]" />

            <div className="relative mx-auto max-w-6xl">
                <div className="text-center">
                    <div className="theme-prism-brand text-[11px] tracking-[0.32em] text-white/54">
                        {resolvedBadge}
                    </div>
                    <h1 className="theme-prism-title mx-auto mt-6 max-w-5xl text-5xl leading-[0.9] font-semibold tracking-[-0.08em] text-white sm:text-6xl lg:text-8xl">
                        {resolvedTitle}
                    </h1>
                    <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-white/72 sm:text-xl">
                        {resolvedDescription}
                    </p>

                    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                        <Button
                            asChild
                            size="lg"
                            className="h-13 rounded-full border-0 px-8 text-sm font-semibold text-slate-950 shadow-[0_24px_60px_-28px_rgba(56,189,248,0.75)]"
                            style={{
                                background:
                                    'linear-gradient(135deg, #f8fafc 0%, #dbeafe 40%, #c7d2fe 78%, #fecdd3 100%)',
                            }}
                        >
                            <Link
                                href={
                                    activeSlide?.primary_href ||
                                    primaryFallbackHref
                                }
                            >
                                Explore Admissions
                                <ArrowRight className="ml-2 size-4" />
                            </Link>
                        </Button>

                        <Button
                            asChild
                            size="lg"
                            variant="outline"
                            className="h-13 rounded-full border-white/14 bg-white/6 px-8 text-sm font-semibold text-white hover:bg-white/10"
                        >
                            <Link
                                href={
                                    activeSlide?.secondary_href ||
                                    secondaryFallbackHref
                                }
                            >
                                View School
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="mt-12">
                    <div className="prism-3d-card overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#020a18] text-white shadow-[0_40px_120px_-60px_rgba(0,0,0,0.9)]">
                        <div className="aspect-[16/11] bg-[linear-gradient(180deg,#06162d_0%,#020814_100%)] sm:aspect-[16/9]">
                            {heroArtwork ? (
                                <img
                                    src={heroArtwork}
                                    alt={resolvedTitle}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center">
                                    <div className="text-center">
                                        <div className="theme-prism-brand text-[11px] tracking-[0.24em] text-white/42">
                                            Signature Visual
                                        </div>
                                        <div className="theme-prism-title mt-4 text-4xl font-semibold text-white sm:text-5xl">
                                            {schoolName}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_280px]">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {statItems.map((item) => (
                            <div
                                key={item.label}
                                className="rounded-[2rem] border border-white/10 bg-white/6 px-5 py-6 text-white backdrop-blur"
                            >
                                <div className="text-[11px] tracking-[0.22em] text-white/42 uppercase">
                                    {item.label}
                                </div>
                                <div className="theme-prism-title mt-3 text-2xl font-semibold">
                                    {item.value}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-[2rem] border border-white/10 bg-white/6 px-5 py-6 text-white backdrop-blur">
                        <div className="theme-prism-brand text-[11px] tracking-[0.22em] text-white/44">
                            Highlights
                        </div>
                        <div className="mt-4 space-y-3">
                            {[
                                'Big-screen visual storytelling',
                                'Premium product-style pacing',
                                'Cleaner school brand presentation',
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="flex items-center gap-3 text-sm text-white/74"
                                >
                                    <BadgeCheck className="size-4 flex-shrink-0 text-sky-300" />
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {visibleSlides.length > 1 ? (
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        {visibleSlides.map((slide, index) => (
                            <button
                                key={slide.id}
                                type="button"
                                className={cnDot(index === activeIndex)}
                                onClick={() => setActiveIndex(index)}
                            >
                                <span className="inline-flex items-center gap-2">
                                    <Sparkles className="size-3.5" />
                                    {pickLocalizedValue(
                                        language,
                                        slide.title_en,
                                        slide.title_hi,
                                    ) || `Slide ${index + 1}`}
                                </span>
                            </button>
                        ))}
                    </div>
                ) : null}
            </div>
        </section>
    );
}

function cnDot(active: boolean) {
    return active
        ? 'rounded-full border border-white/14 bg-white text-slate-950 px-4 py-2 text-sm font-medium transition'
        : 'rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white';
}

function buildStatItems(stats: SchoolStat[], board?: string) {
    if (stats.length > 0) {
        return stats.slice(0, 3);
    }

    return [
        { label: 'Board', value: board || 'Academic profile' },
        { label: 'Experience', value: 'Immersive layout' },
        { label: 'Focus', value: 'Admissions-first' },
    ];
}
