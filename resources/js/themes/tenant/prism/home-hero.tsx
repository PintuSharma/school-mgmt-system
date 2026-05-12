import { Button } from '@/components/ui/button';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { SchoolStat } from '@/types/school';
import type { TenantThemeHomeHeroProps } from '../types';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    Building2,
    Layers3,
    MapPin,
    Phone,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import manifest from './theme.json';

const palette = manifest.palette;

export default function PrismThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolPhone,
    schoolLocation,
    schoolBoard,
    schoolHeroTitle,
    schoolHeroDescription,
    stats = [],
    authenticated,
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
        }, 5600);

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

    const resolvedTitle =
        title || schoolHeroTitle?.trim() || `${schoolName} in a new dimension`;
    const resolvedDescription =
        description ||
        schoolHeroDescription?.trim() ||
        `${schoolName} blends admissions, academics, campus highlights, and parent communication into one premium school website experience.`;
    const headline = splitHeadline(resolvedTitle);
    const metricCards = buildMetricCards(stats, schoolBoard, schoolLocation);
    const primaryHref = activeSlide?.primary_href || primaryFallbackHref;
    const secondaryHref = activeSlide?.secondary_href || secondaryFallbackHref;

    return (
        <section className="theme-prism-3d mx-auto max-w-7xl px-4 pt-6 pb-4 sm:px-6 lg:px-8 lg:pt-8">
            <div className="prism-3d-card prism-3d-float relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-[linear-gradient(135deg,#020617_0%,#0f172a_35%,#172554_100%)] px-5 py-6 text-white sm:px-8 sm:py-8 lg:px-10 lg:py-10">
                <div className="prism-3d-orb top-8 left-8 h-32 w-32 bg-sky-400/40" />
                <div className="prism-3d-orb top-14 right-16 h-40 w-40 bg-orange-400/30" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(255,255,255,0.14),transparent_18%),radial-gradient(circle_at_76%_22%,rgba(14,165,233,0.12),transparent_16%),linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0))]" />

                <div className="relative z-10 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] lg:items-center">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-4 py-2 text-[11px] font-semibold tracking-[0.24em] uppercase backdrop-blur">
                            <span className="inline-flex size-7 items-center justify-center rounded-full bg-white/14">
                                <Sparkles className="size-3.5" />
                            </span>
                            {badge || schoolBoard || 'Premium school website'}
                        </div>

                        <h1 className="theme-prism-title mt-5 text-4xl font-bold tracking-[-0.06em] sm:text-5xl lg:text-6xl">
                            <span className="block text-white">
                                {headline[0]}
                            </span>
                            {headline[1] ? (
                                <span className="mt-1 block bg-[linear-gradient(135deg,#7dd3fc_0%,#ffffff_48%,#fdba74_100%)] bg-clip-text text-transparent">
                                    {headline[1]}
                                </span>
                            ) : null}
                        </h1>

                        <p className="mt-5 max-w-2xl text-base leading-8 text-white/74 sm:text-lg">
                            {resolvedDescription}
                        </p>

                        <div className="mt-7 flex flex-wrap gap-3">
                            {[
                                schoolBoard || 'Board ready',
                                schoolLocation || 'Campus highlights',
                                'Admissions focused',
                            ].map((item) => (
                                <span
                                    key={item}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm text-white/80 backdrop-blur"
                                >
                                    <BadgeCheck className="size-4 text-sky-300" />
                                    {item}
                                </span>
                            ))}
                        </div>

                        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                            <Button
                                asChild
                                size="lg"
                                className="h-13 rounded-full border-0 px-7 text-sm font-semibold tracking-[0.16em] text-slate-950 uppercase shadow-[0_24px_55px_-28px_rgba(251,146,60,0.72)]"
                                style={{
                                    background:
                                        'linear-gradient(135deg, #e0f2fe 0%, #fdba74 100%)',
                                }}
                            >
                                <Link href={primaryHref}>
                                    {primaryLabel ||
                                        (authenticated
                                            ? 'Open dashboard'
                                            : 'Start admission')}
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>

                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="h-13 rounded-full border-white/16 bg-white/7 px-7 text-sm font-semibold tracking-[0.16em] text-white uppercase backdrop-blur hover:bg-white/12"
                            >
                                <Link href={secondaryHref}>
                                    {secondaryLabel || 'Explore campus'}
                                </Link>
                            </Button>
                        </div>

                        <div className="mt-8 grid gap-3 sm:grid-cols-3">
                            {metricCards.map(({ label, value, icon: Icon }) => (
                                <div
                                    key={label}
                                    className="prism-3d-card rounded-[1.5rem] border border-white/10 bg-white/8 px-4 py-4 backdrop-blur-xl"
                                >
                                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white/12 text-sky-300">
                                        <Icon className="size-5" />
                                    </span>
                                    <div className="mt-4 text-[11px] font-semibold tracking-[0.2em] text-white/56 uppercase">
                                        {label}
                                    </div>
                                    <div className="theme-prism-title mt-2 text-lg font-bold text-white">
                                        {value}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-[30rem]">
                        <div className="absolute inset-x-5 top-10 h-[78%] rounded-[2.5rem] bg-sky-400/20 blur-3xl" />
                        <div className="absolute inset-x-12 top-16 h-[70%] rounded-[2.5rem] bg-orange-300/14 blur-3xl" />

                        <div className="relative rounded-[2.4rem] border border-white/12 bg-white/8 p-4 shadow-[0_34px_90px_-42px_rgba(2,8,23,0.82)] backdrop-blur-2xl">
                            <div className="absolute inset-0 rounded-[2.4rem] bg-[linear-gradient(180deg,rgba(255,255,255,0.18),rgba(255,255,255,0.03))]" />
                            <div className="relative z-10 grid gap-4">
                                <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.16),rgba(255,255,255,0.04))] p-3">
                                    <div className="aspect-[4/3.6] overflow-hidden rounded-[1.6rem] bg-[linear-gradient(160deg,#dbeafe_0%,#eff6ff_45%,#fdba74_100%)]">
                                        {heroArtwork ? (
                                            <img
                                                src={heroArtwork}
                                                alt={resolvedTitle}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <div className="rounded-[2rem] border border-slate-200/80 bg-white/80 px-8 py-10 text-center shadow-xl">
                                                    <div className="theme-prism-title text-sm font-semibold tracking-[0.24em] text-slate-500 uppercase">
                                                        3D School Stage
                                                    </div>
                                                    <div className="theme-prism-title mt-3 text-3xl font-bold text-slate-950">
                                                        {schoolName}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-[1.05fr_0.95fr]">
                                    <div className="rounded-[1.7rem] border border-white/10 bg-[#07111f] p-5 text-white shadow-[0_20px_50px_-34px_rgba(14,165,233,0.55)]">
                                        <div className="inline-flex size-11 items-center justify-center rounded-2xl bg-sky-400/14 text-sky-300">
                                            <Layers3 className="size-5" />
                                        </div>
                                        <div className="mt-4 text-[11px] font-semibold tracking-[0.22em] text-white/55 uppercase">
                                            Prism layout
                                        </div>
                                        <div className="theme-prism-title mt-2 text-xl font-bold">
                                            Multi-layer visuals that feel paid.
                                        </div>
                                    </div>

                                    <div className="rounded-[1.7rem] border border-white/10 bg-white/88 p-5 text-slate-950 shadow-[0_24px_55px_-38px_rgba(15,23,42,0.7)]">
                                        <div className="space-y-3 text-sm">
                                            {schoolPhone ? (
                                                <InfoLine
                                                    icon={Phone}
                                                    value={schoolPhone}
                                                />
                                            ) : null}
                                            {schoolLocation ? (
                                                <InfoLine
                                                    icon={MapPin}
                                                    value={schoolLocation}
                                                />
                                            ) : null}
                                            <InfoLine
                                                icon={Building2}
                                                value={
                                                    schoolBoard ||
                                                    'Academic excellence'
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function splitHeadline(title: string): [string, string?] {
    const words = title.trim().split(/\s+/).filter(Boolean);

    if (words.length < 4) {
        return [title];
    }

    const midpoint = Math.ceil(words.length / 2);

    return [
        words.slice(0, midpoint).join(' '),
        words.slice(midpoint).join(' '),
    ];
}

function buildMetricCards(
    stats: SchoolStat[],
    board?: string,
    location?: string,
) {
    const fallback = [
        { label: 'Board', value: board || 'School profile', icon: Building2 },
        { label: 'Location', value: location || 'Campus ready', icon: MapPin },
        { label: 'Experience', value: '3D premium theme', icon: Layers3 },
    ];

    if (stats.length === 0) {
        return fallback;
    }

    return stats.slice(0, 3).map((item, index) => ({
        label: item.label,
        value: item.value,
        icon: [Layers3, Building2, MapPin][index] ?? Layers3,
    }));
}

function InfoLine({
    icon: Icon,
    value,
}: {
    icon: React.ComponentType<{ className?: string }>;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-[1rem] bg-slate-50 px-3 py-3">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-slate-950 text-white">
                <Icon className="size-4" />
            </span>
            <span className="font-medium text-slate-700">{value}</span>
        </div>
    );
}
