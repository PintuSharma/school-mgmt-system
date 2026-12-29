import { Quote } from 'lucide-react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { TenantThemeHomeSectionsProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function ColourtrendThemeHomeTestimonials({
    sections,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const testimonials = (sections.testimonials ?? []).slice(0, 3);

    if (testimonials.length === 0) {
        return null;
    }

    return (
        <section className="border-t border-[#E2E8F0] bg-white py-14">
            <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                <div className="max-w-2xl">
                    <div className="ct-eyebrow">
                        {translateWebsiteText(
                            language,
                            'Parent & Faculty Voices',
                            'अभिभावक एवं शिक्षक विचार',
                        )}
                    </div>
                    <h2 className="ct-section-title mt-2 text-[clamp(25px,2.2vw,34px)]">
                        {translateWebsiteText(
                            language,
                            'Trusted by Families Across Our Community',
                            'समुदाय के अभिभावकों का विश्वास',
                        )}
                    </h2>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-3">
                    {testimonials.map((item, idx) => {
                        const quote = pickLocalizedValue(
                            language,
                            item.quote_en,
                            item.quote_hi,
                        );
                        const author = item.name || 'Parent';
                        const role = pickLocalizedValue(
                            language,
                            item.role_en,
                            item.role_hi,
                        );
                        const initials = author
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((w) => w[0]?.toUpperCase() ?? '')
                            .join('');

                        return (
                            <article
                                key={author + idx}
                                className="ct-card flex flex-col justify-between rounded-2xl p-6"
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <span
                                            className="inline-flex size-10 items-center justify-center rounded-xl text-white"
                                            style={{
                                                backgroundColor: palette.primary,
                                            }}
                                        >
                                            <Quote className="size-4 text-[#C5A46D]" />
                                        </span>
                                        <span className="text-xs font-bold tracking-widest text-[#C5A46D]">
                                            ★★★★★
                                        </span>
                                    </div>
                                    <p className="ct-font-body-ui mt-5 text-sm leading-7 text-[#182230]">
                                        “{quote}”
                                    </p>
                                </div>

                                <div className="mt-6 flex items-center gap-3 border-t border-[#E2E8F0] pt-4">
                                    <div
                                        className="flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                                        style={{ backgroundColor: palette.accent }}
                                    >
                                        {initials || 'CT'}
                                    </div>
                                    <div>
                                        <div className="text-sm font-extrabold text-[#00205B]">
                                            {author}
                                        </div>
                                        {role && (
                                            <div className="ct-font-body-ui text-xs text-[#64748B]">
                                                {role}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
