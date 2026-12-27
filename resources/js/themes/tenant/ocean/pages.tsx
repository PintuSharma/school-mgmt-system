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
} from 'lucide-react';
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
    schoolSlogan,
} from '@/components/school/website-localized';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import type { SchoolGalleryEvent, SchoolWebsiteProps } from '@/types/school';
import type { TenantThemePages } from '../types';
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
                <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
                    <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
                        <div
                            className="text-xs font-bold tracking-[0.2em] uppercase"
                            style={{ color: palette.primary }}
                        >
                            {translateWebsiteText(language, 'School Overview', 'विद्यालय परिचय')}
                        </div>
                        <p className="mt-4 text-base leading-8 text-slate-700">
                            {schoolOverview(school, language)}
                        </p>

                        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-4">
                            {[
                                { k: translateWebsiteText(language, 'Board', 'बोर्ड'), v: schoolBoard(school, language) },
                                { k: translateWebsiteText(language, 'Est.', 'स्थापना'), v: school.established },
                                { k: translateWebsiteText(language, 'Principal', 'प्रधानाचार्य'), v: schoolPrincipal(school, language) },
                                { k: translateWebsiteText(language, 'Campus', 'स्थान'), v: schoolLocation(school, language) },
                            ].map((item) => (
                                <div key={item.k}>
                                    <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                        {item.k}
                                    </div>
                                    <div
                                        className="mt-1 font-serif text-sm font-bold"
                                        style={{ color: palette.ink }}
                                    >
                                        {item.v}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div
                        className="rounded-3xl p-8 text-white shadow-sm"
                        style={{ backgroundColor: palette.ink }}
                    >
                        <div className="text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
                            {translateWebsiteText(language, 'Core Values', 'मुख्य मूल्य')}
                        </div>
                        <div className="mt-6 space-y-5">
                            {highlights.map((item, idx) => (
                                <div
                                    key={item}
                                    className="flex items-start gap-3.5 border-b border-white/10 pb-4 last:border-b-0 last:pb-0"
                                >
                                    <span
                                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-slate-950"
                                        style={{ backgroundColor: palette.secondary }}
                                    >
                                        0{idx + 1}
                                    </span>
                                    <p className="text-sm leading-6 text-white/85">{item}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {sections.staff_testimonials.length > 0 && (
                    <div className="grid gap-6 md:grid-cols-3">
                        {sections.staff_testimonials.slice(0, 3).map((item) => (
                            <div
                                key={item.name}
                                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs"
                            >
                                <div>
                                    <Quote
                                        className="size-6"
                                        style={{ color: palette.secondary }}
                                    />
                                    <p className="mt-3 font-serif text-sm leading-7 text-slate-700">
                                        {language === 'hi' && item.quote_hi
                                            ? item.quote_hi
                                            : item.quote}
                                    </p>
                                </div>
                                <div className="mt-5 border-t border-slate-100 pt-4">
                                    <div className="font-bold" style={{ color: palette.ink }}>
                                        {item.name}
                                    </div>
                                    <div className="text-xs text-slate-500">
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
            <div className="grid gap-6 md:grid-cols-3">
                {sections.programs.map((program, idx) => (
                    <div
                        key={program.title_en}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                    >
                        <div
                            className="h-1.5 w-full"
                            style={{
                                backgroundColor:
                                    idx === 1 ? palette.secondary : palette.primary,
                            }}
                        />
                        <div className="p-7">
                            <BookOpen className="size-6" style={{ color: palette.primary }} />
                            <h3
                                className="mt-4 font-serif text-xl font-bold"
                                style={{ color: palette.ink }}
                            >
                                {programTitle(program, language)}
                            </h3>
                            <p className="mt-2.5 text-sm leading-6 text-slate-600">
                                {programDescription(program, language)}
                            </p>
                        </div>
                    </div>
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
                'Admissions & Enrollment Guide',
                'प्रवेश एवं नामांकन मार्गदर्शन',
            )}
            intro={schoolAdmissionNote(school, language)}
        >
            <div className="divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
                {sections.admission_steps.map((step, idx) => (
                    <div
                        key={step.title_en}
                        className="grid gap-4 p-7 sm:grid-cols-[90px_1fr] sm:items-center"
                    >
                        <div
                            className="font-serif text-3xl font-bold"
                            style={{ color: palette.primary }}
                        >
                            0{idx + 1}
                        </div>
                        <div>
                            <h3
                                className="font-serif text-lg font-bold"
                                style={{ color: palette.ink }}
                            >
                                {language === 'hi' && step.title_hi
                                    ? step.title_hi
                                    : step.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                {language === 'hi' && step.description_hi
                                    ? step.description_hi
                                    : step.description}
                            </p>
                        </div>
                    </div>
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
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {sections.facilities.map((facility) => (
                    <div
                        key={facility.title_en}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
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
                                style={{ backgroundColor: palette.ink }}
                            >
                                <Building2 className="size-7 text-amber-300" />
                            </div>
                        )}
                        <div className="p-6">
                            {facility.category && (
                                <span
                                    className="text-[11px] font-bold tracking-wider uppercase"
                                    style={{ color: palette.primary }}
                                >
                                    {language === 'hi' && facility.category_hi
                                        ? facility.category_hi
                                        : facility.category}
                                </span>
                            )}
                            <h3
                                className="mt-1.5 font-serif text-lg font-bold"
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
                    </div>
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
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                        >
                            <div
                                className="inline-flex size-10 items-center justify-center rounded-xl text-white"
                                style={{ backgroundColor: palette.ink }}
                            >
                                <Icon className="size-5 text-amber-300" />
                            </div>
                            <div className="mt-4 text-xs font-bold tracking-wider text-slate-400 uppercase">
                                {c.label}
                            </div>
                            <div
                                className="mt-1 font-serif text-sm font-bold break-words"
                                style={{ color: palette.ink }}
                            >
                                {c.value}
                            </div>
                        </div>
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
            <div className="grid gap-6 md:grid-cols-3">
                {sections.blog_posts.map((post) => (
                    <div
                        key={post.slug}
                        className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                    >
                        {post.image ? (
                            <img
                                src={post.image}
                                alt={post.title}
                                className="h-44 w-full object-cover"
                            />
                        ) : (
                            <div
                                className="h-2 w-full"
                                style={{ backgroundColor: palette.primary }}
                            />
                        )}
                        <div className="flex flex-1 flex-col p-6">
                            <div className="flex items-center justify-between text-xs text-slate-500">
                                <span
                                    className="font-bold uppercase"
                                    style={{ color: palette.primary }}
                                >
                                    {post.category}
                                </span>
                                <span>{post.date}</span>
                            </div>
                            <h3
                                className="mt-2.5 font-serif text-lg font-bold"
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
                                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(language, 'Read article', 'लेख पढ़ें')}
                                <ArrowRight className="size-4" />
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
            <div className="grid gap-6 md:grid-cols-3">
                {gallery.events.map((event) => (
                    <div
                        key={event.slug}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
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
                                style={{ backgroundColor: palette.ink }}
                            >
                                <ImageIcon className="size-8 text-amber-300" />
                            </div>
                        )}
                        <div className="p-6">
                            {event.event_date && (
                                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                    <CalendarDays className="size-3.5" />
                                    {event.event_date}
                                </div>
                            )}
                            <h3
                                className="mt-2 font-serif text-lg font-bold"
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
                                    className="font-bold"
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
            className="flex min-h-screen items-center justify-center px-4 py-10"
            style={{
                background: `linear-gradient(135deg, ${palette.ink} 0%, #0d3b4c 55%, ${palette.primary} 100%)`,
            }}
        >
            <Head title={`Login | ${schoolNameText}`} />
            <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-white shadow-2xl lg:grid-cols-[1.05fr_0.95fr]">
                <div
                    className="flex flex-col justify-between p-8 text-white sm:p-10"
                    style={{ backgroundColor: palette.ink }}
                >
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white/90 transition hover:bg-white/10"
                        >
                            <ArrowLeft className="size-3.5" />
                            Back to website
                        </Link>
                        <div
                            className="mt-8 inline-flex size-12 items-center justify-center rounded-2xl text-slate-950"
                            style={{ backgroundColor: palette.secondary }}
                        >
                            <GraduationCap className="size-6" />
                        </div>
                        <h1 className="mt-6 font-serif text-3xl font-bold tracking-tight">
                            {schoolNameText}
                        </h1>
                        <p className="mt-3 text-sm leading-6 text-white/75">
                            {props.school?.slogan ||
                                'Sign in to access academics, attendance, results, and school administration.'}
                        </p>
                    </div>
                    <div className="mt-8 flex items-center gap-2 text-xs text-amber-300/90">
                        <ShieldCheck className="size-4" />
                        <span>Campus Classic Institutional Portal</span>
                    </div>
                </div>

                <div className="p-8 sm:p-10">
                    <div
                        className="text-xs font-bold tracking-[0.2em] uppercase"
                        style={{ color: palette.primary }}
                    >
                        Portal Sign In
                    </div>
                    <h2
                        className="mt-2 font-serif text-2xl font-bold"
                        style={{ color: palette.ink }}
                    >
                        Welcome back
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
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
                            />
                            <InputError message={form.errors.email} />
                        </div>
                        <div className="space-y-1.5">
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
                                onCheckedChange={(c) =>
                                    form.setData('remember', Boolean(c))
                                }
                            />
                            <Label
                                htmlFor="remember"
                                className="text-sm font-normal"
                            >
                                Keep me signed in
                            </Label>
                        </div>
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="w-full text-white"
                            style={{ backgroundColor: palette.primary }}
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
