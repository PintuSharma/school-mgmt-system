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
            className="relative overflow-hidden rounded-[2rem] bg-[#0a0c10] px-4 py-14 text-white shadow-[0_28px_64px_-24px_rgba(9,25,40,0.6)] sm:px-8 sm:py-16"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Subtle Ambient Glow */}
            <div
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                    background:
                        'radial-gradient(circle at 50% 38%, rgba(15, 118, 110, 0.22), transparent 58%)',
                }}
                aria-hidden="true"
            />

            <div className="relative mx-auto max-w-5xl">
                <div className="text-center">
                    <div className="text-xs font-bold tracking-[0.22em] text-amber-300 uppercase">
                        {translateWebsiteText(
                            language,
                            'Faculty & Staff Voices',
                            'शिक्षक एवं स्टाफ के विचार',
                        )}
                    </div>
                    <h2 className="mt-2.5 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
                        {translateWebsiteText(
                            language,
                            'Educators shaping every milestone',
                            'हर उपलब्धि को आकार देने वाले शिक्षक',
                        )}
                    </h2>
                </div>

                {/* 3D Orbital Stacked Card Stage */}
                <div className="relative mx-auto mt-10 h-[360px] w-full max-w-[920px] sm:h-[340px]">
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
                                  ? 0.88
                                  : 0.62;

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
                                    'absolute top-1/2 left-1/2 flex h-[310px] w-[88%] max-w-[390px] flex-col justify-between rounded-[22px] p-6 transition-all duration-500 ease-out sm:h-[300px] sm:p-7',
                                    isCenter
                                        ? 'bg-white text-slate-900 shadow-[0_28px_60px_-14px_rgba(0,0,0,0.75)]'
                                        : 'cursor-pointer bg-[#d4d4d8] text-slate-800 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.65)] hover:bg-[#e4e4e7]',
                                )}
                            >
                                <div>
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

                                    <h3 className="mt-3.5 text-[15.5px] leading-snug font-bold text-slate-900">
                                        “{card.headline}”
                                    </h3>

                                    <p className="mt-2.5 line-clamp-4 text-[13.5px] leading-relaxed text-slate-600">
                                        {card.quote}
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center gap-3 border-t border-slate-200/80 pt-4">
                                    <span
                                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs"
                                        style={{
                                            backgroundColor: card.avatarBg,
                                        }}
                                    >
                                        {card.initials}
                                    </span>
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-bold text-slate-900">
                                            {card.name}
                                        </div>
                                        <div className="truncate text-xs text-slate-500">
                                            {card.role}
                                        </div>
                                    </div>
                                </div>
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
                        className="inline-flex size-10 items-center justify-center rounded-full bg-white text-slate-900 shadow-md transition hover:scale-105 hover:bg-slate-100"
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
                                        ? 'scale-110 bg-amber-400'
                                        : 'bg-white/35 hover:bg-white/60',
                                )}
                            />
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next testimonial"
                        className="inline-flex size-10 items-center justify-center rounded-full bg-white text-slate-900 shadow-md transition hover:scale-105 hover:bg-slate-100"
                    >
                        <ChevronRight className="size-4" />
                    </button>
                </div>
            </div>
        </section>
    );
}
