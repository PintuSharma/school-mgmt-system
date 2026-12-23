import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import type { TenantThemeHomeSectionsProps } from '../types';

export default function SunriseThemeTestimonials({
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
                    'Every morning assembly, classroom lesson, and parent update is guided by care, discipline, and high academic standards.',
                    'प्रत्येक प्रार्थना सभा, कक्षा शिक्षण और अभिभावक संवाद अनुशासन, स्नेह और उच्च शैक्षणिक मानकों से प्रेरित है।',
                ),
                photo_url: null,
                initials: 'SS',
            },
            {
                name: 'Rajendra Singh',
                role: translateWebsiteText(
                    language,
                    'Senior Academic Coordinator',
                    'वरिष्ठ शैक्षणिक समन्वयक',
                ),
                quote: translateWebsiteText(
                    language,
                    'Our teachers focus on conceptual clarity, regular feedback, and building genuine confidence in every student.',
                    'हमारे शिक्षक अवधारणात्मक स्पष्टता, नियमित मार्गदर्शन और प्रत्येक विद्यार्थी में आत्मविश्वास निर्माण पर ध्यान देते हैं।',
                ),
                photo_url: null,
                initials: 'RS',
            },
            {
                name: 'Kavita Verma',
                role: translateWebsiteText(
                    language,
                    'Student Counseling Lead',
                    'छात्र परामर्श प्रमुख',
                ),
                quote: translateWebsiteText(
                    language,
                    'Families stay closely connected with exam schedules, notices, and campus achievements throughout the academic year.',
                    'पूरे शैक्षणिक सत्र में अभिभावक परीक्षा समय-सारणी, सूचनाओं और विद्यालय की उपलब्धियों से सहज रूप से जुड़े रहते हैं।',
                ),
                photo_url: null,
                initials: 'KV',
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

    React.useEffect(() => {
        if (activeIndex >= items.length) {
            setActiveIndex(0);
        }
    }, [activeIndex, items.length]);

    const current = items[activeIndex];
    const progress = ((activeIndex + 1) / items.length) * 100;

    return (
        <section
            className="mt-8 overflow-hidden rounded-[28px] border border-[#ebd5be] bg-[linear-gradient(145deg,#fff8ee_0%,#fffdf9_55%,#ffedd5_100%)] p-6 shadow-[0_26px_60px_-30px_rgba(67,20,7,0.22)] sm:p-10 lg:p-12"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div className="grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
                {/* Left Editorial Heading & Controls */}
                <div className="min-w-0">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#ebd5be] bg-white px-4 py-1.5 text-xs font-bold tracking-[0.14em] text-[#9a3412] uppercase shadow-xs">
                        <Star className="size-3.5 fill-[#f59e0b] text-[#f59e0b]" />
                        {translateWebsiteText(
                            language,
                            'Faculty & Leadership Voices',
                            'शिक्षक एवं नेतृत्व के विचार',
                        )}
                    </div>

                    <h2 className="mt-4 font-serif text-3xl leading-tight font-bold text-[#2c0f06] sm:text-4xl">
                        {translateWebsiteText(
                            language,
                            'Trusted guidance behind every classroom.',
                            'हर कक्षा के पीछे अनुभवी और समर्पित मार्गदर्शन।',
                        )}
                    </h2>

                    <p className="mt-3.5 max-w-md text-[15.5px] leading-relaxed text-[#5c220d]">
                        {translateWebsiteText(
                            language,
                            'Hear directly from our principal, academic coordinators, and faculty mentors shaping student success.',
                            'विद्यार्थियों की सफलता को आकार देने वाले हमारे प्राचार्य और शिक्षकों के विचार जानें।',
                        )}
                    </p>

                    {items.length > 1 ? (
                        <div className="mt-7 flex items-center gap-3">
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
                                className="inline-flex size-11 items-center justify-center rounded-full border border-[#ebd5be] bg-white text-[#2c0f06] shadow-sm transition hover:border-[#9a3412] hover:bg-[#9a3412] hover:text-white"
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
                                className="inline-flex size-11 items-center justify-center rounded-full border border-[#ebd5be] bg-white text-[#2c0f06] shadow-sm transition hover:border-[#9a3412] hover:bg-[#9a3412] hover:text-white"
                            >
                                <ArrowRight className="size-4" />
                            </button>
                            <div className="ml-2 flex max-w-[160px] flex-1 items-center gap-3">
                                <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#ebd5be]">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#9a3412] to-[#f59e0b] transition-all duration-300"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <span className="text-xs font-bold text-[#7c2d12] tabular-nums">
                                    {String(activeIndex + 1).padStart(2, '0')}/
                                    {String(items.length).padStart(2, '0')}
                                </span>
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Right 3D Editorial Quote Card */}
                <div className="sunrise-3d-card relative overflow-hidden rounded-[26px] border border-[#e6cbb0] bg-white p-6 sm:p-9">
                    <div
                        className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#9a3412] via-[#f59e0b] to-[#ea580c]"
                        aria-hidden="true"
                    />
                    <Quote
                        className="pointer-events-none absolute top-6 right-6 size-14 text-[#9a3412]/[0.07]"
                        aria-hidden="true"
                    />

                    <div
                        key={current.name}
                        className="sunrise-fade-up relative"
                    >
                        <div className="flex items-center gap-1 text-[#f59e0b]">
                            {Array.from({ length: 5 }).map((_, starIdx) => (
                                <Star
                                    key={starIdx}
                                    className="size-4 fill-current"
                                />
                            ))}
                        </div>

                        <blockquote className="mt-5 font-serif text-lg leading-relaxed font-medium text-[#2c0f06] sm:text-xl sm:leading-8">
                            “{current.quote}”
                        </blockquote>

                        <div className="mt-7 flex items-center gap-4 border-t border-[#f1dfc9] pt-5">
                            {current.photo_url ? (
                                <img
                                    src={current.photo_url}
                                    alt={current.name}
                                    className="size-13 shrink-0 rounded-2xl border border-[#ebd5be] object-cover shadow-sm"
                                />
                            ) : (
                                <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9a3412] to-[#f59e0b] font-serif text-base font-bold text-white shadow-md">
                                    {current.initials}
                                </div>
                            )}
                            <div className="min-w-0">
                                <div className="truncate text-[17px] font-bold text-[#2c0f06]">
                                    {current.name}
                                </div>
                                <div className="mt-0.5 truncate text-[14px] font-semibold text-[#9a3412]">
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
