import { ArrowLeft, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

export type LoginShowcaseSlide = {
    id: string;
    quote: string;
    description: string;
    author: string;
    role: string;
    accentClassName?: string;
};

type LoginShowcaseProps = {
    slides: LoginShowcaseSlide[];
    className?: string;
};

export default function LoginShowcase({
    slides,
    className,
}: LoginShowcaseProps) {
    const [activeIndex, setActiveIndex] = React.useState(0);

    const moveSlide = React.useEffectEvent((direction: 'previous' | 'next') => {
        setActiveIndex((current) => {
            if (slides.length === 0) {
                return 0;
            }

            if (direction === 'previous') {
                return (current - 1 + slides.length) % slides.length;
            }

            return (current + 1) % slides.length;
        });
    });

    React.useEffect(() => {
        if (slides.length <= 1) {
            return;
        }

        const intervalId = window.setInterval(() => {
            moveSlide('next');
        }, 5500);

        return () => window.clearInterval(intervalId);
    }, [slides.length]);

    React.useEffect(() => {
        if (activeIndex < slides.length) {
            return;
        }

        setActiveIndex(0);
    }, [activeIndex, slides.length]);

    if (slides.length === 0) {
        return null;
    }

    const activeSlide = slides[activeIndex];
    const progressPercent = ((activeIndex + 1) / slides.length) * 100;

    return (
        <aside className={cn('relative hidden xl:block', className)}>
            <div className="relative h-full overflow-hidden border-l border-white/10 bg-[#050408] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                {/* Animated Royal Violet & Emerald Aurora Backdrop */}
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(ellipse 62% 58% at 82% 16%, rgba(110, 0, 179, 0.48), transparent 64%), radial-gradient(ellipse 52% 48% at 14% 86%, rgba(5, 163, 87, 0.2), transparent 64%), #050408',
                    }}
                />
                <div className="ub-footer-aurora" aria-hidden="true" />
                <div
                    className={cn(
                        'pointer-events-none absolute top-20 -left-20 h-72 w-72 animate-pulse rounded-full blur-3xl transition-all duration-700',
                        activeSlide.accentClassName ?? 'bg-[#6e00b3]/30',
                    )}
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute right-8 bottom-12 h-64 w-64 rounded-full bg-[#9a2cf5]/15 blur-3xl"
                    aria-hidden="true"
                />
                <div className="absolute inset-x-10 top-8 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <div className="absolute inset-x-10 bottom-8 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-12">
                    {/* Top Status Pill */}
                    <div className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.06] px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.08em] text-[#e4e1ed] uppercase backdrop-blur-md">
                            <span className="ub-live-dot" aria-hidden="true" />
                            Multi-Tenant Command Center
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d7a6ff]/25 bg-[#6e00b3]/25 px-3 py-1 text-[11px] font-semibold text-[#e9d5ff]">
                            <Sparkles className="size-3" />
                            SSL + Isolated DB
                        </span>
                    </div>

                    {/* Center Glass Preview Card */}
                    <div className="my-auto py-8">
                        <div className="rounded-[24px] border border-white/12 bg-white/[0.045] p-7 shadow-[0_32px_70px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl xl:p-9">
                            <div className="mb-5 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-[#d7a6ff] uppercase">
                                    <ShieldCheck className="size-4" />
                                    Verified Platform Voice
                                </div>
                                <span className="text-[12px] font-semibold text-[#9b96aa] tabular-nums">
                                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                                    {String(slides.length).padStart(2, '0')}
                                </span>
                            </div>

                            <div key={activeSlide.id} className="ub-view-fade">
                                <blockquote className="font-[DM_Sans] text-[1.55rem] leading-[1.3] font-semibold tracking-[-0.025em] text-white">
                                    “{activeSlide.quote}”
                                </blockquote>
                                <p className="mt-4 text-[15px] leading-relaxed text-[#c9c4d6]">
                                    {activeSlide.description}
                                </p>

                                <div className="mt-8 flex items-center justify-between gap-6 border-t border-white/10 pt-6">
                                    <div>
                                        <p className="font-[DM_Sans] text-[16px] font-semibold text-white">
                                            {activeSlide.author}
                                        </p>
                                        <p className="mt-0.5 text-[13px] text-[#9b96aa]">
                                            {activeSlide.role}
                                        </p>
                                    </div>

                                    {slides.length > 1 ? (
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white transition hover:border-[#d7a6ff]/50 hover:bg-[#6e00b3]"
                                                aria-label="Previous slide"
                                                onClick={() =>
                                                    moveSlide('previous')
                                                }
                                            >
                                                <ArrowLeft className="size-4" />
                                            </button>
                                            <button
                                                type="button"
                                                className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white transition hover:border-[#d7a6ff]/50 hover:bg-[#6e00b3]"
                                                aria-label="Next slide"
                                                onClick={() =>
                                                    moveSlide('next')
                                                }
                                            >
                                                <ArrowRight className="size-4" />
                                            </button>
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Progress Bar */}
                    <div className="flex items-center gap-4">
                        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/12">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#9a2cf5] to-[#05a357] transition-all duration-500"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                        <div className="flex gap-1.5">
                            {slides.map((slide, index) => (
                                <button
                                    key={slide.id}
                                    type="button"
                                    aria-label={`Show slide ${index + 1}`}
                                    className={cn(
                                        'h-2 rounded-full transition-all',
                                        index === activeIndex
                                            ? 'w-6 bg-white'
                                            : 'w-2 bg-white/30 hover:bg-white/60',
                                    )}
                                    onClick={() => setActiveIndex(index)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
