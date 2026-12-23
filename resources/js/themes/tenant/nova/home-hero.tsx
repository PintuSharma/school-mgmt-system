import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { TenantThemeHomeHeroProps } from '../types';

export default function NovaThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolBoard,
    schoolHeroTitle,
    schoolHeroDescription,
    stats = [],
}: TenantThemeHomeHeroProps) {
    const { language } = useWebsiteLanguage();
    const visibleSlides = slides.filter((slide) => slide.is_active);
    const [activeIndex, setActiveIndex] = React.useState(0);

    React.useEffect(() => {
        if (visibleSlides.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % visibleSlides.length);
        }, 6000);

        return () => window.clearInterval(interval);
    }, [visibleSlides.length]);

    const activeSlide = visibleSlides[activeIndex] ?? null;
    const heroArtwork =
        activeSlide?.images?.[0]?.image_url ||
        activeSlide?.image_url ||
        '/images/central-home/campus-hero.webp';

    const slideBadge = pickLocalizedValue(
        language,
        activeSlide?.badge_en,
        activeSlide?.badge_hi,
    );
    const slideTitle = pickLocalizedValue(
        language,
        activeSlide?.title_en,
        activeSlide?.title_hi,
    );
    const slideDescription = pickLocalizedValue(
        language,
        activeSlide?.description_en,
        activeSlide?.description_hi,
    );
    const primaryLabel = pickLocalizedValue(
        language,
        activeSlide?.primary_label_en,
        activeSlide?.primary_label_hi,
    );
    const secondaryLabel = pickLocalizedValue(
        language,
        activeSlide?.secondary_label_en,
        activeSlide?.secondary_label_hi,
    );

    const headline =
        slideTitle ||
        schoolHeroTitle ||
        translateWebsiteText(
            language,
            'New possibilities for ambitious learners',
            'महत्वाकांक्षी विद्यार्थियों के लिए नए अवसर',
        );
    const words = headline.trim().split(' ');
    const splitPoint = Math.max(1, words.length - 2);
    const leadingHeadline = words.slice(0, splitPoint).join(' ');
    const accentHeadline = words.slice(splitPoint).join(' ');

    const defaultStats = [
        {
            value: '2,000+',
            label_en: 'Students Guided',
            label_hi: 'मार्गदर्शित विद्यार्थी',
        },
        {
            value: '100%',
            label_en: 'Board Readiness',
            label_hi: 'बोर्ड परीक्षा तैयारी',
        },
        { value: '45+', label_en: 'Expert Faculty', label_hi: 'अनुभवी शिक्षक' },
        {
            value: '15+',
            label_en: 'Smart Labs & Clubs',
            label_hi: 'स्मार्ट लैब व क्लब',
        },
    ];
    const displayStats = stats.length > 0 ? stats.slice(0, 4) : defaultStats;

    return (
        <section id="hero" className="bg-[#fffdf9]">
            {/* Asymmetric 2-Column Editorial Hero */}
            <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-10 pb-14 sm:px-6 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-14 lg:pt-14 lg:pb-20">
                <div className="nova-reveal space-y-6">
                    <div className="nova-eyebrow flex items-center gap-2">
                        <Sparkles className="size-3.5" />
                        <span>
                            {slideBadge ||
                                translateWebsiteText(
                                    language,
                                    'ACADEMICS / VALUES / EXCELLENCE',
                                    'शिक्षा / संस्कार / उत्कृष्टता',
                                )}
                        </span>
                    </div>

                    <h1 className="nova-display text-4xl font-bold text-[#161616] sm:text-5xl lg:text-[4rem]">
                        {leadingHeadline}{' '}
                        <span className="text-[#b98b6e]">{accentHeadline}</span>
                    </h1>

                    <p className="max-w-xl text-base leading-relaxed text-[#68635d] sm:text-lg">
                        {slideDescription ||
                            schoolHeroDescription ||
                            translateWebsiteText(
                                language,
                                `${schoolName} blends disciplined academics, modern digital classrooms, and personal mentorship for every student.`,
                                `${schoolName} अनुशासित शिक्षा, आधुनिक डिजिटल कक्षाओं और व्यक्तिगत मार्गदर्शन का संगम है।`,
                            )}
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 pt-1">
                        <Link
                            href={
                                activeSlide?.primary_href || primaryFallbackHref
                            }
                            className="nova-btn-dark"
                        >
                            <span>
                                {primaryLabel ||
                                    translateWebsiteText(
                                        language,
                                        'Start Admission',
                                        'प्रवेश प्रारंभ करें',
                                    )}
                            </span>
                            <ArrowRight className="size-4" />
                        </Link>
                        <Link
                            href={
                                activeSlide?.secondary_href ||
                                secondaryFallbackHref
                            }
                            className="nova-btn-outline"
                        >
                            <span>
                                {secondaryLabel ||
                                    translateWebsiteText(
                                        language,
                                        'Meet the Campus',
                                        'परिसर जानें',
                                    )}
                            </span>
                        </Link>
                    </div>

                    {/* Trust Strip */}
                    <div className="border-t border-[#161616]/10 pt-5">
                        <div className="text-[11px] font-semibold tracking-[0.16em] text-[#68635d] uppercase">
                            {translateWebsiteText(
                                language,
                                'Recognized & Trusted By Families',
                                'अभिभावकों का विश्वसनीय संस्थान',
                            )}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-bold tracking-[0.16em] text-[#161616]/65 uppercase">
                            <span>{schoolBoard || 'CBSE'}</span>
                            <span>SMART CAMPUS</span>
                            <span>STEM LABS</span>
                            <span>SPORTS</span>
                            <span>SCHOLARSHIPS</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Organic Blob-Masked Editorial Campus Visual */}
                <div className="nova-reveal relative">
                    <div className="nova-hero-blob aspect-[4/3] w-full">
                        <img
                            src={heroArtwork}
                            alt={schoolName}
                            className="h-full w-full object-cover"
                        />
                    </div>

                    {visibleSlides.length > 1 ? (
                        <div className="mt-4 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveIndex(
                                        (current) =>
                                            (current -
                                                1 +
                                                visibleSlides.length) %
                                            visibleSlides.length,
                                    )
                                }
                                aria-label="Previous slide"
                                className="inline-flex size-9 items-center justify-center rounded-full border border-[#161616]/15 bg-[#fffdf9] text-[#161616] transition-colors hover:bg-[#f4f0e9]"
                            >
                                <ArrowLeft className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveIndex(
                                        (current) =>
                                            (current + 1) %
                                            visibleSlides.length,
                                    )
                                }
                                aria-label="Next slide"
                                className="inline-flex size-9 items-center justify-center rounded-full border border-[#161616]/15 bg-[#fffdf9] text-[#161616] transition-colors hover:bg-[#f4f0e9]"
                            >
                                <ArrowRight className="size-4" />
                            </button>
                        </div>
                    ) : null}
                </div>
            </div>

            {/* Anchored Charcoal-Black Stats Band */}
            <div className="bg-[#161616] text-[#fffdf9]">
                <div className="mx-auto grid max-w-7xl divide-y divide-[#fffdf9]/12 px-4 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4">
                    {displayStats.map((item) => (
                        <div
                            key={item.label_en}
                            className="px-4 py-8 sm:px-6 sm:py-10"
                        >
                            <div className="nova-display text-3xl font-bold text-[#b98b6e] sm:text-4xl">
                                {item.value}
                            </div>
                            <div className="mt-2 text-sm font-medium text-[#fffdf9]/80">
                                {pickLocalizedValue(
                                    language,
                                    item.label_en,
                                    item.label_hi,
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
