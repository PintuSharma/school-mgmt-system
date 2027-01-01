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
    GraduationCap,
    Heart,
    Loader2,
    LockKeyhole,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Quote,
    ShieldCheck,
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
                <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                    <div className="rounded-[24px] border border-white/10 bg-[#0d0d10] p-6 sm:p-8 lg:p-10">
                        <div className="text-xs font-bold tracking-[0.2em] text-[#2189ff] uppercase">
                            {translateWebsiteText(
                                language,
                                'School Overview',
                                'विद्यालय परिचय',
                            )}
                        </div>
                        <p className="sd-body mt-4 text-zinc-300">
                            {schoolOverview(school, language)}
                        </p>

                        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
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
                                    className="rounded-2xl border border-white/10 bg-black/50 p-3.5"
                                >
                                    <div className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                                        {item.k}
                                    </div>
                                    <div className="mt-1 text-sm font-bold text-white">
                                        {item.v}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-white/10 bg-[#0d0d10] p-6 sm:p-8">
                        <div className="inline-flex items-center rounded-full border border-[#2189ff]/40 bg-[#2189ff]/10 px-3.5 py-1 text-xs font-bold tracking-[0.18em] text-[#60a5fa] uppercase">
                            {translateWebsiteText(
                                language,
                                'Core Values',
                                'मुख्य मूल्य',
                            )}
                        </div>
                        <div className="mt-6 space-y-3.5">
                            {highlights.map((item, idx) => (
                                <div
                                    key={item}
                                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-black/50 p-4"
                                >
                                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#2189ff] text-xs font-extrabold text-white">
                                        0{idx + 1}
                                    </span>
                                    <p className="text-sm leading-relaxed text-zinc-300">
                                        {item}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid items-center gap-8 overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10] p-6 sm:p-8 lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="overflow-hidden rounded-2xl border border-white/10">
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
                        ].map((pillar, idx) => (
                            <div
                                key={pillar.title}
                                className="sd-card-hover flex items-start gap-3.5 rounded-2xl border border-white/10 bg-black/50 p-5"
                            >
                                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#2189ff]/30 bg-[#2189ff]/10 text-[#2189ff]">
                                    <Award className="size-5" />
                                </span>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-extrabold text-zinc-500 tabular-nums">
                                            0{idx + 1}
                                        </span>
                                        <div className="sd-card-title text-white">
                                            {pillar.title}
                                        </div>
                                    </div>
                                    <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                                        {pillar.body}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {sections.staff_testimonials.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {sections.staff_testimonials.slice(0, 3).map((item) => (
                            <div
                                key={item.name}
                                className="sd-card-hover flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#0d0d10] p-7"
                            >
                                <div>
                                    <Quote className="size-5 text-[#2189ff]" />
                                    <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                                        {language === 'hi' && item.quote_hi
                                            ? item.quote_hi
                                            : item.quote}
                                    </p>
                                </div>
                                <div className="mt-5 border-t border-white/10 pt-4">
                                    <div className="font-bold text-white">
                                        {item.name}
                                    </div>
                                    <div className="mt-0.5 text-xs text-[#60a5fa]">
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
                <div className="grid items-center gap-8 overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10] p-6 sm:p-8 lg:grid-cols-[1.05fr_0.95fr]">
                    <div>
                        <span className="inline-flex items-center rounded-full border border-[#2189ff]/40 bg-[#2189ff]/10 px-3.5 py-1 text-xs font-bold tracking-wider text-[#60a5fa] uppercase">
                            {translateWebsiteText(
                                language,
                                'Pedagogy & Assessment',
                                'शिक्षण पद्धति और मूल्यांकन',
                            )}
                        </span>
                        <h2 className="sd-section-title mt-4 text-white">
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
                                    className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-black/50 p-3.5 text-sm text-zinc-300"
                                >
                                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#2189ff]" />
                                    <span>{point}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-white/10">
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

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {sections.programs.map((program) => (
                        <div
                            key={program.title_en}
                            className="sd-card-hover rounded-[24px] border border-white/10 bg-[#0d0d10] p-7"
                        >
                            <span className="inline-flex size-10 items-center justify-center rounded-xl border border-[#2189ff]/30 bg-[#2189ff]/10 text-[#2189ff]">
                                <BookOpen className="size-5" />
                            </span>
                            <h3 className="sd-card-title mt-4 text-white">
                                {programTitle(program, language)}
                            </h3>
                            <p className="sd-body mt-2.5 text-zinc-400">
                                {programDescription(program, language)}
                            </p>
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
                <div className="divide-y divide-white/10 overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10]">
                    {sections.admission_steps.map((step, idx) => (
                        <div
                            key={step.title_en}
                            className="grid gap-4 p-7 sm:grid-cols-[90px_1fr] sm:items-center"
                        >
                            <div className="sd-display text-3xl font-extrabold text-[#2189ff]">
                                0{idx + 1}
                            </div>
                            <div>
                                <h3 className="sd-card-title text-white">
                                    {stepTitle(step, language) || step.title}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                                    {stepDescription(step, language) ||
                                        step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10]">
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
                        <h3 className="sd-card-title text-white">
                            {translateWebsiteText(
                                language,
                                'Required Documents Checklist',
                                'आवश्यक दस्तावेज़ सूची',
                            )}
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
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
                                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#2189ff]" />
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
                            className="sd-card-hover rounded-[22px] border border-white/10 bg-[#0d0d10] p-5"
                        >
                            <span className="inline-flex size-10 items-center justify-center rounded-xl border border-[#2189ff]/30 bg-[#2189ff]/10 text-[#2189ff]">
                                <Building2 className="size-5" />
                            </span>
                            <div className="sd-card-title mt-3.5 text-white">
                                {item.title}
                            </div>
                            <p className="mt-1 text-sm text-zinc-400">
                                {item.detail}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {sections.facilities.map((facility) => (
                        <div
                            key={facility.title_en}
                            className="sd-card-hover overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10]"
                        >
                            <div className="overflow-hidden">
                                <img
                                    src={facility.image_url || libraryStudyImg}
                                    alt={facility.title}
                                    className="sd-card-img h-44 w-full object-cover"
                                />
                            </div>
                            <div className="p-6">
                                {facility.category && (
                                    <span className="inline-block rounded-full bg-[#2189ff]/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#60a5fa] uppercase">
                                        {language === 'hi' &&
                                        facility.category_hi
                                            ? facility.category_hi
                                            : facility.category}
                                    </span>
                                )}
                                <h3 className="sd-card-title mt-2.5 text-white">
                                    {facilityTitle(facility, language) ||
                                        facility.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                                    {facilityShortDescription(
                                        facility,
                                        language,
                                    ) || facility.short_description}
                                </p>
                            </div>
                        </div>
                    ))}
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
                                className="sd-card-hover rounded-[22px] border border-white/10 bg-[#0d0d10] p-6"
                            >
                                <span className="inline-flex size-10 items-center justify-center rounded-xl border border-[#2189ff]/30 bg-[#2189ff]/10 text-[#2189ff]">
                                    <Icon className="size-5" />
                                </span>
                                <div className="mt-4 text-xs font-bold tracking-wider text-zinc-500 uppercase">
                                    {c.label}
                                </div>
                                <div className="mt-1 text-sm font-bold break-words text-white">
                                    {c.value}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid items-center gap-8 overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10] p-6 sm:p-8 lg:grid-cols-[1.05fr_0.95fr]">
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
                        <p className="sd-body mt-3 text-zinc-400">
                            {translateWebsiteText(
                                language,
                                'Parents are welcome during school office hours for admission enquiries, document verification, and campus tours.',
                                'अभिभावक प्रवेश पूछताछ, दस्तावेज़ सत्यापन और कैंपस भ्रमण के लिए कार्यालय समय में विद्यालय आ सकते हैं।',
                            )}
                        </p>
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-white/10">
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
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {sections.blog_posts.map((post) => (
                    <div
                        key={post.slug}
                        className="sd-card-hover group flex flex-col overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10]"
                    >
                        <div className="overflow-hidden">
                            <img
                                src={post.image || academicsClassroomImg}
                                alt={post.title}
                                className="sd-card-img h-44 w-full object-cover"
                            />
                        </div>
                        <div className="flex flex-1 flex-col p-6">
                            <div className="flex items-center justify-between text-xs text-zinc-400">
                                <span className="rounded-full bg-[#2189ff]/15 px-2.5 py-0.5 font-bold text-[#60a5fa] uppercase">
                                    {post.category}
                                </span>
                                <span>{post.date}</span>
                            </div>
                            <h3 className="sd-card-title mt-3 text-white">
                                {language === 'hi' && post.title_hi
                                    ? post.title_hi
                                    : post.title}
                            </h3>
                            <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">
                                {language === 'hi' && post.excerpt_hi
                                    ? post.excerpt_hi
                                    : post.excerpt}
                            </p>
                            <Link
                                href={`/blogs/${post.slug}`}
                                className="sd-underline-link mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-bold text-[#2189ff] no-underline"
                            >
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Read article',
                                        'लेख पढ़ें',
                                    )}
                                </span>
                                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                            </Link>
                        </div>
                    </div>
                ))}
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
                        className="sd-card-hover overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0d10]"
                    >
                        <div className="overflow-hidden">
                            <img
                                src={event.cover_image_url || libraryStudyImg}
                                alt={event.title}
                                className="sd-card-img h-48 w-full object-cover"
                            />
                        </div>
                        <div className="p-6">
                            {event.event_date && (
                                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                                    <CalendarDays className="size-3.5 text-[#2189ff]" />
                                    {event.event_date}
                                </div>
                            )}
                            <h3 className="sd-card-title mt-2 text-white">
                                {event.title}
                            </h3>
                            <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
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
                                    className="font-bold text-[#2189ff] no-underline"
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
    const schoolNameText = props.school?.name || props.name || 'School Portal';

    return (
        <div className="samsun-dark-theme relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-10 text-white">
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 25% 20%, rgba(33, 137, 255, 0.18), transparent 45%), radial-gradient(circle at 80% 80%, rgba(20, 40, 160, 0.25), transparent 50%)',
                }}
                aria-hidden="true"
            />

            <div className="relative z-10 grid w-full max-w-[920px] overflow-hidden rounded-[28px] border border-white/15 bg-[#0d0d10] shadow-[0_36px_90px_-24px_rgba(0,0,0,0.9)] lg:grid-cols-[0.92fr_1.08fr]">
                <div
                    className="relative flex flex-col justify-between p-8 text-white sm:p-10"
                    style={{
                        background:
                            'linear-gradient(155deg, #050507 0%, #0f172a 55%, #1428a0 100%)',
                    }}
                >
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-medium text-white no-underline transition hover:bg-white/15"
                        >
                            <span>←</span>
                            <span>Back to website</span>
                        </Link>
                        <div className="mt-6 inline-flex size-12 items-center justify-center rounded-2xl border border-[#2189ff]/40 bg-[#2189ff]/15 text-[#2189ff]">
                            <GraduationCap className="size-6" />
                        </div>
                        <h1 className="sd-display mt-5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            {schoolNameText}
                        </h1>
                        <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                            Connected Academics, Attendance, Fees &amp; Results
                            in one unified school portal.
                        </p>
                    </div>

                    <div className="mt-8 flex items-center gap-2 text-xs text-zinc-300">
                        <ShieldCheck className="size-4 text-[#2189ff]" />
                        <span>Secure School Account Sign-In</span>
                    </div>
                </div>

                <div className="flex flex-col justify-center bg-[#0d0d10] p-8 sm:p-10">
                    <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#2189ff]/40 bg-[#2189ff]/10 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#60a5fa] uppercase">
                        <LockKeyhole className="size-3" />
                        <span>Portal Access</span>
                    </div>
                    <h2 className="sd-display mt-3 text-2xl font-extrabold text-white">
                        Sign in to your account
                    </h2>
                    <p className="mt-1.5 text-sm text-zinc-400">
                        Enter your registered school email and password.
                    </p>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post('/login', {
                                onFinish: () => form.reset('password'),
                            });
                        }}
                        className="mt-6 space-y-5"
                    >
                        <div className="space-y-2">
                            <Label
                                htmlFor="sd-email"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300"
                            >
                                <Mail className="size-3.5 text-[#2189ff]" />
                                <span>Email address</span>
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
                                placeholder="name@school.edu.in"
                                className="h-12 rounded-xl border-white/15 bg-black text-sm text-white placeholder:text-zinc-500 focus:border-[#2189ff]"
                            />
                            {form.errors.email && (
                                <div className="text-xs font-medium text-red-400">
                                    {form.errors.email}
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor="sd-password"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300"
                            >
                                <LockKeyhole className="size-3.5 text-[#2189ff]" />
                                <span>Password</span>
                            </Label>
                            <Input
                                id="sd-password"
                                type="password"
                                required
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                                placeholder="••••••••"
                                className="h-12 rounded-xl border-white/15 bg-black text-sm text-white placeholder:text-zinc-500 focus:border-[#2189ff]"
                            />
                            {form.errors.password && (
                                <div className="text-xs font-medium text-red-400">
                                    {form.errors.password}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center space-x-2.5">
                            <Checkbox
                                id="sd-remember"
                                checked={form.data.remember}
                                onCheckedChange={(v) =>
                                    form.setData('remember', Boolean(v))
                                }
                                className="border-white/30 data-[state=checked]:border-[#2189ff] data-[state=checked]:bg-[#2189ff]"
                            />
                            <Label
                                htmlFor="sd-remember"
                                className="text-sm font-normal text-zinc-300"
                            >
                                Remember me on this device
                            </Label>
                        </div>

                        <Button
                            type="submit"
                            className="h-12 w-full rounded-full bg-white text-sm font-bold text-black transition hover:bg-[#2189ff] hover:text-white"
                            disabled={form.processing}
                        >
                            {form.processing ? (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            ) : (
                                <LockKeyhole className="mr-2 size-4" />
                            )}
                            <span>Sign in</span>
                        </Button>
                    </form>
                </div>
            </div>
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
