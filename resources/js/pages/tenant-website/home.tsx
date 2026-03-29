import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { SchoolHeroSlide, SchoolWebsiteProps } from '@/types/school';
import { Link } from '@inertiajs/react';
import React from 'react';

export default function TenantWebsiteHome(props: SchoolWebsiteProps) {
    const { school, sections } = props;

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="School Website"
            title={school.hero_title}
            intro={school.hero_description}
            heroContent={
                <HomepageHeroSlider
                    slides={school.hero_slides}
                    primaryFallbackHref={
                        props.authenticated ? props.links.dashboard : props.links.login
                    }
                    secondaryFallbackHref={props.page.nav[6]?.href ?? props.links.login}
                    schoolName={school.short_name}
                    theme={school.theme}
                    authenticated={props.authenticated}
                />
            }
        >
            <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr]">
                <Card className="rounded-[32px] border-black/5 px-8 py-8 shadow-sm">
                    <div className="text-sm font-semibold uppercase tracking-[0.22em]" style={{ color: school.theme.primary }}>
                        About The School
                    </div>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                        A complete digital front door for {school.short_name}.
                    </h2>
                    <p className="mt-4 text-base leading-7 text-slate-600">{school.overview}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        {sections.highlights.map((item) => (
                            <span
                                key={item}
                                className="rounded-full px-4 py-2 text-sm font-medium"
                                style={{ backgroundColor: school.theme.accent, color: school.theme.ink }}
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                </Card>

                <div className="grid gap-6 sm:grid-cols-2">
                    {sections.programs.map((program) => (
                        <Card key={program.title} className="rounded-[28px] px-6 py-6 shadow-sm">
                            <h3 className="text-xl font-semibold" style={{ color: school.theme.ink }}>
                                {program.title}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-slate-600">{program.description}</p>
                        </Card>
                    ))}
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}

function HomepageHeroSlider({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    theme,
    authenticated,
}: {
    slides: SchoolHeroSlide[];
    primaryFallbackHref: string;
    secondaryFallbackHref: string;
    schoolName: string;
    theme: SchoolWebsiteProps['school']['theme'];
    authenticated: boolean;
}) {
    const [activeIndex, setActiveIndex] = React.useState(0);
    const [activeImageIndex, setActiveImageIndex] = React.useState(0);
    const visibleSlides = slides.filter((slide) => slide.is_active);

    React.useEffect(() => {
        if (visibleSlides.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % visibleSlides.length);
        }, 5000);

        return () => window.clearInterval(interval);
    }, [visibleSlides.length]);

    React.useEffect(() => {
        if (activeIndex >= visibleSlides.length) {
            setActiveIndex(0);
        }
    }, [activeIndex, visibleSlides.length]);

    const activeSlide = visibleSlides[activeIndex];
    const activeImages = activeSlide?.images ?? [];
    const activeImage = activeImages[activeImageIndex] ?? null;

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
            setActiveImageIndex((current) => (current + 1) % activeImages.length);
        }, 3200);

        return () => window.clearInterval(interval);
    }, [activeImages.length]);

    if (!activeSlide) {
        return null;
    }

    return (
        <div
            className="relative overflow-hidden"
            style={{
                background: `linear-gradient(180deg, rgba(255,255,255,0.15), rgba(255,255,255,0.02)), linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
            }}
        >
            <div
                className="absolute inset-0"
                style={{
                    background: activeImage?.image_url
                        ? `linear-gradient(90deg, rgba(2,6,23,0.82) 0%, rgba(2,6,23,0.58) 42%, rgba(2,6,23,0.3) 100%), url(${activeImage.image_url}) center/cover`
                        : activeSlide.image_url
                          ? `linear-gradient(90deg, rgba(2,6,23,0.82) 0%, rgba(2,6,23,0.58) 42%, rgba(2,6,23,0.3) 100%), url(${activeSlide.image_url}) center/cover`
                          : `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                }}
            />
            <div
                className="absolute inset-0 opacity-35"
                style={{
                    backgroundImage: `radial-gradient(circle at 18% 22%, ${theme.accent}, transparent 24%)`,
                }}
            />
            <div className="relative z-10 mx-auto max-w-7xl px-5 py-14 md:px-6 md:py-20 lg:min-h-[560px] lg:px-8">
                <div className="flex min-h-[420px] items-end lg:min-h-[520px]">
                    <div className="w-full max-w-4xl">
                        <div className="inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white backdrop-blur">
                            {activeSlide.badge || 'Homepage Highlight'}
                        </div>
                        <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                            {activeSlide.title || schoolName}
                        </h1>
                        <p className="mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
                            {activeSlide.description ||
                                'Keep homepage updates fresh with admissions ads and important school announcements.'}
                        </p>

                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Button
                                asChild
                                size="lg"
                                className="border-0 text-white shadow-xl"
                                style={{
                                    background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                                }}
                            >
                                <Link
                                    href={
                                        activeSlide.primary_href ||
                                        primaryFallbackHref
                                    }
                                >
                                    {activeSlide.primary_label ||
                                        (authenticated
                                            ? 'Open Dashboard'
                                            : 'Enter Portal')}
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20"
                            >
                                <Link
                                    href={
                                        activeSlide.secondary_href ||
                                        secondaryFallbackHref
                                    }
                                >
                                    {activeSlide.secondary_label ||
                                        'Contact School'}
                                </Link>
                            </Button>
                        </div>

                        <div className="mt-10 grid gap-4 sm:grid-cols-3">
                            <div className="rounded-[28px] border border-white/18 bg-white/10 px-5 py-5 text-white backdrop-blur">
                                <div className="text-xs uppercase tracking-[0.2em] text-white/65">
                                    Slide Type
                                </div>
                                <div className="mt-2 text-2xl font-semibold">
                                    {activeSlide.tone}
                                </div>
                            </div>
                            <div className="rounded-[28px] border border-white/18 bg-white/10 px-5 py-5 text-white backdrop-blur">
                                <div className="text-xs uppercase tracking-[0.2em] text-white/65">
                                    Images
                                </div>
                                <div className="mt-2 text-2xl font-semibold">
                                    {Math.max(
                                        activeImages.length,
                                        activeSlide.image_url ? 1 : 0,
                                    )}
                                </div>
                            </div>
                            <div className="rounded-[28px] border border-white/18 bg-white/10 px-5 py-5 text-white backdrop-blur">
                                <div className="text-xs uppercase tracking-[0.2em] text-white/65">
                                    Slide Position
                                </div>
                                <div className="mt-2 text-2xl font-semibold">
                                    {activeIndex + 1} / {visibleSlides.length}
                                </div>
                            </div>
                        </div>

                        {visibleSlides.length > 1 && (
                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                {visibleSlides.map((slide, index) => {
                                    const active = index === activeIndex;

                                    return (
                                        <button
                                            key={slide.id}
                                            type="button"
                                            className="rounded-full border px-4 py-2 text-sm font-medium transition"
                                            style={{
                                                borderColor: active
                                                    ? '#ffffff'
                                                    : 'rgba(255,255,255,0.28)',
                                                backgroundColor: active
                                                    ? '#ffffff'
                                                    : 'rgba(255,255,255,0.1)',
                                                color: active
                                                    ? theme.ink
                                                    : '#ffffff',
                                            }}
                                            onClick={() =>
                                                setActiveIndex(index)
                                            }
                                        >
                                            {slide.badge || `Slide ${index + 1}`}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {activeImages.length > 1 && (
                            <div className="mt-6 flex flex-wrap gap-2">
                                {activeImages.map((image, imageIndex) => {
                                    const isActiveImage =
                                        imageIndex === activeImageIndex;

                                    return (
                                        <button
                                            key={`${image.image_url}-${imageIndex}`}
                                            type="button"
                                            className="h-2.5 w-10 rounded-full border-0 transition"
                                            style={{
                                                backgroundColor: isActiveImage
                                                    ? '#ffffff'
                                                    : 'rgba(255,255,255,0.35)',
                                            }}
                                            onClick={() =>
                                                setActiveImageIndex(imageIndex)
                                            }
                                            aria-label={`Show image ${imageIndex + 1}`}
                                        />
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
