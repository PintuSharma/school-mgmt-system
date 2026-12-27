import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Building2,
    CalendarDays,
    Clock3,
    Eye,
    GraduationCap,
    Heart,
    ImageIcon,
    LockKeyhole,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Quote,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    programDescription,
    programTitle,
    schoolAdmissionNote,
    schoolBoard,
    schoolHighlights,
    schoolLocation,
    schoolName,
    schoolOverview,
    schoolPrincipal,
    schoolShortName,
    schoolSlogan,
} from '@/components/school/website-localized';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import type {
    SchoolGalleryEvent,
    SchoolWebsiteProps,
} from '@/types/school';
import type { TenantThemeManifest, TenantThemePages } from '../types';

export function createGlassThemePages(
    manifest: TenantThemeManifest,
): TenantThemePages {
    const palette = manifest.palette;
    const gradient = `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`;

    function About(props: SchoolWebsiteProps) {
        const { school, sections } = props;
        const { language } = useWebsiteLanguage();
        const highlights = schoolHighlights(sections, language);

        return (
            <TenantWebsiteLayout
                {...props}
                eyebrow={translateWebsiteText(language, 'About Us', 'हमारे बारे में')}
                title={translateWebsiteText(
                    language,
                    `About ${schoolShortName(school, language)}`,
                    `${schoolShortName(school, language)} का परिचय`,
                )}
                intro={schoolSlogan(school, language)}
            >
                <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <Card
                        className="rounded-[30px] border border-white/80 bg-white/85 p-8 shadow-sm backdrop-blur"
                        style={{ backgroundColor: palette.surface }}
                    >
                        <div
                            className="inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wider text-white uppercase"
                            style={{ background: gradient }}
                        >
                            {translateWebsiteText(language, 'School Story', 'स्कूल परिचय')}
                        </div>
                        <h2
                            className="mt-4 text-2xl font-semibold sm:text-3xl"
                            style={{ color: palette.ink }}
                        >
                            {schoolName(school, language)}
                        </h2>
                        <p className="mt-4 text-sm leading-7 text-slate-700">
                            {schoolOverview(school, language)}
                        </p>

                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            {[
                                {
                                    label: translateWebsiteText(language, 'Board', 'बोर्ड'),
                                    value: schoolBoard(school, language),
                                },
                                {
                                    label: translateWebsiteText(language, 'Location', 'स्थान'),
                                    value: schoolLocation(school, language),
                                },
                                {
                                    label: translateWebsiteText(language, 'Established', 'स्थापना'),
                                    value: school.established,
                                },
                                {
                                    label: translateWebsiteText(language, 'Principal', 'प्रधानाचार्य'),
                                    value: schoolPrincipal(school, language),
                                },
                            ].map((meta) => (
                                <div
                                    key={meta.label}
                                    className="rounded-2xl border border-black/5 bg-white/90 px-4 py-3"
                                >
                                    <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                                        {meta.label}
                                    </div>
                                    <div
                                        className="mt-1 text-sm font-semibold"
                                        style={{ color: palette.ink }}
                                    >
                                        {meta.value}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <div className="grid gap-4">
                        {highlights.map((item, idx) => (
                            <Card
                                key={item}
                                className="rounded-[26px] border border-white/80 bg-white/90 p-6 shadow-sm backdrop-blur"
                            >
                                <div className="flex items-start gap-4">
                                    <span
                                        className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                                        style={{ background: gradient }}
                                    >
                                        0{idx + 1}
                                    </span>
                                    <div>
                                        <div
                                            className="text-xs font-semibold tracking-wider uppercase"
                                            style={{ color: palette.primary }}
                                        >
                                            {translateWebsiteText(
                                                language,
                                                `Core Pillar ${idx + 1}`,
                                                `मुख्य स्तंभ ${idx + 1}`,
                                            )}
                                        </div>
                                        <p className="mt-1.5 text-sm leading-6 text-slate-700">
                                            {item}
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>

                {sections.staff_testimonials.length > 0 && (
                    <div className="mt-8 grid gap-5 md:grid-cols-3">
                        {sections.staff_testimonials.slice(0, 3).map((item) => (
                            <Card
                                key={item.name}
                                className="rounded-[28px] border border-white/80 bg-white/90 p-6 shadow-sm"
                            >
                                <Quote
                                    className="size-6 opacity-70"
                                    style={{ color: palette.primary }}
                                />
                                <p className="mt-3 text-sm leading-6 text-slate-700">
                                    {language === 'hi' && item.quote_hi
                                        ? item.quote_hi
                                        : item.quote}
                                </p>
                                <div className="mt-4 border-t border-slate-100 pt-3">
                                    <div
                                        className="text-sm font-semibold"
                                        style={{ color: palette.ink }}
                                    >
                                        {item.name}
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        {language === 'hi' && item.role_hi
                                            ? item.role_hi
                                            : item.role}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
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
                    'Academic Programs & Pathways',
                    'शैक्षणिक कार्यक्रम और पाठ्यक्रम',
                )}
                intro={translateWebsiteText(
                    language,
                    'Structured learning stages designed for conceptual clarity, curiosity, and board readiness.',
                    'संकल्पनात्मक स्पष्टता, जिज्ञासा और बोर्ड तैयारी के लिए संरचित शिक्षण स्तर।',
                )}
            >
                <div className="grid gap-6 md:grid-cols-3">
                    {sections.programs.map((program, idx) => (
                        <Card
                            key={program.title_en}
                            className="group relative overflow-hidden rounded-[30px] border border-white/80 bg-white/90 p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                        >
                            <div
                                className="inline-flex size-11 items-center justify-center rounded-2xl text-white shadow-sm"
                                style={{ background: gradient }}
                            >
                                <BookOpen className="size-5" />
                            </div>
                            <div
                                className="mt-4 text-xs font-semibold tracking-wider uppercase"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(
                                    language,
                                    `Stage 0${idx + 1}`,
                                    `स्तर 0${idx + 1}`,
                                )}
                            </div>
                            <h3
                                className="mt-2 text-xl font-semibold"
                                style={{ color: palette.ink }}
                            >
                                {programTitle(program, language)}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {programDescription(program, language)}
                            </p>
                        </Card>
                    ))}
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
                    'Simple, Transparent Admissions',
                    'सरल और पारदर्शी प्रवेश प्रक्रिया',
                )}
                intro={schoolAdmissionNote(school, language)}
            >
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                    {sections.admission_steps.map((step, index) => (
                        <Card
                            key={step.title_en}
                            className="rounded-[28px] border border-white/80 bg-white/90 p-6 shadow-sm"
                        >
                            <span
                                className="inline-flex size-10 items-center justify-center rounded-2xl text-sm font-bold text-white"
                                style={{ background: gradient }}
                            >
                                {index + 1}
                            </span>
                            <h3
                                className="mt-4 text-lg font-semibold"
                                style={{ color: palette.ink }}
                            >
                                {language === 'hi' && step.title_hi
                                    ? step.title_hi
                                    : step.title}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                {language === 'hi' && step.description_hi
                                    ? step.description_hi
                                    : step.description}
                            </p>
                        </Card>
                    ))}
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
                eyebrow={translateWebsiteText(language, 'Facilities', 'सुविधाएं')}
                title={translateWebsiteText(
                    language,
                    'Campus Infrastructure & Spaces',
                    'कैंपस बुनियादी ढांचा और सुविधाएं',
                )}
                intro={translateWebsiteText(
                    language,
                    'Safe, well-equipped learning environments built for academics, sports, and student well-being.',
                    'शैक्षणिक, खेल और छात्र कल्याण के लिए सुरक्षित और सुसज्जित वातावरण।',
                )}
            >
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {sections.facilities.map((facility) => (
                        <Card
                            key={facility.title_en}
                            className="overflow-hidden rounded-[28px] border border-white/80 bg-white/90 shadow-sm"
                        >
                            {facility.image_url ? (
                                <img
                                    src={facility.image_url}
                                    alt={facility.title}
                                    className="h-44 w-full object-cover"
                                />
                            ) : (
                                <div
                                    className="flex h-32 items-center justify-center text-white"
                                    style={{ background: gradient }}
                                >
                                    <Building2 className="size-8 opacity-90" />
                                </div>
                            )}
                            <div className="p-6">
                                {facility.category && (
                                    <span
                                        className="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                                        style={{
                                            backgroundColor: palette.surface,
                                            color: palette.primary,
                                        }}
                                    >
                                        {language === 'hi' && facility.category_hi
                                            ? facility.category_hi
                                            : facility.category}
                                    </span>
                                )}
                                <h3
                                    className="mt-3 text-lg font-semibold"
                                    style={{ color: palette.ink }}
                                >
                                    {language === 'hi' && facility.title_hi
                                        ? facility.title_hi
                                        : facility.title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {language === 'hi' && facility.short_description_hi
                                        ? facility.short_description_hi
                                        : facility.short_description}
                                </p>
                            </div>
                        </Card>
                    ))}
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
                eyebrow={translateWebsiteText(language, 'Contact', 'संपर्क')}
                title={translateWebsiteText(
                    language,
                    'Connect With Our Office',
                    'हमारे कार्यालय से संपर्क करें',
                )}
                intro={translateWebsiteText(
                    language,
                    'Reach out for admissions inquiries, campus visits, or parent support.',
                    'प्रवेश पूछताछ, कैंपस विज़िट या अभिभावक सहायता के लिए संपर्क करें।',
                )}
            >
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            icon: Phone,
                            label: translateWebsiteText(language, 'Phone', 'फोन'),
                            value: school.phone,
                        },
                        {
                            icon: Mail,
                            label: translateWebsiteText(language, 'Email', 'ईमेल'),
                            value: school.email,
                        },
                        {
                            icon: MapPin,
                            label: translateWebsiteText(language, 'Address', 'पता'),
                            value: schoolLocation(school, language),
                        },
                        {
                            icon: Clock3,
                            label: translateWebsiteText(language, 'Hours', 'समय'),
                            value:
                                Object.values(sections.contact_hours || {})[0] ||
                                translateWebsiteText(
                                    language,
                                    'Mon - Sat, 8 AM - 3 PM',
                                    'सोम - शनि, सुबह 8 - दोपहर 3',
                                ),
                        },
                    ].map((item) => {
                        const Icon = item.icon;
                        return (
                            <Card
                                key={item.label}
                                className="rounded-[28px] border border-white/80 bg-white/90 p-6 shadow-sm"
                            >
                                <div
                                    className="inline-flex size-11 items-center justify-center rounded-2xl text-white"
                                    style={{ background: gradient }}
                                >
                                    <Icon className="size-5" />
                                </div>
                                <div className="mt-4 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                                    {item.label}
                                </div>
                                <div
                                    className="mt-1.5 text-sm font-semibold break-words"
                                    style={{ color: palette.ink }}
                                >
                                    {item.value}
                                </div>
                            </Card>
                        );
                    })}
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
                eyebrow={translateWebsiteText(language, 'Blogs', 'ब्लॉग')}
                title={translateWebsiteText(
                    language,
                    'Campus Stories & Updates',
                    'कैंपस समाचार और लेख',
                )}
                intro={translateWebsiteText(
                    language,
                    'Announcements, student achievements, and academic insights from our school community.',
                    'हमारे स्कूल समुदाय की घोषणाएं, छात्र उपलब्धियां और शैक्षणिक अपडेट।',
                )}
            >
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {sections.blog_posts.map((post) => (
                        <Card
                            key={post.slug}
                            className="flex flex-col overflow-hidden rounded-[28px] border border-white/80 bg-white/90 shadow-sm"
                        >
                            {post.image ? (
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="h-44 w-full object-cover"
                                />
                            ) : (
                                <div
                                    className="h-32 w-full"
                                    style={{ background: gradient }}
                                />
                            )}
                            <div className="flex flex-1 flex-col p-6">
                                <div className="flex items-center justify-between text-xs text-slate-500">
                                    <span
                                        className="font-semibold"
                                        style={{ color: palette.primary }}
                                    >
                                        {language === 'hi' && post.category_hi
                                            ? post.category_hi
                                            : post.category}
                                    </span>
                                    <span>{post.date}</span>
                                </div>
                                <h3
                                    className="mt-3 text-lg font-semibold"
                                    style={{ color: palette.ink }}
                                >
                                    {language === 'hi' && post.title_hi
                                        ? post.title_hi
                                        : post.title}
                                </h3>
                                <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                                    {language === 'hi' && post.excerpt_hi
                                        ? post.excerpt_hi
                                        : post.excerpt}
                                </p>
                                <Link
                                    href={`/blogs/${post.slug}`}
                                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold"
                                    style={{ color: palette.primary }}
                                >
                                    {translateWebsiteText(language, 'Read more', 'और पढ़ें')}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </Card>
                    ))}
                </div>
            </TenantWebsiteLayout>
        );
    }

    function Gallery(
        props: SchoolWebsiteProps & {
            gallery: { events: SchoolGalleryEvent[] };
        },
    ) {
        const { gallery } = props;
        const { language } = useWebsiteLanguage();

        return (
            <TenantWebsiteLayout
                {...props}
                eyebrow={translateWebsiteText(language, 'Gallery', 'गैलरी')}
                title={translateWebsiteText(
                    language,
                    'Campus Moments & Events',
                    'कैंपस की झलकियां और कार्यक्रम',
                )}
                intro={translateWebsiteText(
                    language,
                    'Explore celebrations, cultural events, and everyday student life.',
                    'समारोह, सांस्कृतिक कार्यक्रम और छात्र जीवन की झलकियां देखें।',
                )}
            >
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {gallery.events.map((event) => (
                        <Card
                            key={event.slug}
                            className="overflow-hidden rounded-[28px] border border-white/80 bg-white/90 shadow-sm"
                        >
                            {event.cover_image_url ? (
                                <img
                                    src={event.cover_image_url}
                                    alt={event.title}
                                    className="h-48 w-full object-cover"
                                />
                            ) : (
                                <div
                                    className="flex h-48 items-center justify-center text-white"
                                    style={{ background: gradient }}
                                >
                                    <ImageIcon className="size-10 opacity-85" />
                                </div>
                            )}
                            <div className="p-6">
                                <div className="flex items-center gap-3 text-xs text-slate-500">
                                    {event.event_date && (
                                        <span className="inline-flex items-center gap-1">
                                            <CalendarDays className="size-3.5" />
                                            {event.event_date}
                                        </span>
                                    )}
                                    {event.location && (
                                        <span className="inline-flex items-center gap-1">
                                            <MapPin className="size-3.5" />
                                            {event.location}
                                        </span>
                                    )}
                                </div>
                                <h3
                                    className="mt-2.5 text-lg font-semibold"
                                    style={{ color: palette.ink }}
                                >
                                    {event.title}
                                </h3>
                                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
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
                                        className="font-semibold"
                                        style={{ color: palette.primary }}
                                    >
                                        {translateWebsiteText(language, 'View', 'देखें')}
                                    </Link>
                                </div>
                            </div>
                        </Card>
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
                className="min-h-screen px-4 py-10 sm:px-6 lg:flex lg:items-center lg:justify-center"
                style={{
                    backgroundImage: `radial-gradient(circle at top left, ${palette.accent}, transparent 28%), linear-gradient(180deg, #ffffff 0%, ${palette.surface} 60%, #ffffff 100%)`,
                }}
            >
                <Head title={`Login | ${schoolNameText}`} />
                <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/80 bg-white/90 shadow-2xl backdrop-blur lg:grid-cols-[1.05fr_0.95fr]">
                    <div
                        className="flex flex-col justify-between p-8 text-white sm:p-10"
                        style={{ background: gradient }}
                    >
                        <div>
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur"
                            >
                                <ArrowLeft className="size-3.5" />
                                Back to website
                            </Link>
                            <div className="mt-8 inline-flex size-12 items-center justify-center rounded-2xl bg-white/20">
                                <GraduationCap className="size-6" />
                            </div>
                            <h1 className="mt-6 text-3xl font-semibold tracking-tight">
                                {schoolNameText}
                            </h1>
                            <p className="mt-3 text-sm leading-6 text-white/85">
                                {props.school?.slogan ||
                                    'Sign in to access student, teacher, and school administration tools.'}
                            </p>
                        </div>

                        <div className="mt-8 flex items-center gap-2 text-xs text-white/80">
                            <ShieldCheck className="size-4" />
                            <span>{manifest.name} Theme Portal</span>
                        </div>
                    </div>

                    <div className="p-8 sm:p-10">
                        <div
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                            style={{
                                backgroundColor: palette.surface,
                                color: palette.primary,
                            }}
                        >
                            <Sparkles className="size-3.5" />
                            Portal Sign In
                        </div>
                        <h2
                            className="mt-4 text-2xl font-semibold"
                            style={{ color: palette.ink }}
                        >
                            Welcome back
                        </h2>
                        <p className="mt-1 text-sm text-slate-600">
                            Enter your school account credentials to continue.
                        </p>

                        <form
                            className="mt-6 space-y-5"
                            onSubmit={(e) => {
                                e.preventDefault();
                                form.post('/login');
                            }}
                        >
                            <div className="space-y-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData('email', e.target.value)
                                    }
                                    required
                                    autoFocus
                                    placeholder="name@school.edu"
                                />
                                <InputError message={form.errors.email} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <PasswordInput
                                    id="password"
                                    value={form.data.password}
                                    onChange={(e) =>
                                        form.setData('password', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.password} />
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="remember"
                                    checked={form.data.remember}
                                    onCheckedChange={(checked) =>
                                        form.setData('remember', Boolean(checked))
                                    }
                                />
                                <Label htmlFor="remember" className="text-sm font-normal">
                                    Keep me signed in
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="w-full border-0 text-white"
                                style={{ background: gradient }}
                            >
                                {form.processing ? (
                                    <Spinner className="mr-2 size-4" />
                                ) : (
                                    <LockKeyhole className="mr-2 size-4" />
                                )}
                                Sign in
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    return {
        About,
        Academics,
        Admissions,
        Facilities,
        Contact,
        Blogs,
        Gallery,
        Login,
    };
}
