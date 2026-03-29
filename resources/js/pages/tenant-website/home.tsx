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
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
            <div>
                <div
                    className="inline-flex rounded-full border border-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em]"
                    style={{ backgroundColor: '#ffffffd6', color: theme.ink }}
                >
                    {activeSlide.badge || 'Homepage Highlight'}
                </div>
                <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
                    {activeSlide.title || schoolName}
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                    {activeSlide.description ||
                        'Keep homepage updates fresh with admissions ads and important school announcements.'}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Button
                        asChild
                        size="lg"
                        className="border-0 text-white"
                        style={{
                            background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                        }}
                    >
                        <Link
                            href={activeSlide.primary_href || primaryFallbackHref}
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
                        className="bg-white/80"
                    >
                        <Link
                            href={
                                activeSlide.secondary_href ||
                                secondaryFallbackHref
                            }
                        >
                            {activeSlide.secondary_label || 'Contact School'}
                        </Link>
                    </Button>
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
                                            ? theme.primary
                                            : 'rgba(15,23,42,0.08)',
                                        backgroundColor: active
                                            ? theme.accent
                                            : 'rgba(255,255,255,0.72)',
                                        color: theme.ink,
                                    }}
                                    onClick={() => setActiveIndex(index)}
                                >
                                    {slide.badge || `Slide ${index + 1}`}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            <Card className="overflow-hidden rounded-[32px] border-white/70 bg-white/92 p-0 shadow-xl">
                <div
                    className="min-h-[280px] px-8 py-7 text-white"
                    style={{
                        background: activeImage?.image_url
                            ? `linear-gradient(135deg, rgba(15,23,42,0.58), rgba(15,23,42,0.18)), url(${activeImage.image_url}) center/cover`
                            : activeSlide.image_url
                              ? `linear-gradient(135deg, rgba(15,23,42,0.58), rgba(15,23,42,0.18)), url(${activeSlide.image_url}) center/cover`
                            : `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                    }}
                >
                    <div className="text-sm uppercase tracking-[0.24em] text-white/75">
                        {activeSlide.tone}
                    </div>
                    <div className="mt-3 text-2xl font-semibold">
                        {activeSlide.title || schoolName}
                    </div>
                    <p className="mt-4 max-w-md text-sm leading-7 text-white/85">
                        {activeSlide.description ||
                            'Feature admissions, campaigns, celebrations, or urgent notices here.'}
                    </p>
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
                <div className="space-y-4 p-8">
                    <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3 text-sm">
                        <span className="text-slate-500">Display Type</span>
                        <span className="font-semibold text-slate-900">
                            {activeSlide.tone}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3 text-sm">
                        <span className="text-slate-500">Audience</span>
                        <span className="font-semibold text-slate-900">
                            Students, parents, visitors
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3 text-sm">
                        <span className="text-slate-500">Images In Slide</span>
                        <span className="font-semibold text-slate-900">
                            {Math.max(activeImages.length, activeSlide.image_url ? 1 : 0)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-slate-500">Rotation</span>
                        <span className="font-semibold text-slate-900">
                            {activeIndex + 1} / {visibleSlides.length}
                        </span>
                    </div>
                </div>
            </Card>
        </div>
    );
}
