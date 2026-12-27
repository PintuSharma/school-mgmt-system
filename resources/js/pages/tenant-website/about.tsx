import {
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import {
    useWebsiteLanguage,
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolTestimonial, SchoolWebsiteProps } from '@/types/school';
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import * as React from 'react';

export default function TenantWebsiteAbout(props: SchoolWebsiteProps) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage = theme.pages?.About;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <TenantWebsiteAboutContent {...props} />
            )}
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteAboutContent(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'About Us', 'हमारे बारे में')}
            title={translateWebsiteText(
                language,
                `Know ${school.short_name}`,
                `${school.short_name} को जानें`,
            )}
            intro={translateWebsiteText(
                language,
                `${school.name} combines campus identity, communication, and academic trust in one tenant-aware school website.`,
                `${school.name} एक ही टेनेंट-आधारित स्कूल वेबसाइट में अपनी पहचान, संवाद और शैक्षणिक भरोसा साथ लाता है।`,
            )}
        >
            <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr]">
                <Card
                    className="rounded-[32px] px-8 py-8 shadow-sm"
                    style={{ backgroundColor: school.theme.surface }}
                >
                    <div
                        className="text-sm font-semibold tracking-[0.22em] uppercase"
                        style={{ color: school.theme.primary }}
                    >
                        {translateWebsiteText(
                            language,
                            'School Overview',
                            'स्कूल परिचय',
                        )}
                    </div>
                    <h2
                        className="mt-4 text-3xl font-semibold tracking-tight"
                        style={{ color: school.theme.ink }}
                    >
                        {translateWebsiteText(
                            language,
                            'Built for students, teachers, and families.',
                            'छात्रों, शिक्षकों और परिवारों के लिए बनाया गया।',
                        )}
                    </h2>
                    <p className="mt-4 text-sm leading-7 text-slate-700">
                        {school.overview}
                    </p>
                    <div className="mt-6 space-y-3 text-sm text-slate-700">
                        <div>
                            <strong>
                                {translateWebsiteText(language, 'Board:', 'बोर्ड:')}
                            </strong>{' '}
                            {school.board}
                        </div>
                        <div>
                            <strong>
                                {translateWebsiteText(
                                    language,
                                    'Location:',
                                    'स्थान:',
                                )}
                            </strong>{' '}
                            {school.location}
                        </div>
                        <div>
                            <strong>
                                {translateWebsiteText(
                                    language,
                                    'Established:',
                                    'स्थापना:',
                                )}
                            </strong>{' '}
                            {school.established}
                        </div>
                        <div>
                            <strong>
                                {translateWebsiteText(
                                    language,
                                    'Principal:',
                                    'प्रधानाचार्य:',
                                )}
                            </strong>{' '}
                            {school.principal}
                        </div>
                    </div>
                </Card>

                <div className="grid gap-6">
                    {sections.highlights.map((item, index) => (
                        <Card
                            key={item}
                            className="rounded-[28px] px-6 py-6 shadow-sm"
                        >
                            <div
                                className="text-sm font-semibold tracking-[0.18em] uppercase"
                                style={{ color: school.theme.primary }}
                            >
                                {translateWebsiteText(
                                    language,
                                    `School Value ${index + 1}`,
                                    `स्कूल मूल्य ${index + 1}`,
                                )}
                            </div>
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {item}
                            </p>
                        </Card>
                    ))}
                </div>
            </div>

            <AboutStaffTestimonials
                school={school}
                testimonials={sections.staff_testimonials}
                language={language}
            />
        </TenantWebsiteLayout>
    );
}

function AboutStaffTestimonials({
    school,
    testimonials,
    language,
}: {
    school: SchoolWebsiteProps['school'];
    testimonials: SchoolTestimonial[];
    language: 'en' | 'hi';
}) {
    const items = React.useMemo(() => buildStaffTestimonials(testimonials), [testimonials]);
    const [activeIndex, setActiveIndex] = React.useState(0);

    React.useEffect(() => {
        if (items.length <= 1) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % items.length);
        }, 4200);

        return () => window.clearInterval(interval);
    }, [items.length]);

    const activeStaff = items[activeIndex];
    const orbitingStaff = items.filter((_, index) => index !== activeIndex);
    const fallbackDots = orbitingStaff.length === 0 ? 6 : 0;

    return (
        <section className="mt-8 overflow-hidden rounded-[36px]">
            <div
                className="relative overflow-hidden rounded-[36px] px-6 py-8 text-white sm:px-8 sm:py-10 lg:px-12"
                style={{
                    background: `radial-gradient(circle at 18% 20%, ${withAlpha(
                        school.theme.secondary,
                        0.28,
                    )}, transparent 28%), radial-gradient(circle at 82% 24%, ${withAlpha(
                        school.theme.accent,
                        0.18,
                    )}, transparent 24%), linear-gradient(135deg, #04170d 0%, ${withAlpha(
                        school.theme.ink,
                        0.98,
                    )} 100%)`,
                    boxShadow: `0 36px 90px -48px ${withAlpha(
                        school.theme.ink,
                        0.85,
                    )}`,
                }}
            >
                <div className="pointer-events-none absolute inset-0">
                    <div
                        className="absolute left-[10%] top-[12%] h-48 w-48 rounded-full blur-3xl"
                        style={{
                            background: `radial-gradient(circle, ${withAlpha(
                                school.theme.primary,
                                0.18,
                            )} 0%, transparent 72%)`,
                        }}
                    />
                    <div
                        className="absolute bottom-[8%] right-[12%] h-52 w-52 rounded-full blur-3xl"
                        style={{
                            background: `radial-gradient(circle, ${withAlpha(
                                school.theme.accent,
                                0.18,
                            )} 0%, transparent 72%)`,
                        }}
                    />
                </div>

                <div className="relative z-10 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.95fr)] lg:items-center">
                    <div className="flex justify-center lg:justify-start">
                        <div className="relative flex h-[34rem] w-full max-w-[38rem] items-center justify-center sm:h-[36rem]">
                            <div
                                className="absolute h-[17rem] w-[17rem] rounded-full border opacity-45 sm:h-[20rem] sm:w-[20rem]"
                                style={{
                                    borderColor: withAlpha('#ffffff', 0.14),
                                }}
                            />
                            <div
                                className="absolute h-[23rem] w-[23rem] rounded-full border opacity-35 sm:h-[26rem] sm:w-[26rem]"
                                style={{
                                    borderColor: withAlpha('#ffffff', 0.12),
                                    borderStyle: 'dashed',
                                }}
                            />
                            <div
                                className="absolute h-[29rem] w-[29rem] rounded-full border opacity-28 sm:h-[32rem] sm:w-[32rem]"
                                style={{
                                    borderColor: withAlpha('#ffffff', 0.1),
                                    borderStyle: 'dashed',
                                }}
                            />
                            <div
                                className="absolute h-[35rem] w-[35rem] rounded-full border opacity-22 sm:h-[38rem] sm:w-[38rem]"
                                style={{
                                    borderColor: withAlpha('#ffffff', 0.08),
                                    borderStyle: 'dashed',
                                }}
                            />

                            <div className="relative z-20 flex size-32 items-center justify-center overflow-hidden rounded-full border-4 border-white/10 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.85)] sm:size-40">
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                    }}
                                />
                                {activeStaff.photo_url ? (
                                    <img
                                        src={activeStaff.photo_url}
                                        alt={activeStaff.name}
                                        className="relative z-10 h-full w-full object-cover"
                                    />
                                ) : (
                                    <span className="relative z-10 text-3xl font-semibold text-white sm:text-4xl">
                                        {activeStaff.initials}
                                    </span>
                                )}
                            </div>

                            {orbitingStaff.map((staff, index) => {
                                const orbit = getOrbitLayout(
                                    index,
                                    orbitingStaff.length,
                                );

                                return (
                                    <div
                                        key={`${staff.name}-${index}`}
                                        className={`absolute inset-0 ${orbit.animationClass}`}
                                    >
                                        <div
                                            className="absolute left-1/2 top-1/2"
                                            style={{
                                                transform: `translate(-50%, -50%) rotate(${orbit.angle}deg) translateY(-${orbit.radiusRem}rem)`,
                                            }}
                                        >
                                            <div
                                                className={`flex ${orbit.sizeClass} items-center justify-center overflow-hidden rounded-full border-4 border-[#04170d] shadow-lg`}
                                                style={{
                                                    background: `linear-gradient(135deg, ${school.theme.accent}, ${school.theme.secondary})`,
                                                }}
                                            >
                                                {staff.photo_url ? (
                                                    <img
                                                        src={staff.photo_url}
                                                        alt={staff.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <span className="text-sm font-semibold text-white">
                                                        {staff.initials}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {Array.from({ length: fallbackDots }).map((_, index) => {
                                const angle = 60 + index * 92;

                                return (
                                    <div
                                        key={`dot-${index}`}
                                        className="absolute inset-0 animate-[spin_22s_linear_infinite]"
                                        style={{ transform: `rotate(${angle}deg)` }}
                                    >
                                        <span
                                            className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full"
                                            style={{
                                                transform: 'translateY(-13rem)',
                                                backgroundColor:
                                                    index % 2 === 0
                                                        ? school.theme.accent
                                                        : school.theme.secondary,
                                            }}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mx-auto w-full max-w-xl lg:max-w-none">
                        <div
                            className="text-sm font-semibold tracking-[0.22em] uppercase"
                            style={{ color: school.theme.accent }}
                        >
                            {translateWebsiteText(
                                language,
                                'Staff Testimonials',
                                'स्टाफ प्रशंसापत्र',
                            )}
                        </div>
                        <Quote className="mt-6 text-white/70" size={22} />
                        <p className="mt-5 text-xl leading-9 font-medium text-white sm:text-2xl">
                            {activeStaff.quote}
                        </p>
                        <div className="mt-8">
                            <div
                                className="text-base font-semibold"
                                style={{ color: school.theme.accent }}
                            >
                                {activeStaff.name}
                            </div>
                            <div className="mt-1 text-sm text-white/60">
                                {activeStaff.role}
                            </div>
                        </div>

                        {items.length > 1 ? (
                            <div className="mt-8 flex items-center gap-3">
                                <button
                                    type="button"
                                    aria-label="Previous staff testimonial"
                                    onClick={() =>
                                        setActiveIndex(
                                            (current) =>
                                                (current - 1 + items.length) %
                                                items.length,
                                        )
                                    }
                                    className="flex h-11 w-11 items-center justify-center rounded-full border text-white transition hover:-translate-x-0.5"
                                    style={{
                                        borderColor: withAlpha(
                                            school.theme.accent,
                                            0.42,
                                        ),
                                        backgroundColor: withAlpha(
                                            school.theme.accent,
                                            0.12,
                                        ),
                                    }}
                                >
                                    <ArrowLeft size={18} />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Next staff testimonial"
                                    onClick={() =>
                                        setActiveIndex(
                                            (current) =>
                                                (current + 1) % items.length,
                                        )
                                    }
                                    className="flex h-11 w-11 items-center justify-center rounded-full border text-white transition hover:translate-x-0.5"
                                    style={{
                                        borderColor: withAlpha(
                                            school.theme.accent,
                                            0.42,
                                        ),
                                        backgroundColor: withAlpha(
                                            school.theme.accent,
                                            0.12,
                                        ),
                                    }}
                                >
                                    <ArrowRight size={18} />
                                </button>
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </section>
    );
}

function buildStaffTestimonials(testimonials: SchoolTestimonial[]) {
    const fallback = [
        {
            name: 'School Staff',
            role: 'Faculty',
            quote: 'Our team is committed to student growth and a welcoming school experience.',
            photo_url: null,
        },
    ];

    return (testimonials.length > 0 ? testimonials : fallback).map((testimonial) => ({
        ...testimonial,
        initials: testimonial.name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join(''),
    }));
}

function getOrbitLayout(index: number, total: number) {
    const ringConfigs = [
        {
            radiusRem: 8.8,
            animationClass: 'animate-[spin_24s_linear_infinite]',
            sizeClass: 'h-12 w-12 sm:h-14 sm:w-14',
        },
        {
            radiusRem: 11.8,
            animationClass: 'animate-[spin_30s_linear_infinite_reverse]',
            sizeClass: 'h-12 w-12 sm:h-[3.25rem] sm:w-[3.25rem]',
        },
        {
            radiusRem: 14.8,
            animationClass: 'animate-[spin_36s_linear_infinite]',
            sizeClass: 'h-[2.75rem] w-[2.75rem] sm:h-14 sm:w-14',
        },
        {
            radiusRem: 17.8,
            animationClass: 'animate-[spin_42s_linear_infinite_reverse]',
            sizeClass: 'h-11 w-11 sm:h-[3.25rem] sm:w-[3.25rem]',
        },
    ] as const;

    const ringCounts = distributeAcrossRings(total, ringConfigs.length);
    let remainingIndex = index;
    let ringIndex = 0;

    while (
        ringIndex < ringCounts.length - 1 &&
        remainingIndex >= ringCounts[ringIndex]
    ) {
        remainingIndex -= ringCounts[ringIndex];
        ringIndex += 1;
    }

    const ring = ringConfigs[ringIndex];
    const itemsInRing = ringCounts[ringIndex];
    const angleOffset = ringIndex * 14;
    const angle =
        angleOffset + (360 / Math.max(itemsInRing, 1)) * remainingIndex;

    return {
        angle,
        animationClass: ring.animationClass,
        radiusRem: ring.radiusRem,
        sizeClass: ring.sizeClass,
    };
}

function distributeAcrossRings(total: number, ringCount: number) {
    const counts = Array.from({ length: ringCount }, () => 0);

    for (let index = 0; index < total; index += 1) {
        counts[index % ringCount] += 1;
    }

    return counts;
}

function withAlpha(color: string, alpha: number) {
    const normalized = color.trim();

    if (normalized.startsWith('#')) {
        const hex = normalized.slice(1);
        const value =
            hex.length === 3
                ? hex
                      .split('')
                      .map((char) => char + char)
                      .join('')
                : hex;

        if (value.length === 6) {
            const red = parseInt(value.slice(0, 2), 16);
            const green = parseInt(value.slice(2, 4), 16);
            const blue = parseInt(value.slice(4, 6), 16);

            return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
        }
    }

    return normalized;
}
