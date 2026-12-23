import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Building2,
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
    schoolLocation,
    schoolPrincipal,
    schoolShortName,
    schoolSlogan,
} from '@/components/school/website-localized';
import type { TenantThemeHomeSectionsProps } from '../types';

const PROGRAM_ICONS = [BookOpen, Compass, Layers3, Building2];

export default function NovaThemeHomeSections({
    school,
    sections,
    page,
    links,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const highlights = schoolHighlights(sections, language);
    const [openFaq, setOpenFaq] = React.useState<number>(0);

    const academicsHref =
        page.nav.find((item) => item.key === 'Academics')?.href ?? links.login;
    const facilitiesHref =
        page.nav.find((item) => item.key === 'Facilities')?.href ?? links.login;
    const aboutHref =
        page.nav.find((item) => item.key === 'About Us')?.href ?? links.login;

    const featuredCards = [
        {
            title: translateWebsiteText(
                language,
                'Smart Classrooms & STEM Labs',
                'स्मार्ट कक्षाएं एवं विज्ञान प्रयोगशालाएं',
            ),
            tag: translateWebsiteText(language, 'Campus', 'परिसर'),
            image: '/images/central-home/classroom-books.webp',
            href: facilitiesHref,
        },
        {
            title: translateWebsiteText(
                language,
                'Library & Guided Study',
                'पुस्तकालय एवं मार्गदर्शन अध्ययन',
            ),
            tag: translateWebsiteText(language, 'Academics', 'शैक्षणिक'),
            image: '/images/central-home/library-study.webp',
            href: academicsHref,
        },
    ];

    const faqItems = [
        {
            q: translateWebsiteText(
                language,
                'How can parents apply for admission online?',
                'अभिभावक ऑनलाइन प्रवेश हेतु आवेदन कैसे कर सकते हैं?',
            ),
            a: translateWebsiteText(
                language,
                'Visit the Admissions page to submit your child’s details, select the target grade, and schedule a campus interaction.',
                'प्रवेश पृष्ठ पर जाकर विद्यार्थी का विवरण भरें, कक्षा चुनें और परिसर भेंट का समय निर्धारित करें।',
            ),
        },
        {
            q: translateWebsiteText(
                language,
                'Which board curriculum does the school follow?',
                'विद्यालय किस बोर्ड के पाठ्यक्रम का पालन करता है?',
            ),
            a: translateWebsiteText(
                language,
                `Our academic framework follows ${school.board || 'CBSE'} guidelines with structured assessments and practical lab work.`,
                `हमारा शैक्षणिक ढांचा ${school.board || 'CBSE'} दिशानिर्देशों के अनुरूप नियमित मूल्यांकन और प्रायोगिक शिक्षा पर आधारित है।`,
            ),
        },
        {
            q: translateWebsiteText(
                language,
                'How do parents track attendance, notices, and results?',
                'अभिभावक उपस्थिति, सूचनाएं और परिणाम कैसे देख सकते हैं?',
            ),
            a: translateWebsiteText(
                language,
                'Every enrolled family receives portal access for real-time circulars, timetables, fee receipts, and report cards.',
                'प्रत्येक परिवार को पोर्टल लॉगिन मिलता है जिससे समय-सारणी, सूचनाएं और परिणाम तुरंत देखे जा सकते हैं।',
            ),
        },
    ];

    return (
        <div className="space-y-20 sm:space-y-24">
            {/* 1. Selected Campus Highlights (2-Column Photo Cards) */}
            <section className="rounded-t-[28px] bg-[#fffdf9] pt-4">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div>
                        <div className="nova-eyebrow">
                            {translateWebsiteText(
                                language,
                                'CAMPUS HIGHLIGHTS',
                                'परिसर की विशेषताएं',
                            )}
                        </div>
                        <h2 className="nova-display mt-3 text-3xl font-bold text-[#161616] sm:text-4xl">
                            {translateWebsiteText(
                                language,
                                'Spaces designed for curiosity',
                                'जिज्ञासा को प्रेरित करने वाले कक्ष',
                            )}
                        </h2>
                    </div>
                    <div className="max-w-md space-y-2">
                        <p className="text-sm leading-relaxed text-[#68635d]">
                            {translateWebsiteText(
                                language,
                                'Explore modern learning environments, quiet reading rooms, and dedicated mentorship.',
                                'आधुनिक शिक्षण वातावरण, शांत अध्ययन कक्ष और समर्पित मार्गदर्शन का अनुभव करें।',
                            )}
                        </p>
                        <Link
                            href={facilitiesHref}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#161616] underline decoration-[#b98b6e] underline-offset-4"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Explore facilities',
                                    'सुविधाएं देखें',
                                )}
                            </span>
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-2">
                    {featuredCards.map((card) => (
                        <Link
                            key={card.title}
                            href={card.href}
                            className="group relative block overflow-hidden rounded-3xl border border-[#161616]/10 bg-[#f4f0e9]"
                        >
                            <div className="aspect-[16/10] overflow-hidden">
                                <img
                                    src={card.image}
                                    alt={card.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </div>
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161616]/85 via-[#161616]/20 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                                <div>
                                    <span className="text-[11px] font-bold tracking-[0.16em] text-[#ead9cc] uppercase">
                                        {card.tag}
                                    </span>
                                    <h3 className="nova-display mt-1 text-xl font-bold text-[#fffdf9] sm:text-2xl">
                                        {card.title}
                                    </h3>
                                </div>
                                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#b98b6e] text-[#fffdf9] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                                    <ArrowUpRight className="size-5" />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* 2. Numbered Academic Programs Grid (01 - 04) */}
            {sections.programs.length > 0 ? (
                <section>
                    <div className="grid gap-6 border-b border-[#161616]/10 pb-8 lg:grid-cols-[1fr_1.1fr_auto] lg:items-end">
                        <div>
                            <div className="nova-eyebrow">
                                {translateWebsiteText(
                                    language,
                                    'ACADEMIC WINGS',
                                    'शैक्षणिक संकाय',
                                )}
                            </div>
                            <h2 className="nova-display mt-3 text-3xl font-bold text-[#161616] sm:text-4xl">
                                {translateWebsiteText(
                                    language,
                                    'Structured learning at every stage',
                                    'हर स्तर पर सुव्यवस्थित शिक्षा',
                                )}
                            </h2>
                        </div>
                        <p className="text-sm leading-relaxed text-[#68635d]">
                            {translateWebsiteText(
                                language,
                                'From foundational literacy to senior secondary board mastery, each stage is thoughtfully guided.',
                                'प्रारंभिक ज्ञान से लेकर उच्च माध्यमिक बोर्ड तैयारी तक प्रत्येक चरण सुविचारित है।',
                            )}
                        </p>
                        <Link
                            href={academicsHref}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#161616] hover:text-[#b98b6e]"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Explore our programs',
                                    'कार्यक्रम देखें',
                                )}
                            </span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {sections.programs.slice(0, 4).map((program, idx) => {
                            const Icon =
                                PROGRAM_ICONS[idx % PROGRAM_ICONS.length];

                            return (
                                <Link
                                    key={program.title_en}
                                    href={academicsHref}
                                    className="nova-service-card group flex flex-col justify-between p-6"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex size-10 items-center justify-center rounded-full border border-[#161616]/12 text-[#161616]">
                                            <Icon className="size-4" />
                                        </span>
                                        <span className="inline-flex size-9 items-center justify-center rounded-full border border-[#161616]/10 text-[#68635d] transition-colors group-hover:border-[#b98b6e] group-hover:bg-[#b98b6e] group-hover:text-[#fffdf9]">
                                            <ArrowUpRight className="size-4" />
                                        </span>
                                    </div>

                                    <div className="mt-8">
                                        <div className="text-xs font-bold tracking-[0.14em] text-[#b98b6e]">
                                            {String(idx + 1).padStart(2, '0')}.
                                        </div>
                                        <h3 className="nova-display mt-2 text-lg font-bold text-[#161616]">
                                            {programTitle(program, language)}
                                        </h3>
                                        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#68635d]">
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

            {/* 3. Reversed 50/50 About Us & Leadership Split */}
            <section className="grid items-center gap-10 rounded-3xl border border-[#161616]/10 bg-[#f7f3ed] p-6 sm:p-10 lg:grid-cols-2 lg:gap-12">
                <div className="overflow-hidden rounded-2xl border border-[#161616]/10 bg-[#fffdf9]">
                    <img
                        src="/images/themes/sunrise/campus-hero.webp"
                        alt={school.name}
                        className="aspect-[4/3] w-full object-cover"
                    />
                </div>

                <div className="space-y-5">
                    <div className="nova-eyebrow">
                        {translateWebsiteText(
                            language,
                            'ABOUT OUR SCHOOL',
                            'विद्यालय परिचय',
                        )}
                    </div>
                    <h2 className="nova-display text-3xl font-bold text-[#161616] sm:text-4xl">
                        {translateWebsiteText(
                            language,
                            `Guided by ${schoolPrincipal(school, language)}`,
                            `${schoolPrincipal(school, language)} के मार्गदर्शन में`,
                        )}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#68635d] sm:text-base">
                        {schoolSlogan(school, language) ||
                            translateWebsiteText(
                                language,
                                `${schoolShortName(school, language)} in ${schoolLocation(school, language) || 'our campus'} nurtures confident, disciplined, and curious learners.`,
                                `${schoolShortName(school, language)} विद्यार्थियों में आत्मविश्वास, अनुशासन और जिज्ञासा का विकास करता है।`,
                            )}
                    </p>

                    <div className="flex items-center gap-3 pt-1">
                        <div className="flex -space-x-2">
                            {['P', 'A', 'S'].map((letter) => (
                                <span
                                    key={letter}
                                    className="inline-flex size-9 items-center justify-center rounded-full border-2 border-[#f7f3ed] bg-[#161616] text-xs font-bold text-[#fffdf9]"
                                >
                                    {letter}
                                </span>
                            ))}
                        </div>
                        <span className="text-xs font-semibold text-[#161616]">
                            {translateWebsiteText(
                                language,
                                'Dedicated educators & mentors',
                                'समर्पित शिक्षक एवं मार्गदर्शक',
                            )}
                        </span>
                    </div>

                    <ul className="space-y-2.5 pt-1">
                        {(highlights.length > 0
                            ? highlights.slice(0, 3)
                            : [
                                  translateWebsiteText(
                                      language,
                                      'Small-group attention & concept clarity',
                                      'व्यक्तिगत ध्यान एवं स्पष्ट अवधारणा',
                                  ),
                                  translateWebsiteText(
                                      language,
                                      'Transparent digital parent updates',
                                      'पारदर्शी डिजिटल अभिभावक संवाद',
                                  ),
                                  translateWebsiteText(
                                      language,
                                      'Balanced academics, sports & arts',
                                      'शिक्षा, खेल और कला का संतुलन',
                                  ),
                              ]
                        ).map((item) => (
                            <li
                                key={item}
                                className="flex items-center gap-3 text-sm font-medium text-[#161616]"
                            >
                                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#b98b6e] text-[#fffdf9]">
                                    <ArrowRight className="size-3.5" />
                                </span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="pt-2">
                        <Link href={aboutHref} className="nova-btn-dark">
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Meet our school',
                                    'विद्यालय के बारे में जानें',
                                )}
                            </span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* 4. Centered FAQ Accordion */}
            <section className="mx-auto max-w-3xl">
                <div className="text-center">
                    <div className="nova-eyebrow flex items-center justify-center gap-2">
                        <Sparkles className="size-3.5" />
                        <span>
                            {translateWebsiteText(
                                language,
                                'FREQUENTLY ASKED',
                                'सामान्य प्रश्न',
                            )}
                        </span>
                    </div>
                    <h2 className="nova-display mt-3 text-3xl font-bold text-[#161616] sm:text-4xl">
                        {translateWebsiteText(
                            language,
                            'Answers for parents & students',
                            'अभिभावकों और विद्यार्थियों के प्रश्न',
                        )}
                    </h2>
                </div>

                <div className="mt-8 space-y-3.5">
                    {faqItems.map((item, idx) => {
                        const isOpen = openFaq === idx;

                        return (
                            <div
                                key={item.q}
                                className="rounded-3xl border border-[#161616]/12 bg-[#fffdf9] px-6 py-5 transition-colors hover:border-[#b98b6e]/55"
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        setOpenFaq(isOpen ? -1 : idx)
                                    }
                                    className="flex w-full items-center justify-between gap-4 text-left"
                                >
                                    <span className="text-base font-semibold text-[#161616]">
                                        {item.q}
                                    </span>
                                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-[#161616]/15 text-[#161616]">
                                        {isOpen ? (
                                            <Minus className="size-4" />
                                        ) : (
                                            <Plus className="size-4" />
                                        )}
                                    </span>
                                </button>
                                {isOpen ? (
                                    <p className="mt-3 text-sm leading-relaxed text-[#68635d]">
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
