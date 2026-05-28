import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Mouse,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import { Button } from '@/components/ui/button';
import type { TenantThemeHomeHeroProps } from '../types';

const themeClassName = 'theme-prism';
const sectionClassName = `${themeClassName}__section`;
const headingClassName = `${themeClassName}__heading`;
const paragraphClassName = `${themeClassName}__paragraph`;
const cardClassName = `${themeClassName}__card`;

const PARTICLES = [
    {
        left: '12%',
        top: '22%',
        size: 'h-2 w-2',
        delay: '0s',
        duration: '9s',
        color: 'bg-white/55',
    },
    {
        left: '21%',
        top: '68%',
        size: 'h-3 w-3',
        delay: '1.4s',
        duration: '11s',
        color: 'bg-fuchsia-300/45',
    },
    {
        left: '34%',
        top: '28%',
        size: 'h-2.5 w-2.5',
        delay: '2.1s',
        duration: '10s',
        color: 'bg-amber-300/50',
    },
    {
        left: '57%',
        top: '18%',
        size: 'h-4 w-4',
        delay: '0.8s',
        duration: '12s',
        color: 'bg-violet-300/35',
    },
    {
        left: '72%',
        top: '72%',
        size: 'h-2 w-2',
        delay: '2.8s',
        duration: '13s',
        color: 'bg-white/45',
    },
    {
        left: '84%',
        top: '24%',
        size: 'h-3 w-3',
        delay: '1.8s',
        duration: '10.5s',
        color: 'bg-cyan-300/35',
    },
];

export default function PrismThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolHeroTitle,
    schoolHeroDescription,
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

    const resolvedBadge = badge || 'Prism Learning Experience';
    const resolvedTitle =
        title || schoolHeroTitle || `Future-ready learning at ${schoolName}`;
    const resolvedDescription =
        description ||
        schoolHeroDescription ||
        'A premium digital campus presence with immersive storytelling, sharper admissions messaging, and a modern educational identity.';
    const primaryHref = activeSlide?.primary_href || primaryFallbackHref;
    const secondaryHref = activeSlide?.secondary_href || secondaryFallbackHref;

    const goToPrevious = () => {
        if (visibleSlides.length <= 1) {
            return;
        }

        setActiveIndex(
            (current) =>
                (current - 1 + visibleSlides.length) % visibleSlides.length,
        );
    };

    const goToNext = () => {
        if (visibleSlides.length <= 1) {
            return;
        }

        setActiveIndex((current) => (current + 1) % visibleSlides.length);
    };

    return (
        <section
            className={`${sectionClassName} relative min-h-[78vh] overflow-hidden lg:min-h-[82vh]`}
        >
            <style>{`
                @keyframes prismHeroFadeUp {
                    0% { opacity: 0; transform: translate3d(0, 28px, 0); }
                    100% { opacity: 1; transform: translate3d(0, 0, 0); }
                }
                @keyframes prismHeroZoom {
                    0% { transform: scale(1.02) translate3d(0, 0, 0); }
                    100% { transform: scale(1.12) translate3d(0, -1.2%, 0); }
                }
                @keyframes prismHeroFloat {
                    0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.28; }
                    50% { transform: translate3d(0, -20px, 0); opacity: 0.72; }
                }
                @keyframes prismHeroPulse {
                    0%, 100% { opacity: 0.38; transform: scale(1); }
                    50% { opacity: 0.7; transform: scale(1.08); }
                }
                @keyframes prismHeroScroll {
                    0% { transform: translate3d(0, 0, 0); opacity: 0.25; }
                    50% { transform: translate3d(0, 10px, 0); opacity: 0.82; }
                    100% { transform: translate3d(0, 0, 0); opacity: 0.25; }
                }
            `}</style>

            <div className="absolute inset-0">
                <div
                    className="absolute inset-0 will-change-transform"
                    style={{
                        backgroundImage: heroArtwork
                            ? `url(${heroArtwork})`
                            : 'linear-gradient(135deg, #180433 0%, #2d0b70 48%, #5f21bb 100%)',
                        backgroundPosition: 'center',
                        backgroundSize: 'cover',
                        animation:
                            'prismHeroZoom 18s ease-in-out infinite alternate',
                        transformOrigin: 'center center',
                    }}
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,14,28,0.2)_0%,rgba(12,16,34,0.48)_26%,rgba(8,10,20,0.72)_60%,rgba(5,7,16,0.86)_100%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_18%,rgba(167,139,250,0.34),transparent_24%),radial-gradient(circle_at_80%_16%,rgba(251,191,36,0.18),transparent_18%),radial-gradient(circle_at_50%_55%,rgba(255,255,255,0.13),transparent_24%),linear-gradient(115deg,rgba(255,255,255,0.09),transparent_28%,rgba(255,255,255,0.05)_42%,transparent_60%)]" />
            </div>

            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div
                    className="absolute top-[14%] left-[8%] h-44 w-44 rounded-full bg-violet-300/20 blur-3xl"
                    style={{
                        animation: 'prismHeroPulse 10s ease-in-out infinite',
                    }}
                />
                <div
                    className="absolute right-[8%] bottom-[16%] h-52 w-52 rounded-full bg-sky-200/16 blur-3xl"
                    style={{
                        animation: 'prismHeroPulse 12s ease-in-out infinite',
                    }}
                />
                {PARTICLES.map((particle, index) => (
                    <span
                        key={`${particle.left}-${particle.top}-${index}`}
                        className={`absolute rounded-full ${particle.size} ${particle.color} shadow-[0_0_24px_rgba(255,255,255,0.18)]`}
                        style={{
                            left: particle.left,
                            top: particle.top,
                            animation: `prismHeroFloat ${particle.duration} ease-in-out infinite`,
                            animationDelay: particle.delay,
                        }}
                    />
                ))}
            </div>

            {visibleSlides.length > 1 ? (
                <>
                    <button
                        type="button"
                        className="absolute top-1/2 left-4 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-white/10 p-3 text-white/86 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.8)] backdrop-blur-xl transition duration-300 hover:scale-105 hover:bg-white/16 lg:inline-flex"
                        onClick={goToPrevious}
                        aria-label="Show previous hero slide"
                    >
                        <ChevronLeft className="size-5" />
                    </button>
                    <button
                        type="button"
                        className="absolute top-1/2 right-4 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-white/10 p-3 text-white/86 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.8)] backdrop-blur-xl transition duration-300 hover:scale-105 hover:bg-white/16 lg:inline-flex"
                        onClick={goToNext}
                        aria-label="Show next hero slide"
                    >
                        <ChevronRight className="size-5" />
                    </button>
                </>
            ) : null}

            <div className="relative z-10 flex min-h-[78vh] items-center justify-center px-4 py-14 sm:px-6 lg:min-h-[82vh] lg:px-8 lg:py-16">
                <div
                    key={`${activeSlide?.id ?? 'default'}-${activeImageIndex}`}
                    className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center text-center"
                >
                    <div
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/14 px-4 py-2 text-[11px] text-white/92 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.68)] backdrop-blur-2xl sm:px-5"
                        style={{
                            animation: 'prismHeroFadeUp 0.7s ease-out both',
                        }}
                    >
                        <Sparkles className="size-3.5 text-amber-300" />
                        <span className="theme-prism-brand tracking-[0.32em] uppercase">
                            {resolvedBadge}
                        </span>
                    </div>

                    <div
                        className={`${cardClassName} relative mt-5 w-full max-w-4xl rounded-[2rem] bg-[linear-gradient(135deg,rgba(245,247,255,0.16),rgba(255,255,255,0.11)_34%,rgba(164,180,252,0.09)_65%,rgba(255,255,255,0.04)_100%)] px-5 py-6 shadow-[0_30px_120px_-48px_rgba(3,7,18,0.82)] ring-1 ring-white/12 backdrop-blur-2xl sm:px-8 sm:py-8 lg:px-10 lg:py-9`}
                    >
                        <div className="absolute inset-x-12 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)]" />
                        <div className="absolute -top-10 left-1/2 h-24 w-56 -translate-x-1/2 rounded-full bg-violet-200/24 blur-3xl" />
                        <div className="absolute right-8 bottom-8 h-24 w-24 rounded-full bg-amber-200/14 blur-2xl" />
                        <div className="relative mx-auto mb-5 flex max-w-max items-center gap-3 rounded-full border border-white/16 bg-white/10 px-4 py-2 text-[10px] text-white/74 backdrop-blur-xl">
                            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_16px_rgba(110,231,183,0.8)]" />
                            <span className="theme-prism-brand tracking-[0.28em] uppercase">
                                Premium Digital Campus
                            </span>
                            <span className="hidden h-4 w-px bg-white/14 sm:block" />
                            <span className="hidden text-white/60 sm:block">
                                Prism Experience
                            </span>
                        </div>
                        <h1
                            className={`${headingClassName} theme-prism-title mx-auto max-w-4xl text-4xl leading-[0.88] font-semibold tracking-[-0.085em] text-white sm:text-5xl md:text-6xl lg:text-[4.35rem] xl:text-[4.9rem]`}
                            style={{
                                animation:
                                    'prismHeroFadeUp 0.85s cubic-bezier(0.22, 1, 0.36, 1) both',
                            }}
                        >
                            {resolvedTitle}
                        </h1>

                        <p
                            className={`${paragraphClassName} mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/82 sm:text-base sm:leading-8 md:text-[1.05rem]`}
                            style={{
                                animation:
                                    'prismHeroFadeUp 1s cubic-bezier(0.22, 1, 0.36, 1) both',
                                animationDelay: '0.08s',
                            }}
                        >
                            {resolvedDescription}
                        </p>

                        <div
                            className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row"
                            style={{
                                animation:
                                    'prismHeroFadeUp 1.1s cubic-bezier(0.22, 1, 0.36, 1) both',
                                animationDelay: '0.16s',
                            }}
                        >
                            <Button
                                asChild
                                size="lg"
                                className="h-13 min-w-[200px] rounded-full border-0 px-8 text-sm font-semibold text-[#20083f] shadow-[0_26px_70px_-32px_rgba(245,158,11,0.7)] transition duration-300 hover:scale-[1.04]"
                                style={{
                                    background:
                                        'linear-gradient(135deg, #ffffff 0%, #e9d5ff 36%, #c4b5fd 72%, #f59e0b 132%)',
                                }}
                            >
                                <Link href={primaryHref}>
                                    {primaryLabel || 'Explore Admissions'}
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>

                            <Button
                                asChild
                                size="lg"
                                variant="outline"
                                className="h-13 min-w-[200px] rounded-full border-white/24 bg-white/12 px-8 text-sm font-semibold text-white shadow-[0_18px_54px_-34px_rgba(15,23,42,0.72)] backdrop-blur-xl transition duration-300 hover:scale-[1.04] hover:bg-white/18"
                            >
                                <Link href={secondaryHref}>
                                    {secondaryLabel || 'View School'}
                                </Link>
                            </Button>
                        </div>

                        <div className="relative mt-6 flex flex-wrap items-center justify-center gap-3 text-[11px] text-white/68 sm:gap-5">
                            {[
                                'Immersive Learning',
                                'Admissions-first',
                                'Premium School Brand',
                            ].map((item) => (
                                <span
                                    key={item}
                                    className="inline-flex items-center gap-2"
                                >
                                    <span className="h-1.5 w-1.5 rounded-full bg-white/55" />
                                    <span className="theme-prism-brand tracking-[0.18em] uppercase">
                                        {item}
                                    </span>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {visibleSlides.length > 1 ? (
                <div className="absolute bottom-24 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 px-4">
                    {visibleSlides.map((slide, index) => {
                        const active = index === activeIndex;

                        return (
                            <button
                                key={slide.id}
                                type="button"
                                className={`h-2.5 rounded-full transition-all duration-300 ${
                                    active
                                        ? 'w-10 bg-white shadow-[0_0_24px_rgba(255,255,255,0.45)]'
                                        : 'w-2.5 bg-white/40 hover:bg-white/70'
                                }`}
                                onClick={() => setActiveIndex(index)}
                                aria-label={`Show hero slide ${index + 1}`}
                            />
                        );
                    })}
                </div>
            ) : null}

            <div className="pointer-events-none absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-white/72">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/14 bg-white/8 backdrop-blur-lg">
                    <Mouse
                        className="size-4"
                        style={{
                            animation:
                                'prismHeroScroll 2.2s ease-in-out infinite',
                        }}
                    />
                </div>
                <span className="theme-prism-brand text-[10px] tracking-[0.3em] uppercase">
                    Scroll
                </span>
            </div>
        </section>
    );
}
