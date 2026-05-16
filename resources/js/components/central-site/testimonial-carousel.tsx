import CentralCard from '@/components/central-site/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowLeft, ArrowRight, Sparkles, Star } from 'lucide-react';
import * as React from 'react';
import type { TestimonialPreview, TestimonialSummary } from './site-types';

type TestimonialCarouselProps = {
    testimonials: TestimonialPreview[];
    summary: TestimonialSummary;
};

export default function TestimonialCarousel({
    testimonials,
    summary,
}: TestimonialCarouselProps) {
    const [activeIndex, setActiveIndex] = React.useState(0);
    const averageRating = Number.parseFloat(summary.averageRating) || 0;

    React.useEffect(() => {
        if (testimonials.length <= 1) {
            return;
        }

        const intervalId = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % testimonials.length);
        }, 6500);

        return () => window.clearInterval(intervalId);
    }, [testimonials.length]);

    React.useEffect(() => {
        if (activeIndex < testimonials.length) {
            return;
        }

        setActiveIndex(0);
    }, [activeIndex, testimonials.length]);

    if (testimonials.length === 0) {
        return null;
    }

    const activeTestimonial = testimonials[activeIndex];

    const moveSlide = (direction: 'previous' | 'next') => {
        setActiveIndex((current) => {
            if (direction === 'previous') {
                return (
                    (current - 1 + testimonials.length) % testimonials.length
                );
            }

            return (current + 1) % testimonials.length;
        });
    };

    return (
        <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
            <CentralCard className="central-panel overflow-hidden !border-white/12 !bg-[linear-gradient(165deg,rgba(15,23,42,0.98)_0%,rgba(30,41,59,0.98)_52%,rgba(29,78,216,0.94)_100%)] text-white shadow-[0_32px_70px_rgba(15,23,42,0.22)]">
                <div className="central-section-kicker text-orange-300">
                    Trusted by schools
                </div>
                <h2 className="mt-4 font-[Sora] text-2xl font-semibold tracking-tight sm:text-3xl">
                    What schools say after using School MS.
                </h2>
                <p className="mt-4 text-sm leading-7 text-white/78">
                    This carousel shows only superadmin-approved school reviews,
                    so the homepage stays credible and current.
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[24px] border border-white/12 bg-white/10 px-5 py-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-white/58 uppercase">
                            Average rating
                        </div>
                        <div className="mt-3 flex items-end gap-3">
                            <span className="font-[Sora] text-4xl font-semibold">
                                {summary.averageRating}
                            </span>
                            <span className="pb-1 text-sm font-medium text-white/68">
                                / 5.0
                            </span>
                        </div>
                        <div className="mt-3 flex items-center gap-1 text-amber-300">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Star
                                    key={index}
                                    className={cn(
                                        'size-4',
                                        index < Math.round(averageRating)
                                            ? 'fill-current'
                                            : 'text-white/22',
                                    )}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="rounded-[24px] border border-white/12 bg-white/10 px-5 py-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-white/58 uppercase">
                            Approved voices
                        </div>
                        <div className="mt-3 font-[Sora] text-4xl font-semibold">
                            {summary.totalApproved}
                        </div>
                        <div className="mt-2 text-sm text-white/68">
                            schools currently featured
                        </div>
                    </div>
                </div>

                {testimonials.length > 1 ? (
                    <div className="mt-8 flex items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            className="rounded-full border-white/18 bg-white/8 text-white hover:bg-white/12 hover:text-white"
                            onClick={() => moveSlide('previous')}
                        >
                            <ArrowLeft className="size-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="rounded-full border-white/18 bg-white/8 text-white hover:bg-white/12 hover:text-white"
                            onClick={() => moveSlide('next')}
                        >
                            <ArrowRight className="size-4" />
                        </Button>
                    </div>
                ) : null}
            </CentralCard>

            <CentralCard className="central-panel overflow-hidden border border-white/70 bg-white/88 shadow-[0_26px_64px_rgba(15,23,42,0.12)]">
                <div className="flex flex-wrap items-start justify-between gap-5">
                    <div className="flex min-w-0 items-center gap-4">
                        {activeTestimonial.schoolLogoUrl ? (
                            <img
                                src={activeTestimonial.schoolLogoUrl}
                                alt={activeTestimonial.schoolName}
                                className="size-16 rounded-[20px] border border-slate-200 bg-white object-contain p-2 shadow-sm"
                            />
                        ) : (
                            <div className="flex size-16 items-center justify-center rounded-[20px] bg-[linear-gradient(135deg,#1d4ed8_0%,#0f766e_100%)] text-lg font-semibold text-white shadow-sm">
                                {initials(activeTestimonial.schoolName)}
                            </div>
                        )}

                        <div className="min-w-0">
                            <div className="font-[Sora] text-lg font-semibold text-slate-950 sm:text-xl">
                                {activeTestimonial.schoolName}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                                {activeTestimonial.schoolDomain ? (
                                    <span className="central-chip">
                                        {activeTestimonial.schoolDomain}
                                    </span>
                                ) : null}
                                {activeTestimonial.board ? (
                                    <span>{activeTestimonial.board}</span>
                                ) : null}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-full bg-amber-50 px-4 py-2 text-amber-500">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <Star
                                key={index}
                                className={cn(
                                    'size-4',
                                    index < activeTestimonial.rating
                                        ? 'fill-current'
                                        : 'text-amber-200',
                                )}
                            />
                        ))}
                    </div>
                </div>

                {activeTestimonial.title ? (
                    <h3 className="mt-8 font-[Sora] text-xl font-semibold text-slate-950 sm:text-2xl">
                        {activeTestimonial.title}
                    </h3>
                ) : null}

                <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base md:text-lg md:leading-8">
                    {activeTestimonial.review}
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6">
                    <div>
                        <div className="font-semibold text-slate-950">
                            {activeTestimonial.reviewerName}
                        </div>
                        <div className="mt-1 text-sm text-slate-500">
                            {activeTestimonial.reviewerRole ||
                                'School leadership team'}
                        </div>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-orange-600 uppercase">
                        <Sparkles className="size-3.5" />
                        Approved Review
                    </div>
                </div>

                {testimonials.length > 1 ? (
                    <div className="mt-8 flex flex-wrap items-center gap-2">
                        {testimonials.map((testimonial, index) => (
                            <button
                                key={testimonial.id}
                                type="button"
                                aria-label={`Show testimonial from ${testimonial.schoolName}`}
                                className={cn(
                                    'size-3 rounded-full transition',
                                    index === activeIndex
                                        ? 'bg-slate-950 shadow-sm'
                                        : 'bg-slate-300 hover:bg-slate-400',
                                )}
                                onClick={() => setActiveIndex(index)}
                            />
                        ))}
                    </div>
                ) : null}
            </CentralCard>
        </div>
    );
}

function initials(value: string): string {
    const parts = value.split(/\s+/).filter(Boolean).slice(0, 2);

    if (parts.length === 0) {
        return 'SM';
    }

    return parts.map((part) => part[0]?.toUpperCase() ?? '').join('');
}
