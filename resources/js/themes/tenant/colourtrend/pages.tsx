import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BookOpen,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    Compass,
    GraduationCap,
    Images,
    LockKeyhole,
    Mail,
    MapPin,
    Phone,
    Search,
    ShieldCheck,
    Sparkles,
    Users,
} from 'lucide-react';
import * as React from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    schoolBoard,
    schoolContactHours,
    schoolLocation,
    schoolName,
    schoolSlogan,
} from '@/components/school/website-localized';
import type { SchoolWebsiteProps } from '@/types/school';
import type { TenantThemePages } from '../types';
import Shell from './shell';
import manifest from './theme.json';

const palette = manifest.palette;

function About(props: SchoolWebsiteProps) {
    const { language } = useWebsiteLanguage();
    const name = schoolName(props.school, language);
    const slogan = schoolSlogan(props.school, language);
    const stats = props.sections.stats ?? [];
    const aboutImg = props.sections.facilities?.[0]?.image_url || props.sections.gallery?.[0]?.image_url || null;
    const admissionsHref = props.page.nav.find((i) => i.key === 'Admissions')?.href ?? props.links.login;
    const academicsHref = props.page.nav.find((i) => i.key === 'Academics')?.href ?? props.links.home;
    const contactHref = props.page.nav.find((i) => i.key === 'Contact')?.href ?? props.links.home;

    const kpis =
        stats.length >= 4
            ? stats.slice(0, 4).map((s) => ({
                  value: s.value,
                  label: pickLocalizedValue(language, s.label_en, s.label_hi),
              }))
            : [
                  { value: 'K–12', label: translateWebsiteText(language, 'Complete Schooling', 'नर्सरी से 12वीं') },
                  { value: '3 Wings', label: translateWebsiteText(language, 'Structured Stages', 'शैक्षणिक प्रभाग') },
                  { value: '100%', label: translateWebsiteText(language, 'Dedicated Care', 'समर्पित देखभाल') },
                  { value: 'ISO 9001', label: translateWebsiteText(language, 'Quality Standards', 'गुणवत्ता मानक') },
              ];

    return (
        <Shell
            {...props}
            eyebrow={translateWebsiteText(language, 'About Our School', 'हमारे विद्यालय के बारे में')}
            title={translateWebsiteText(language, `About ${name}`, `${name} का परिचय`)}
            intro={slogan}
            heroContent={
                <div className="flex flex-wrap gap-3">
                    <Link
                        href={academicsHref}
                        className="ct-font-ui inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold tracking-wider text-[#071D36] uppercase transition hover:bg-[#D8BC8A]"
                        style={{ backgroundColor: palette.secondary }}
                    >
                        {translateWebsiteText(language, 'Explore Academics', 'पाठ्यक्रम देखें')}
                        <ArrowRight className="size-3.5" />
                    </Link>
                    <Link
                        href={contactHref}
                        className="ct-font-ui inline-flex items-center gap-2 rounded-full border border-white/35 px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition hover:border-[#C5A46D]"
                    >
                        {translateWebsiteText(language, 'Talk to Our Team', 'संपर्क करें')}
                    </Link>
                </div>
            }
        >
            {/* KPI Strip */}
            <section className="py-10">
                <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-4 px-4 sm:grid-cols-4 sm:px-8">
                    {kpis.map((kpi) => (
                        <div key={kpi.label} className="ct-card rounded-2xl p-6 text-center">
                            <div className="ct-font-num text-3xl font-extrabold text-[#071D36]">{kpi.value}</div>
                            <div className="ct-font-body-ui mt-1 text-xs font-semibold tracking-wider text-[#64748B] uppercase">
                                {kpi.label}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Split Our Story */}
            <section className="py-8">
                <div className="mx-auto grid max-w-[1600px] items-center gap-10 px-4 sm:px-8 lg:grid-cols-2">
                    <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
                        {aboutImg ? (
                            <img src={aboutImg} alt={name} className="h-80 w-full object-cover sm:h-96" />
                        ) : (
                            <div className="flex h-80 items-center justify-center bg-[#071D36] sm:h-96">
                                <GraduationCap className="size-20 text-[#C5A46D]" />
                            </div>
                        )}
                        <span
                            className="ct-font-ui absolute top-4 left-4 rounded-full px-4 py-1.5 text-xs font-extrabold text-[#071D36] shadow-md"
                            style={{ backgroundColor: palette.secondary }}
                        >
                            {schoolBoard(props.school, language)}
                        </span>
                    </div>

                    <div>
                        <div className="ct-eyebrow">{translateWebsiteText(language, 'Our Story', 'हमारी कहानी')}</div>
                        <h2 className="ct-section-title mt-2 text-3xl">
                            {translateWebsiteText(language, 'Crafted Around Precision & Student Care', 'सटीक शिक्षा और विद्यार्थी देखभाल के लिए समर्पित')}
                        </h2>
                        <p className="ct-font-body-ui mt-4 text-sm leading-7 text-[#64748B]">
                            {slogan}
                        </p>
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            {[
                                translateWebsiteText(language, 'Balanced STEM & Humanities', 'विज्ञान एवं कला का संतुलन'),
                                translateWebsiteText(language, 'Dedicated Mentor Faculty', 'अनुभवी शिक्षक टीम'),
                                translateWebsiteText(language, 'Safe & Modern Campus', 'सुरक्षित एवं आधुनिक परिसर'),
                                translateWebsiteText(language, 'Transparent Parent Portal', 'पारदर्शी अभिभावक पोर्टल'),
                            ].map((point) => (
                                <div key={point} className="flex items-center gap-2 text-sm font-semibold text-[#00205B]">
                                    <CheckCircle2 className="size-4 shrink-0 text-[#C5A46D]" />
                                    <span>{point}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 3-Column Our Community */}
            <section className="border-t border-[#E2E8F0] bg-[#F9FAFC] py-14">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    <div className="ct-eyebrow">{translateWebsiteText(language, 'Our Community', 'हमारा समुदाय')}</div>
                    <h2 className="ct-section-title mt-2 text-3xl">
                        {translateWebsiteText(language, 'Three Pillars of Campus Life', 'कैंपस जीवन के तीन स्तंभ')}
                    </h2>

                    <div className="mt-7 grid gap-6 md:grid-cols-3">
                        {[
                            {
                                icon: Users,
                                title: translateWebsiteText(language, 'Students', 'विद्यार्थी'),
                                desc: translateWebsiteText(language, 'Encouraged to ask questions, build projects, and lead with confidence.', 'प्रश्न पूछने, प्रोजेक्ट बनाने और आत्मविश्वास से आगे बढ़ने के लिए प्रेरित।'),
                            },
                            {
                                icon: ShieldCheck,
                                title: translateWebsiteText(language, 'Parents', 'अभिभावक'),
                                desc: translateWebsiteText(language, 'Connected through live attendance, report cards, and regular mentor meets.', 'लाइव उपस्थिति, रिपोर्ट कार्ड और नियमित संवाद के माध्यम से जुड़े।'),
                            },
                            {
                                icon: Award,
                                title: translateWebsiteText(language, 'Faculty', 'शिक्षकगण'),
                                desc: translateWebsiteText(language, 'Subject specialists committed to clarity, warmth, and academic rigour.', 'स्पष्टता, स्नेह और शैक्षणिक गुणवत्ता के प्रति समर्पित विशेषज्ञ।'),
                            },
                        ].map((card) => {
                            const Icon = card.icon;
                            return (
                                <div key={card.title} className="ct-card rounded-2xl p-6">
                                    <span
                                        className="inline-flex size-11 items-center justify-center rounded-xl text-white"
                                        style={{ backgroundColor: palette.primary }}
                                    >
                                        <Icon className="size-5 text-[#C5A46D]" />
                                    </span>
                                    <h3 className="mt-4 text-lg font-extrabold text-[#00205B]">{card.title}</h3>
                                    <p className="ct-font-body-ui mt-2 text-sm leading-6 text-[#64748B]">{card.desc}</p>
                                    <Link
                                        href={admissionsHref}
                                        className="ct-font-ui mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0757A3] uppercase"
                                    >
                                        {translateWebsiteText(language, 'Learn more', 'और जानें')}
                                        <ArrowRight className="size-3.5" />
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        </Shell>
    );
}

function Academics(props: SchoolWebsiteProps) {
    const { language } = useWebsiteLanguage();
    const programs = props.sections.programs ?? [];

    return (
        <Shell
            {...props}
            eyebrow={translateWebsiteText(language, 'Curriculum & Wings', 'पाठ्यक्रम एवं प्रभाग')}
            title={translateWebsiteText(language, 'Academics', 'शैक्षणिक विवरण')}
            intro={translateWebsiteText(
                language,
                'Structured learning pathways from foundational years to senior secondary board preparation.',
                'बुनियादी कक्षाओं से लेकर उच्च माध्यमिक बोर्ड परीक्षा तक सुव्यवस्थित पाठ्यक्रम।',
            )}
        >
            <section className="py-12">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    <div className="ct-brand-rule mb-8" />
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {programs.map((prog, idx) => {
                            const title = pickLocalizedValue(language, prog.title_en, prog.title_hi);
                            const desc = pickLocalizedValue(language, prog.description_en, prog.description_hi);
                            return (
                                <div key={title + idx} className="ct-card flex flex-col overflow-hidden rounded-2xl">
                                    <div className="ct-pedestal flex h-44 items-center justify-center overflow-hidden p-4">
                                        {prog.image_url ? (
                                            <img src={prog.image_url} alt={title} className="h-full w-full rounded-xl object-cover" />
                                        ) : (
                                            <BookOpen className="size-12 text-[#0757A3]" />
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col justify-between p-6">
                                        <div>
                                            <span className="ct-font-ui inline-block rounded-full bg-[#EAF3FC] px-3 py-1 text-[11px] font-bold text-[#0757A3]">
                                                {prog.age_group || 'K-12'}
                                            </span>
                                            <h3 className="mt-3 text-lg font-extrabold text-[#00205B]">{title}</h3>
                                            <p className="ct-font-body-ui mt-2 text-sm leading-6 text-[#64748B]">{desc}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        </Shell>
    );
}

function Admissions(props: SchoolWebsiteProps) {
    const { language } = useWebsiteLanguage();
    const steps = props.sections.admissions?.steps ?? [];
    const contactHref = props.page.nav.find((i) => i.key === 'Contact')?.href ?? props.links.home;

    return (
        <Shell
            {...props}
            eyebrow={translateWebsiteText(language, 'Admissions Desk', 'प्रवेश कार्यालय')}
            title={translateWebsiteText(language, 'Admissions', 'प्रवेश प्रक्रिया')}
            intro={translateWebsiteText(
                language,
                'A transparent, welcoming step-by-step admissions journey for families.',
                'परिवारों के लिए सरल, पारदर्शी और सहयोगी प्रवेश प्रक्रिया।',
            )}
        >
            <section className="py-12">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        {steps.map((step, idx) => (
                            <div key={idx} className="ct-card rounded-2xl p-6">
                                <span
                                    className="ct-font-num inline-flex size-10 items-center justify-center rounded-xl text-sm font-extrabold text-[#071D36]"
                                    style={{ backgroundColor: palette.secondary }}
                                >
                                    0{idx + 1}
                                </span>
                                <h3 className="mt-4 text-lg font-extrabold text-[#00205B]">
                                    {pickLocalizedValue(language, step.title_en, step.title_hi)}
                                </h3>
                                <p className="ct-font-body-ui mt-2 text-sm leading-6 text-[#64748B]">
                                    {pickLocalizedValue(language, step.description_en, step.description_hi)}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div
                        className="mt-10 flex flex-col items-start justify-between gap-6 rounded-3xl p-8 text-white sm:flex-row sm:items-center"
                        style={{ backgroundColor: palette.primary }}
                    >
                        <div>
                            <div className="ct-eyebrow">{translateWebsiteText(language, 'Need Assistance?', 'सहायता चाहिए?')}</div>
                            <h3 className="mt-2 text-2xl font-extrabold text-white">
                                {translateWebsiteText(language, 'Schedule a Personal Campus Tour', 'कैंपस भ्रमण का समय बुक करें')}
                            </h3>
                        </div>
                        <Link
                            href={contactHref}
                            className="ct-font-ui inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold tracking-wider text-[#071D36] uppercase"
                            style={{ backgroundColor: palette.secondary }}
                        >
                            {translateWebsiteText(language, 'Contact Admissions', 'संपर्क करें')}
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            </section>
        </Shell>
    );
}

function Facilities(props: SchoolWebsiteProps) {
    const { language } = useWebsiteLanguage();
    const facilities = props.sections.facilities ?? [];

    return (
        <Shell
            {...props}
            eyebrow={translateWebsiteText(language, 'Campus Infrastructure', 'परिसर सुविधाएं')}
            title={translateWebsiteText(language, 'Facilities', 'सुविधाएं')}
            intro={translateWebsiteText(
                language,
                'Purpose-built laboratories, digital classrooms, libraries, and sports arenas.',
                'आधुनिक प्रयोगशालाएं, डिजिटल कक्षाएं, पुस्तकालय और खेल मैदान।',
            )}
        >
            <section className="py-12">
                <div className="mx-auto grid max-w-[1600px] gap-6 px-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
                    {facilities.map((facility, idx) => {
                        const title = pickLocalizedValue(language, facility.title_en, facility.title_hi);
                        const desc = pickLocalizedValue(language, facility.description_en, facility.description_hi);
                        return (
                            <div key={title + idx} className="ct-card overflow-hidden rounded-2xl">
                                <div className="ct-pedestal flex h-52 items-center justify-center overflow-hidden p-4">
                                    {facility.image_url ? (
                                        <img src={facility.image_url} alt={title} className="h-full w-full rounded-xl object-cover" />
                                    ) : (
                                        <Building2 className="size-14 text-[#0757A3]" />
                                    )}
                                </div>
                                <div className="p-6">
                                    <h3 className="text-lg font-extrabold text-[#00205B]">{title}</h3>
                                    <p className="ct-font-body-ui mt-2 text-sm leading-6 text-[#64748B]">{desc}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </Shell>
    );
}

function Contact(props: SchoolWebsiteProps) {
    const { language } = useWebsiteLanguage();
    const location = schoolLocation(props.school, language);
    const hours =
        Object.values(schoolContactHours(props.sections, language)).find(Boolean) ??
        'Mon - Sat: 08:00 AM - 04:00 PM';

    return (
        <Shell
            {...props}
            eyebrow={translateWebsiteText(language, 'Get In Touch', 'संपर्क करें')}
            title={translateWebsiteText(language, 'Contact Us', 'संपर्क विवरण')}
            intro={translateWebsiteText(
                language,
                'Reach our school office for admissions, parent support, or campus visits.',
                'प्रवेश, अभिभावक सहायता या कैंपस भ्रमण के लिए कार्यालय से संपर्क करें।',
            )}
        >
            <section className="py-12">
                <div className="mx-auto grid max-w-[1600px] gap-6 px-4 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
                    {[
                        { icon: MapPin, label: translateWebsiteText(language, 'Campus Address', 'परिसर पता'), value: location || 'Main Campus' },
                        { icon: Phone, label: translateWebsiteText(language, 'Phone', 'फोन'), value: props.school.phone || '+91 00000 00000' },
                        { icon: Mail, label: translateWebsiteText(language, 'Email', 'ईमेल'), value: props.school.email || 'office@school.edu' },
                        { icon: Clock, label: translateWebsiteText(language, 'Office Hours', 'कार्यालय समय'), value: hours },
                    ].map((card) => {
                        const Icon = card.icon;
                        return (
                            <div key={card.label} className="ct-card rounded-2xl p-6">
                                <span
                                    className="inline-flex size-11 items-center justify-center rounded-xl text-white"
                                    style={{ backgroundColor: palette.primary }}
                                >
                                    <Icon className="size-5 text-[#C5A46D]" />
                                </span>
                                <div className="ct-font-ui mt-4 text-xs font-bold tracking-wider text-[#0757A3] uppercase">
                                    {card.label}
                                </div>
                                <div className="mt-1.5 text-sm font-bold text-[#00205B]">{card.value}</div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </Shell>
    );
}

function Blogs(props: SchoolWebsiteProps) {
    const { language } = useWebsiteLanguage();
    const posts = props.sections.blogs ?? [];
    const [selectedCategory, setSelectedCategory] = React.useState('All');
    const [query, setQuery] = React.useState('');

    const categories = React.useMemo(() => {
        const set = new Set<string>(['All']);
        posts.forEach((p) => {
            if (p.category) set.add(p.category);
        });
        return Array.from(set);
    }, [posts]);

    const filtered = React.useMemo(() => {
        return posts.filter((p) => {
            const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
            const q = query.trim().toLowerCase();
            const textMatch =
                !q ||
                p.title.toLowerCase().includes(q) ||
                p.excerpt.toLowerCase().includes(q);
            return catMatch && textMatch;
        });
    }, [posts, selectedCategory, query]);

    const contactHref = props.page.nav.find((i) => i.key === 'Contact')?.href ?? props.links.home;

    return (
        <Shell
            {...props}
            eyebrow={translateWebsiteText(language, 'Colourtrend Journal', 'विद्यालय पत्रिका')}
            title={translateWebsiteText(language, 'Our Blog', 'हमारे ब्लॉग')}
            intro={translateWebsiteText(
                language,
                'Stories, academic guides, student achievements, and campus updates.',
                'कहानियां, शैक्षणिक मार्गदर्शन, छात्र उपलब्धियां और कैंपस समाचार।',
            )}
        >
            <section className="py-10">
                <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
                    {/* Colourtrend Blog Filter & Pill Search Toolbar */}
                    <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-center">
                        <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => {
                                const active = selectedCategory === cat;
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`ct-font-ui rounded-full px-4 py-2 text-xs font-bold transition ${
                                            active
                                                ? 'text-white'
                                                : 'border border-[#CBD5E1] bg-white text-[#182230] hover:border-[#071D36]'
                                        }`}
                                        style={active ? { backgroundColor: palette.primary } : undefined}
                                    >
                                        {cat === 'All'
                                            ? translateWebsiteText(language, 'All Articles', 'सभी लेख')
                                            : cat}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex w-full items-center rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 md:w-80">
                            <Search className="mr-2 size-4 text-[#7C8798]" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={translateWebsiteText(
                                    language,
                                    'Search blog articles...',
                                    'लेख खोजें...',
                                )}
                                className="ct-font-body-ui w-full bg-transparent text-sm text-[#182230] placeholder-[#7C8798] outline-none"
                            />
                        </div>
                    </div>

                    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {filtered.map((post) => (
                            <Link key={post.slug} href={post.url} className="ct-card group flex flex-col overflow-hidden rounded-2xl">
                                <div className="h-52 overflow-hidden bg-[#F1F5F9]">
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
                                <div className="flex flex-1 flex-col justify-between p-6">
                                    <div>
                                        <div className="ct-font-ui flex items-center gap-2 text-[11px] font-bold text-[#0757A3] uppercase">
                                            <span className="rounded-full bg-[#EAF3FC] px-2.5 py-0.5">{post.category}</span>
                                            {post.date && <span className="text-[#64748B]">{post.date}</span>}
                                        </div>
                                        <h3 className="mt-3 text-lg font-extrabold text-[#00205B] group-hover:text-[#0757A3]">
                                            {post.title}
                                        </h3>
                                        <p className="ct-font-body-ui mt-2 line-clamp-3 text-sm leading-6 text-[#64748B]">
                                            {post.excerpt}
                                        </p>
                                    </div>
                                    <span className="ct-font-ui mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0757A3]">
                                        {translateWebsiteText(language, 'Read More', 'पूरा पढ़ें')}
                                        <ArrowRight className="size-3.5" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Stay Inspired Dark Navy Callout */}
                    <div
                        className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl p-8 text-white sm:flex-row sm:items-center"
                        style={{ backgroundColor: palette.primary }}
                    >
                        <div>
                            <div className="ct-eyebrow">{translateWebsiteText(language, 'Stay Inspired', 'जुड़े रहें')}</div>
                            <h3 className="mt-2 text-2xl font-extrabold text-white">
                                {translateWebsiteText(language, 'Have a Question for Our Faculty?', 'हमारे शिक्षकों से कोई प्रश्न पूछना चाहते हैं?')}
                            </h3>
                        </div>
                        <Link
                            href={contactHref}
                            className="ct-font-ui inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold tracking-wider text-[#071D36] uppercase"
                            style={{ backgroundColor: palette.secondary }}
                        >
                            {translateWebsiteText(language, 'Contact Us', 'संपर्क करें')}
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            </section>
        </Shell>
    );
}

function Gallery(props: SchoolWebsiteProps & { albums?: any[] }) {
    const { language } = useWebsiteLanguage();
    const albums = props.albums ?? props.sections.gallery ?? [];

    return (
        <Shell
            {...props}
            eyebrow={translateWebsiteText(language, 'Campus Moments', 'कैंपस झलकियां')}
            title={translateWebsiteText(language, 'Photo Gallery', 'फोटो गैलरी')}
            intro={translateWebsiteText(
                language,
                'Celebrations, science fairs, sports meets, and everyday learning in colour.',
                'उत्सव, विज्ञान प्रदर्शनी, खेल प्रतियोगिताएं और कैंपस जीवन के पल।',
            )}
        >
            <section className="py-12">
                <div className="mx-auto grid max-w-[1600px] gap-6 px-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
                    {albums.map((item, idx) => {
                        const title =
                            item.title ||
                            pickLocalizedValue(language, item.title_en, item.title_hi) ||
                            'Campus Event';
                        const image = item.cover_image || item.image_url;
                        const href = item.show_url || props.links.home;
                        return (
                            <Link key={title + idx} href={href} className="ct-card group overflow-hidden rounded-2xl">
                                <div className="relative h-60 overflow-hidden bg-[#F1F5F9]">
                                    {image ? (
                                        <img
                                            src={image}
                                            alt={title}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-[#EAF3FC]">
                                            <Images className="size-12 text-[#0757A3]" />
                                        </div>
                                    )}
                                </div>
                                <div className="p-5">
                                    <h3 className="text-base font-extrabold text-[#00205B] group-hover:text-[#0757A3]">
                                        {title}
                                    </h3>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </Shell>
    );
}

function Login(props: any) {
    const { school, links } = props;
    const form = useForm({ email: '', password: '', remember: false });
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/login', { onFinish: () => form.reset('password') });
    };

    return (
        <div className="colourtrend-shell flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
            <Head title={`Sign in - ${school.name}`} />
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xl">
                <div
                    className="border-b-[3px] px-7 py-6 text-white"
                    style={{
                        backgroundColor: palette.primary,
                        borderBottomColor: palette.secondary,
                    }}
                >
                    <Link
                        href={links.home}
                        className="ct-font-ui inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#C5A46D] uppercase"
                    >
                        <Compass className="size-3.5" />
                        {school.name}
                    </Link>
                    <h1 className="mt-2 text-2xl font-extrabold text-white">
                        Portal Sign In
                    </h1>
                </div>

                <form onSubmit={submit} className="space-y-4 p-7">
                    <div className="space-y-1.5">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            required
                            autoFocus
                        />
                        <InputError message={form.errors.email} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="password">Password</Label>
                        <PasswordInput
                            id="password"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            required
                        />
                        <InputError message={form.errors.password} />
                    </div>
                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="remember"
                            checked={form.data.remember}
                            onCheckedChange={(c) => form.setData('remember', Boolean(c))}
                        />
                        <Label htmlFor="remember" className="text-sm font-normal">
                            Keep me signed in
                        </Label>
                    </div>
                    <Button
                        type="submit"
                        disabled={form.processing}
                        className="ct-font-ui w-full rounded-full text-xs font-bold tracking-wider text-white uppercase"
                        style={{ backgroundColor: palette.primary }}
                    >
                        {form.processing ? (
                            <Spinner className="mr-2 size-4" />
                        ) : (
                            <LockKeyhole className="mr-2 size-4 text-[#C5A46D]" />
                        )}
                        Sign in
                    </Button>
                </form>
            </div>
        </div>
    );
}

const colourtrendPages: TenantThemePages = {
    About,
    Academics,
    Admissions,
    Facilities,
    Contact,
    Blogs,
    Gallery,
    Login,
};

export default colourtrendPages;
