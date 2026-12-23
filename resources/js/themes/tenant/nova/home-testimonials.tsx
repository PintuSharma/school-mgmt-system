import { Quote } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import { cn } from '@/lib/utils';
import type { TenantThemeHomeSectionsProps } from '../types';

type ReviewItem = {
    name: string;
    role: string;
    quote: string;
    photo_url?: string | null;
    initials: string;
};

export default function NovaThemeTestimonials({
    school,
    sections,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();

    const items: ReviewItem[] = React.useMemo(() => {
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
                    'Every student receives structured guidance, calm classrooms, and timely parent feedback.',
                    'प्रत्येक विद्यार्थी को सुव्यवस्थित मार्गदर्शन, शांत कक्षाएं और समय पर अभिभावक संवाद मिलता है।',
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
                    'Digital timetables, exam circulars, and board results stay accessible for every family.',
                    'डिजिटल समय-सारणी, परीक्षा सूचनाएं और बोर्ड परिणाम हर परिवार के लिए सुलभ रहते हैं।',
                ),
                photo_url: null,
                initials: 'RS',
            },
            {
                name: 'Meera Nair',
                role: translateWebsiteText(
                    language,
                    'Parent Representative',
                    'अभिभावक प्रतिनिधि',
                ),
                quote: translateWebsiteText(
                    language,
                    'The balance between disciplined academics and co-curricular confidence is remarkable.',
                    'अनुशासित शिक्षा और सह-पाठ्यक्रम आत्मविश्वास के बीच का संतुलन सराहनीय है।',
                ),
                photo_url: null,
                initials: 'MN',
            },
            {
                name: 'Vikram Patel',
                role: translateWebsiteText(
                    language,
                    'Senior Science Faculty',
                    'वरिष्ठ विज्ञान शिक्षक',
                ),
                quote: translateWebsiteText(
                    language,
                    'Hands-on STEM labs help students connect classroom theory with real curiosity.',
                    'प्रायोगिक विज्ञान प्रयोगशालाएं विद्यार्थियों को सिद्धांत को वास्तविक जिज्ञासा से जोड़ने में मदद करती हैं।',
                ),
                photo_url: null,
                initials: 'VP',
            },
        ];
    }, [sections.staff_testimonials, language]);

    // Ensure at least 6 items for smooth 3-column wall looping
    const paddedItems = React.useMemo(() => {
        const result: ReviewItem[] = [];

        while (result.length < 6) {
            result.push(...items);
        }

        return result.slice(0, 6);
    }, [items]);

    const columns = [
        paddedItems.filter((_, idx) => idx % 3 === 0),
        paddedItems.filter((_, idx) => idx % 3 === 1),
        paddedItems.filter((_, idx) => idx % 3 === 2),
    ];

    return (
        <section id="opinie" className="mt-20 sm:mt-24">
            <div className="mx-auto max-w-2xl text-center">
                <div className="nova-eyebrow">
                    {translateWebsiteText(
                        language,
                        'COMMUNITY VOICES',
                        'समुदाय के विचार',
                    )}
                </div>
                <h2 className="nova-display mt-3 text-3xl font-bold text-[#161616] sm:text-4xl">
                    {translateWebsiteText(
                        language,
                        `Trusted by families at ${school.name}`,
                        `${school.name} के अभिभावकों व शिक्षकों का विश्वास`,
                    )}
                </h2>
            </div>

            <div className="nova-review-wall mt-10">
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {columns.map((col, colIdx) => {
                        const loopCards = [...col, ...col];

                        return (
                            <div
                                key={colIdx}
                                className={cn(
                                    'nova-review-track',
                                    colIdx === 1
                                        ? 'nova-review-track--reverse'
                                        : '',
                                    colIdx === 2 ? 'hidden lg:flex' : '',
                                )}
                            >
                                {loopCards.map((item, cardIdx) => (
                                    <article
                                        key={`${item.name}-${cardIdx}`}
                                        className="rounded-3xl border border-[#161616]/10 bg-[#fffdf9] p-6 shadow-sm"
                                    >
                                        <Quote className="size-5 text-[#b98b6e]" />
                                        <p className="mt-4 text-sm leading-relaxed text-[#161616]/85">
                                            “{item.quote}”
                                        </p>
                                        <div className="mt-5 flex items-center gap-3 border-t border-[#161616]/8 pt-4">
                                            {item.photo_url ? (
                                                <img
                                                    src={item.photo_url}
                                                    alt={item.name}
                                                    className="size-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#f4f0e9] text-xs font-bold text-[#161616]">
                                                    {item.initials}
                                                </span>
                                            )}
                                            <div>
                                                <div className="text-sm font-bold text-[#161616]">
                                                    {item.name}
                                                </div>
                                                <div className="text-xs text-[#68635d]">
                                                    {item.role}
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
