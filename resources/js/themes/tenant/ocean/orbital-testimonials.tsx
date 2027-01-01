import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { SchoolTestimonial } from '@/types/school';

type OrbitalTestimonialsProps = {
    items: SchoolTestimonial[];
    language: 'en' | 'hi';
};

type OrbitalCard = {
    id: string;
    headline: string;
    quote: string;
    name: string;
    role: string;
    initials: string;
    avatarBg: string;
    rating: number;
};

const AVATAR_COLORS = [
    '#0f766e',
    '#1d4ed8',
    '#b45309',
    '#6d28d9',
    '#be123c',
];

const FALLBACK_FACULTY_VOICES: SchoolTestimonial[] = [
    {
        name: 'Dr. Ananya Sharma',
        role: 'Principal & Academic Head',
        role_en: 'Principal & Academic Head',
        role_hi: 'प्रधानाचार्य एवं शैक्षणिक प्रमुख',
        quote: 'Every classroom follows a structured weekly rhythm so students build deep conceptual clarity without last-minute stress.',
        quote_en:
            'Every classroom follows a structured weekly rhythm so students build deep conceptual clarity without last-minute stress.',
        quote_hi:
            'प्रत्येक कक्षा एक व्यवस्थित साप्ताहिक योजना का पालन करती है ताकि छात्र बिना तनाव के गहन समझ विकसित कर सकें।',
    },
    {
        name: 'Rajesh Verma',
        role: 'Senior Science Coordinator',
        role_en: 'Senior Science Coordinator',
        role_hi: 'वरिष्ठ विज्ञान समन्वयक',
        quote: 'Practical lab sessions and regular concept checks help our students connect textbook theory with real-world observation.',
        quote_en:
            'Practical lab sessions and regular concept checks help our students connect textbook theory with real-world observation.',
        quote_hi:
            'प्रायोगिक प्रयोगशाला सत्र और नियमित मूल्यांकन छात्रों को सिद्धांत को वास्तविक अनुभव से जोड़ने में मदद करते हैं।',
    },
    {
        name: 'Sunita Rathore',
        role: 'Head of Humanities & Languages',
        role_en: 'Head of Humanities & Languages',
        role_hi: 'मानविकी एवं भाषा प्रमुख',
        quote: 'Bilingual communication and debate clubs give every student the confidence to express ideas clearly in both English and Hindi.',
        quote_en:
            'Bilingual communication and debate clubs give every student the confidence to express ideas clearly in both English and Hindi.',
        quote_hi:
            'द्विभाषी संवाद और वाद-विवाद क्लब हर छात्र को आत्मविश्वास के साथ अपने विचार व्यक्त करने की क्षमता देते हैं।',
    },
    {
        name: 'Vikram Singh',
        role: 'Mathematics & Board Prep Mentor',
        role_en: 'Mathematics & Board Prep Mentor',
        role_hi: 'गणित एवं बोर्ड परीक्षा मार्गदर्शक',
        quote: 'Previous-year paper practice and guided doubt sessions ensure steady progress for every learner across all grade levels.',
        quote_en:
            'Previous-year paper practice and guided doubt sessions ensure steady progress for every learner across all grade levels.',
        quote_hi:
            'पिछले वर्षों के प्रश्नपत्रों का अभ्यास और मार्गदर्शन हर कक्षा के छात्रों की निरंतर प्रगति सुनिश्चित करते हैं।',
    },
    {
        name: 'Meenakshi Joshi',
        role: 'Student Welfare & Co-Curricular Lead',
        role_en: 'Student Welfare & Co-Curricular Lead',
        role_hi: 'छात्र कल्याण एवं सह-पाठ्यचर्या प्रमुख',
        quote: 'Parents stay informed at every step while students thrive in a safe, encouraging, and disciplined campus environment.',
        quote_en:
            'Parents stay informed at every step while students thrive in a safe, encouraging, and disciplined campus environment.',
        quote_hi:
            'अभिभावक हर कदम पर सूचित रहते हैं और छात्र एक सुरक्षित, प्रोत्साहनपूर्ण व अनुशासित परिसर में आगे बढ़ते हैं।',
    },
];

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);

    if (parts.length === 0) {
        return 'ST';
    }

    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }

    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function deriveHeadline(quote: string, language: 'en' | 'hi'): string {
    const cleaned = quote.trim().replace(/^["“]|["”]$/g, '');
    const firstSentence = cleaned.split(/[.!?।]/)[0]?.trim() ?? '';

    if (firstSentence.length >= 12 && firstSentence.length <= 54) {
        return firstSentence;
    }

    if (cleaned.length > 48) {
        return `${cleaned.slice(0, 46).trim()}…`;
    }

    return (
        cleaned ||
        translateWebsiteText(
            language,
            'Dedicated to student growth',
            'छात्र विकास के प्रति समर्पित',
        )
    );
}

export default function OrbitalTestimonials({
    items,
    language,
}: OrbitalTestimonialsProps) {
    const cards = React.useMemo<OrbitalCard[]>(() => {
        const merged = [...items];
        const existingNames = new Set(
            merged.map((item) => item.name.trim().toLowerCase()),
        );

        for (const fallback of FALLBACK_FACULTY_VOICES) {
            if (merged.length >= 5) {
                break;
            }

            if (!existingNames.has(fallback.name.trim().toLowerCase())) {
                merged.push(fallback);
                existingNames.add(fallback.name.trim().toLowerCase());
            }
        }

        return merged.map((item, idx) => {
            const localizedQuote =
                language === 'hi' && item.quote_hi ? item.quote_hi : item.quote;
            const localizedRole =
                language === 'hi' && item.role_hi ? item.role_hi : item.role;

            return {
                id: `${item.name}-${idx}`,
                headline: deriveHeadline(localizedQuote, language),
                quote: localizedQuote,
                name: item.name,
                role: localizedRole,
                initials: getInitials(item.name),
                avatarBg: AVATAR_COLORS[idx % AVATAR_COLORS.length],
                rating: 5,
            };
        });
    }, [items, language]);

    const [activeIndex, setActiveIndex] = React.useState(0);
    const [isPaused, setIsPaused] = React.useState(false);

    React.useEffect(() => {
        if (cards.length <= 1 || isPaused) {
            return;
        }

        const timer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % cards.length);
        }, 5000);

        return () => window.clearInterval(timer);
    }, [cards.length, isPaused]);

    if (cards.length === 0) {
        return null;
    }

    const total = cards.length;
    const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
    const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

    const getCircularOffset = (index: number): number => {
        let diff = index - activeIndex;

        if (diff > total / 2) {
            diff -= total;
        } else if (diff < -total / 2) {
            diff += total;
        }

        return diff;
    };

    return (
        <section
            className="relative overflow-hidden py-8 text-slate-900 sm:py-10"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <div className="relative mx-auto max-w-5xl">
                <div className="text-center">
                    <div className="inline-flex items-center gap-3 text-xs font-bold tracking-[0.22em] text-[#0f766e] uppercase">
                        <span className="h-px w-10 bg-gradient-to-l from-amber-400 to-transparent" />
                        <span>
                            {translateWebsiteText(
                                language,
                                'Faculty & Staff Voices',
                                'शिक्षक एवं स्टाफ के विचार',
                            )}
                        </span>
                        <span className="h-px w-10 bg-gradient-to-r from-amber-400 to-transparent" />
                    </div>
                    <h2 className="section-title mt-2.5 text-[#072536]">
                        {translateWebsiteText(
                            language,
                            'Educators shaping every milestone',
                            'हर उपलब्धि को आकार देने वाले शिक्षक',
                        )}
                    </h2>
                    <div
                        className="mx-auto mt-2 h-1 w-28 rounded-full bg-gradient-to-r from-transparent via-amber-400 to-transparent"
                        aria-hidden="true"
                    />
                </div>

                {/* 3D Orbital Stacked Card Stage */}
                <div className="relative mx-auto mt-8 h-[430px] w-full max-w-[1020px] sm:mt-10 sm:h-[400px]">
                    {cards.map((card, index) => {
                        const offset = getCircularOffset(index);
                        const absOffset = Math.abs(offset);

                        if (absOffset > 2) {
                            return null;
                        }

                        const isCenter = offset === 0;
                        const translateX =
                            offset === 0
                                ? '0%'
                                : offset === -1
                                  ? '-42%'
                                  : offset === 1
                                    ? '42%'
                                    : offset === -2
                                      ? '-74%'
                                      : '74%';
                        const scale =
                            absOffset === 0
                                ? 1
                                : absOffset === 1
                                  ? 0.87
                                  : 0.74;
                        const zIndex = 30 - absOffset * 10;
                        const opacity =
                            absOffset === 0
                                ? 1
                                : absOffset === 1
                                  ? 0.92
                                  : 0.7;

                        return (
                            <article
                                key={card.id}
                                onClick={() => {
                                    if (!isCenter) {
                                        setActiveIndex(index);
                                    }
                                }}
                                style={{
                                    transform: `translate(-50%, -50%) translateX(${translateX}) scale(${scale})`,
                                    zIndex,
                                    opacity,
                                }}
                                className={cn(
                                    'absolute top-1/2 left-1/2 flex min-h-[320px] w-[calc(100vw-2.5rem)] max-w-[460px] flex-col justify-between overflow-hidden rounded-[24px] border p-5 transition-all duration-500 ease-out sm:min-h-[340px] sm:w-[92%] sm:p-8',
                                    absOffset === 2 && 'hidden sm:flex',
                                    isCenter
                                        ? 'border-slate-200 bg-white text-slate-900 shadow-[0_24px_54px_-18px_rgba(7,37,54,0.22)]'
                                        : 'cursor-pointer border-slate-200/80 bg-[#f8fbfc] text-slate-700 shadow-[0_14px_34px_-18px_rgba(7,37,54,0.14)] hover:bg-white',
                                )}
                            >
                                {/* Top-Right Gold Quote Badge (Center Card) */}
                                {isCenter && (
                                    <span
                                        className="absolute top-0 right-6 inline-flex h-10 w-9 items-center justify-center rounded-b-xl bg-[#facc15] text-xl font-black text-white shadow-sm"
                                        aria-hidden="true"
                                    >
                                        ”
                                    </span>
                                )}

                                <div className="relative z-10">
                                    {/* 5-Star Rating */}
                                    <div className="flex items-center gap-1">
                                        {Array.from({
                                            length: card.rating,
                                        }).map((_, starIdx) => (
                                            <Star
                                                key={starIdx}
                                                className="size-4 fill-amber-400 text-amber-400"
                                            />
                                        ))}
                                    </div>

                                    <p className="mt-4 line-clamp-5 text-[16px] leading-relaxed font-bold text-[#072536]">
                                        “{card.quote}”
                                    </p>
                                </div>

                                <div className="relative z-10 mt-5 flex items-center gap-4 border-t border-slate-200/80 pt-4">
                                    <span
                                        className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-white text-base font-bold text-white shadow-sm ring-1 ring-slate-200"
                                        style={{
                                            backgroundColor: card.avatarBg,
                                        }}
                                    >
                                        {card.initials}
                                    </span>
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-extrabold tracking-wide text-[#072536] uppercase">
                                            {card.name}
                                        </div>
                                        <div className="truncate text-[13px] text-slate-500">
                                            {card.role}
                                        </div>
                                    </div>
                                </div>

                                {/* Subtle Bottom-Right Gold Wave Accent */}
                                {isCenter && (
                                    <svg
                                        viewBox="0 0 200 44"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                        aria-hidden="true"
                                        className="pointer-events-none absolute right-0 bottom-0 h-11 w-48 opacity-85"
                                    >
                                        <path
                                            d="M10 44C70 42 130 16 200 4V44H10Z"
                                            fill="#fef3c7"
                                        />
                                        <path
                                            d="M40 44C100 40 150 22 200 14V44H40Z"
                                            fill="#fde68a"
                                        />
                                    </svg>
                                )}
                            </article>
                        );
                    })}
                </div>

                {/* Bottom Orbital Controls: Prev + Dots + Next */}
                <div className="mt-6 flex items-center justify-center gap-4">
                    <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous testimonial"
                        className="inline-flex size-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-sm transition hover:scale-105 hover:bg-slate-50"
                    >
                        <ChevronLeft className="size-4" />
                    </button>

                    <div className="flex items-center gap-2">
                        {cards.map((card, idx) => (
                            <button
                                key={card.id}
                                type="button"
                                onClick={() => setActiveIndex(idx)}
                                aria-label={`View testimonial ${idx + 1}`}
                                className={cn(
                                    'size-2 rounded-full transition-all duration-300',
                                    idx === activeIndex
                                        ? 'scale-110 bg-[#0f766e]'
                                        : 'bg-slate-300 hover:bg-slate-400',
                                )}
                            />
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next testimonial"
                        className="inline-flex size-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-sm transition hover:scale-105 hover:bg-slate-50"
                    >
                        <ChevronRight className="size-4" />
                    </button>
                </div>
            </div>
        </section>
    );
}
