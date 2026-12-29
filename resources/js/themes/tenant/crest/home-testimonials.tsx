import { ArrowLeft, ArrowRight } from 'lucide-react';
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
        <section className="rounded-[2rem] border border-[#eee7e1] bg-[#f6f2ef]/80 px-6 py-10 sm:px-10 sm:py-14">
            <div className="grid items-start gap-10 lg:grid-cols-[0.82fr_1.18fr]">
                <div>
                    <h2 className="text-3xl leading-[1.12] font-normal tracking-tight text-slate-950 sm:text-5xl">
                        {translateWebsiteText(language, 'From our', 'हमारे')}
                        <span className="block font-extrabold">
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
                            className="inline-flex size-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition-all duration-200 hover:scale-105 hover:border-slate-300 hover:bg-slate-50"
                            aria-label="Previous testimonial"
                        >
                            <ArrowLeft className="size-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                setActiveTestimonialIdx((safeIdx + 1) % total)
                            }
                            className="inline-flex size-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition-all duration-200 hover:scale-105 hover:border-slate-300 hover:bg-slate-50"
                            aria-label="Next testimonial"
                        >
                            <ArrowRight className="size-4" />
                        </button>
                    </div>
                </div>

                <div key={safeIdx} className="crest-fade-up">
                    <div
                        className="font-serif text-5xl leading-none font-bold select-none"
                        style={{ color: palette.secondary }}
                    >
                        “
                    </div>
                    <blockquote className="mt-2 text-2xl leading-snug font-normal tracking-tight text-slate-950 sm:text-[1.95rem]">
                        {quoteText}”
                    </blockquote>

                    <div className="mt-7 flex items-center gap-3.5">
                        {activeItem.photo_url ? (
                            <img
                                src={activeItem.photo_url}
                                alt={activeItem.name}
                                className="size-12 rounded-full object-cover"
                            />
                        ) : (
                            <div
                                className="inline-flex size-12 items-center justify-center rounded-full text-sm font-bold text-white"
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
                            <div className="text-sm font-bold text-slate-950">
                                {activeItem.name}
                            </div>
                            <div className="text-xs text-slate-500">
                                {roleText}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
