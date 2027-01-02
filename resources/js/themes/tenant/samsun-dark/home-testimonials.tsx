import { ChevronRight, GraduationCap } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    testimonialQuote,
    testimonialRole,
} from '@/components/school/website-localized';
import academicsClassroomImg from '../ocean/assets/images/academics-classroom.jpg';
import campusHeroImg from '../ocean/assets/images/campus-hero.jpg';
import libraryStudyImg from '../ocean/assets/images/library-study.jpg';
import type { TenantThemeHomeSectionsProps } from '../types';

const FALLBACK_PORTRAITS = [
    academicsClassroomImg,
    libraryStudyImg,
    campusHeroImg,
];

export default function SamsunDarkHomeTestimonials({
    sections,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const items = sections.staff_testimonials ?? [];
    const [activeIndex, setActiveIndex] = React.useState(0);
    const [paused, setPaused] = React.useState(false);
    const total = items.length;

    React.useEffect(() => {
        if (total <= 1 || paused) {
            return;
        }

        const timer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % total);
        }, 5000);

        return () => window.clearInterval(timer);
    }, [total, paused]);

    if (total === 0) {
        return null;
    }

    const current = items[activeIndex % total];
    const roleLabel = testimonialRole(current, language) || current.role;
    const quoteText = testimonialQuote(current, language) || current.quote;
    const portraitSrc =
        current.photo_url ||
        FALLBACK_PORTRAITS[activeIndex % FALLBACK_PORTRAITS.length];

    const handleNext = () => {
        setActiveIndex((prev) => (prev + 1) % total);
    };

    return (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <div className="text-xs font-bold tracking-[0.2em] text-[#2189ff] uppercase">
                        {translateWebsiteText(
                            language,
                            'Faculty Voices',
                            'शिक्षक विचार',
                        )}
                    </div>
                    <h2 className="sd-section-title mt-1.5">
                        {translateWebsiteText(
                            language,
                            'Faculty & Leadership Voices',
                            'शिक्षक एवं नेतृत्व के विचार',
                        )}
                    </h2>
                </div>
            </div>

            <div
                className="relative mx-auto max-w-6xl"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
            >
                {/* Main Portrait Frame + Vertical 01 / 0N Index */}
                <div className="flex items-start gap-3 sm:gap-4">
                    <div className="relative h-[260px] w-full overflow-hidden bg-zinc-200 sm:h-[360px] lg:h-[440px] lg:w-[70%]">
                        <img
                            key={`portrait-${activeIndex}-${portraitSrc}`}
                            src={portraitSrc}
                            alt={current.name}
                            className="sd-fade-up h-full w-full object-cover object-top"
                        />
                    </div>

                    <div
                        className="hidden shrink-0 pt-1 text-[11px] font-bold tracking-[0.22em] text-zinc-500 tabular-nums sm:block"
                        style={{ writingMode: 'vertical-rl' }}
                        aria-hidden="true"
                    >
                        {String(activeIndex + 1).padStart(2, '0')} /{' '}
                        {String(total).padStart(2, '0')}
                    </div>
                </div>

                {/* Overlapping Dark Charcoal Card + Flush Yellow "Next >" Button */}
                <div className="relative z-10 -mt-10 flex flex-col-reverse items-stretch px-3 sm:-mt-16 sm:px-6 lg:-mt-48 lg:flex-row lg:items-end lg:justify-end lg:px-0">
                    {total > 1 && (
                        <button
                            type="button"
                            onClick={handleNext}
                            className="flex h-14 w-full items-center justify-between bg-[#ffc800] px-6 text-xs font-bold tracking-wider text-black transition hover:bg-[#ffd633] sm:h-16 sm:w-48 lg:h-20 lg:w-52"
                        >
                            <span>
                                {translateWebsiteText(language, 'Next', 'अगला')}
                            </span>
                            <ChevronRight className="size-4" />
                        </button>
                    )}

                    <div
                        key={`quote-${activeIndex}`}
                        className="sd-fade-up w-full bg-[#161618] p-7 text-white shadow-[0_28px_64px_-24px_rgba(0,0,0,0.45)] sm:p-10 lg:w-[58%]"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="text-base font-bold text-white sm:text-lg">
                                    {current.name}
                                </div>
                                {roleLabel && (
                                    <div className="mt-0.5 text-xs text-zinc-400 sm:text-[13px]">
                                        {roleLabel}
                                    </div>
                                )}
                            </div>
                            <GraduationCap
                                className="size-6 shrink-0 text-white/90"
                                aria-hidden="true"
                            />
                        </div>

                        <p className="mt-6 text-base leading-relaxed font-medium text-zinc-100 sm:mt-8 sm:text-lg">
                            “{quoteText}”
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
