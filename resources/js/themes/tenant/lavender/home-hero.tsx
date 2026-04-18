import { Button } from '@/components/ui/button';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { TenantThemeHomeHeroProps } from '../types';
import { Link } from '@inertiajs/react';
import {
    Facebook,
    Instagram,
    type LucideIcon,
    Mail,
    Phone,
    Send,
} from 'lucide-react';
import * as React from 'react';
import manifest from './theme.json';

const palette = manifest.palette;

export default function LavenderThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolPhone,
    schoolEmail,
    schoolLocation,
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
    const headline = splitHeadline(title || schoolName);
    const socialLinks: Array<{
        href: string;
        icon: LucideIcon;
        label: string;
        inertia?: boolean;
    }> = [
        {
            href: schoolPhone
                ? `tel:${schoolPhone.replace(/[^\d+]/g, '')}`
                : secondaryFallbackHref,
            icon: Phone,
            label: 'Call school',
        },
        {
            href: schoolEmail ? `mailto:${schoolEmail}` : secondaryFallbackHref,
            icon: Mail,
            label: 'Email school',
        },
        {
            href: secondaryFallbackHref,
            icon: Instagram,
            label: 'Open contact page',
            inertia: true,
        },
        {
            href: secondaryFallbackHref,
            icon: Facebook,
            label: 'View school updates',
            inertia: true,
        },
    ];

    return (
        <div className="relative overflow-hidden rounded-[2.4rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.985),rgba(245,248,255,0.95))] px-5 py-6 shadow-[0_34px_90px_-52px_rgba(30,25,100,0.45)] ring-1 ring-white/70 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in sm:px-8 sm:py-8 lg:px-10 lg:py-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_14%,rgba(111,103,246,0.16),transparent_17%),radial-gradient(circle_at_74%_18%,rgba(231,255,244,0.94),transparent_17%),radial-gradient(circle_at_62%_76%,rgba(214,225,255,0.7),transparent_20%),linear-gradient(135deg,rgba(255,255,255,0.97),rgba(246,249,255,0.93))]" />
            <div className="absolute top-[-1rem] left-[18%] h-20 w-24 rounded-[44%_56%_52%_48%/44%_38%_62%_56%] bg-[#d8e1ff]/82" />
            <div className="absolute bottom-[-1.5rem] left-[48%] h-28 w-20 rounded-[48%_52%_60%_40%/40%_52%_48%_60%] bg-[#ffdce8]/60 blur-sm" />
            <div className="absolute top-[55%] left-[41%] h-16 w-14 rounded-[38%_62%_64%_36%/48%_42%_58%_52%] bg-[#dff8df]/82 blur-sm" />

            <div className="relative z-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.94fr)] lg:items-center">
                <div className="max-w-2xl motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-left-6">
                    <div className="text-3xl font-medium tracking-tight text-[#3d3959] sm:text-4xl">
                        {badge || 'Lets'}
                    </div>
                    <h1 className="mt-2 font-serif text-5xl leading-[0.92] tracking-[-0.055em] sm:text-6xl lg:text-[5.25rem]">
                        <span className="block bg-gradient-to-r from-[#6f67f6] via-[#6e70ff] to-[#8d87ff] bg-clip-text text-transparent">
                            {headline.emphasis}
                        </span>
                        <span className="mt-1 block text-[#312d4b]">
                            {headline.base}
                        </span>
                    </h1>

                    <p className="mt-7 max-w-xl text-base leading-8 text-[#6d688d] sm:text-lg">
                        {description ||
                            `${schoolName} brings announcements, admissions, and digital learning communication together in one elegant school homepage.`}
                    </p>

                    {schoolLocation && (
                        <div className="mt-4 inline-flex rounded-full bg-white/88 px-4 py-2 text-sm text-[#7a7698] shadow-sm">
                            {schoolLocation}
                        </div>
                    )}

                    <div className="mt-9 flex flex-col gap-4 sm:flex-row">
                        <Button
                            asChild
                            size="lg"
                            className="h-14 rounded-full border-0 px-9 text-sm font-semibold tracking-[0.08em] text-white shadow-[0_24px_46px_-24px_rgba(73,63,174,0.76)]"
                            style={{
                                background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                            }}
                        >
                            <Link
                                href={
                                    activeSlide?.primary_href ||
                                    primaryFallbackHref
                                }
                            >
                                {primaryLabel ||
                                    (authenticated
                                        ? 'Open Dashboard'
                                        : 'Apply now')}
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="h-14 rounded-full border-[#8d87ff] bg-white px-9 text-sm font-semibold tracking-[0.08em] text-[#6f67f6] shadow-sm hover:bg-[#f7f6ff]"
                        >
                            <Link
                                href={
                                    activeSlide?.secondary_href ||
                                    secondaryFallbackHref
                                }
                            >
                                {secondaryLabel || 'Read More'}
                            </Link>
                        </Button>
                    </div>

                    <div className="mt-14 flex flex-wrap items-center gap-3">
                        {socialLinks.map(
                            ({ href, icon: Icon, label, inertia }) =>
                                inertia ? (
                                    <Link
                                        key={label}
                                        href={href}
                                        aria-label={label}
                                        className="inline-flex size-11 items-center justify-center rounded-full border border-[#d8d5ff] bg-white/92 text-[#6f67f6] shadow-[0_16px_32px_-24px_rgba(73,63,174,0.55)] transition hover:-translate-y-0.5 hover:bg-[#6f67f6] hover:text-white"
                                    >
                                        <Icon className="size-[18px]" />
                                    </Link>
                                ) : (
                                    <a
                                        key={label}
                                        href={href}
                                        aria-label={label}
                                        className="inline-flex size-11 items-center justify-center rounded-full border border-[#d8d5ff] bg-white/92 text-[#6f67f6] shadow-[0_16px_32px_-24px_rgba(73,63,174,0.55)] transition hover:-translate-y-0.5 hover:bg-[#6f67f6] hover:text-white"
                                    >
                                        <Icon className="size-[18px]" />
                                    </a>
                                ),
                        )}
                        <span className="hidden items-center gap-2 rounded-full bg-white/84 px-4 py-2 text-sm text-[#7a7698] shadow-sm md:inline-flex">
                            <Send className="size-4 text-[#6f67f6]" />
                            Learning, stories, and support
                        </span>
                    </div>
                </div>

                <div className="relative mx-auto w-full max-w-[560px] motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-right-8">
                    <div className="absolute top-[2%] right-[7%] h-[78%] w-[72%] rounded-[42%_58%_60%_40%/38%_34%_66%_62%] bg-[linear-gradient(135deg,rgba(231,255,244,0.98),rgba(215,228,255,0.88))]" />
                    <div className="absolute top-[14%] left-[2%] h-32 w-24 rounded-[46%_54%_61%_39%/39%_45%_55%_61%] bg-[#dfe4ff]/76" />
                    <div className="absolute right-[4%] bottom-[6%] h-28 w-24 rounded-[44%_56%_64%_36%/42%_52%_48%_58%] bg-[#d6e2ff]/78" />

                    <div className="relative mx-auto max-w-[480px] pt-4 lg:pt-0">
                        <div className="absolute top-10 -left-4 h-20 w-20 rounded-[48%_52%_56%_44%/40%_48%_52%_60%] bg-[#d7dcff]/72 blur-sm" />
                        <div className="absolute right-8 -bottom-5 h-20 w-16 rounded-[44%_56%_38%_62%/52%_36%_64%_48%] bg-[#dce8ff]/78 blur-sm" />
                        <div
                            className="relative overflow-hidden border-[10px] border-white bg-[#ecf0ff] shadow-[0_40px_80px_-50px_rgba(41,34,109,0.7)]"
                            style={{
                                borderRadius:
                                    '32% 26% 32% 30% / 28% 34% 26% 34%',
                            }}
                        >
                            {heroArtwork ? (
                                <img
                                    src={heroArtwork}
                                    alt={title || schoolName}
                                    className="h-[360px] w-full object-cover sm:h-[470px]"
                                />
                            ) : (
                                <div className="flex h-[360px] items-center justify-center bg-[linear-gradient(135deg,#dfe4ff,#f9fbff)] px-10 text-center text-lg font-medium text-[#6c688c] sm:h-[470px]">
                                    Add homepage slider images to showcase
                                    learning, campus life, and admissions.
                                </div>
                            )}
                        </div>

                        {visibleSlides.length > 1 && (
                            <div className="absolute top-1/2 right-[-1.25rem] hidden -translate-y-1/2 flex-col gap-3 lg:flex">
                                {visibleSlides.map((slide, index) => (
                                    <button
                                        key={slide.id}
                                        type="button"
                                        className="h-9 w-2.5 rounded-full transition"
                                        style={{
                                            backgroundColor:
                                                index === activeIndex
                                                    ? palette.primary
                                                    : 'rgba(111,103,246,0.24)',
                                        }}
                                        onClick={() => setActiveIndex(index)}
                                        aria-label={`Show slide ${index + 1}`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function splitHeadline(title: string) {
    const words = title.split(/\s+/).filter(Boolean);

    if (words.length === 0) {
        return {
            emphasis: 'E-learning',
            base: 'at your home',
        };
    }

    if (words.length === 1) {
        return {
            emphasis: words[0],
            base: 'at your home',
        };
    }

    const emphasisLength = Math.min(2, words.length);

    return {
        emphasis: words.slice(0, emphasisLength).join(' '),
        base: words.slice(emphasisLength).join(' ') || 'at your home',
    };
}
