import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Building2,
    Calendar,
    ChevronDown,
    FlaskConical,
    GraduationCap,
    Laptop,
    Palette,
    Sparkles,
    Trophy,
    Users,
} from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { TenantThemeHomeSectionsProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

const SPACE_PALETTES = [
    {
        name: 'Warm Sand',
        label: 'Early Years & Reading Lounge',
        color: '#D6C3A5',
        accent: '#071D36',
        desc: 'Calming neutral tones crafted for focused reading and foundational learning.',
    },
    {
        name: 'Australis Teal',
        label: 'Science & Discovery Labs',
        color: '#007872',
        accent: '#E6F4F3',
        desc: 'Fresh botanical teal encouraging curiosity, experimentation, and clarity.',
    },
    {
        name: 'Brand Blue',
        label: 'Smart Classrooms & Robotics',
        color: '#0757A3',
        accent: '#EAF3FC',
        desc: 'Crisp signature blue supporting analytical thinking and digital collaboration.',
    },
    {
        name: 'Terracotta Gold',
        label: 'Fine Arts & Auditorium',
        color: '#C5A46D',
        accent: '#FAF6EE',
        desc: 'Warm creative ochre inspiring expression, music, drama, and stage confidence.',
    },
    {
        name: 'Midnight Navy',
        label: 'Senior Seminar & Library',
        color: '#071D36',
        accent: '#F1F5F9',
        desc: 'Refined deep navy fostering scholarly discipline and quiet concentration.',
    },
];

export default function ColourtrendThemeHomeSections({
    school,
    sections,
    page,
    links,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const [activeWing, setActiveWing] = React.useState<'australis' | 'finesse' | 'aspire'>('australis');
    const [activeSwatch, setActiveSwatch] = React.useState(0);
    const [openFaq, setOpenFaq] = React.useState<number | null>(0);
    const [catPage, setCatPage] = React.useState(0);

    const aboutHref =
        page.nav.find((i) => i.key === 'About Us')?.href ?? links.home;
    const academicsHref =
        page.nav.find((i) => i.key === 'Academics')?.href ?? links.home;
    const admissionsHref =
        page.nav.find((i) => i.key === 'Admissions')?.href ?? links.login;
    const facilitiesHref =
        page.nav.find((i) => i.key === 'Facilities')?.href ?? links.home;
    const blogsHref =
        page.nav.find((i) => i.key === 'Blogs')?.href ?? links.home;
    const galleryHref =
        page.nav.find((i) => i.key === 'Gallery')?.href ?? links.home;
    const contactHref =
        page.nav.find((i) => i.key === 'Contact')?.href ?? links.home;

    const programmes = (sections.programs ?? []).slice(0, 6);
    const facilities = (sections.facilities ?? []).slice(0, 4);
    const blogs = (sections.blogs ?? []).slice(0, 4);
    const gallery = (sections.gallery ?? []).slice(0, 4);
    const faqs = (sections.faqs ?? []).slice(0, 5);
    const stats = sections.stats ?? [];

    const wingConfig = {
        australis: {
            label: 'Australis',
            color: '#007872',
            bgTint: '#E6F4F3',
            title: translateWebsiteText(
                language,
                'Foundational & Primary Years',
                'बुनियादी एवं प्राथमिक शिक्षा',
            ),
            items: [
                { title: 'Phonics & Early Literacy', tag: 'Pre-Primary', icon: BookOpen },
                { title: 'Montessori Activity Studio', tag: 'Grades I - II', icon: Palette },
                { title: 'Numeracy & Logic Labs', tag: 'Grades III - V', icon: Sparkles },
                { title: 'Environmental Discovery', tag: 'Outdoor Learning', icon: Users },
            ],
        },
        finesse: {
            label: 'Finesse',
            color: '#202F6E',
            bgTint: '#EEF1FA',
            title: translateWebsiteText(
                language,
                'Middle & Secondary STEM',
                'माध्यमिक एवं विज्ञान वर्ग',
            ),
            items: [
                { title: 'Physics & Chemistry Labs', tag: 'Hands-On', icon: FlaskConical },
                { title: 'Coding & Robotics Studio', tag: 'AI Ready', icon: Laptop },
                { title: 'Olympiad & Reasoning', tag: 'Competitive', icon: Trophy },
                { title: 'Bilingual Communication', tag: 'Fluency', icon: BookOpen },
            ],
        },
        aspire: {
            label: 'Aspire',
            color: '#0757A3',
            bgTint: '#EAF3FC',
            title: translateWebsiteText(
                language,
                'Senior Secondary & Career Wings',
                'उच्च माध्यमिक एवं करियर मार्गदर्शन',
            ),
            items: [
                { title: 'Science, Commerce & Arts', tag: 'Streams', icon: GraduationCap },
                { title: 'Board Exam Mentorship', tag: '100% Focus', icon: Trophy },
                { title: 'University Counselling', tag: 'Career Path', icon: Building2 },
                { title: 'Leadership & Debate Guild', tag: 'Co-Curricular', icon: Users },
            ],
        },
    };

    const currentWing = wingConfig[activeWing];
    const currentSwatch = SPACE_PALETTES[activeSwatch];
    const heroPreviewImg =
        gallery[activeSwatch % Math.max(1, gallery.length)]?.image_url ||
        facilities[0]?.image_url ||
        null;

    return (
        <div className="bg-white">
            {/* 1. Explore Programmes Carousel (Shop by Category style) */}
            <section className="py-14">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <div className="ct-eyebrow">
                                {translateWebsiteText(
                                    language,
                                    'Explore By Stage',
                                    'शैक्षणिक स्तर',
                                )}
                            </div>
                            <h2 className="ct-section-title mt-2 text-[clamp(25px,2.2vw,34px)]">
                                {translateWebsiteText(
                                    language,
                                    'Academic Programmes & Pathways',
                                    'शैक्षणिक कार्यक्रम एवं मार्ग',
                                )}
                            </h2>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link
                                href={academicsHref}
                                className="ct-font-ui inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0757A3] uppercase hover:text-[#071D36]"
                            >
                                {translateWebsiteText(language, 'View all', 'सभी देखें')}
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </div>
                    </div>

                    <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {programmes
                            .slice(catPage * 3, catPage * 3 + 3)
                            .map((prog, idx) => {
                                const title = pickLocalizedValue(
                                    language,
                                    prog.title_en,
                                    prog.title_hi,
                                );
                                const desc = pickLocalizedValue(
                                    language,
                                    prog.description_en,
                                    prog.description_hi,
                                );
                                return (
                                    <Link
                                        key={title + idx}
                                        href={academicsHref}
                                        className="ct-card group overflow-hidden rounded-2xl"
                                    >
                                        <div className="relative h-52 overflow-hidden bg-[#F1F5F9]">
                                            {prog.image_url ? (
                                                <img
                                                    src={prog.image_url}
                                                    alt={title}
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div
                                                    className="flex h-full w-full items-center justify-center"
                                                    style={{
                                                        background:
                                                            'linear-gradient(135deg, #071D36 0%, #0757A3 100%)',
                                                    }}
                                                >
                                                    <GraduationCap className="size-12 text-[#C5A46D]" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#071D36]/70 via-transparent to-transparent" />
                                            <span className="ct-font-ui absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#00205B] shadow-xs">
                                                {prog.age_group || 'K-12'}
                                            </span>
                                        </div>
                                        <div className="p-5">
                                            <h3 className="text-lg font-extrabold text-[#00205B] group-hover:text-[#0757A3]">
                                                {title}
                                            </h3>
                                            <p className="ct-font-body-ui mt-1.5 line-clamp-2 text-sm text-[#64748B]">
                                                {desc}
                                            </p>
                                        </div>
                                    </Link>
                                );
                            })}
                    </div>

                    {programmes.length > 3 && (
                        <div className="mt-6 flex items-center justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => setCatPage((p) => (p === 0 ? 1 : 0))}
                                className="inline-flex size-9 items-center justify-center rounded-full border border-[#CBD5E1] text-[#071D36] transition hover:border-[#C5A46D] hover:bg-[#FAF6EE]"
                                aria-label="Previous programmes"
                            >
                                <ArrowLeft className="size-4" />
                            </button>
                            {[0, 1].map((dot) => (
                                <button
                                    key={dot}
                                    type="button"
                                    onClick={() => setCatPage(dot)}
                                    className={`h-2 rounded-full transition-all ${
                                        catPage === dot
                                            ? 'w-6 bg-[#C5A46D]'
                                            : 'w-2 bg-[#CBD5E1]'
                                    }`}
                                    aria-label={`Page ${dot + 1}`}
                                />
                            ))}
                            <button
                                type="button"
                                onClick={() => setCatPage((p) => (p === 0 ? 1 : 0))}
                                className="inline-flex size-9 items-center justify-center rounded-full border border-[#CBD5E1] text-[#071D36] transition hover:border-[#C5A46D] hover:bg-[#FAF6EE]"
                                aria-label="Next programmes"
                            >
                                <ArrowRight className="size-4" />
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* 2. Featured Facilities (Featured Products Pedestal Cards style) */}
            <section className="border-y border-[#E2E8F0] bg-[#F9FAFC] py-14">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <div className="ct-eyebrow">
                                {translateWebsiteText(
                                    language,
                                    'Featured Infrastructure',
                                    'प्रमुख सुविधाएं',
                                )}
                            </div>
                            <h2 className="ct-section-title mt-2 text-[clamp(25px,2.2vw,34px)]">
                                {translateWebsiteText(
                                    language,
                                    'Studio-Grade Learning Facilities',
                                    'आधुनिक शैक्षणिक संसाधन',
                                )}
                            </h2>
                        </div>
                        <Link
                            href={facilitiesHref}
                            className="ct-font-ui inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0757A3] uppercase hover:text-[#071D36]"
                        >
                            {translateWebsiteText(language, 'All facilities', 'सभी सुविधाएं')}
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>

                    <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {facilities.map((facility, idx) => {
                            const title = pickLocalizedValue(
                                language,
                                facility.title_en,
                                facility.title_hi,
                            );
                            const desc = pickLocalizedValue(
                                language,
                                facility.description_en,
                                facility.description_hi,
                            );
                            return (
                                <div
                                    key={title + idx}
                                    className="ct-card flex flex-col overflow-hidden rounded-2xl"
                                >
                                    <div className="ct-pedestal relative flex h-48 items-center justify-center overflow-hidden p-4">
                                        <span className="ct-font-ui absolute top-3 left-3 rounded-full bg-[#071D36] px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase">
                                            {translateWebsiteText(language, 'Campus', 'परिसर')}
                                        </span>
                                        {facility.image_url ? (
                                            <img
                                                src={facility.image_url}
                                                alt={title}
                                                className="h-full w-full rounded-xl object-cover"
                                            />
                                        ) : (
                                            <Building2 className="size-14 text-[#0757A3]" />
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col justify-between p-5">
                                        <div>
                                            <div className="ct-font-ui text-[11px] font-bold tracking-wider text-[#0757A3] uppercase">
                                                {school.short_name || 'Campus'}
                                            </div>
                                            <h3 className="mt-1 text-base font-extrabold text-[#00205B]">
                                                {title}
                                            </h3>
                                            <p className="ct-font-body-ui mt-2 line-clamp-2 text-xs leading-5 text-[#64748B]">
                                                {desc}
                                            </p>
                                        </div>
                                        <Link
                                            href={facilitiesHref}
                                            className="ct-font-ui mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold tracking-wider text-white uppercase transition hover:opacity-90"
                                            style={{ backgroundColor: palette.primary }}
                                        >
                                            {translateWebsiteText(
                                                language,
                                                'View Facility',
                                                'विवरण देखें',
                                            )}
                                            <ArrowRight className="size-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 3. Dark Navy Admissions & Scholarships Promotions (3-Column Dark Cards) */}
            <section className="py-14">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    <div className="ct-eyebrow">
                        {translateWebsiteText(
                            language,
                            'Admissions & Highlights',
                            'प्रवेश एवं मुख्य आकर्षण',
                        )}
                    </div>
                    <h2 className="ct-section-title mt-2 text-[clamp(25px,2.2vw,34px)]">
                        {translateWebsiteText(
                            language,
                            'Key Pathways & Scholarships',
                            'प्रमुख छात्रवृत्ति एवं प्रवेश अवसर',
                        )}
                    </h2>

                    <div className="mt-7 grid gap-5 md:grid-cols-3">
                        {[
                            {
                                badge: translateWebsiteText(language, 'Open Now', 'प्रवेश प्रारंभ'),
                                title: translateWebsiteText(
                                    language,
                                    'Admissions Open for New Session',
                                    'नए सत्र के लिए प्रवेश प्रारंभ',
                                ),
                                desc: translateWebsiteText(
                                    language,
                                    'Submit online enquiry, schedule a campus tour, and complete student assessment.',
                                    'ऑनलाइन आवेदन करें और कैंपस भ्रमण का समय निर्धारित करें।',
                                ),
                                href: admissionsHref,
                            },
                            {
                                badge: translateWebsiteText(language, 'Merit Award', 'मेधावी सम्मान'),
                                title: translateWebsiteText(
                                    language,
                                    'Academic & Sports Scholarships',
                                    'शैक्षणिक एवं खेल छात्रवृत्ति',
                                ),
                                desc: translateWebsiteText(
                                    language,
                                    'Up to 100% tuition fee waiver for district rank holders and national athletes.',
                                    'मेधावी छात्रों और खिलाड़ियों के लिए विशेष शुल्क छूट।',
                                ),
                                href: aboutHref,
                            },
                            {
                                badge: translateWebsiteText(language, 'Digital Ready', 'डिजिटल पोर्टल'),
                                title: translateWebsiteText(
                                    language,
                                    'Parent & Student Live Portal',
                                    'अभिभावक एवं विद्यार्थी पोर्टल',
                                ),
                                desc: translateWebsiteText(
                                    language,
                                    'Track attendance, exam reports, fee receipts, and homework in real time.',
                                    'उपस्थिति, परीक्षा परिणाम और शुल्क रसीद ऑनलाइन देखें।',
                                ),
                                href: links.login,
                            },
                        ].map((promo) => (
                            <div
                                key={promo.title}
                                className="flex flex-col justify-between rounded-2xl p-7 text-white shadow-lg transition hover:-translate-y-1"
                                style={{ backgroundColor: palette.primary }}
                            >
                                <div>
                                    <span
                                        className="ct-font-ui inline-block rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase"
                                        style={{
                                            backgroundColor: 'rgba(197, 164, 109, 0.18)',
                                            color: palette.secondary,
                                        }}
                                    >
                                        {promo.badge}
                                    </span>
                                    <h3 className="mt-4 text-xl font-extrabold text-white">
                                        {promo.title}
                                    </h3>
                                    <p className="ct-font-body-ui mt-2 text-sm leading-6 text-[#C9D3DF]">
                                        {promo.desc}
                                    </p>
                                </div>
                                <Link
                                    href={promo.href}
                                    className="ct-font-ui mt-6 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#C5A46D] uppercase hover:text-[#D8BC8A]"
                                >
                                    {translateWebsiteText(language, 'Learn more', 'और जानें')}
                                    <ArrowRight className="size-3.5" />
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 4. Segmented Campus Wings Showcase ("Our Brands" style with multi-color rule) */}
            <section className="border-t border-[#E2E8F0] bg-white py-14">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <div className="ct-eyebrow">
                                {translateWebsiteText(
                                    language,
                                    'Our Academic Wings',
                                    'हमारे शैक्षणिक प्रभाग',
                                )}
                            </div>
                            <h2 className="ct-section-title mt-2 text-[clamp(25px,2.2vw,34px)]">
                                {translateWebsiteText(
                                    language,
                                    'Find the Right Wing for Every Learner',
                                    'हर विद्यार्थी के लिए उपयुक्त शैक्षणिक विंग',
                                )}
                            </h2>
                        </div>

                        <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                            {(['australis', 'finesse', 'aspire'] as const).map(
                                (key) => {
                                    const cfg = wingConfig[key];
                                    const active = activeWing === key;
                                    return (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => setActiveWing(key)}
                                            className={`ct-font-ui rounded-full px-4 py-1.5 text-xs font-bold transition ${
                                                active
                                                    ? 'text-white shadow-xs'
                                                    : 'text-[#64748B] hover:text-[#071D36]'
                                            }`}
                                            style={
                                                active
                                                    ? { backgroundColor: cfg.color }
                                                    : undefined
                                            }
                                        >
                                            {cfg.label}
                                        </button>
                                    );
                                },
                            )}
                        </div>
                    </div>

                    <div className="ct-brand-rule mt-5" />

                    <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {currentWing.items.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.title}
                                    className="ct-card flex flex-col justify-between rounded-2xl p-6"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span
                                                className="inline-flex size-11 items-center justify-center rounded-xl text-white"
                                                style={{
                                                    backgroundColor: currentWing.color,
                                                }}
                                            >
                                                <Icon className="size-5" />
                                            </span>
                                            <span
                                                className="ct-font-ui rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                                                style={{
                                                    backgroundColor: currentWing.bgTint,
                                                    color: currentWing.color,
                                                }}
                                            >
                                                {item.tag}
                                            </span>
                                        </div>
                                        <h3 className="mt-4 text-base font-extrabold text-[#00205B]">
                                            {item.title}
                                        </h3>
                                        <p className="ct-font-body-ui mt-1.5 text-xs leading-5 text-[#64748B]">
                                            {currentWing.title}
                                        </p>
                                    </div>
                                    <Link
                                        href={academicsHref}
                                        className="ct-font-ui mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase"
                                        style={{ color: currentWing.color }}
                                    >
                                        {translateWebsiteText(
                                            language,
                                            'Explore curriculum',
                                            'पाठ्यक्रम देखें',
                                        )}
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 5. Interactive Colour & Campus Mood Explorer (Colourtrend Signature Section) */}
            <section className="py-10">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    <div className="grid items-center gap-8 rounded-3xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-10 lg:grid-cols-2">
                        <div>
                            <div className="ct-eyebrow">
                                {translateWebsiteText(
                                    language,
                                    'Interactive Campus Palette',
                                    'कैंपस वातावरण अन्वेषक',
                                )}
                            </div>
                            <h2 className="ct-section-title mt-2 text-[clamp(24px,2.2vw,34px)]">
                                {translateWebsiteText(
                                    language,
                                    'Experience Our Learning Environments',
                                    'हमारे रचनात्मक शिक्षण कक्षों का अनुभव करें',
                                )}
                            </h2>
                            <p className="ct-font-body-ui mt-3 text-sm leading-6 text-[#64748B]">
                                {currentSwatch.desc}
                            </p>

                            <div className="mt-6 flex flex-wrap gap-2.5">
                                {SPACE_PALETTES.map((swatch, idx) => {
                                    const active = idx === activeSwatch;
                                    return (
                                        <button
                                            key={swatch.name}
                                            type="button"
                                            onClick={() => setActiveSwatch(idx)}
                                            className={`ct-font-ui inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
                                                active
                                                    ? 'border-[#071D36] bg-white text-[#071D36] ring-2 ring-[#C5A46D]/40'
                                                    : 'border-[#CBD5E1] bg-white/80 text-[#64748B] hover:border-[#071D36]'
                                            }`}
                                        >
                                            <span
                                                className="size-3.5 rounded-full border border-black/10"
                                                style={{ backgroundColor: swatch.color }}
                                            />
                                            {swatch.name}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <Link
                                    href={galleryHref}
                                    className="ct-font-ui inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold tracking-wider text-white uppercase transition hover:opacity-90"
                                    style={{ backgroundColor: palette.primary }}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'Explore Campus Gallery',
                                        'कैंपस गैलरी देखें',
                                    )}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </div>

                        <div
                            className="relative overflow-hidden rounded-2xl p-4 transition-colors duration-500 sm:p-6"
                            style={{ backgroundColor: currentSwatch.color }}
                        >
                            <div className="relative h-64 overflow-hidden rounded-xl bg-white shadow-lg sm:h-72">
                                {heroPreviewImg ? (
                                    <img
                                        src={heroPreviewImg}
                                        alt={currentSwatch.label}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div
                                        className="flex h-full w-full items-center justify-center"
                                        style={{ backgroundColor: currentSwatch.accent }}
                                    >
                                        <Palette
                                            className="size-16"
                                            style={{ color: currentSwatch.color }}
                                        />
                                    </div>
                                )}
                                <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-xl bg-white/95 px-4 py-2.5 shadow-md backdrop-blur-xs">
                                    <div>
                                        <div className="text-xs font-extrabold text-[#00205B]">
                                            {currentSwatch.label}
                                        </div>
                                        <div className="ct-font-body-ui text-[11px] text-[#64748B]">
                                            {currentSwatch.name}
                                        </div>
                                    </div>
                                    <span
                                        className="size-6 rounded-full border border-black/10"
                                        style={{ backgroundColor: currentSwatch.color }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. Stats & Inspiration Hub / Latest Blogs */}
            {stats.length > 0 && (
                <section
                    className="py-10 text-white"
                    style={{ backgroundColor: palette.primary }}
                >
                    <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-6 px-4 sm:grid-cols-4 sm:px-8">
                        {stats.slice(0, 4).map((stat, idx) => (
                            <div
                                key={stat.label_en + idx}
                                className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center"
                            >
                                <div className="ct-font-num text-3xl font-extrabold text-[#C5A46D]">
                                    {stat.value}
                                </div>
                                <div className="ct-font-body-ui mt-1 text-xs font-semibold tracking-wider text-[#DCE4EE] uppercase">
                                    {pickLocalizedValue(
                                        language,
                                        stat.label_en,
                                        stat.label_hi,
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {blogs.length > 0 && (
                <section className="py-14">
                    <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <div className="ct-eyebrow">
                                    {translateWebsiteText(
                                        language,
                                        'Inspiration Hub',
                                        'समाचार एवं लेख',
                                    )}
                                </div>
                                <h2 className="ct-section-title mt-2 text-[clamp(25px,2.2vw,34px)]">
                                    {translateWebsiteText(
                                        language,
                                        'Latest From Our School Journal',
                                        'विद्यालय पत्रिका से नवीनतम लेख',
                                    )}
                                </h2>
                            </div>
                            <Link
                                href={blogsHref}
                                className="ct-font-ui inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0757A3] uppercase hover:text-[#071D36]"
                            >
                                {translateWebsiteText(
                                    language,
                                    'View all articles',
                                    'सभी लेख देखें',
                                )}
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </div>

                        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {blogs.map((post) => (
                                <Link
                                    key={post.slug}
                                    href={post.url}
                                    className="ct-card group flex flex-col overflow-hidden rounded-2xl"
                                >
                                    <div className="h-44 overflow-hidden bg-[#F1F5F9]">
                                        {post.image ? (
                                            <img
                                                src={post.image}
                                                alt={post.title}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center bg-[#EAF3FC]">
                                                <Calendar className="size-10 text-[#0757A3]" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col justify-between p-5">
                                        <div>
                                            <div className="ct-font-ui flex items-center gap-2 text-[11px] font-bold text-[#0757A3] uppercase">
                                                <span>{post.category}</span>
                                                {post.date && (
                                                    <span className="text-[#94A3B8]">
                                                        • {post.date}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="mt-2 line-clamp-2 text-base font-extrabold text-[#00205B] group-hover:text-[#0757A3]">
                                                {post.title}
                                            </h3>
                                            <p className="ct-font-body-ui mt-2 line-clamp-2 text-xs leading-5 text-[#64748B]">
                                                {post.excerpt}
                                            </p>
                                        </div>
                                        <span className="ct-font-ui mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0757A3]">
                                            {translateWebsiteText(
                                                language,
                                                'Read article',
                                                'लेख पढ़ें',
                                            )}
                                            <ArrowRight className="size-3.5" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 7. FAQ & Ready to Transform / Admissions Callout */}
            <section className="border-t border-[#E2E8F0] bg-[#F9FAFC] py-14">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    {faqs.length > 0 && (
                        <div className="mb-12 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
                            <div>
                                <div className="ct-eyebrow">
                                    {translateWebsiteText(language, 'FAQ', 'सामान्य प्रश्न')}
                                </div>
                                <h2 className="ct-section-title mt-2 text-3xl">
                                    {translateWebsiteText(
                                        language,
                                        'Frequently Asked Questions',
                                        'अक्सर पूछे जाने वाले प्रश्न',
                                    )}
                                </h2>
                                <p className="ct-font-body-ui mt-3 text-sm leading-6 text-[#64748B]">
                                    {translateWebsiteText(
                                        language,
                                        'Quick answers for parents regarding admissions, transport, and academic schedules.',
                                        'प्रवेश, परिवहन और शैक्षणिक समय-सारणी से जुड़े सामान्य प्रश्न।',
                                    )}
                                </p>
                            </div>
                            <div className="space-y-3">
                                {faqs.map((faq, idx) => {
                                    const isOpen = openFaq === idx;
                                    return (
                                        <div
                                            key={idx}
                                            className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4"
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenFaq(isOpen ? null : idx)
                                                }
                                                className="flex w-full items-center justify-between gap-4 text-left text-sm font-extrabold text-[#00205B]"
                                            >
                                                <span>
                                                    {pickLocalizedValue(
                                                        language,
                                                        faq.question_en,
                                                        faq.question_hi,
                                                    )}
                                                </span>
                                                <ChevronDown
                                                    className={`size-4 shrink-0 text-[#0757A3] transition-transform ${
                                                        isOpen ? 'rotate-180' : ''
                                                    }`}
                                                />
                                            </button>
                                            {isOpen && (
                                                <p className="ct-font-body-ui mt-3 text-sm leading-6 text-[#64748B]">
                                                    {pickLocalizedValue(
                                                        language,
                                                        faq.answer_en,
                                                        faq.answer_hi,
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Dark Navy Callout Box (matching Colourtrend "Ready To Transform Your Home?") */}
                    <div
                        className="relative overflow-hidden rounded-3xl px-6 py-10 text-white shadow-xl sm:px-12 sm:py-12"
                        style={{
                            background:
                                'linear-gradient(135deg, #071D36 0%, #173B60 70%, #0757A3 100%)',
                        }}
                    >
                        <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                            <div>
                                <div className="ct-eyebrow">
                                    {translateWebsiteText(
                                        language,
                                        'Begin Their Journey',
                                        'उज्ज्वल शुरुआत',
                                    )}
                                </div>
                                <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                                    {translateWebsiteText(
                                        language,
                                        'Ready to Join Our School Community?',
                                        'हमारे विद्यालय परिवार से जुड़ने के लिए तैयार हैं?',
                                    )}
                                </h2>
                                <p className="ct-font-body-ui mt-2 max-w-xl text-sm text-[#DCE4EE]">
                                    {translateWebsiteText(
                                        language,
                                        'Explore our admissions process or speak directly with our academic counsellors.',
                                        'प्रवेश प्रक्रिया की जानकारी लें या हमारे काउंसलर से बात करें।',
                                    )}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <Link
                                    href={admissionsHref}
                                    className="ct-font-ui inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold tracking-wider text-[#071D36] uppercase transition hover:bg-[#D8BC8A]"
                                    style={{ backgroundColor: palette.secondary }}
                                >
                                    {translateWebsiteText(
                                        language,
                                        'Apply Now',
                                        'प्रवेश आवेदन',
                                    )}
                                    <ArrowRight className="size-4" />
                                </Link>
                                <Link
                                    href={contactHref}
                                    className="ct-font-ui inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3 text-xs font-bold tracking-wider text-white uppercase transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
                                >
                                    {translateWebsiteText(
                                        language,
                                        'Talk to Our Team',
                                        'संपर्क करें',
                                    )}
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
