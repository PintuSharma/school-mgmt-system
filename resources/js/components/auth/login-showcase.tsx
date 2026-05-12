import { ArrowLeft, ArrowRight } from 'lucide-react';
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

    return (
        <aside className={cn('relative hidden xl:block', className)}>
            <div className="relative h-full overflow-hidden border-l border-white/10 bg-[#050505] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_58%_32%,rgba(255,182,193,0.92),rgba(255,182,193,0.02)_12%),radial-gradient(circle_at_54%_36%,rgba(246,84,164,0.85),rgba(246,84,164,0.02)_18%),radial-gradient(circle_at_52%_36%,rgba(20,7,18,0.98),rgba(20,7,18,0.95)_20%,rgba(20,7,18,0.0)_21%),repeating-radial-gradient(circle_at_55%_34%,rgba(221,72,151,0.95)_0_8px,rgba(57,18,93,0.85)_8px_18px,rgba(11,6,26,0.95)_18px_34px,rgba(186,76,150,0.8)_34px_44px,rgba(9,6,22,0.98)_44px_60px)] opacity-90" />
                <div className="absolute inset-0 bg-[linear-gradient(140deg,rgba(12,7,20,0.12),rgba(0,0,0,0.65))]" />
                <div className="absolute inset-x-8 top-6 h-px bg-white/15" />
                <div className="absolute inset-x-8 bottom-6 h-px bg-white/8" />
                <div
                    className={cn(
                        'absolute -left-20 top-16 h-64 w-64 rounded-full blur-3xl transition-all duration-700 animate-pulse',
                        activeSlide.accentClassName ?? 'bg-fuchsia-500/20',
                    )}
                />
                <div className="absolute bottom-8 right-0 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

                <div className="relative flex h-full flex-col justify-end p-8 xl:p-10">
                    <div className="mb-5 flex gap-2">
                        {slides.map((slide, index) => (
                            <button
                                key={slide.id}
                                type="button"
                                aria-label={`Show slide ${index + 1}`}
                                className={cn(
                                    'h-2.5 w-2.5 rounded-full transition',
                                    index === activeIndex
                                        ? 'bg-white'
                                        : 'bg-white/35 hover:bg-white/60',
                                )}
                                onClick={() => setActiveIndex(index)}
                            />
                        ))}
                    </div>

                    <div
                        key={activeSlide.id}
                        className="animate-in fade-in-0 slide-in-from-right-4 duration-500"
                    >
                        <blockquote className="max-w-md text-[1.65rem] font-medium leading-tight text-white">
                            {activeSlide.quote}
                        </blockquote>
                        <p className="mt-4 max-w-md text-base leading-7 text-white/80">
                            {activeSlide.description}
                        </p>

                        <div className="mt-10 flex items-end justify-between gap-6">
                            <div>
                                <p className="text-lg font-medium">
                                    {activeSlide.author}
                                </p>
                                <p className="mt-1 text-sm text-white/65">
                                    {activeSlide.role}
                                </p>
                            </div>

                            {slides.length > 1 ? (
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                                        aria-label="Previous slide"
                                        onClick={() =>
                                            moveSlide('previous')
                                        }
                                    >
                                        <ArrowLeft className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                                        aria-label="Next slide"
                                        onClick={() => moveSlide('next')}
                                    >
                                        <ArrowRight className="size-4" />
                                    </button>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
