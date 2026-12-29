import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import { schoolName } from '@/components/school/website-localized';
import type { TenantThemeHomeSectionsProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function CrestThemeHomeTestimonials() {
    return null;
}

export function CrestThemeHomeTestimonialsSection({
    school,
    sections,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const [activeTestimonialIdx, setActiveTestimonialIdx] = React.useState(0);

    if (!sections.staff_testimonials || sections.staff_testimonials.length === 0) {
        return null;
    }

    const total = sections.staff_testimonials.length;
    const safeIdx = activeTestimonialIdx % total;
    const activeItem = sections.staff_testimonials[safeIdx];
    const quoteText =
        language === 'hi' && activeItem.quote_hi
            ? activeItem.quote_hi
            : activeItem.quote;
    const roleText =
        language === 'hi' && activeItem.role_hi
            ? activeItem.role_hi
            : activeItem.role;

    return (
        <section className="relative overflow-hidden rounded-[2rem] border border-[#eee7e1] bg-[#f6f2ef] px-6 py-10 shadow-[0_18px_40px_-20px_rgba(46,72,128,0.18)] sm:px-10 sm:py-14">
            <div
                className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full opacity-50 blur-3xl"
                style={{ backgroundColor: palette.accent }}
            />

            <div className="relative grid items-center gap-10 lg:grid-cols-[0.78fr_1.22fr]">
                <div>
                    <span
                        className="inline-flex rounded-full px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] uppercase"
                        style={{
                            backgroundColor: '#ffffff',
                            color: palette.primary,
                        }}
                    >
                        {translateWebsiteText(
                            language,
                            'TESTIMONIALS',
                            'प्रशंसापत्र',
                        )}
                    </span>
                    <h2 className="mt-4 text-3xl leading-[1.12] font-normal tracking-tight text-slate-950 sm:text-5xl">
                        {translateWebsiteText(language, 'From our', 'हमारे')}
                        <span
                            className="block font-extrabold"
                            style={{ color: palette.secondary }}
                        >
                            {translateWebsiteText(
                                language,
                                'community.',
                                'समुदाय से।',
                            )}
                        </span>
                    </h2>
                    <p className="mt-4 max-w-xs text-sm leading-6 text-slate-600">
                        {translateWebsiteText(
                            language,
                            `Here's what parents and educators had to say about ${schoolName(school, language)}.`,
                            `${schoolName(school, language)} के बारे में अभिभावकों और शिक्षकों के विचार।`,
                        )}
                    </p>

                    <div className="mt-7 flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() =>
                                setActiveTestimonialIdx(
                                    (safeIdx - 1 + total) % total,
                                )
                            }
                            style={{ borderRadius: '9999px' }}
                            className="inline-flex size-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition-all duration-200 hover:scale-105 hover:border-[#2e4880] hover:text-[#2e4880]"
                            aria-label="Previous testimonial"
                        >
                            <ArrowLeft className="size-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                setActiveTestimonialIdx((safeIdx + 1) % total)
                            }
                            style={{
                                borderRadius: '9999px',
                                backgroundColor: palette.secondary,
                            }}
                            className="inline-flex size-11 items-center justify-center rounded-full text-white shadow-md transition-all duration-200 hover:scale-105 hover:brightness-110"
                            aria-label="Next testimonial"
                        >
                            <ArrowRight className="size-4" />
                        </button>

                        <div className="ml-2 flex items-center gap-1.5">
                            {sections.staff_testimonials.map((t, idx) => (
                                <button
                                    key={t.name + idx}
                                    type="button"
                                    onClick={() => setActiveTestimonialIdx(idx)}
                                    aria-label={`Testimonial ${idx + 1}`}
                                    className="h-2 rounded-full transition-all duration-300"
                                    style={{
                                        width: idx === safeIdx ? '24px' : '8px',
                                        backgroundColor:
                                            idx === safeIdx
                                                ? palette.primary
                                                : '#cbd5e1',
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                <div
                    key={safeIdx}
                    className="crest-fade-up crest-card-lift rounded-3xl border border-white bg-white p-7 sm:p-9"
                >
                    <div className="flex items-center justify-between gap-4">
                        <span
                            className="inline-flex size-11 items-center justify-center rounded-2xl"
                            style={{
                                backgroundColor: palette.accent,
                                color: palette.primary,
                            }}
                        >
                            <Quote className="size-5" />
                        </span>
                        <div className="flex items-center gap-1 text-amber-500">
                            {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className="size-4 fill-current" />
                            ))}
                        </div>
                    </div>

                    <blockquote className="mt-5 text-lg leading-relaxed font-medium tracking-tight text-slate-900 sm:text-2xl">
                        “{quoteText}”
                    </blockquote>

                    <div className="mt-7 flex items-center gap-3.5 border-t border-slate-100 pt-5">
                        {activeItem.photo_url ? (
                            <img
                                src={activeItem.photo_url}
                                alt={activeItem.name}
                                className="size-12 rounded-full object-cover ring-4 ring-[#ffede5]"
                            />
                        ) : (
                            <div
                                className="inline-flex size-12 items-center justify-center rounded-full text-sm font-bold text-white ring-4 ring-[#ffede5]"
                                style={{ backgroundColor: palette.secondary }}
                            >
                                {activeItem.name
                                    .split(' ')
                                    .map((p) => p[0])
                                    .join('')
                                    .slice(0, 2)
                                    .toUpperCase()}
                            </div>
                        )}
                        <div>
                            <div
                                className="text-sm font-extrabold"
                                style={{ color: palette.secondary }}
                            >
                                {activeItem.name}
                            </div>
                            <div className="text-xs font-medium text-slate-500">
                                {roleText}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
