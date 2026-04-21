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
    BookCopy,
    GraduationCap,
    Mail,
    MapPin,
    Phone,
    PlayCircle,
} from 'lucide-react';
import * as React from 'react';
import manifest from './theme.json';

const palette = manifest.palette;

export default function EduraThemeHomeHero({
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
            setActiveIndex((current) => (current + 1) % visibleSlides.length);
        }, 5200);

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
        }, 3400);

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
    const fallbackTitle = schoolHeroTitle?.trim() || `${schoolName} Campus`;
    const resolvedBadge = badge || schoolBoard || 'School website';
    const resolvedTitle = title || fallbackTitle;
    const resolvedDescription =
        description ||
        schoolHeroDescription?.trim() ||
        `${schoolName} keeps admissions, academics, announcements, and parent communication together in one polished school website.`;
    const headline = splitHeadline(resolvedTitle);
    const metricCards = buildMetricCards(stats, schoolBoard, schoolLocation);
    const benefitItems = buildBenefitItems(
        resolvedDescription,
        schoolLocation,
        schoolBoard,
        stats,
    );
    const primaryHref = activeSlide?.primary_href || primaryFallbackHref;
    const secondaryHref =
        activeSlide?.secondary_href || secondaryFallbackHref;

    return (
        <section className="mx-auto max-w-7xl px-4 pt-6 pb-4 sm:px-6 lg:px-8 lg:pt-8">
            <div className="overflow-hidden rounded-[2.3rem] border border-[#d8e8ff] bg-[linear-gradient(180deg,#f7fbff_0%,#eef5ff_100%)] shadow-[0_36px_86px_-48px_rgba(21,70,160,0.42)]">
                <div className="relative px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_9%_22%,rgba(22,93,255,0.08),transparent_20%),radial-gradient(circle_at_86%_12%,rgba(14,140,255,0.12),transparent_20%),radial-gradient(circle_at_72%_56%,rgba(22,93,255,0.09),transparent_18%)]" />
                    <div className="absolute top-10 right-[18%] h-24 w-24 rounded-full border-2 border-[#d3e3ff] border-dashed" />
                    <div className="absolute top-16 right-[13%] h-12 w-12 rounded-full bg-white/80 shadow-sm" />
                    <div className="absolute right-[8%] bottom-[18%] hidden h-24 w-24 rounded-full bg-[#ffd873]/45 blur-2xl lg:block" />
                    <div className="absolute bottom-14 left-[42%] hidden h-16 w-24 rounded-[999px] border border-[#cfe2ff] bg-white/60 lg:block" />

                    <div className="relative z-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.82fr)] lg:items-center">
                        <div className="max-w-2xl">
                            <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[11px] font-semibold tracking-[0.22em] text-[#165dff] uppercase shadow-sm ring-1 ring-[#dce9ff]">
                                <span className="inline-flex size-6 items-center justify-center rounded-full bg-[#eef5ff] text-[#165dff]">
                                    <GraduationCap className="size-3.5" />
                                </span>
                                {resolvedBadge}
                            </div>

                            <h1 className="mt-5 max-w-xl text-[2.6rem] leading-[1.02] font-black tracking-[-0.055em] text-[#10213a] sm:text-[3.3rem] lg:text-[4.15rem]">
                                <span className="block text-[#165dff]">
                                    {headline.emphasis}
                                </span>
                                <span className="mt-1 block">
                                    {headline.base}
                                </span>
                            </h1>

                            <p className="mt-5 max-w-xl text-base leading-8 text-[#5c708c] sm:text-lg">
                                {resolvedDescription}
                            </p>

                            <div className="mt-6 flex flex-wrap gap-3 text-sm text-[#28405d]">
                                {schoolPhone && (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-[#dce9ff]">
                                        <Phone className="size-4 text-[#165dff]" />
                                        {schoolPhone}
                                    </span>
                                )}
                                {schoolEmail && (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-[#dce9ff]">
                                        <Mail className="size-4 text-[#165dff]" />
                                        {schoolEmail}
                                    </span>
                                )}
                                {schoolLocation && (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-[#dce9ff]">
                                        <MapPin className="size-4 text-[#165dff]" />
                                        {schoolLocation}
                                    </span>
                                )}
                            </div>

                            <div className="mt-7 flex flex-col gap-4 sm:flex-row">
                                <Button
                                    asChild
                                    size="lg"
                                    className="h-12 rounded-xl border-0 px-6 text-sm font-semibold text-white shadow-[0_22px_38px_-24px_rgba(22,93,255,0.72)]"
                                    style={{
                                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                    }}
                                >
                                    <Link href={primaryHref}>
                                        {primaryLabel ||
                                            (authenticated
                                                ? 'Open dashboard'
                                                : 'Start enquiry')}
                                        <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                </Button>

                                <Button
                                    asChild
                                    variant="outline"
                                    size="lg"
                                    className="h-12 rounded-xl border-[#d6e7ff] bg-white px-6 text-sm font-semibold text-[#16365f] hover:bg-[#f8fbff]"
                                >
                                    <Link href={secondaryHref}>
                                        <PlayCircle className="mr-2 size-4 text-[#165dff]" />
                                        {secondaryLabel || 'Explore school'}
                                    </Link>
                                </Button>
                            </div>

                            <div className="mt-8 flex flex-wrap gap-5">
                                {benefitItems.map((item) => (
                                    <div
                                        key={item}
                                        className="inline-flex items-center gap-2 text-sm font-medium text-[#243d60]"
                                    >
                                        <span className="inline-flex size-6 items-center justify-center rounded-full bg-white text-[#165dff] ring-1 ring-[#dce9ff]">
                                            <BadgeCheck className="size-3.5" />
                                        </span>
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="relative mx-auto w-full max-w-[26rem]">
                            <div className="absolute inset-x-7 top-5 h-[82%] rounded-full border-[7px] border-[#165dff]/14" />
                            <div className="absolute inset-x-4 top-2 h-[88%] rounded-full border-[3px] border-[#165dff]" />
                            <div className="absolute inset-x-12 top-11 h-[72%] rounded-full border border-[#8ab8ff]" />
                            <div className="absolute top-[16%] left-[10%] h-24 w-24 rounded-full bg-[#ffd56c]/55 blur-2xl" />

                            <div className="relative mx-auto aspect-[4/4.9] w-full max-w-[22.5rem] overflow-hidden rounded-[44%_44%_36%_36%/30%_30%_12%_12%] bg-[linear-gradient(180deg,#dcebff_0%,#ffffff_100%)] shadow-[0_34px_80px_-46px_rgba(17,73,171,0.55)]">
                                {heroArtwork ? (
                                    <div className="flex h-full items-end justify-center bg-[linear-gradient(180deg,#eff6ff_0%,#dcebff_100%)] px-4 pt-6 sm:px-5">
                                        <img
                                            src={heroArtwork}
                                            alt={resolvedTitle}
                                            className="max-h-[92%] max-w-full object-contain object-bottom"
                                        />
                                    </div>
                                ) : (
                                    <div className="flex h-full flex-col items-center justify-center gap-4 bg-[linear-gradient(180deg,#eff6ff_0%,#dcebff_100%)] text-[#165dff]">
                                        <div className="inline-flex size-16 items-center justify-center rounded-full bg-white text-2xl font-black shadow-lg">
                                            {schoolName.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="text-center">
                                            <div className="text-sm font-semibold tracking-[0.22em] uppercase text-[#4e7bc3]">
                                                School Website
                                            </div>
                                            <div className="mt-2 text-2xl font-black text-[#10213a]">
                                                {schoolName}
                                            </div>
                                            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#165dff] shadow-sm">
                                                <BadgeCheck className="size-3.5" />
                                                Premium landing layout
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <MetricCard
                                className="absolute bottom-10 left-1 hidden sm:flex"
                                icon={BookCopy}
                                label={metricCards[0]?.label ?? 'Academic Board'}
                                value={metricCards[0]?.value ?? 'School Profile'}
                            />
                            <MetricCard
                                className="absolute top-[4rem] right-1 hidden sm:flex"
                                icon={BadgeCheck}
                                label={metricCards[1]?.label ?? 'Campus'}
                                value={metricCards[1]?.value ?? 'Open for families'}
                            />
                        </div>
                    </div>
                </div>

                <div className="border-t border-[#d8e8ff] bg-white px-4 py-4 sm:px-6 lg:px-8">
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                        {buildFeatureStrip(
                            stats,
                            schoolBoard,
                            schoolLocation,
                        ).map(({ icon: Icon, ...item }) => (
                            <div
                                key={item.label}
                                className="flex items-center gap-3 rounded-full border border-[#e2edff] bg-[#fbfdff] px-4 py-3 text-sm text-[#28405d] shadow-sm"
                            >
                                <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#165dff]">
                                    <Icon className="size-4" />
                                </span>
                                <div>
                                    <div className="font-semibold">
                                        {item.label}
                                    </div>
                                    <div className="text-xs text-[#71839d]">
                                        {item.value}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

function MetricCard({
    className,
    icon: Icon,
    label,
    value,
}: {
    className: string;
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
}) {
    return (
        <div
            className={`${className} flex items-center gap-3 rounded-[1.1rem] border border-[#d8e8ff] bg-white px-3 py-2.5 shadow-[0_24px_44px_-30px_rgba(20,71,164,0.42)]`}
        >
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-[#eef5ff] text-[#165dff]">
                <Icon className="size-3.5" />
            </span>
            <div>
                <div className="text-base font-black leading-none text-[#10213a]">
                    {value}
                </div>
                <div className="mt-1 text-[11px] font-medium text-[#6e7f99]">
                    {label}
                </div>
            </div>
        </div>
    );
}

function splitHeadline(title: string) {
    const words = title.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
        return {
            emphasis: 'School',
            base: 'Website',
        };
    }

    if (words.length === 1) {
        return {
            emphasis: words[0],
            base: 'Website',
        };
    }

    if (words.length === 2) {
        return {
            emphasis: words[0],
            base: words[1],
        };
    }

    return {
        emphasis: words.slice(0, 2).join(' '),
        base: words.slice(2).join(' '),
    };
}

function buildMetricCards(
    stats: SchoolStat[],
    schoolBoard?: string,
    location?: string,
) {
    const fallback = [
        { label: 'Academic Board', value: schoolBoard || 'School Profile' },
        { label: 'Campus', value: location || 'Open for families' },
    ];

    return fallback.map((item, index) => ({
        label: stats[index]?.label || item.label,
        value: stats[index]?.value || item.value,
    }));
}

function buildBenefitItems(
    description?: string | null,
    location?: string,
    schoolBoard?: string,
    stats: SchoolStat[] = [],
) {
    const benefitLines = (description ?? '')
        .split('\n')
        .map((line) => line.replace(/^[-*•]\s*/, '').trim())
        .filter((line) => Boolean(line) && line.length <= 84);
    const statHighlights = stats
        .map((stat) => stat.label?.trim())
        .filter(Boolean)
        .slice(0, 2)
        .map((label) => `${label} presented clearly`);

    return [
        ...benefitLines.slice(0, 3),
        ...statHighlights,
        schoolBoard ? `Affiliated to ${schoolBoard}` : null,
        location ? `Campus updates from ${location}` : null,
        'Admissions, highlights, and contact information in one place',
    ]
        .filter((item): item is string => Boolean(item))
        .slice(0, 3);
}

function buildFeatureStrip(
    stats: SchoolStat[],
    schoolBoard?: string,
    schoolLocation?: string,
) {
    const fallback = [
        {
            label: 'Academic Board',
            value: schoolBoard || 'School profile ready',
            icon: GraduationCap,
        },
        {
            label: 'School Updates',
            value: 'Announcements and notices',
            icon: BadgeCheck,
        },
        {
            label: 'Admissions',
            value: 'Simple enquiry steps',
            icon: BookCopy,
        },
        {
            label: 'Campus',
            value: schoolLocation || 'Connected community',
            icon: MapPin,
        },
        {
            label: 'Support',
            value: 'Phone, email, and portal',
            icon: Phone,
        },
    ];

    return fallback.map((item, index) => ({
        ...item,
        label: stats[index]?.label || item.label,
        value: stats[index]?.value || item.value,
    }));
}
