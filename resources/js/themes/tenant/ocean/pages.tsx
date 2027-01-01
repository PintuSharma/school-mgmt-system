import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Award,
    BookOpen,
    Building2,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Eye,
    GraduationCap,
    Heart,
    LockKeyhole,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Quote,
    ShieldCheck,
} from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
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
import { Spinner } from '@/components/ui/spinner';
import type { SchoolGalleryEvent, SchoolWebsiteProps } from '@/types/school';
import type { TenantThemePages } from '../types';
import academicsClassroomImg from './assets/images/academics-classroom.jpg';
import campusHeroImg from './assets/images/campus-hero.jpg';
import libraryStudyImg from './assets/images/library-study.jpg';
import manifest from './theme.json';

const palette = manifest.palette;

function About(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();
    const highlights = schoolHighlights(sections, language);

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Heritage & Identity', 'परिचय और विरासत')}
            title={schoolName(school, language)}
            intro={schoolSlogan(school, language)}
        >
            <div className="space-y-10">
                <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                    <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_16px_40px_-24px_rgba(7,37,54,0.16)] sm:p-8 lg:p-10">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e6f7f5] text-[#0f766e]">
                                <BookOpen className="size-4" />
                            </span>
                            <div
                                className="ocean-badge-label tracking-[0.2em] uppercase"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(language, 'School Overview', 'विद्यालय परिचय')}
                            </div>
                            <span className="hidden h-px flex-1 bg-gradient-to-r from-amber-400/70 to-transparent sm:block" />
                        </div>

                        <p className="compact-card-description mt-5 text-slate-700">
                            {schoolOverview(school, language)}
                        </p>

                        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-4">
                            {[
                                { k: translateWebsiteText(language, 'Board', 'बोर्ड'), v: schoolBoard(school, language) },
                                { k: translateWebsiteText(language, 'Est.', 'स्थापना'), v: school.established },
                                { k: translateWebsiteText(language, 'Principal', 'प्रधानाचार्य'), v: schoolPrincipal(school, language) },
                                { k: translateWebsiteText(language, 'Campus', 'स्थान'), v: schoolLocation(school, language) },
                            ].map((item) => (
                                <div
                                    key={item.k}
                                    className="rounded-xl border border-slate-100 bg-[#f8fbfc] p-3.5"
                                >
                                    <div className="ocean-badge-label tracking-wider text-slate-400 uppercase">
                                        {item.k}
                                    </div>
                                    <div
                                        className="mt-1 text-[15px] font-bold"
                                        style={{ color: palette.ink }}
                                    >
                                        {item.v}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative overflow-hidden rounded-3xl bg-[#072e3f] p-6 text-white shadow-[0_20px_48px_-24px_rgba(7,37,54,0.55)] sm:p-8">
                        <svg
                            viewBox="0 0 320 90"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 right-0 h-20 w-72 opacity-80"
                        >
                            <path
                                d="M40 0C120 55 210 20 320 45V0H40Z"
                                fill="#0c4d5e"
                            />
                            <path
                                d="M40 0C120 55 210 20 320 45"
                                stroke="#f59e0b"
                                strokeWidth="2.5"
                            />
                        </svg>

                        <div className="ocean-badge-label relative z-10 inline-flex items-center gap-2 rounded-full border border-amber-400/60 bg-[#062332]/60 px-3.5 py-1 tracking-[0.18em] text-amber-300 uppercase">
                            {translateWebsiteText(language, 'Core Values', 'मुख्य मूल्य')}
                        </div>
                        <div className="relative z-10 mt-6 space-y-3.5">
                            {highlights.map((item, idx) => (
                                <div
                                    key={item}
                                    className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3.5 backdrop-blur-sm"
                                >
                                    <span
                                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-slate-950"
                                        style={{ backgroundColor: palette.secondary }}
                                    >
                                        0{idx + 1}
                                    </span>
                                    <p className="compact-card-description text-white/85">{item}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Modern Campus Visual Banner & Institutional Pillars */}
                <div className="grid items-center gap-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(7,37,54,0.16)] sm:p-8 lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="overflow-hidden rounded-2xl border border-slate-200/70">
                        <img
                            src={campusHeroImg}
                            alt={schoolName(school, language)}
                            className="aspect-[16/10] w-full object-cover"
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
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
                                bg: '#e6f7f5',
                                color: '#0f766e',
                                corner: '#cceee9',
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
                                bg: '#fef3c7',
                                color: '#d97706',
                                corner: '#fde68a',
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
                                bg: '#ede9fe',
                                color: '#6d28d9',
                                corner: '#ddd6fe',
                            },
                        ].map((pillar, idx) => (
                            <div
                                key={pillar.title}
                                className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-[#fbfdfe] p-5 shadow-[0_10px_28px_-18px_rgba(7,37,54,0.14)] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                            >
                                <div className="relative z-10 flex items-start gap-3.5">
                                    <span
                                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl"
                                        style={{
                                            backgroundColor: pillar.bg,
                                            color: pillar.color,
                                        }}
                                    >
                                        <Award className="size-5" />
                                    </span>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-extrabold text-slate-400 tabular-nums">
                                                0{idx + 1}
                                            </span>
                                            <div className="compact-card-title text-slate-900">
                                                {pillar.title}
                                            </div>
                                        </div>
                                        <p className="compact-card-description mt-1 text-slate-600">
                                            {pillar.body}
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className="pointer-events-none absolute right-0 bottom-0 h-9 w-12 rounded-tl-[1.75rem] opacity-70"
                                    style={{ backgroundColor: pillar.corner }}
                                    aria-hidden="true"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {sections.staff_testimonials.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {sections.staff_testimonials.slice(0, 3).map((item, idx) => {
                            const topColor = idx === 1 ? '#f59e0b' : '#0f766e';

                            return (
                                <div
                                    key={item.name}
                                    className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_14px_34px_-20px_rgba(7,37,54,0.18)] transition hover:-translate-y-0.5 hover:shadow-md"
                                >
                                    <div
                                        className="h-1.5 w-full"
                                        style={{ backgroundColor: topColor }}
                                    />
                                    <span
                                        className="absolute top-1.5 right-6 inline-flex h-9 w-8 items-center justify-center rounded-b-xl bg-[#facc15] text-lg font-black text-white shadow-xs"
                                        aria-hidden="true"
                                    >
                                        ”
                                    </span>
                                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                                        <div>
                                            <Quote
                                                className="size-5"
                                                style={{ color: palette.secondary }}
                                            />
                                            <p className="compact-card-description mt-3 text-slate-700">
                                                {language === 'hi' && item.quote_hi
                                                    ? item.quote_hi
                                                    : item.quote}
                                            </p>
                                        </div>
                                        <div className="mt-5 border-t border-slate-100 pt-4">
                                            <div className="compact-card-title" style={{ color: palette.ink }}>
                                                {item.name}
                                            </div>
                                            <div className="ocean-principal-label mt-0.5 text-slate-500">
                                                {language === 'hi' && item.role_hi
                                                    ? item.role_hi
                                                    : item.role}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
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
                <div className="grid items-center gap-8 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:grid-cols-[1.05fr_0.95fr]">
                    <div>
                        <span
                            className="ocean-badge-label inline-flex items-center rounded-full px-3.5 py-1 tracking-wider uppercase"
                            style={{
                                backgroundColor: palette.accent,
                                color: palette.ink,
                            }}
                        >
                            {translateWebsiteText(
                                language,
                                'Pedagogy & Assessment',
                                'शिक्षण पद्धति और मूल्यांकन',
                            )}
                        </span>
                        <h2
                            className="sub-section-title mt-4"
                            style={{ color: palette.ink }}
                        >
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
                                    className="compact-card-description flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-slate-700"
                                >
                                    <CheckCircle2
                                        className="mt-1 size-4 shrink-0"
                                        style={{ color: palette.primary }}
                                    />
                                    <span>{point}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="overflow-hidden rounded-2xl">
                        <img
                            src="/images/themes/ocean/academics-classroom.jpg"
                            alt={translateWebsiteText(
                                language,
                                'Smart classroom and science instruction',
                                'स्मार्ट कक्षा और विज्ञान शिक्षण',
                            )}
                            className="aspect-[16/10] w-full object-cover"
                        />
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {sections.programs.map((program, idx) => (
                        <div
                            key={program.title_en}
                            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <div
                                className="h-1.5 w-full"
                                style={{
                                    backgroundColor:
                                        idx === 1
                                            ? palette.secondary
                                            : palette.primary,
                                }}
                            />
                            <div className="p-7">
                                <BookOpen
                                    className="size-6"
                                    style={{ color: palette.primary }}
                                />
                                <h3
                                    className="card-title mt-4"
                                    style={{ color: palette.ink }}
                                >
                                    {programTitle(program, language)}
                                </h3>
                                <p className="card-description mt-2.5 text-slate-600">
                                    {programDescription(program, language)}
                                </p>
                            </div>
                        </div>
                    ))}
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
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
                <div className="divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
                    {sections.admission_steps.map((step, idx) => (
                        <div
                            key={step.title_en}
                            className="grid gap-4 p-7 sm:grid-cols-[90px_1fr] sm:items-center"
                        >
                            <div
                                className="text-3xl font-extrabold"
                                style={{ color: palette.primary }}
                            >
                                0{idx + 1}
                            </div>
                            <div>
                                <h3
                                    className="compact-card-title"
                                    style={{ color: palette.ink }}
                                >
                                    {stepTitle(step, language) || step.title}
                                </h3>
                                <p className="compact-card-description mt-1.5 text-slate-600">
                                    {stepDescription(step, language) ||
                                        step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="space-y-6">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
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
                            <h3
                                className="compact-card-title"
                                style={{ color: palette.ink }}
                            >
                                {translateWebsiteText(
                                    language,
                                    'Required Documents Checklist',
                                    'आवश्यक दस्तावेज़ सूची',
                                )}
                            </h3>
                            <ul className="compact-card-description mt-4 space-y-2.5 text-slate-600">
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
                                        <CheckCircle2
                                            className="mt-1 size-4 shrink-0"
                                            style={{ color: palette.primary }}
                                        />
                                        <span>{doc}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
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
            eyebrow={translateWebsiteText(language, 'Campus Spaces', 'कैंपस सुविधाएं')}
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
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                            top: '#0f766e',
                            bg: '#e6f7f5',
                            color: '#0f766e',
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
                            top: '#f59e0b',
                            bg: '#fef3c7',
                            color: '#d97706',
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
                            top: '#0f766e',
                            bg: '#e6f7f5',
                            color: '#0f766e',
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
                            top: '#f59e0b',
                            bg: '#fef3c7',
                            color: '#d97706',
                        },
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_14px_34px_-20px_rgba(7,37,54,0.18)] transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <div
                                className="h-1.5 w-full"
                                style={{ backgroundColor: item.top }}
                            />
                            <div className="p-5">
                                <span
                                    className="inline-flex size-10 items-center justify-center rounded-xl"
                                    style={{
                                        backgroundColor: item.bg,
                                        color: item.color,
                                    }}
                                >
                                    <Building2 className="size-5" />
                                </span>
                                <div className="compact-card-title mt-3.5 text-slate-900">
                                    {item.title}
                                </div>
                                <p className="compact-card-description mt-1 text-slate-600">
                                    {item.detail}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(7,37,54,0.16)] sm:p-8">
                    <div className="flex items-center gap-3">
                        <Building2 className="size-5 shrink-0 text-[#0f766e]" />
                        <h2 className="sub-section-title text-[#072536]">
                            {translateWebsiteText(
                                language,
                                'Campus Facilities',
                                'कैंपस सुविधाएं',
                            )}
                        </h2>
                        <span className="hidden h-px flex-1 bg-gradient-to-r from-amber-400/70 to-transparent sm:block" />
                    </div>

                    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {sections.facilities.map((facility, idx) => {
                            const isAmber = idx % 2 === 1;
                            const topColor = isAmber ? '#f59e0b' : '#0f766e';
                            const pillBg = isAmber ? '#fef3c7' : '#e6f7f5';
                            const pillText = isAmber ? '#b45309' : '#0f766e';

                            return (
                                <div
                                    key={facility.title_en}
                                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-[#fbfdfe] shadow-[0_14px_34px_-20px_rgba(7,37,54,0.18)] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                                >
                                    <div
                                        className="h-1.5 w-full"
                                        style={{ backgroundColor: topColor }}
                                    />
                                    <img
                                        src={
                                            facility.image_url ||
                                            libraryStudyImg
                                        }
                                        alt={facility.title}
                                        className="h-44 w-full object-cover"
                                    />
                                    <div className="p-6">
                                        {facility.category && (
                                            <span
                                                className="ocean-badge-label inline-block rounded-full px-2.5 py-0.5 tracking-wider uppercase"
                                                style={{
                                                    backgroundColor: pillBg,
                                                    color: pillText,
                                                }}
                                            >
                                                {language === 'hi' &&
                                                facility.category_hi
                                                    ? facility.category_hi
                                                    : facility.category}
                                            </span>
                                        )}
                                        <h3
                                            className="compact-card-title mt-2.5"
                                            style={{ color: palette.ink }}
                                        >
                                            {facilityTitle(facility, language) ||
                                                facility.title}
                                        </h3>
                                        <p className="compact-card-description mt-2 text-slate-600">
                                            {facilityShortDescription(
                                                facility,
                                                language,
                                            ) || facility.short_description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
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
            eyebrow={translateWebsiteText(language, 'Contact Desk', 'संपर्क डेस्क')}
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
                        {
                            icon: Phone,
                            label: 'Phone',
                            value: school.phone,
                            top: '#0f766e',
                            bg: '#e6f7f5',
                            color: '#0f766e',
                        },
                        {
                            icon: Mail,
                            label: 'Email',
                            value: school.email,
                            top: '#f59e0b',
                            bg: '#fef3c7',
                            color: '#d97706',
                        },
                        {
                            icon: MapPin,
                            label: 'Address',
                            value: schoolLocation(school, language),
                            top: '#0f766e',
                            bg: '#e6f7f5',
                            color: '#0f766e',
                        },
                        {
                            icon: Clock3,
                            label: 'Office Hours',
                            value:
                                Object.values(sections.contact_hours || {})[0] ||
                                'Mon - Sat, 8 AM - 3 PM',
                            top: '#f59e0b',
                            bg: '#fef3c7',
                            color: '#d97706',
                        },
                    ].map((c) => {
                        const Icon = c.icon;

                        return (
                            <div
                                key={c.label}
                                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_14px_34px_-20px_rgba(7,37,54,0.18)] transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div
                                    className="h-1.5 w-full"
                                    style={{ backgroundColor: c.top }}
                                />
                                <div className="p-6">
                                    <div
                                        className="inline-flex size-10 items-center justify-center rounded-xl"
                                        style={{
                                            backgroundColor: c.bg,
                                            color: c.color,
                                        }}
                                    >
                                        <Icon className="size-5" />
                                    </div>
                                    <div className="ocean-badge-label mt-4 tracking-wider text-slate-400 uppercase">
                                        {c.label}
                                    </div>
                                    <div
                                        className="mt-1 text-[15px] font-bold break-words"
                                        style={{ color: palette.ink }}
                                    >
                                        {c.value}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-[#072e3f] p-6 text-white shadow-[0_20px_48px_-24px_rgba(7,37,54,0.55)] sm:p-8 lg:grid-cols-[1.05fr_0.95fr]">
                    <svg
                        viewBox="0 0 320 90"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 right-0 h-20 w-72 opacity-80"
                    >
                        <path
                            d="M40 0C120 55 210 20 320 45V0H40Z"
                            fill="#0c4d5e"
                        />
                        <path
                            d="M40 0C120 55 210 20 320 45"
                            stroke="#f59e0b"
                            strokeWidth="2.5"
                        />
                    </svg>

                    <div className="relative z-10">
                        <div className="ocean-badge-label inline-flex items-center gap-2 rounded-full border border-amber-400/60 bg-[#062332]/60 px-3.5 py-1 tracking-[0.18em] text-amber-300 uppercase">
                            {translateWebsiteText(
                                language,
                                'Campus Visits & Parent Desk',
                                'कैंपस विज़िट एवं अभिभावक डेस्क',
                            )}
                        </div>
                        <h2 className="sub-section-title mt-4 text-white">
                            {translateWebsiteText(
                                language,
                                'Plan a visit to meet our admissions & faculty office',
                                'प्रवेश एवं शिक्षक कार्यालय से मिलने के लिए कैंपस पधारें',
                            )}
                        </h2>
                        <p className="compact-card-description mt-3 text-white/85">
                            {translateWebsiteText(
                                language,
                                'Parents are welcome during school office hours for admission enquiries, document verification, and campus tours.',
                                'अभिभावक प्रवेश पूछताछ, दस्तावेज़ सत्यापन और कैंपस भ्रमण के लिए कार्यालय समय में विद्यालय आ सकते हैं।',
                            )}
                        </p>
                    </div>
                    <div className="relative z-10 overflow-hidden rounded-2xl border-2 border-white/25 shadow-lg">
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
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(7,37,54,0.16)] sm:p-8">
                <div className="flex items-center gap-3">
                    <BookOpen className="size-5 shrink-0 text-[#0f766e]" />
                    <h2 className="sub-section-title text-[#072536]">
                        {translateWebsiteText(
                            language,
                            'Latest Campus News',
                            'ताज़ा कैंपस समाचार',
                        )}
                    </h2>
                    <span className="hidden h-px flex-1 bg-gradient-to-r from-amber-400/70 to-transparent sm:block" />
                </div>

                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {sections.blog_posts.map((post, idx) => {
                        const accents = [
                            { bar: '#0f766e', pillBg: '#e6f7f5', pillText: '#0f766e' },
                            { bar: '#f59e0b', pillBg: '#fef3c7', pillText: '#b45309' },
                            { bar: '#6366f1', pillBg: '#e0e7ff', pillText: '#4338ca' },
                        ];
                        const accent = accents[idx % accents.length];

                        return (
                            <div
                                key={post.slug}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-[#fbfdfe] shadow-[0_14px_34px_-20px_rgba(7,37,54,0.18)] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                            >
                                <div
                                    className="h-1.5 w-full"
                                    style={{ backgroundColor: accent.bar }}
                                />
                                <img
                                    src={
                                        post.image ||
                                        academicsClassroomImg
                                    }
                                    alt={post.title}
                                    className="h-44 w-full object-cover"
                                />
                                <div className="flex flex-1 flex-col p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                                        <span
                                            className="ocean-badge-label rounded-full px-2.5 py-0.5 uppercase"
                                            style={{
                                                backgroundColor: accent.pillBg,
                                                color: accent.pillText,
                                            }}
                                        >
                                            {post.category}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-slate-400">
                                            <CalendarDays className="size-3.5" />
                                            {post.date}
                                        </span>
                                    </div>
                                    <h3
                                        className="compact-card-title mt-3"
                                        style={{ color: palette.ink }}
                                    >
                                        {language === 'hi' && post.title_hi
                                            ? post.title_hi
                                            : post.title}
                                    </h3>
                                    <p className="compact-card-description mt-2 flex-1 text-slate-600">
                                        {language === 'hi' && post.excerpt_hi
                                            ? post.excerpt_hi
                                            : post.excerpt}
                                    </p>
                                    <Link
                                        href={`/blogs/${post.slug}`}
                                        className="ocean-badge-label mt-4 inline-flex items-center gap-1.5 no-underline"
                                        style={{ color: palette.primary }}
                                    >
                                        <span>
                                            {translateWebsiteText(language, 'Read article', 'लेख पढ़ें')}
                                        </span>
                                        <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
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
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {gallery.events.map((event) => (
                    <div
                        key={event.slug}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                        <img
                            src={
                                event.cover_image_url ||
                                libraryStudyImg
                            }
                            alt={event.title}
                            className="h-48 w-full object-cover"
                        />
                        <div className="p-6">
                            {event.event_date && (
                                <div className="flex items-center gap-1.5 text-sm text-slate-500">
                                    <CalendarDays className="size-3.5" />
                                    {event.event_date}
                                </div>
                            )}
                            <h3
                                className="compact-card-title mt-2"
                                style={{ color: palette.ink }}
                            >
                                {event.title}
                            </h3>
                            <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
                                <div className="flex items-center gap-3">
                                    <span className="inline-flex items-center gap-1">
                                        <Eye className="size-4" />
                                        {event.views_count}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Heart className="size-4" />
                                        {event.likes_count}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <MessageCircle className="size-4" />
                                        {event.comments_count}
                                    </span>
                                </div>
                                <Link
                                    href={event.show_url}
                                    className="ocean-badge-label"
                                    style={{ color: palette.primary }}
                                >
                                    {translateWebsiteText(language, 'View', 'देखें')}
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
    const schoolNameText = props.school?.name || props.name || 'School Portal';

    return (
        <div
            className="ocean-theme relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10"
            style={{
                background:
                    'radial-gradient(circle at 84% 22%, rgba(20, 184, 166, 0.34), transparent 44%), radial-gradient(circle at 12% 84%, rgba(13, 148, 136, 0.25), transparent 48%), linear-gradient(135deg, #03111c 0%, #062536 48%, #0a4b56 82%, #051c2c 100%)',
            }}
        >
            <Head title={`Login | ${schoolNameText}`} />

            {/* Subtle Luminous Wave Curves */}
            <svg
                viewBox="0 0 1440 900"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
            >
                <path
                    d="M-120 740C240 520 520 690 880 480C1150 320 1320 140 1560 120"
                    stroke="url(#ocean-wave-1)"
                    strokeWidth="2.5"
                />
                <path
                    d="M-80 820C290 610 610 770 960 560C1210 410 1360 220 1560 200"
                    stroke="url(#ocean-wave-2)"
                    strokeWidth="1.5"
                />
                <defs>
                    <linearGradient
                        id="ocean-wave-1"
                        x1="0"
                        y1="740"
                        x2="1440"
                        y2="120"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop stopColor="#0f766e" stopOpacity="0.1" />
                        <stop offset="0.5" stopColor="#2dd4bf" stopOpacity="0.65" />
                        <stop offset="1" stopColor="#0f766e" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient
                        id="ocean-wave-2"
                        x1="0"
                        y1="820"
                        x2="1440"
                        y2="200"
                        gradientUnits="userSpaceOnUse"
                    >
                        <stop stopColor="#0f766e" stopOpacity="0.05" />
                        <stop offset="0.5" stopColor="#5eead4" stopOpacity="0.4" />
                        <stop offset="1" stopColor="#0f766e" stopOpacity="0.05" />
                    </linearGradient>
                </defs>
            </svg>

            <div className="relative z-10 mx-auto grid w-full max-w-[920px] overflow-hidden rounded-[24px] border border-white/25 bg-[#fcfaf5] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.78)] lg:grid-cols-[1.04fr_0.96fr]">
                {/* Left Deep Navy Institutional Panel */}
                <div
                    className="relative flex flex-col justify-between overflow-hidden px-8 py-8 text-white sm:px-10 sm:py-9"
                    style={{ backgroundColor: '#071e36' }}
                >
                    <div className="relative z-10">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-full border border-amber-400/60 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-white/95 no-underline transition hover:bg-white/10"
                        >
                            <ArrowLeft className="size-3.5 text-amber-300" />
                            <span>Back to website</span>
                        </Link>
                    </div>

                    <div className="relative z-10 my-10 flex flex-col items-center text-center">
                        <div className="relative inline-flex items-center justify-center">
                            <span
                                className="pointer-events-none absolute -inset-3 rounded-full bg-amber-400/15 blur-md"
                                aria-hidden="true"
                            />
                            <GraduationCap className="relative size-12 text-[#f5b942] stroke-[1.75]" />
                        </div>

                        <h1 className="mt-5 font-serif text-2xl leading-snug font-bold tracking-tight text-white sm:text-[1.75rem]">
                            {schoolNameText}
                        </h1>

                        <p className="mt-3 max-w-xs text-sm leading-relaxed italic text-white/85">
                            {props.school?.slogan ||
                                'Sign in to access academics, attendance, results, and school administration.'}
                        </p>

                        <div
                            className="mt-6 h-px w-28 bg-gradient-to-r from-transparent via-amber-400/75 to-transparent"
                            aria-hidden="true"
                        />
                    </div>

                    <div className="relative z-10 flex items-center justify-center gap-2 text-xs text-white/85 lg:justify-start">
                        <ShieldCheck className="size-4 text-[#f5b942]" />
                        <span>Campus Classic Institutional Portal</span>
                    </div>

                    {/* Bottom Golden Wave Accent */}
                    <svg
                        viewBox="0 0 480 96"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-75"
                    >
                        <path
                            d="M0 72C110 88 220 42 330 28C395 20 445 14 480 6V96H0V72Z"
                            fill="url(#ocean-panel-glow)"
                            fillOpacity="0.24"
                        />
                        <path
                            d="M0 72C110 88 220 42 330 28C395 20 445 14 480 6"
                            stroke="#f5b942"
                            strokeOpacity="0.55"
                            strokeWidth="1.25"
                        />
                        <defs>
                            <linearGradient
                                id="ocean-panel-glow"
                                x1="0"
                                y1="96"
                                x2="480"
                                y2="0"
                                gradientUnits="userSpaceOnUse"
                            >
                                <stop stopColor="#0f766e" />
                                <stop offset="1" stopColor="#2dd4bf" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>

                {/* Right Warm Off-White Form Panel */}
                <div className="bg-[#fcfaf5] p-8 sm:p-10">
                    <div className="flex items-center gap-3">
                        <span
                            className="text-[11px] font-bold tracking-[0.2em] uppercase"
                            style={{ color: palette.primary }}
                        >
                            Portal Sign In
                        </span>
                        <span
                            className="h-px flex-1 bg-gradient-to-r from-amber-400/70 to-transparent"
                            aria-hidden="true"
                        />
                    </div>

                    <h2 className="mt-2.5 font-serif text-3xl font-bold tracking-tight text-[#071e36]">
                        Welcome back
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600">
                        Enter your school credentials to continue.
                    </p>

                    <form
                        className="mt-6 space-y-5"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post('/login');
                        }}
                    >
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="email"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071e36]"
                            >
                                <Mail className="size-3.5 text-[#071e36]" />
                                <span>Email address</span>
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                className="h-11 rounded-lg border-slate-300 bg-white text-slate-900 focus-visible:border-[#0f766e] focus-visible:ring-[#0f766e]/20"
                                required
                                autoFocus
                            />
                            <InputError message={form.errors.email} />
                        </div>
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="password"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071e36]"
                            >
                                <LockKeyhole className="size-3.5 text-[#071e36]" />
                                <span>Password</span>
                            </Label>
                            <PasswordInput
                                id="password"
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                                className="h-11 rounded-lg border-slate-300 bg-white text-slate-900 focus-visible:border-[#0f766e] focus-visible:ring-[#0f766e]/20"
                                required
                            />
                            <InputError message={form.errors.password} />
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="remember"
                                checked={form.data.remember}
                                onCheckedChange={(c) =>
                                    form.setData('remember', Boolean(c))
                                }
                            />
                            <Label
                                htmlFor="remember"
                                className="text-sm font-normal text-slate-700"
                            >
                                Keep me signed in
                            </Label>
                        </div>
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="h-12 w-full rounded-full border border-amber-400/60 bg-[#071e36] text-sm font-bold text-white shadow-[0_12px_28px_-10px_rgba(7,30,54,0.65)] transition hover:bg-[#0c2d4d]"
                        >
                            {form.processing ? (
                                <Spinner className="mr-2 size-4" />
                            ) : (
                                <LockKeyhole className="mr-2 size-4 text-[#f5b942]" />
                            )}
                            <span>Sign in</span>
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}

const oceanPages: TenantThemePages = {
    About,
    Academics,
    Admissions,
    Facilities,
    Contact,
    Blogs,
    Gallery,
    Login,
};

export default oceanPages;
