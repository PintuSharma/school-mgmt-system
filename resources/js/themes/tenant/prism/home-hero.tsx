import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    ChevronLeft,
    ChevronRight,
    Mail,
    MapPin,
    Phone,
    Sparkles,
} from 'lucide-react';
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
    schoolPhone,
    schoolEmail,
    schoolLocation,
    schoolBoard,
    schoolHeroTitle,
    schoolHeroDescription,
    stats = [],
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
        }, 6200);

        return () => window.clearInterval(interval);
    }, [visibleSlides.length]);

    React.useEffect(() => {
        if (activeIndex >= visibleSlides.length) {
            setActiveIndex(0);
        }
    }, [activeIndex, visibleSlides.length]);

    const activeSlide = visibleSlides[activeIndex] ?? null;
    const activeImages = activeSlide?.images ?? [];

    React.useEffect(() => {
        setActiveImageIndex(0);
    }, [activeIndex]);

    React.useEffect(() => {
        if (activeImageIndex >= activeImages.length) {
            setActiveImageIndex(0);
        }
    }, [activeImageIndex, activeImages.length]);

    React.useEffect(() => {
        if (activeImages.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveImageIndex(
                (current) => (current + 1) % activeImages.length,
            );
        }, 3600);

        return () => window.clearInterval(interval);
    }, [activeImages.length]);

    const heroArtwork =
        activeImages[activeImageIndex]?.image_url ??
        activeSlide?.image_url ??
        null;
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

    const resolvedBadge = badge || 'Introducing Prism Studio';
    const resolvedTitle = title || schoolHeroTitle || schoolName;
    const resolvedDescription =
        description ||
        schoolHeroDescription ||
        'A more cinematic school website with editorial framing, immersive visuals, and a stronger first impression.';
    const statItems = buildStatItems(stats, schoolBoard);
    const slideTitleList = visibleSlides.map(
        (slide, index) =>
            pickLocalizedValue(language, slide.title_en, slide.title_hi) ||
            `Slide ${index + 1}`,
    );
    const infoPills = [
        { icon: Phone, value: schoolPhone },
        { icon: Mail, value: schoolEmail },
        { icon: MapPin, value: schoolLocation },
    ].filter((item) => item.value);
    const goToPrevious = () => {
        setActiveIndex((current) =>
            visibleSlides.length === 0
                ? 0
                : (current - 1 + visibleSlides.length) % visibleSlides.length,
        );
    };
    const goToNext = () => {
        setActiveIndex((current) =>
            visibleSlides.length === 0
                ? 0
                : (current + 1) % visibleSlides.length,
        );
    };

    return (
        <section className="relative overflow-hidden px-4 pt-8 pb-10 sm:px-6 lg:px-8 lg:pt-10 lg:pb-14">
            <div className="absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_50%_12%,rgba(168,85,247,0.22),transparent_28%),radial-gradient(circle_at_76%_22%,rgba(245,158,11,0.14),transparent_22%)]" />
            <div className="absolute top-24 left-[18%] hidden h-16 w-16 rotate-12 rounded-[1.6rem] border border-white/16 bg-white/6 backdrop-blur xl:block" />
            <div className="absolute top-36 right-[16%] hidden h-10 w-10 rounded-2xl bg-[linear-gradient(135deg,#f59e0b,#fb7185)] shadow-[0_24px_54px_-26px_rgba(245,158,11,0.72)] xl:block" />

            <div className="relative mx-auto max-w-[88rem]">
                <div className="text-center">
                    <div className="theme-prism-brand text-[11px] tracking-[0.32em] text-white/54">
                        {resolvedBadge}
                    </div>
                    <h1 className="theme-prism-title mx-auto mt-4 max-w-5xl text-4xl leading-[0.92] font-semibold tracking-[-0.08em] text-white sm:text-5xl lg:text-7xl">
                        {resolvedTitle}
                    </h1>
                    <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-white/72 sm:text-lg">
                        {resolvedDescription}
                    </p>

                    {infoPills.length > 0 ? (
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                            {infoPills.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <span
                                        key={`${item.value}`}
                                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-white/80 backdrop-blur"
                                    >
                                        <Icon className="size-4 text-amber-300" />
                                        {item.value}
                                    </span>
                                );
                            })}
                        </div>
                    ) : null}

                    <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                        <Button
                            asChild
                            size="lg"
                            className="h-13 rounded-full border-0 px-8 text-sm font-semibold text-[#2a1343] shadow-[0_24px_60px_-28px_rgba(245,158,11,0.65)]"
                            style={{
                                background:
                                    'linear-gradient(135deg, #ffffff 0%, #ede9fe 40%, #d8b4fe 76%, #f59e0b 138%)',
                            }}
                        >
                            <Link
                                href={
                                    activeSlide?.primary_href ||
                                    primaryFallbackHref
                                }
                            >
                                {primaryLabel || 'Explore Admissions'}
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
                                {secondaryLabel || 'View School'}
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="mt-8">
                    <div className="relative overflow-hidden rounded-[2.4rem] border border-white/10 bg-[linear-gradient(135deg,#12051f_0%,#260957_52%,#47149a_100%)] p-3 shadow-[0_40px_120px_-60px_rgba(27,7,64,0.95)] sm:p-4">
                        <div className="absolute top-6 left-8 h-20 w-20 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.24),transparent_70%)] blur-2xl" />
                        <div className="absolute top-8 right-6 h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.3),transparent_72%)] blur-3xl" />

                        <div className="relative grid gap-4 lg:grid-cols-[minmax(0,1.24fr)_minmax(19rem,24rem)]">
                            <div className="relative overflow-hidden rounded-[1.9rem] border border-white/10 bg-black/20">
                                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,6,16,0.04),rgba(8,6,16,0.22)_45%,rgba(8,6,16,0.84)_100%)]" />
                                <div className="aspect-[16/9] bg-[linear-gradient(180deg,#4b179d_0%,#260957_100%)]">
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

                                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                                    <div className="flex items-end justify-between gap-4">
                                        <div className="max-w-xl">
                                            <div className="theme-prism-brand text-[10px] tracking-[0.24em] text-white/48">
                                                Featured Story
                                            </div>
                                            <div className="theme-prism-title mt-2 text-xl font-semibold text-white sm:text-2xl">
                                                {resolvedTitle}
                                            </div>
                                        </div>
                                        <div className="hidden rounded-[1.4rem] border border-white/12 bg-black/20 px-4 py-3 text-right backdrop-blur sm:block">
                                            <div className="theme-prism-brand text-[10px] tracking-[0.2em] text-white/42">
                                                Frame
                                            </div>
                                            <div className="mt-1 text-lg font-semibold text-white">
                                                {String(
                                                    activeIndex + 1,
                                                ).padStart(2, '0')}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid gap-3">
                                <div className="rounded-[1.8rem] border border-white/10 bg-black/20 p-4 text-white backdrop-blur">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <div className="theme-prism-brand text-[10px] tracking-[0.24em] text-white/42">
                                                Slide Navigator
                                            </div>
                                            <div className="mt-1.5 text-xs leading-6 text-white/72 sm:text-sm">
                                                Switch between hero stories with
                                                a cleaner control panel.
                                            </div>
                                        </div>
                                        <div className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-sm text-white/72">
                                            {String(activeIndex + 1).padStart(
                                                2,
                                                '0',
                                            )}{' '}
                                            /{' '}
                                            {String(
                                                Math.max(
                                                    visibleSlides.length,
                                                    1,
                                                ),
                                            ).padStart(2, '0')}
                                        </div>
                                    </div>

                                    {visibleSlides.length > 1 ? (
                                        <div className="mt-4 flex items-center gap-3">
                                            <button
                                                type="button"
                                                className="inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/6 text-white transition hover:bg-white/12"
                                                onClick={goToPrevious}
                                            >
                                                <ChevronLeft className="size-4" />
                                            </button>
                                            <button
                                                type="button"
                                                className="inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/6 text-white transition hover:bg-white/12"
                                                onClick={goToNext}
                                            >
                                                <ChevronRight className="size-4" />
                                            </button>
                                        </div>
                                    ) : null}

                                    <div className="mt-4 space-y-2.5 lg:max-h-[20rem] lg:overflow-y-auto lg:pr-1">
                                        {slideTitleList.map(
                                            (slideTitle, index) => {
                                                const isActive =
                                                    index === activeIndex;

                                                return (
                                                    <button
                                                        key={`${slideTitle}-${index}`}
                                                        type="button"
                                                        className={`flex w-full items-center justify-between rounded-[1.2rem] border px-3.5 py-2.5 text-left transition ${
                                                            isActive
                                                                ? 'border-white/16 bg-white text-slate-950 shadow-[0_20px_50px_-34px_rgba(255,255,255,0.72)]'
                                                                : 'border-white/10 bg-white/6 text-white hover:bg-white/10'
                                                        }`}
                                                        onClick={() =>
                                                            setActiveIndex(
                                                                index,
                                                            )
                                                        }
                                                    >
                                                        <span className="min-w-0">
                                                            <span
                                                                className={`theme-prism-brand block text-[9px] tracking-[0.2em] ${isActive ? 'text-slate-500' : 'text-white/40'}`}
                                                            >
                                                                Slide{' '}
                                                                {String(
                                                                    index + 1,
                                                                ).padStart(
                                                                    2,
                                                                    '0',
                                                                )}
                                                            </span>
                                                            <span className="mt-1 block truncate text-sm font-medium">
                                                                {slideTitle}
                                                            </span>
                                                        </span>
                                                        <span
                                                            className={`ml-3 h-2.5 w-2.5 rounded-full ${
                                                                isActive
                                                                    ? 'bg-amber-500'
                                                                    : 'bg-white/30'
                                                            }`}
                                                        />
                                                    </button>
                                                );
                                            },
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                    <div className="rounded-[1.7rem] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.04))] p-4 text-white backdrop-blur">
                                        <div className="theme-prism-brand text-[10px] tracking-[0.24em] text-white/42">
                                            Visual Rhythm
                                        </div>
                                        <div className="theme-prism-title mt-2 text-xl font-semibold">
                                            {activeImages.length > 1
                                                ? `${activeImages.length} layered frames`
                                                : 'Single hero frame'}
                                        </div>
                                        <p className="mt-2 text-sm leading-6 text-white/68">
                                            The active slide can cycle through
                                            its own image set.
                                        </p>
                                    </div>

                                    <div className="rounded-[1.7rem] border border-white/10 bg-[linear-gradient(135deg,rgba(245,158,11,0.16),rgba(251,113,133,0.1))] p-4 text-white backdrop-blur">
                                        <div className="theme-prism-brand text-[10px] tracking-[0.24em] text-white/42">
                                            Brand Mood
                                        </div>
                                        <div className="theme-prism-title mt-2 text-xl font-semibold">
                                            Black, violet, and amber
                                        </div>
                                        <p className="mt-2 text-sm leading-6 text-white/68">
                                            A darker stage keeps the hero
                                            cinematic without feeling oversized.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_240px]">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {statItems.map((item) => (
                            <div
                                key={item.label}
                                className="rounded-[1.7rem] border border-white/10 bg-white/10 px-4 py-4 text-white backdrop-blur"
                            >
                                <div className="text-[11px] tracking-[0.22em] text-white/42 uppercase">
                                    {item.label}
                                </div>
                                <div className="theme-prism-title mt-2 text-xl font-semibold">
                                    {item.value}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-[1.7rem] border border-white/10 bg-white/6 px-4 py-4 text-white backdrop-blur">
                        <div className="theme-prism-brand text-[11px] tracking-[0.22em] text-white/44">
                            Highlights
                        </div>
                        <div className="mt-3 space-y-2.5">
                            {[
                                'Big-screen visual storytelling',
                                'Premium product-style pacing',
                                'Cleaner school brand presentation',
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="flex items-center gap-3 text-sm text-white/74"
                                >
                                    <BadgeCheck className="size-4 flex-shrink-0 text-amber-300" />
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {visibleSlides.length > 1 ? (
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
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
