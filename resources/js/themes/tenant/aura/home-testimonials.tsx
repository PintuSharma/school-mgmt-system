import { ArrowLeft, ArrowRight, CheckCircle2, Quote, Star } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import type { TenantThemeHomeSectionsProps } from '../types';

export default function AuraThemeTestimonials({
    school,
    sections,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const items = React.useMemo(() => {
        const raw = sections.staff_testimonials ?? [];

        if (raw.length > 0) {
            return raw.map((item) => ({
                ...item,
                initials: item.name
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase() ?? '')
                    .join(''),
            }));
        }

        return [
            {
                name: 'Sunita Sharma',
                role: translateWebsiteText(
                    language,
                    'Principal',
                    'प्रधानाचार्य',
                ),
                quote: translateWebsiteText(
                    language,
                    'Our campus portal keeps admissions, academic notices, and parent communication organized in one dependable place.',
                    'हमारा विद्यालय पोर्टल प्रवेश, शैक्षणिक सूचनाओं और अभिभावक संवाद को एक ही स्थान पर सुव्यवस्थित रखता है।',
                ),
                photo_url: null,
                initials: 'SS',
            },
            {
                name: 'Rajendra Singh',
                role: translateWebsiteText(
                    language,
                    'Academic Coordinator',
                    'शैक्षणिक समन्वयक',
                ),
                quote: translateWebsiteText(
                    language,
                    'Families can check timetables, board results, and exam circulars effortlessly from any smartphone.',
                    'अभिभावक किसी भी स्मार्टफोन से समय-सारणी, बोर्ड परिणाम और परीक्षा सूचनाएं आसानी से देख सकते हैं।',
                ),
                photo_url: null,
                initials: 'RS',
            },
        ];
    }, [sections.staff_testimonials, language]);

    const [activeIndex, setActiveIndex] = React.useState(0);
    const [paused, setPaused] = React.useState(false);

    React.useEffect(() => {
        if (items.length <= 1 || paused) {
            return;
        }

        const timer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % items.length);
        }, 5500);

        return () => window.clearInterval(timer);
    }, [items.length, paused]);

    const current = items[activeIndex] ?? items[0];
    const progress = ((activeIndex + 1) / items.length) * 100;

    return (
        <section
            className="aura-soft-band mt-12 rounded-[26px] border border-[#e7e3f0] p-6 sm:p-10 lg:p-12"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div className="grid items-center gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
                <div className="min-w-0">
                    <div className="aura-kicker">
                        {translateWebsiteText(
                            language,
                            'Verified Campus Voices',
                            'विद्यालय नेतृत्व के विचार',
                        )}
                    </div>
                    <h2 className="aura-display mt-3.5 text-2xl font-bold text-black sm:text-4xl">
                        {translateWebsiteText(
                            language,
                            'Trusted by our faculty and leadership.',
                            'हमारे शिक्षकों और नेतृत्व का भरोसा।',
                        )}
                    </h2>
                    <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#52525b]">
                        {translateWebsiteText(
                            language,
                            'Perspectives from educators guiding student achievement every day.',
                            'प्रतिदिन विद्यार्थियों का मार्गदर्शन करने वाले शिक्षकों के विचार।',
                        )}
                    </p>

                    <div className="mt-6 grid max-w-xs grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-[#e6e1f0] bg-white px-4 py-3 shadow-xs">
                            <div className="aura-display text-2xl font-bold text-black">
                                5.0
                            </div>
                            <div className="mt-1 flex items-center gap-0.5 text-[#6e00b3]">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className="size-3.5 fill-current"
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="rounded-2xl border border-[#e6e1f0] bg-white px-4 py-3 shadow-xs">
                            <div className="aura-display text-2xl font-bold text-black">
                                {items.length}
                            </div>
                            <div className="mt-1 text-xs font-medium text-[#52525b]">
                                {translateWebsiteText(
                                    language,
                                    'Featured voices',
                                    'प्रमुख विचार',
                                )}
                            </div>
                        </div>
                    </div>

                    {items.length > 1 ? (
                        <div className="mt-6 flex items-center gap-3">
                            <button
                                type="button"
                                aria-label="Previous testimonial"
                                onClick={() =>
                                    setActiveIndex(
                                        (prev) =>
                                            (prev - 1 + items.length) %
                                            items.length,
                                    )
                                }
                                className="inline-flex size-10 items-center justify-center rounded-full border border-[#e2dced] bg-white text-black shadow-xs transition hover:border-[#6e00b3] hover:bg-[#6e00b3] hover:text-white"
                            >
                                <ArrowLeft className="size-4" />
                            </button>
                            <button
                                type="button"
                                aria-label="Next testimonial"
                                onClick={() =>
                                    setActiveIndex(
                                        (prev) => (prev + 1) % items.length,
                                    )
                                }
                                className="inline-flex size-10 items-center justify-center rounded-full border border-[#e2dced] bg-white text-black shadow-xs transition hover:border-[#6e00b3] hover:bg-[#6e00b3] hover:text-white"
                            >
                                <ArrowRight className="size-4" />
                            </button>
                            <div className="ml-2 flex max-w-[140px] flex-1 items-center gap-3">
                                <div className="h-[3px] flex-1 rounded-full bg-[#e5e2ec]">
                                    <div
                                        className="h-full rounded-full bg-[#6e00b3] transition-all duration-300"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <span className="text-xs font-semibold text-[#52525b] tabular-nums">
                                    {String(activeIndex + 1).padStart(2, '0')}/
                                    {String(items.length).padStart(2, '0')}
                                </span>
                            </div>
                        </div>
                    ) : null}
                </div>

                <div className="relative overflow-hidden rounded-[22px] border border-[#6e00b3]/15 bg-white p-6 shadow-[0_24px_56px_-28px_rgba(110,0,179,0.2)] sm:p-9">
                    <div className="absolute top-0 right-0 left-0 h-[3px] bg-gradient-to-r from-[#6e00b3] via-[#b14dff] to-[#05a357]" />
                    <Quote
                        className="pointer-events-none absolute top-6 right-6 size-12 text-[#6e00b3]/[0.07]"
                        aria-hidden="true"
                    />

                    <div key={current.name} className="relative">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6e00b3]/15 bg-[#f5ebfc] px-3 py-1 text-[11px] font-semibold text-[#6e00b3]">
                            <CheckCircle2 className="size-3.5" />
                            {school.name}
                        </span>

                        <blockquote className="aura-display mt-5 text-lg leading-relaxed font-medium text-black sm:text-xl">
                            “{current.quote}”
                        </blockquote>

                        <div className="mt-7 flex items-center gap-4 border-t border-[#ece8f3] pt-5">
                            {current.photo_url ? (
                                <img
                                    src={current.photo_url}
                                    alt={current.name}
                                    className="size-12 shrink-0 rounded-xl border border-[#e5e2ec] object-cover"
                                />
                            ) : (
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8110cc] to-[#6e00b3] text-sm font-bold text-white">
                                    {current.initials}
                                </div>
                            )}
                            <div className="min-w-0">
                                <div className="truncate text-[15px] font-bold text-black">
                                    {current.name}
                                </div>
                                <div className="mt-0.5 truncate text-[13px] text-[#52525b]">
                                    {current.role}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
