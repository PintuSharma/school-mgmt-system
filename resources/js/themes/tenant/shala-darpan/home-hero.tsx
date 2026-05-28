import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Clock3, Mail, MapPin, Phone } from 'lucide-react';
import * as React from 'react';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { TenantThemeHomeHeroProps } from '../types';

export default function ShalaDarpanThemeHomeHero({
    slides = [],
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolPhone,
    schoolEmail,
    schoolLocation,
    schoolBoard,
    schoolHeroTitle,
    schoolHeroDescription,
    authenticated,
}: TenantThemeHomeHeroProps) {
    const { language } = useWebsiteLanguage();
    const safeSchoolName = schoolName?.trim() || 'Shala Darpan';
    const visibleSlides = Array.isArray(slides)
        ? slides.filter((slide) => slide.is_active)
        : [];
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
    const activeImage = activeImages[activeImageIndex] ?? null;
    const heroArtwork = activeImage?.image_url || activeSlide?.image_url || null;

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

    const slideBadge = pickLocalizedValue(
        language,
        activeSlide?.badge_en,
        activeSlide?.badge_hi,
    );
    const slideTitle = pickLocalizedValue(
        language,
        activeSlide?.title_en,
        activeSlide?.title_hi,
    );
    const slideDescription = pickLocalizedValue(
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
    const resolvedBadge =
        slideBadge ||
        schoolBoard ||
        'Integrated Shala Darpan';
    const resolvedTitle =
        slideTitle ||
        schoolHeroTitle?.trim() ||
        safeSchoolName;
    const resolvedDescription =
        slideDescription ||
        schoolHeroDescription?.trim() ||
        'A structured school homepage for notices, quick access, updates, and public information.';
    const heroItems = [
        {
            label: 'Phone',
            value: schoolPhone || 'Not listed',
            icon: Phone,
        },
        {
            label: 'Email',
            value: schoolEmail || 'Not listed',
            icon: Mail,
        },
        {
            label: 'Location',
            value: schoolLocation || 'Rajasthan',
            icon: MapPin,
        },
    ];

    const descriptionLines = (slideDescription ?? '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    const bulletItems = descriptionLines
        .map((line) => line.replace(/^[-*•]\s*/, ''))
        .filter(Boolean);
    const renderAsList =
        bulletItems.length > 1 ||
        descriptionLines.some((line) => /^[-*•]\s+/.test(line));

    return (
        <section className="mx-auto w-full max-w-7xl px-3 pb-4 sm:px-5 lg:px-8 lg:pb-6">
            <div className="shala-darpan-home-hero overflow-hidden rounded-[2rem] border border-[#bfd4e6] bg-[linear-gradient(180deg,#f7fbff_0%,#eef5fb_100%)] shadow-[0_36px_86px_-50px_rgba(2,77,132,0.42)]">
                <div className="relative px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_18%,rgba(2,77,132,0.08),transparent_20%),radial-gradient(circle_at_86%_12%,rgba(239,153,86,0.14),transparent_18%),radial-gradient(circle_at_72%_78%,rgba(2,77,132,0.08),transparent_18%)]" />

                    <div className="leftBannerbgcolor mt-4 flex flex-col gap-4 lg:flex-row">
                        <div className="leftBannercolor flex min-h-[24rem] flex-1 flex-col rounded-[1.8rem] bg-[#024d84] p-5 text-center text-white shadow-[0_28px_72px_-48px_rgba(2,77,132,0.62)] sm:p-6 lg:min-h-[28rem] lg:items-stretch lg:text-left">
                            <div className="flex-1">
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/10 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase backdrop-blur">
                                    {resolvedBadge}
                                </div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/10 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase backdrop-blur">
                                    <Clock3 className="size-3.5" />
                                    Latest school update
                                </div>

                                <h2 className="animate__animated animate__fadeInUp mt-5 max-w-2xl text-[2rem] leading-[0.98] font-black tracking-[-0.05em] sm:text-[2.6rem] lg:text-[3.3rem]">
                                    {resolvedTitle}
                                </h2>

                                {renderAsList ? (
                                    <ul className="mt-5 space-y-3 text-base leading-7 text-white/92">
                                        {bulletItems.map((item, index) => (
                                            <li
                                                key={`${item}-${index}`}
                                                className="flex items-start gap-3"
                                            >
                                                <span className="mt-2 size-2.5 shrink-0 rounded-full bg-[#ef9956]" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="animate__animated animate__fadeInUp mt-5 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">
                                        {resolvedDescription}
                                    </p>
                                )}

                                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="animate__animated animate__fadeInUp h-12 rounded-full border-0 px-6 text-sm font-semibold tracking-[0.16em] text-[#024d84] uppercase shadow-lg hover:bg-white/95"
                                        style={{
                                            background:
                                                'linear-gradient(135deg, #ffffff, #e8f4ff)',
                                        }}
                                    >
                                        <Link href={activeSlide?.primary_href || primaryFallbackHref}>
                                            {primaryLabel ||
                                                (authenticated
                                                    ? 'Open Dashboard'
                                                    : 'Enter Portal')}
                                            <ArrowRight className="ml-2 size-4" />
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="lg"
                                        className="animate__animated animate__fadeInUp h-12 rounded-full border-white/45 bg-white/8 px-6 text-sm font-semibold tracking-[0.16em] text-white uppercase hover:bg-white/12"
                                    >
                                        <Link
                                            href={
                                            activeSlide?.secondary_href ||
                                                secondaryFallbackHref
                                            }
                                        >
                                            {secondaryLabel || 'Contact School'}
                                        </Link>
                                    </Button>
                                </div>
                            </div>

                            <div className="mt-6 grid gap-3 sm:grid-cols-3">
                                {heroItems.map(({ label, value, icon: Icon }) => (
                                    <div
                                        key={label}
                                        className="rounded-[1.3rem] border border-white/14 bg-white/10 px-4 py-3 text-left backdrop-blur"
                                    >
                                        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-white/78">
                                            <Icon className="size-3.5" />
                                            {label}
                                        </div>
                                        <div className="mt-2 break-words text-sm leading-6 text-white">
                                            {value}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 rounded-[1.8rem] border border-[#d7e5f1] bg-white p-4 shadow-sm sm:p-5 lg:min-h-[28rem]">
                            <div className="relative h-full overflow-hidden rounded-[1.5rem] bg-[linear-gradient(180deg,#f7fbff_0%,#eaf3fb_100%)]">
                                {heroArtwork ? (
                                    <img
                                        src={heroArtwork}
                                        alt={resolvedTitle}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full min-h-[24rem] items-center justify-center px-8 text-center text-[#024d84]">
                                        <div>
                                            <div className="mx-auto inline-flex size-20 items-center justify-center rounded-full bg-white text-3xl font-black shadow-lg ring-1 ring-[#d7e5f1]">
                                        {safeSchoolName.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="mt-4 text-sm font-semibold tracking-[0.2em] uppercase text-[#6b8297]">
                                                Shala Darpan
                                            </div>
                                            <div className="mt-2 text-2xl font-black text-[#10233c]">
                                                Official school portal
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,24,45,0.48)_0%,rgba(2,77,132,0.18)_50%,rgba(255,255,255,0.06)_100%)]" />

                                <div className="absolute inset-x-4 bottom-4 rounded-[1.2rem] border border-white/20 bg-white/16 p-4 text-white backdrop-blur">
                                    <div className="text-[11px] font-semibold tracking-[0.22em] uppercase text-white/78">
                                        {slideBadge || 'Marquee update'}
                                    </div>
                                    <div className="mt-2 text-lg font-semibold">
                                        {resolvedTitle}
                                    </div>
                                    <p className="mt-2 text-sm leading-6 text-white/90">
                                        {resolvedDescription}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-3">
                                <div className="text-sm font-semibold tracking-[0.14em] text-[#024d84] uppercase">
                                    Featured updates
                                </div>
                                <div className="flex items-center gap-2">
                                    {visibleSlides.length > 1 && (
                                        <>
                                            <button
                                                type="button"
                                                className="inline-flex size-10 items-center justify-center rounded-full border border-[#d7e5f1] bg-white text-[#024d84] transition hover:bg-[#eef5fb]"
                                                onClick={() =>
                                                    setActiveIndex((current) =>
                                                        current === 0
                                                            ? visibleSlides.length - 1
                                                            : current - 1,
                                                    )
                                                }
                                                aria-label="Show previous slide"
                                            >
                                                <ArrowLeft className="size-4" />
                                            </button>
                                            <button
                                                type="button"
                                                className="inline-flex size-10 items-center justify-center rounded-full border border-[#d7e5f1] bg-white text-[#024d84] transition hover:bg-[#eef5fb]"
                                                onClick={() =>
                                                    setActiveIndex(
                                                        (current) =>
                                                            (current + 1) % visibleSlides.length,
                                                    )
                                                }
                                                aria-label="Show next slide"
                                            >
                                                <ArrowRight className="size-4" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                {visibleSlides.slice(0, 2).map((slide, index) => {
                                    const headline = pickLocalizedValue(
                                        language,
                                        slide.title_en,
                                        slide.title_hi,
                                    );

                                    return (
                                        <button
                                            key={slide.id}
                                            type="button"
                                            className={cn(
                                                'rounded-[1.1rem] border px-4 py-3 text-left transition',
                                                index === activeIndex
                                                    ? 'border-[#024d84] bg-[#eef5fb]'
                                                    : 'border-[#d7e5f1] bg-white hover:bg-[#f7fbff]',
                                            )}
                                            onClick={() => setActiveIndex(index)}
                                        >
                                            <div className="text-[10px] font-semibold tracking-[0.18em] text-[#6b8297] uppercase">
                                                {pickLocalizedValue(
                                                    language,
                                                    slide.badge_en,
                                                    slide.badge_hi,
                                                ) || `Update ${index + 1}`}
                                            </div>
                                            <div className="mt-1 text-sm font-semibold text-[#10233c]">
                                                {headline || `Shala Darpan slide ${index + 1}`}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="ticker__viewport mt-4 overflow-hidden rounded-full border border-[#cfe0ec] bg-[#024d84] px-4 py-2 text-white shadow-sm">
                        <div className="ticker__list flex min-w-max animate-[shalaDarpanTicker_24s_linear_infinite] items-center gap-8">
                            {visibleSlides.length > 0 ? (
                                visibleSlides.map((slide) => (
                                    <span
                                        key={slide.id}
                                        className="whitespace-nowrap text-sm font-medium text-white/95"
                                    >
                                        {pickLocalizedValue(
                                            language,
                                            slide.title_en,
                                            slide.title_hi,
                                        ) || schoolName}
                                    </span>
                                ))
                            ) : (
                                    <span className="whitespace-nowrap text-sm font-medium text-white/95">
                                        {resolvedDescription}
                                    </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
