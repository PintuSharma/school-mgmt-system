import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import type { TenantThemeHomeSectionsProps } from '../types';

export default function HaloThemeTestimonials({
    school,
    sections,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const [activeIdx, setActiveIdx] = React.useState(0);

    const items = React.useMemo(() => {
        const raw = sections.staff_testimonials ?? [];

        if (raw.length > 0) {
            return raw.map((item) => ({
                ...item,
                initials: item.name
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() ?? '')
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
                    'Our interactive classrooms and parent portal keep learning transparent and engaging.',
                    'हमारी इंटरैक्टिव कक्षाएं और अभिभावक पोर्टल शिक्षा को पारदर्शी और रोचक बनाए रखते हैं।',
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
                    'Students thrive with structured STEM labs, mentorship, and clear progress tracking.',
                    'सुव्यवस्थित प्रयोगशालाओं और स्पष्ट प्रगति ट्रैकिंग से विद्यार्थी निरंतर आगे बढ़ते हैं।',
                ),
                photo_url: null,
                initials: 'RS',
            },
        ];
    }, [sections.staff_testimonials, language]);

    const current = items[activeIdx % items.length];

    return (
        <section className="mt-20">
            <div className="halo-glass-card rounded-[32px] p-8 sm:p-12">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div>
                        <div className="flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-[var(--halo-lime-text)] uppercase">
                            <span className="h-px w-5 bg-[#c8ff29]" />
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'COMMUNITY VOICES',
                                    'समुदाय के विचार',
                                )}
                            </span>
                        </div>
                        <h2 className="halo-display mt-3 text-2xl font-bold text-[var(--halo-ink)] sm:text-3xl">
                            {translateWebsiteText(
                                language,
                                `Voices from ${school.name}`,
                                `${school.name} से जुड़े विचार`,
                            )}
                        </h2>
                    </div>

                    {items.length > 1 ? (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveIdx(
                                        (prev) =>
                                            (prev - 1 + items.length) %
                                            items.length,
                                    )
                                }
                                aria-label="Previous testimonial"
                                className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] text-[var(--halo-ink)] hover:border-[#c8ff29]"
                            >
                                <ArrowLeft className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveIdx(
                                        (prev) => (prev + 1) % items.length,
                                    )
                                }
                                aria-label="Next testimonial"
                                className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] text-[var(--halo-ink)] hover:border-[#c8ff29]"
                            >
                                <ArrowRight className="size-4" />
                            </button>
                        </div>
                    ) : null}
                </div>

                {current ? (
                    <div className="mt-8 border-t border-[var(--halo-border)] pt-8">
                        <Quote className="size-7 text-[var(--halo-lime-text)]" />
                        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[var(--halo-ink)] sm:text-2xl">
                            “{current.quote}”
                        </p>
                        <div className="mt-6 flex items-center gap-3">
                            {current.photo_url ? (
                                <img
                                    src={current.photo_url}
                                    alt={current.name}
                                    className="size-11 rounded-full object-cover"
                                />
                            ) : (
                                <span className="inline-flex size-11 items-center justify-center rounded-full bg-[#c8ff29] text-xs font-bold text-[#101114]">
                                    {current.initials}
                                </span>
                            )}
                            <div>
                                <div className="text-sm font-bold text-[var(--halo-ink)]">
                                    {current.name}
                                </div>
                                <div className="text-xs text-[var(--halo-muted)]">
                                    {current.role}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}
            </div>
        </section>
    );
}
