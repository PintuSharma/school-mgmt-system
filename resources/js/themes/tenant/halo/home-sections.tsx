import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Atom,
    Compass,
    Layers3,
    Minus,
    Plus,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    programDescription,
    programTitle,
    schoolHighlights,
    schoolPrincipal,
    schoolShortName,
    schoolSlogan,
} from '@/components/school/website-localized';
import type { TenantThemeHomeSectionsProps } from '../types';

const PROGRAM_ICONS = [Atom, Compass, Layers3, Sparkles];

function TiltCard({
    children,
    className = '',
}: {
    children: React.ReactNode;
    className?: string;
}) {
    const ref = React.useRef<HTMLDivElement>(null);

    const onMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        const el = ref.current;

        if (!el) {
            return;
        }

        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        el.style.transform = `perspective(1000px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateZ(6px)`;
    };

    const onMouseLeave = () => {
        if (ref.current) {
            ref.current.style.transform = '';
        }
    };

    return (
        <div
            ref={ref}
            onMouseMove={onMouseMove}
            onMouseLeave={onMouseLeave}
            data-halo-cursor="view"
            className={`transition-transform duration-300 ease-out will-change-transform ${className}`}
        >
            {children}
        </div>
    );
}

export default function HaloThemeHomeSections({
    school,
    sections,
    page,
    links,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const highlights = schoolHighlights(sections, language);
    const [openFaq, setOpenFaq] = React.useState(0);

    const academicsHref =
        page.nav.find((item) => item.key === 'Academics')?.href ?? links.login;
    const facilitiesHref =
        page.nav.find((item) => item.key === 'Facilities')?.href ?? links.login;
    const aboutHref =
        page.nav.find((item) => item.key === 'About Us')?.href ?? links.login;

    const showcaseCards = [
        {
            title: translateWebsiteText(
                language,
                'Interactive Science & Robotics',
                'इंटरैक्टिव विज्ञान एवं रोबोटिक्स',
            ),
            tag: translateWebsiteText(language, '3D Labs', 'प्रयोगशाला'),
            image: '/images/central-home/classroom-books.webp',
            href: facilitiesHref,
        },
        {
            title: translateWebsiteText(
                language,
                'Digital Library & Study Pods',
                'डिजिटल पुस्तकालय एवं अध्ययन कक्ष',
            ),
            tag: translateWebsiteText(language, 'Academics', 'शैक्षणिक'),
            image: '/images/central-home/library-study.webp',
            href: academicsHref,
        },
    ];

    const faqs = [
        {
            q: translateWebsiteText(
                language,
                'How does the digital admission process work?',
                'डिजिटल प्रवेश प्रक्रिया कैसे काम करती है?',
            ),
            a: translateWebsiteText(
                language,
                'Submit the online inquiry on the Admissions page to book an interactive campus tour and student assessment.',
                'प्रवेश पृष्ठ पर ऑनलाइन आवेदन सबमिट करें और परिसर भ्रमण व मूल्यांकन का समय निर्धारित करें।',
            ),
        },
        {
            q: translateWebsiteText(
                language,
                'What smart-campus tools do parents receive?',
                'अभिभावकों को कौन-सी स्मार्ट-कैंपस सुविधाएं मिलती हैं?',
            ),
            a: translateWebsiteText(
                language,
                'Parents get instant portal access to attendance, timetables, circulars, fee receipts, and exam reports.',
                'अभिभावकों को उपस्थिति, समय-सारणी, सूचनाएं, शुल्क रसीद और परीक्षा रिपोर्ट का तुरंत एक्सेस मिलता है।',
            ),
        },
    ];

    return (
        <div className="space-y-20">
            {/* 1. 3D Tilt Campus Showcase */}
            <section>
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                    <div>
                        <div className="flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-[var(--halo-lime-text)] uppercase">
                            <span className="h-px w-5 bg-[#c8ff29]" />
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'CAMPUS SHOWREEL',
                                    'परिसर झलक',
                                )}
                            </span>
                        </div>
                        <h2 className="halo-display mt-3 text-3xl font-bold text-[var(--halo-ink)] sm:text-4xl">
                            {translateWebsiteText(
                                language,
                                'Spaces engineered for discovery',
                                'खोज और नवाचार के लिए निर्मित कक्ष',
                            )}
                        </h2>
                    </div>
                    <Link
                        href={facilitiesHref}
                        data-halo-magnetic=""
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--halo-ink)] hover:border-[#c8ff29]"
                    >
                        <span>
                            {translateWebsiteText(
                                language,
                                'All facilities',
                                'सभी सुविधाएं',
                            )}
                        </span>
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-2">
                    {showcaseCards.map((card) => (
                        <TiltCard key={card.title}>
                            <Link
                                href={card.href}
                                className="halo-glass-card group relative block overflow-hidden rounded-[28px]"
                            >
                                <div className="aspect-[16/10] overflow-hidden">
                                    <img
                                        src={card.image}
                                        alt={card.title}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                </div>
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/30 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                                    <div>
                                        <span className="text-[11px] font-bold tracking-[0.16em] text-[#c8ff29] uppercase">
                                            {card.tag}
                                        </span>
                                        <h3 className="halo-display mt-1 text-xl font-bold text-white sm:text-2xl">
                                            {card.title}
                                        </h3>
                                    </div>
                                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#c8ff29] text-[#101114]">
                                        <ArrowUpRight className="size-5" />
                                    </span>
                                </div>
                            </Link>
                        </TiltCard>
                    ))}
                </div>
            </section>

            {/* 2. Academic Wings Grid */}
            {sections.programs.length > 0 ? (
                <section>
                    <div className="flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-[var(--halo-lime-text)] uppercase">
                        <span className="h-px w-5 bg-[#c8ff29]" />
                        <span>
                            {translateWebsiteText(
                                language,
                                'ACADEMIC ARCHITECTURE',
                                'शैक्षणिक संरचना',
                            )}
                        </span>
                    </div>
                    <h2 className="halo-display mt-3 text-3xl font-bold text-[var(--halo-ink)] sm:text-4xl">
                        {translateWebsiteText(
                            language,
                            'Structured tracks from foundation to board excellence',
                            'प्रारंभिक शिक्षा से बोर्ड उत्कृष्टता तक',
                        )}
                    </h2>

                    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {sections.programs.slice(0, 4).map((program, idx) => {
                            const Icon =
                                PROGRAM_ICONS[idx % PROGRAM_ICONS.length];

                            return (
                                <Link
                                    key={program.title_en}
                                    href={academicsHref}
                                    data-halo-cursor="view"
                                    className="halo-glass-card group flex flex-col justify-between rounded-3xl p-6 transition hover:border-[#c8ff29]/55"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#c8ff29] text-[#101114]">
                                            <Icon className="size-5" />
                                        </span>
                                        <span className="text-xs font-bold tracking-[0.16em] text-[var(--halo-muted)]">
                                            0{idx + 1}
                                        </span>
                                    </div>
                                    <div className="mt-8">
                                        <h3 className="halo-display text-lg font-bold text-[var(--halo-ink)]">
                                            {programTitle(program, language)}
                                        </h3>
                                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--halo-muted)]">
                                            {programDescription(
                                                program,
                                                language,
                                            )}
                                        </p>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            ) : null}

            {/* 3. Leadership & Highlights Split */}
            <section className="halo-glass-card grid items-center gap-10 rounded-[32px] p-6 sm:p-10 lg:grid-cols-2">
                <div className="space-y-5">
                    <div className="flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-[var(--halo-lime-text)] uppercase">
                        <span className="h-px w-5 bg-[#c8ff29]" />
                        <span>
                            {translateWebsiteText(
                                language,
                                'ATELIER LEADERSHIP',
                                'विद्यालय नेतृत्व',
                            )}
                        </span>
                    </div>
                    <h2 className="halo-display text-3xl font-bold text-[var(--halo-ink)] sm:text-4xl">
                        {translateWebsiteText(
                            language,
                            `Led by ${schoolPrincipal(school, language)}`,
                            `${schoolPrincipal(school, language)} के नेतृत्व में`,
                        )}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--halo-muted)] sm:text-base">
                        {schoolSlogan(school, language) ||
                            translateWebsiteText(
                                language,
                                `${schoolShortName(school, language)} combines academic rigor, creative problem-solving, and attentive mentorship.`,
                                `${schoolShortName(school, language)} शैक्षणिक उत्कृष्टता, रचनात्मक सोच और व्यक्तिगत मार्गदर्शन का संगम है।`,
                            )}
                    </p>
                    <ul className="space-y-2.5">
                        {highlights.slice(0, 3).map((item) => (
                            <li
                                key={item}
                                className="flex items-center gap-3 text-sm text-[var(--halo-ink)]"
                            >
                                <span className="size-2 rounded-full bg-[#c8ff29]" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="pt-2">
                        <Link
                            href={aboutHref}
                            data-halo-magnetic=""
                            className="inline-flex items-center gap-2 rounded-full bg-[var(--halo-btn-bg)] px-6 py-3 text-sm font-semibold text-[var(--halo-btn-text)] transition hover:bg-[var(--halo-btn-hover)]"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'About our school',
                                    'हमारे विद्यालय के बारे में',
                                )}
                            </span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>

                <TiltCard>
                    <div className="overflow-hidden rounded-2xl border border-[var(--halo-border)]">
                        <img
                            src="/images/themes/sunrise/campus-hero.webp"
                            alt={school.name}
                            className="aspect-[4/3] w-full object-cover"
                        />
                    </div>
                </TiltCard>
            </section>

            {/* 4. Accessible FAQ Accordion */}
            <section className="mx-auto max-w-3xl">
                <h2 className="halo-display text-center text-3xl font-bold text-[var(--halo-ink)]">
                    {translateWebsiteText(
                        language,
                        'Frequently Asked Questions',
                        'सामान्य प्रश्न',
                    )}
                </h2>
                <div className="mt-7 space-y-3">
                    {faqs.map((item, idx) => {
                        const isOpen = openFaq === idx;

                        return (
                            <div
                                key={item.q}
                                className="halo-glass-card rounded-2xl px-6 py-4"
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        setOpenFaq(isOpen ? -1 : idx)
                                    }
                                    className="flex w-full items-center justify-between gap-4 text-left"
                                >
                                    <span className="text-base font-semibold text-[var(--halo-ink)]">
                                        {item.q}
                                    </span>
                                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--halo-border)] text-[var(--halo-lime-text)]">
                                        {isOpen ? (
                                            <Minus className="size-4" />
                                        ) : (
                                            <Plus className="size-4" />
                                        )}
                                    </span>
                                </button>
                                {isOpen ? (
                                    <p className="mt-3 text-sm leading-relaxed text-[var(--halo-muted)]">
                                        {item.a}
                                    </p>
                                ) : null}
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
