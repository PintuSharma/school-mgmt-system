import { Quote, Star } from 'lucide-react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    testimonialQuote,
    testimonialRole,
} from '@/components/school/website-localized';
import type { TenantThemeHomeSectionsProps } from '../types';

export default function SamsunDarkHomeTestimonials({
    sections,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const items = sections.staff_testimonials ?? [];

    if (items.length === 0) {
        return null;
    }

    return (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
            <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <div className="text-xs font-bold tracking-[0.2em] text-[#2189ff] uppercase">
                        {translateWebsiteText(
                            language,
                            'Faculty Voices',
                            'शिक्षक विचार',
                        )}
                    </div>
                    <h2 className="sd-section-title mt-1.5 text-white">
                        {translateWebsiteText(
                            language,
                            'Faculty & Leadership Voices',
                            'शिक्षक एवं नेतृत्व के विचार',
                        )}
                    </h2>
                </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.slice(0, 3).map((item) => (
                    <div
                        key={item.name}
                        className="sd-card-hover flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#0d0d10] p-6 sm:p-7"
                    >
                        <div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star
                                            key={i}
                                            className="size-4 fill-[#2189ff] text-[#2189ff]"
                                        />
                                    ))}
                                </div>
                                <Quote className="size-5 text-zinc-600" />
                            </div>
                            <p className="mt-4 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                                “{testimonialQuote(item, language)}”
                            </p>
                        </div>

                        <div className="mt-6 border-t border-white/10 pt-4">
                            <div className="text-sm font-bold text-white">
                                {item.name}
                            </div>
                            <div className="mt-0.5 text-xs text-[#60a5fa]">
                                {testimonialRole(item, language)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
