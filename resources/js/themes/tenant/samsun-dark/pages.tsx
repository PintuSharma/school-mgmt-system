import { Link, useForm } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BookOpen,
    Building2,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Eye,
    Heart,
    Loader2,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Quote,
} from 'lucide-react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    facilityShortDescription,
    facilityTitle,
    programDescription,
    programTitle,
    schoolAdmissionNote,
    schoolBoard,
    schoolHighlights,
    schoolLocation,
    schoolName,
    schoolOverview,
    schoolPrincipal,
    schoolSlogan,
    stepDescription,
    stepTitle,
} from '@/components/school/website-localized';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { SchoolGalleryEvent, SchoolWebsiteProps } from '@/types/school';
import academicsClassroomImg from '../ocean/assets/images/academics-classroom.jpg';
import campusHeroImg from '../ocean/assets/images/campus-hero.jpg';
import libraryStudyImg from '../ocean/assets/images/library-study.jpg';
import type { TenantThemePages } from '../types';

function About(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();
    const highlights = schoolHighlights(sections, language);

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(
                language,
                'Heritage & Identity',
                'परिचय और विरासत',
            )}
            title={schoolName(school, language)}
            intro={schoolSlogan(school, language)}
        >
            <div className="space-y-10">
                {/* Filter / Results Count Row matching Samsung Screenshot */}
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3 text-xs text-zinc-600">
                    <div className="flex items-center gap-3">
                        <span className="font-bold text-black">
                            {translateWebsiteText(
                                language,
                                'Overview',
                                'परिचय',
                            )}
                        </span>
                        <span>|</span>
                        <span>
                            {highlights.length + 3}{' '}
                            {translateWebsiteText(
                                language,
                                'Highlights',
                                'मुख्य बिंदु',
                            )}
                        </span>
                    </div>
                    <span className="font-semibold text-black">
                        {schoolBoard(school, language)}
                    </span>
                </div>

                {/* Main Grid: Light #f7f7f7 Overview + Black Spotlight Card */}
                <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="rounded-2xl bg-[#f7f7f7] p-6 sm:p-8 lg:p-10">
                        <div className="text-xs font-bold tracking-[0.18em] text-[#0070f3] uppercase">
                            {translateWebsiteText(
                                language,
                                'School Overview',
                                'विद्यालय परिचय',
                            )}
                        </div>
                        <p className="sd-body mt-4 text-zinc-700">
                            {schoolOverview(school, language)}
                        </p>

                        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-zinc-200 pt-6 sm:grid-cols-4">
                            {[
                                {
                                    k: translateWebsiteText(
                                        language,
                                        'Board',
                                        'बोर्ड',
                                    ),
                                    v: schoolBoard(school, language),
                                },
                                {
                                    k: translateWebsiteText(
                                        language,
                                        'Est.',
                                        'स्थापना',
                                    ),
                                    v: school.established,
                                },
                                {
                                    k: translateWebsiteText(
                                        language,
                                        'Principal',
                                        'प्रधानाचार्य',
                                    ),
                                    v: schoolPrincipal(school, language),
                                },
                                {
                                    k: translateWebsiteText(
                                        language,
                                        'Campus',
                                        'स्थान',
                                    ),
                                    v: schoolLocation(school, language),
                                },
                            ].map((item) => (
                                <div
                                    key={item.k}
                                    className="rounded-xl bg-white p-3.5 shadow-2xs"
                                >
                                    <div className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                                        {item.k}
                                    </div>
                                    <div className="mt-1 text-sm font-bold text-black">
                                        {item.v}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Samsung Dark Spotlight Card ("Galaxy Book6 Series" style) */}
                    <div
                        className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-black p-7 text-white sm:p-8"
                        style={{
                            background:
                                'radial-gradient(circle at 80% 90%, rgba(33, 137, 255, 0.28), transparent 55%), #000000',
                        }}
                    >
                        <div>
                            <h2 className="sd-card-title text-white">
                                {translateWebsiteText(
                                    language,
                                    'Core Values',
                                    'मुख्य मूल्य',
                                )}
                            </h2>
                            <div className="mt-5 space-y-3.5">
                                {highlights.map((item, idx) => (
                                    <div
                                        key={item}
                                        className="flex items-start gap-3 border-b border-white/10 pb-3 last:border-b-0 last:pb-0"
                                    >
                                        <span className="text-xs font-extrabold text-[#2189ff] tabular-nums">
                                            0{idx + 1}
                                        </span>
                                        <p className="text-sm leading-relaxed text-zinc-300">
                                            {item}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <Link
                            href="/academics"
                            className="mt-6 inline-flex w-fit border-b border-white pb-0.5 text-xs font-bold text-white no-underline transition hover:opacity-75"
                        >
                            {translateWebsiteText(
                                language,
                                'Learn more',
                                'अधिक जानें',
                            )}
                        </Link>
                    </div>
                </div>

                {/* Campus Photo + 3 Pillars (#f7f7f7 cards) */}
                <div className="grid items-center gap-6 rounded-2xl bg-[#f7f7f7] p-6 sm:p-8 lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="overflow-hidden rounded-xl bg-white">
                        <img
                            src={campusHeroImg}
                            alt={schoolName(school, language)}
                            className="aspect-[16/10] w-full object-cover"
                        />
                    </div>
                    <div className="grid gap-4">
                        {[
                            {
                                title: translateWebsiteText(
                                    language,
                                    'Academic Discipline',
                                    'शैक्षणिक अनुशासन',
                                ),
                                body: translateWebsiteText(
                                    language,
                                    'Structured daily timetables, concept-first instruction, and regular parent feedback.',
                                    'व्यवस्थित दैनिक समय-सारिणी, संकल्पनात्मक शिक्षण और नियमित अभिभावक संवाद।',
                                ),
                            },
                            {
                                title: translateWebsiteText(
                                    language,
                                    'Holistic Development',
                                    'सर्वांगीण विकास',
                                ),
                                body: translateWebsiteText(
                                    language,
                                    'Equal focus on sports, cultural clubs, science exhibitions, and leadership.',
                                    'खेल, सांस्कृतिक क्लब, विज्ञान प्रदर्शनी और नेतृत्व कौशल पर समान ध्यान।',
                                ),
                            },
                            {
                                title: translateWebsiteText(
                                    language,
                                    'Safe & Inclusive Campus',
                                    'सुरक्षित और समावेशी परिसर',
                                ),
                                body: translateWebsiteText(
                                    language,
                                    'Verified staff, disciplined campus environment, and transparent communication.',
                                    'सत्यापित शिक्षक, अनुशासित परिसर वातावरण और पारदर्शी सूचना प्रणाली।',
                                ),
                            },
                        ].map((pillar) => (
                            <div
                                key={pillar.title}
                                className="flex items-start gap-3.5 rounded-xl bg-white p-5 shadow-2xs"
                            >
                                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f7f7f7] text-[#1428a0]">
                                    <Award className="size-5" />
                                </span>
                                <div>
                                    <div className="text-base font-bold text-black">
                                        {pillar.title}
                                    </div>
                                    <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                                        {pillar.body}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {sections.staff_testimonials.length > 0 && (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {sections.staff_testimonials.slice(0, 3).map((item) => (
                            <div
                                key={item.name}
                                className="flex flex-col justify-between rounded-2xl bg-[#f7f7f7] p-7 transition hover:bg-[#efefef]"
                            >
                                <div>
                                    <Quote className="size-5 text-[#1428a0]" />
                                    <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                                        {language === 'hi' && item.quote_hi
                                            ? item.quote_hi
                                            : item.quote}
                                    </p>
                                </div>
                                <div className="mt-5 border-t border-zinc-200 pt-4">
                                    <div className="font-bold text-black">
                                        {item.name}
                                    </div>
                                    <div className="mt-0.5 text-xs font-semibold text-[#1428a0]">
                                        {language === 'hi' && item.role_hi
                                            ? item.role_hi
                                            : item.role}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </TenantWebsiteLayout>
    );
}

function Academics(props: SchoolWebsiteProps) {
    const { sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Academics', 'शैक्षणिक')}
            title={translateWebsiteText(
                language,
                'Academic Structure & Programs',
                'शैक्षणिक संरचना और कार्यक्रम',
            )}
            intro={translateWebsiteText(
                language,
                'Balanced learning stages built for conceptual clarity and board excellence.',
                'संकल्पनात्मक स्पष्टता और बोर्ड उत्कृष्टता के लिए संतुलित शिक्षण स्तर।',
            )}
        >
            <div className="space-y-10">
                <div className="grid items-center gap-8 rounded-2xl bg-[#f7f7f7] p-6 sm:p-8 lg:grid-cols-[1.05fr_0.95fr]">
                    <div>
                        <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1 text-xs font-bold tracking-wider text-[#1428a0] uppercase shadow-2xs">
                            {translateWebsiteText(
                                language,
                                'Pedagogy & Assessment',
                                'शिक्षण पद्धति और मूल्यांकन',
                            )}
                        </span>
                        <h2 className="sd-section-title mt-4 text-black">
                            {translateWebsiteText(
                                language,
                                'Concept-first classrooms with continuous board readiness',
                                'संकल्पनात्मक कक्षाएं और निरंतर बोर्ड परीक्षा तैयारी',
                            )}
                        </h2>
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {[
                                translateWebsiteText(
                                    language,
                                    'Weekly planning & doubt-clearing sessions',
                                    'साप्ताहिक योजना और शंका-समाधान सत्र',
                                ),
                                translateWebsiteText(
                                    language,
                                    'Practical science & computer lab hours',
                                    'प्रायोगिक विज्ञान और कंप्यूटर लैब अभ्यास',
                                ),
                                translateWebsiteText(
                                    language,
                                    'Previous-year paper & mock test practice',
                                    'पिछले वर्षों के प्रश्नपत्र और मॉक टेस्ट अभ्यास',
                                ),
                                translateWebsiteText(
                                    language,
                                    'Bilingual academic support (EN / हिंदी)',
                                    'द्विभाषी शैक्षणिक सहायता (EN / हिंदी)',
                                ),
                            ].map((point) => (
                                <div
                                    key={point}
                                    className="flex items-start gap-2.5 rounded-xl bg-white p-3.5 text-sm text-zinc-700 shadow-2xs"
                                >
                                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#0070f3]" />
                                    <span>{point}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="overflow-hidden rounded-xl bg-white">
                        <img
                            src={academicsClassroomImg}
                            alt={translateWebsiteText(
                                language,
                                'Smart classroom and science instruction',
                                'स्मार्ट कक्षा और विज्ञान शिक्षण',
                            )}
                            className="aspect-[16/10] w-full object-cover"
                        />
                    </div>
                </div>

                {/* 4-Column Grid matching Screenshot: 3 Program Cards + 1 Black Spotlight Card */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {sections.programs.map((program) => (
                        <div
                            key={program.title_en}
                            className="flex flex-col justify-between rounded-2xl bg-[#f7f7f7] p-7 transition hover:-translate-y-1 hover:bg-[#efefef]"
                        >
                            <div>
                                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-white text-[#1428a0] shadow-2xs">
                                    <BookOpen className="size-5" />
                                </span>
                                <h3 className="sd-card-title mt-4 text-black">
                                    {programTitle(program, language)}
                                </h3>
                                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                                    {programDescription(program, language)}
                                </p>
                            </div>
                        </div>
                    ))}

                    <div
                        className="flex flex-col justify-between rounded-2xl bg-black p-7 text-white"
                        style={{
                            background:
                                'radial-gradient(circle at 80% 90%, rgba(33, 137, 255, 0.28), transparent 55%), #000000',
                        }}
                    >
                        <div>
                            <h3 className="sd-card-title text-white">
                                {translateWebsiteText(
                                    language,
                                    'Board Exam Excellence',
                                    'बोर्ड परीक्षा उत्कृष्टता',
                                )}
                            </h3>
                            <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                                {translateWebsiteText(
                                    language,
                                    'Explore our verified board results and previous-year question papers.',
                                    'हमारे बोर्ड परिणाम और पिछले वर्षों के प्रश्नपत्र देखें।',
                                )}
                            </p>
                        </div>
                        <Link
                            href="/admissions"
                            className="mt-6 inline-flex w-fit border-b border-white pb-0.5 text-xs font-bold text-white no-underline transition hover:opacity-75"
                        >
                            {translateWebsiteText(
                                language,
                                'Learn more',
                                'अधिक जानें',
                            )}
                        </Link>
                    </div>
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}

function Admissions(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Admissions', 'प्रवेश')}
            title={translateWebsiteText(
                language,
                'Admissions & Enrollment Guide',
                'प्रवेश एवं नामांकन मार्गदर्शन',
            )}
            intro={schoolAdmissionNote(school, language)}
        >
            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
                <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl bg-[#f7f7f7]">
                    {sections.admission_steps.map((step, idx) => (
                        <div
                            key={step.title_en}
                            className="grid gap-4 p-7 sm:grid-cols-[80px_1fr] sm:items-center"
                        >
                            <div className="sd-display text-3xl font-extrabold text-[#1428a0]">
                                0{idx + 1}
                            </div>
                            <div>
                                <h3 className="sd-card-title text-black">
                                    {stepTitle(step, language) || step.title}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                                    {stepDescription(step, language) ||
                                        step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="overflow-hidden rounded-2xl bg-[#f7f7f7]">
                    <img
                        src={campusHeroImg}
                        alt={translateWebsiteText(
                            language,
                            'Campus admissions desk',
                            'कैंपस प्रवेश कार्यालय',
                        )}
                        className="aspect-[16/9] w-full object-cover"
                    />
                    <div className="p-6">
                        <h3 className="sd-card-title text-black">
                            {translateWebsiteText(
                                language,
                                'Required Documents Checklist',
                                'आवश्यक दस्तावेज़ सूची',
                            )}
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm text-zinc-700">
                            {[
                                translateWebsiteText(
                                    language,
                                    'Birth Certificate & Aadhaar / ID Proof',
                                    'जन्म प्रमाण पत्र एवं आधार / पहचान पत्र',
                                ),
                                translateWebsiteText(
                                    language,
                                    'Original Transfer Certificate (TC)',
                                    'मूल स्थानांतरण प्रमाण पत्र (TC)',
                                ),
                                translateWebsiteText(
                                    language,
                                    'Previous Class Report Card / Marksheet',
                                    'पिछली कक्षा की अंकतालिका',
                                ),
                                translateWebsiteText(
                                    language,
                                    '4 Passport-Size Student Photographs',
                                    'छात्र के 4 पासपोर्ट साइज फोटो',
                                ),
                            ].map((doc) => (
                                <li
                                    key={doc}
                                    className="flex items-start gap-2.5"
                                >
                                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#0070f3]" />
                                    <span>{doc}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}

function Facilities(props: SchoolWebsiteProps) {
    const { sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(
                language,
                'Campus Spaces',
                'कैंपस सुविधाएं',
            )}
            title={translateWebsiteText(
                language,
                'Infrastructure & Facilities',
                'बुनियादी ढांचा और सुविधाएं',
            )}
            intro={translateWebsiteText(
                language,
                'Well-equipped laboratories, libraries, and safe student zones.',
                'सुसज्जित प्रयोगशालाएं, पुस्तकालय और सुरक्षित छात्र क्षेत्र।',
            )}
        >
            <div className="space-y-10">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            title: translateWebsiteText(
                                language,
                                'Smart Classrooms',
                                'स्मार्ट कक्षाएं',
                            ),
                            detail: translateWebsiteText(
                                language,
                                'Digital boards & airy seating',
                                'डिजिटल बोर्ड और हवादार कक्षाएं',
                            ),
                        },
                        {
                            title: translateWebsiteText(
                                language,
                                'Science & IT Labs',
                                'विज्ञान व कंप्यूटर लैब',
                            ),
                            detail: translateWebsiteText(
                                language,
                                'Hands-on practical workstations',
                                'प्रायोगिक अभ्यास के लिए आधुनिक लैब',
                            ),
                        },
                        {
                            title: translateWebsiteText(
                                language,
                                'Library & Study Hall',
                                'पुस्तकालय व अध्ययन कक्ष',
                            ),
                            detail: translateWebsiteText(
                                language,
                                'Curated books & quiet reading',
                                'समृद्ध पुस्तक संग्रह व शांत पठन क्षेत्र',
                            ),
                        },
                        {
                            title: translateWebsiteText(
                                language,
                                'Safe Campus',
                                'सुरक्षित परिसर',
                            ),
                            detail: translateWebsiteText(
                                language,
                                'Clean drinking water & supervision',
                                'स्वच्छ पेयजल व सुरक्षित निगरानी',
                            ),
                        },
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="rounded-2xl bg-[#f7f7f7] p-5 transition hover:bg-[#efefef]"
                        >
                            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-white text-[#1428a0] shadow-2xs">
                                <Building2 className="size-5" />
                            </span>
                            <div className="sd-card-title mt-3.5 text-black">
                                {item.title}
                            </div>
                            <p className="mt-1 text-sm text-zinc-600">
                                {item.detail}
                            </p>
                        </div>
                    ))}
                </div>

                {/* 4-Column Grid matching Screenshot: Facility Cards + Black Spotlight Card */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {sections.facilities.map((facility) => (
                        <div
                            key={facility.title_en}
                            className="group overflow-hidden rounded-2xl bg-[#f7f7f7] transition hover:-translate-y-1 hover:bg-[#efefef]"
                        >
                            <div className="p-5 pb-0 text-center">
                                {facility.category && (
                                    <span className="text-[11px] font-bold tracking-wider text-[#0070f3] uppercase">
                                        {language === 'hi' &&
                                        facility.category_hi
                                            ? facility.category_hi
                                            : facility.category}
                                    </span>
                                )}
                                <h3 className="sd-card-title mt-1 text-black">
                                    {facilityTitle(facility, language) ||
                                        facility.title}
                                </h3>
                            </div>
                            <div className="m-5 overflow-hidden rounded-xl bg-white">
                                <img
                                    src={facility.image_url || libraryStudyImg}
                                    alt={facility.title}
                                    className="h-40 w-full object-cover transition duration-500 group-hover:scale-105"
                                />
                            </div>
                            <p className="px-5 pb-6 text-sm leading-relaxed text-zinc-600">
                                {facilityShortDescription(facility, language) ||
                                    facility.short_description}
                            </p>
                        </div>
                    ))}

                    <div
                        className="flex flex-col justify-between rounded-2xl bg-black p-7 text-white"
                        style={{
                            background:
                                'radial-gradient(circle at 80% 90%, rgba(33, 137, 255, 0.28), transparent 55%), #000000',
                        }}
                    >
                        <div>
                            <h3 className="sd-card-title text-white">
                                {translateWebsiteText(
                                    language,
                                    'Visit Our Campus',
                                    'कैंपस भ्रमण करें',
                                )}
                            </h3>
                            <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                                {translateWebsiteText(
                                    language,
                                    'Schedule a guided tour of our classrooms, labs, and library.',
                                    'हमारी कक्षाओं, प्रयोगशालाओं और पुस्तकालय का भ्रमण करें।',
                                )}
                            </p>
                        </div>
                        <Link
                            href="/contact-us"
                            className="mt-6 inline-flex w-fit border-b border-white pb-0.5 text-xs font-bold text-white no-underline transition hover:opacity-75"
                        >
                            {translateWebsiteText(
                                language,
                                'Learn more',
                                'अधिक जानें',
                            )}
                        </Link>
                    </div>
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}

function Contact(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(
                language,
                'Contact Desk',
                'संपर्क डेस्क',
            )}
            title={translateWebsiteText(
                language,
                'Reach Our Campus Office',
                'हमारे कैंपस कार्यालय से संपर्क करें',
            )}
            intro={translateWebsiteText(
                language,
                'We welcome parent inquiries, campus visits, and academic support requests.',
                'हम अभिभावक पूछताछ, कैंपस विज़िट और शैक्षणिक सहायता अनुरोधों का स्वागत करते हैं।',
            )}
        >
            <div className="space-y-8">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        { icon: Phone, label: 'Phone', value: school.phone },
                        { icon: Mail, label: 'Email', value: school.email },
                        {
                            icon: MapPin,
                            label: 'Address',
                            value: schoolLocation(school, language),
                        },
                        {
                            icon: Clock3,
                            label: 'Office Hours',
                            value:
                                Object.values(sections.contact_hours || {})[0] ||
                                'Mon - Sat, 8 AM - 3 PM',
                        },
                    ].map((c) => {
                        const Icon = c.icon;

                        return (
                            <div
                                key={c.label}
                                className="rounded-2xl bg-[#f7f7f7] p-6 transition hover:bg-[#efefef]"
                            >
                                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-white text-[#1428a0] shadow-2xs">
                                    <Icon className="size-5" />
                                </span>
                                <div className="mt-4 text-xs font-bold tracking-wider text-zinc-500 uppercase">
                                    {c.label}
                                </div>
                                <div className="mt-1 text-sm font-bold break-words text-black">
                                    {c.value}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid items-center gap-8 overflow-hidden rounded-2xl bg-black p-6 text-white sm:p-8 lg:grid-cols-[1.05fr_0.95fr]">
                    <div>
                        <div className="text-xs font-bold tracking-[0.2em] text-[#2189ff] uppercase">
                            {translateWebsiteText(
                                language,
                                'Campus Visits & Parent Desk',
                                'कैंपस विज़िट एवं अभिभावक डेस्क',
                            )}
                        </div>
                        <h2 className="sd-section-title mt-3 text-white">
                            {translateWebsiteText(
                                language,
                                'Plan a visit to meet our admissions & faculty office',
                                'प्रवेश एवं शिक्षक कार्यालय से मिलने के लिए कैंपस पधारें',
                            )}
                        </h2>
                        <p className="sd-body mt-3 text-zinc-300">
                            {translateWebsiteText(
                                language,
                                'Parents are welcome during school office hours for admission enquiries, document verification, and campus tours.',
                                'अभिभावक प्रवेश पूछताछ, दस्तावेज़ सत्यापन और कैंपस भ्रमण के लिए कार्यालय समय में विद्यालय आ सकते हैं।',
                            )}
                        </p>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-white/15">
                        <img
                            src={campusHeroImg}
                            alt={schoolName(school, language)}
                            className="aspect-[16/9] w-full object-cover"
                        />
                    </div>
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}

function Blogs(props: SchoolWebsiteProps) {
    const { sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Dispatches', 'समाचार')}
            title={translateWebsiteText(
                language,
                'Campus Journal & Updates',
                'कैंपस समाचार और लेख',
            )}
            intro={translateWebsiteText(
                language,
                'Stories, notices, and academic announcements.',
                'कहानियां, सूचनाएं और शैक्षणिक घोषणाएं।',
            )}
        >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {sections.blog_posts.map((post) => (
                    <div
                        key={post.slug}
                        className="group flex flex-col overflow-hidden rounded-2xl bg-[#f7f7f7] transition hover:-translate-y-1 hover:bg-[#efefef]"
                    >
                        <div className="overflow-hidden">
                            <img
                                src={post.image || academicsClassroomImg}
                                alt={post.title}
                                className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                        </div>
                        <div className="flex flex-1 flex-col p-6">
                            <div className="flex items-center justify-between text-xs text-zinc-500">
                                <span className="font-bold text-[#1428a0] uppercase">
                                    {post.category}
                                </span>
                                <span>{post.date}</span>
                            </div>
                            <h3 className="sd-card-title mt-3 text-black">
                                {language === 'hi' && post.title_hi
                                    ? post.title_hi
                                    : post.title}
                            </h3>
                            <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600">
                                {language === 'hi' && post.excerpt_hi
                                    ? post.excerpt_hi
                                    : post.excerpt}
                            </p>
                            <Link
                                href={`/blogs/${post.slug}`}
                                className="mt-4 inline-flex w-fit items-center gap-1.5 border-b border-black pb-0.5 text-xs font-bold text-black no-underline transition hover:opacity-70"
                            >
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Learn more',
                                        'लेख पढ़ें',
                                    )}
                                </span>
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </div>
                    </div>
                ))}

                <div
                    className="flex flex-col justify-between rounded-2xl bg-black p-7 text-white"
                    style={{
                        background:
                            'radial-gradient(circle at 80% 90%, rgba(33, 137, 255, 0.28), transparent 55%), #000000',
                    }}
                >
                    <div>
                        <h3 className="sd-card-title text-white">
                            {translateWebsiteText(
                                language,
                                'Campus Notices',
                                'कैंपस सूचनाएं',
                            )}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                            {translateWebsiteText(
                                language,
                                'Stay updated with exam timetables, circulars, and school events.',
                                'परीक्षा समय-सारिणी, परिपत्र और विद्यालय कार्यक्रमों से जुड़े रहें।',
                            )}
                        </p>
                    </div>
                    <Link
                        href="/contact-us"
                        className="mt-6 inline-flex w-fit border-b border-white pb-0.5 text-xs font-bold text-white no-underline transition hover:opacity-75"
                    >
                        {translateWebsiteText(
                            language,
                            'Contact office',
                            'कार्यालय संपर्क',
                        )}
                    </Link>
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}

function Gallery(
    props: SchoolWebsiteProps & { gallery: { events: SchoolGalleryEvent[] } },
) {
    const { gallery } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Archive', 'गैलरी')}
            title={translateWebsiteText(
                language,
                'Campus Moments & Celebrations',
                'कैंपस की झलकियां और उत्सव',
            )}
            intro={translateWebsiteText(
                language,
                'Explore ceremonies, cultural days, and student achievements.',
                'समारोह, सांस्कृतिक कार्यक्रम और छात्र उपलब्धियां देखें।',
            )}
        >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {gallery.events.map((event) => (
                    <div
                        key={event.slug}
                        className="group overflow-hidden rounded-2xl bg-[#f7f7f7] transition hover:-translate-y-1 hover:bg-[#efefef]"
                    >
                        <div className="p-5 pb-0 text-center">
                            <h3 className="sd-card-title line-clamp-1 text-black">
                                {event.title}
                            </h3>
                        </div>
                        <div className="m-5 overflow-hidden rounded-xl bg-white">
                            <img
                                src={event.cover_image_url || libraryStudyImg}
                                alt={event.title}
                                className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                        </div>
                        <div className="px-5 pb-5">
                            {event.event_date && (
                                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                                    <CalendarDays className="size-3.5 text-[#1428a0]" />
                                    {event.event_date}
                                </div>
                            )}
                            <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
                                <div className="flex items-center gap-3">
                                    <span className="inline-flex items-center gap-1">
                                        <Eye className="size-3.5" />
                                        {event.views_count}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Heart className="size-3.5" />
                                        {event.likes_count}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <MessageCircle className="size-3.5" />
                                        {event.comments_count}
                                    </span>
                                </div>
                                <Link
                                    href={event.show_url}
                                    className="font-bold text-black no-underline hover:underline"
                                >
                                    {translateWebsiteText(
                                        language,
                                        'View',
                                        'देखें',
                                    )}
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </TenantWebsiteLayout>
    );
}

function Login(props: {
    name?: string;
    school?: SchoolWebsiteProps['school'] | null;
}) {
    const form = useForm({ email: '', password: '', remember: false });
    const schoolNameText =
        props.school?.short_name || props.school?.name || props.name || 'School';
    const canSubmit =
        form.data.email.trim() !== '' && form.data.password.trim() !== '';

    return (
        <div
            className="samsun-dark-theme sd-login-page flex min-h-screen flex-col bg-[#f2f2f2] text-zinc-900"
            style={{ backgroundColor: '#f2f2f2', color: '#18181b' }}
        >
            {/* Top Samsung Account Style White Header */}
            <header className="border-b border-zinc-200/80 bg-white px-4 py-4 sm:px-10">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                    <Link
                        href="/"
                        className="sd-display text-lg font-extrabold tracking-tight text-black no-underline sm:text-xl"
                    >
                        {schoolNameText} Account
                    </Link>
                    <Link
                        href="/"
                        className="text-xs font-semibold text-zinc-600 no-underline transition hover:text-black"
                    >
                        ← Back to website
                    </Link>
                </div>
            </header>

            {/* Centered Rounded Card on #f2f2f2 Canvas */}
            <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
                <div className="w-full max-w-[460px] rounded-[28px] bg-white px-7 py-10 shadow-[0_4px_24px_rgba(0,0,0,0.03)] sm:px-12 sm:py-14">
                    <div className="text-center">
                        <h1 className="sd-display text-[26px] leading-[1.22] font-bold tracking-tight text-zinc-900 sm:text-[28px]">
                            One account. Any device.
                            <br />
                            Just for you.
                        </h1>
                        <p className="mt-2.5 text-sm text-zinc-600">
                            Sign in to get started
                        </p>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post('/login', {
                                onFinish: () => form.reset('password'),
                            });
                        }}
                        className="mt-10 space-y-6"
                    >
                        <div>
                            <Label htmlFor="sd-email" className="sr-only">
                                Email address
                            </Label>
                            <Input
                                id="sd-email"
                                type="email"
                                required
                                autoFocus
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                placeholder="Email address"
                                className="h-11 rounded-none border-0 border-b border-zinc-300 bg-transparent px-0 text-[15px] text-zinc-900 shadow-none placeholder:text-zinc-500 focus-visible:border-[#0070f3] focus-visible:ring-0"
                            />
                            {form.errors.email && (
                                <div className="mt-1.5 text-xs font-medium text-red-600">
                                    {form.errors.email}
                                </div>
                            )}
                        </div>

                        <div>
                            <Label htmlFor="sd-password" className="sr-only">
                                Password
                            </Label>
                            <Input
                                id="sd-password"
                                type="password"
                                required
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                                placeholder="Password"
                                className="h-11 rounded-none border-0 border-b border-zinc-300 bg-transparent px-0 text-[15px] text-zinc-900 shadow-none placeholder:text-zinc-500 focus-visible:border-[#0070f3] focus-visible:ring-0"
                            />
                            {form.errors.password && (
                                <div className="mt-1.5 text-xs font-medium text-red-600">
                                    {form.errors.password}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center space-x-2.5 pt-1">
                            <Checkbox
                                id="sd-remember"
                                checked={form.data.remember}
                                onCheckedChange={(v) =>
                                    form.setData('remember', Boolean(v))
                                }
                                className="size-[18px] rounded-full border-zinc-400 data-[state=checked]:border-[#0070f3] data-[state=checked]:bg-[#0070f3]"
                            />
                            <Label
                                htmlFor="sd-remember"
                                className="cursor-pointer text-[13px] font-normal text-zinc-700"
                            >
                                Remember my ID
                            </Label>
                        </div>

                        <Button
                            type="submit"
                            disabled={form.processing}
                            className={`h-11 w-full rounded-full text-sm font-semibold text-white shadow-none transition ${
                                canSubmit
                                    ? 'bg-[#0070f3] hover:bg-[#005ad1]'
                                    : 'bg-[#9bc0f9] hover:bg-[#7faef8]'
                            }`}
                        >
                            {form.processing && (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            )}
                            <span>Sign in</span>
                        </Button>
                    </form>

                    <div className="mt-6 flex flex-col items-start space-y-2.5 text-[13px]">
                        <Link
                            href="/"
                            className="font-medium text-zinc-700 underline underline-offset-4 transition hover:text-black"
                        >
                            Back to school website
                        </Link>
                        <Link
                            href="/contact-us"
                            className="font-medium text-zinc-700 underline underline-offset-4 transition hover:text-black"
                        >
                            Contact campus office
                        </Link>
                    </div>
                </div>
            </main>

            {/* Bottom Samsung Account Footer Strip */}
            <footer className="px-4 py-5 text-[11px] text-zinc-500 sm:px-10">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
                    <div className="flex flex-wrap items-center gap-4">
                        <Link
                            href="/about-us"
                            className="text-zinc-600 underline-offset-2 hover:underline"
                        >
                            About School
                        </Link>
                        <Link
                            href="/admissions"
                            className="text-zinc-600 underline-offset-2 hover:underline"
                        >
                            Admissions
                        </Link>
                        <Link
                            href="/contact-us"
                            className="text-zinc-600 underline-offset-2 hover:underline"
                        >
                            Contact us
                        </Link>
                    </div>
                    <div className="text-center sm:text-right">
                        <div className="text-sm font-bold text-zinc-700">
                            {schoolNameText} Account
                        </div>
                        <div className="mt-0.5 text-[10.5px] text-zinc-500">
                            Copyright © {new Date().getFullYear()}{' '}
                            {props.school?.name || schoolNameText}. All Rights
                            Reserved.
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

const samsunDarkPages: TenantThemePages = {
    About,
    Academics,
    Admissions,
    Facilities,
    Contact,
    Blogs,
    Gallery,
    Login,
};

export default samsunDarkPages;
