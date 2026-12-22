import { ArrowLeft, ArrowRight, CheckCircle2, Star } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';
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
    const [isPaused, setIsPaused] = React.useState(false);
    const averageRating = Number.parseFloat(summary.averageRating) || 0;

    React.useEffect(() => {
        if (testimonials.length <= 1 || isPaused) {
            return;
        }

        const intervalId = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % testimonials.length);
        }, 6500);

        return () => window.clearInterval(intervalId);
    }, [testimonials.length, isPaused]);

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
    const progressPercent = ((activeIndex + 1) / testimonials.length) * 100;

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
        <div
            className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-center lg:gap-16"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <div>
                <div className="ub-kicker">Verified school voices</div>
                <h2 className="ub-display mt-4 text-3xl sm:text-4xl lg:text-[2.65rem]">
                    Trusted by principals and directors.
                </h2>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#555261]">
                    Only approved reviews from active schools appear here, so
                    every quote reflects real campus operations.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-10 border-t border-[#e5e2ec] pt-8">
                    <div>
                        <div className="flex items-baseline gap-1.5">
                            <span className="font-[DM_Sans] text-4xl font-bold tracking-[-0.03em] text-[#0a0a0d]">
                                {summary.averageRating}
                            </span>
                            <span className="text-sm text-[#767282]">
                                / 5.0
                            </span>
                        </div>
                        <div
                            className="mt-2 flex items-center gap-1 text-[#6e00b3]"
                            aria-label={`Average rating ${summary.averageRating} out of 5`}
                        >
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Star
                                    key={index}
                                    className={cn(
                                        'size-3.5',
                                        index < Math.round(averageRating)
                                            ? 'fill-current text-[#6e00b3]'
                                            : 'text-[#d9d4e3]',
                                    )}
                                />
                            ))}
                        </div>
                    </div>

                    <div
                        className="h-12 w-px bg-[#e5e2ec]"
                        aria-hidden="true"
                    />

                    <div>
                        <div className="font-[DM_Sans] text-4xl font-bold tracking-[-0.03em] text-[#0a0a0d]">
                            {summary.totalApproved}
                        </div>
                        <div className="mt-2 text-[13px] text-[#555261]">
                            Approved reviews
                        </div>
                    </div>
                </div>

                {testimonials.length > 1 ? (
                    <div className="mt-9 flex items-center gap-3">
                        <button
                            id="testimonial-prev-btn"
                            type="button"
                            aria-label="Previous testimonial"
                            onClick={() => moveSlide('previous')}
                            className="inline-flex size-11 items-center justify-center rounded-full border border-[#e5e2ec] bg-white text-[#0a0a0d] shadow-sm transition hover:border-[#6e00b3] hover:bg-[#6e00b3] hover:text-white"
                        >
                            <ArrowLeft className="size-4" />
                        </button>
                        <button
                            id="testimonial-next-btn"
                            type="button"
                            aria-label="Next testimonial"
                            onClick={() => moveSlide('next')}
                            className="inline-flex size-11 items-center justify-center rounded-full border border-[#e5e2ec] bg-white text-[#0a0a0d] shadow-sm transition hover:border-[#6e00b3] hover:bg-[#6e00b3] hover:text-white"
                        >
                            <ArrowRight className="size-4" />
                        </button>
                        <div className="ml-3 flex max-w-[140px] flex-1 items-center gap-3">
                            <div className="h-[3px] flex-1 rounded-full bg-[#e5e2ec]">
                                <div
                                    className="h-full rounded-full bg-[#6e00b3] transition-all duration-300"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                            <span className="text-[12px] font-semibold text-[#555261] tabular-nums">
                                {String(activeIndex + 1).padStart(2, '0')}/
                                {String(testimonials.length).padStart(2, '0')}
                            </span>
                        </div>
                    </div>
                ) : null}
            </div>

            <div className="rounded-[18px] border border-[#e5e2ec] bg-white p-7 shadow-[0_24px_56px_-28px_rgba(110,0,179,0.16)] sm:p-10">
                <div key={activeTestimonial.id} className="ub-view-fade">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5ebfc] px-3 py-1 text-[11px] font-semibold text-[#6e00b3]">
                            <CheckCircle2 className="size-3.5" />
                            Verified School
                        </span>
                        <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Star
                                    key={index}
                                    className={cn(
                                        'size-4',
                                        index < activeTestimonial.rating
                                            ? 'fill-[#6e00b3] text-[#6e00b3]'
                                            : 'text-[#e2dde9]',
                                    )}
                                />
                            ))}
                        </div>
                    </div>

                    {activeTestimonial.title ? (
                        <h3 className="mt-6 font-[DM_Sans] text-lg font-bold tracking-[-0.02em] text-[#0a0a0d] sm:text-xl">
                            {activeTestimonial.title}
                        </h3>
                    ) : null}

                    <blockquote className="mt-4 font-[DM_Sans] text-[1.28rem] leading-[1.48] font-medium tracking-[-0.02em] text-[#0a0a0d] sm:text-[1.48rem]">
                        “{activeTestimonial.review}”
                    </blockquote>

                    <div className="mt-9 flex flex-wrap items-center justify-between gap-5 border-t border-[#e5e2ec] pt-6">
                        <div className="flex min-w-0 items-center gap-4">
                            {activeTestimonial.schoolLogoUrl ? (
                                <img
                                    src={activeTestimonial.schoolLogoUrl}
                                    alt={activeTestimonial.schoolName}
                                    width={48}
                                    height={48}
                                    loading="lazy"
                                    decoding="async"
                                    className="size-12 shrink-0 rounded-xl border border-[#e5e2ec] bg-white object-contain p-1.5"
                                />
                            ) : (
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#6e00b3] text-sm font-bold text-white">
                                    {initials(activeTestimonial.schoolName)}
                                </div>
                            )}
                            <div className="min-w-0">
                                <div className="truncate text-[15px] font-semibold text-[#0a0a0d]">
                                    {activeTestimonial.reviewerName}
                                </div>
                                <div className="mt-0.5 truncate text-[13px] text-[#555261]">
                                    {activeTestimonial.reviewerRole ||
                                        'School Leadership'}
                                    {' · '}
                                    {activeTestimonial.schoolName}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.06em] uppercase">
                            {activeTestimonial.board ? (
                                <span className="rounded-full bg-[#f4f3f7] px-3 py-1 text-[#0a0a0d]">
                                    {activeTestimonial.board}
                                </span>
                            ) : null}
                            {activeTestimonial.schoolDomain ? (
                                <span className="rounded-full border border-[#6e00b3]/20 bg-[#f5ebfc] px-3 py-1 text-[#6e00b3]">
                                    {activeTestimonial.schoolDomain}
                                </span>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>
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
