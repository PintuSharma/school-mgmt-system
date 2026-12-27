import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowUpRight,
    Atom,
    Building2,
    CalendarDays,
    Clock3,
    Compass,
    Eye,
    Heart,
    ImageIcon,
    LockKeyhole,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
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
    schoolShortName,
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
            eyebrow={translateWebsiteText(language, '01 / ABOUT', '01 / परिचय')}
            title={schoolName(school, language)}
            intro={schoolSlogan(school, language)}
        >
            <div className="grid gap-px overflow-hidden rounded-2xl border border-slate-900/15 bg-slate-900/15 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="bg-white p-8 sm:p-10">
                    <div className="text-xs font-bold tracking-[0.26em] text-slate-500 uppercase">
                        {translateWebsiteText(language, 'Institution Profile', 'संस्थान प्रोफ़ाइल')}
                    </div>
                    <p className="mt-5 text-base leading-8 text-slate-700">
                        {schoolOverview(school, language)}
                    </p>
                    <div className="mt-8 grid grid-cols-2 gap-6 border-t border-slate-200 pt-6">
                        <div>
                            <div className="text-xs tracking-[0.2em] text-slate-500 uppercase">
                                {translateWebsiteText(language, 'Board', 'बोर्ड')}
                            </div>
                            <div className="mt-1 font-semibold text-slate-950">
                                {schoolBoard(school, language)}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs tracking-[0.2em] text-slate-500 uppercase">
                                {translateWebsiteText(language, 'Established', 'स्थापना')}
                            </div>
                            <div className="mt-1 font-semibold text-slate-950">
                                {school.established}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs tracking-[0.2em] text-slate-500 uppercase">
                                {translateWebsiteText(language, 'Principal', 'प्रधानाचार्य')}
                            </div>
                            <div className="mt-1 font-semibold text-slate-950">
                                {schoolPrincipal(school, language)}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs tracking-[0.2em] text-slate-500 uppercase">
                                {translateWebsiteText(language, 'Location', 'स्थान')}
                            </div>
                            <div className="mt-1 font-semibold text-slate-950">
                                {schoolLocation(school, language)}
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    className="flex flex-col justify-between p-8 text-white sm:p-10"
                    style={{ backgroundColor: palette.ink }}
                >
                    <div
                        className="text-xs font-bold tracking-[0.26em] uppercase"
                        style={{ color: palette.accent }}
                    >
                        {translateWebsiteText(language, 'Core Principles', 'मुख्य सिद्धांत')}
                    </div>
                    <div className="mt-6 space-y-5">
                        {highlights.map((item, idx) => (
                            <div
                                key={item}
                                className="border-b border-white/10 pb-4 last:border-b-0 last:pb-0"
                            >
                                <div className="font-mono text-xs text-white/50">
                                    0{idx + 1}
                                </div>
                                <p className="mt-1 text-sm leading-6 text-white/90">
                                    {item}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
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
            eyebrow={translateWebsiteText(language, '02 / ACADEMICS', '02 / शैक्षणिक')}
            title={translateWebsiteText(
                language,
                'Curriculum & Learning Architecture',
                'पाठ्यक्रम और शिक्षण संरचना',
            )}
            intro={translateWebsiteText(
                language,
                'Focused academic tracks built around clarity, mentorship, and measurable outcomes.',
                'स्पष्टता, मार्गदर्शन और मापने योग्य परिणामों पर केंद्रित शैक्षणिक कार्यक्रम।',
            )}
        >
            <div className="grid gap-4 md:grid-cols-3">
                {sections.programs.map((program, idx) => (
                    <div
                        key={program.title_en}
                        className="group flex flex-col justify-between rounded-2xl border border-slate-900/15 bg-white p-7 transition hover:border-slate-950"
                    >
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-xs font-bold text-slate-500">
                                    TRACK // 0{idx + 1}
                                </span>
                                <Atom
                                    className="size-5 transition group-hover:rotate-45"
                                    style={{ color: palette.primary }}
                                />
                            </div>
                            <h3 className="mt-6 text-xl font-bold tracking-tight text-slate-950">
                                {programTitle(program, language)}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {programDescription(program, language)}
                            </p>
                        </div>
                        <div className="mt-6 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-900 uppercase">
                            <span>{translateWebsiteText(language, 'Structured Path', 'संरचित पथ')}</span>
                            <ArrowUpRight className="size-4" />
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
            eyebrow={translateWebsiteText(language, '03 / ADMISSIONS', '03 / प्रवेश')}
            title={translateWebsiteText(language, 'Enrollment Roadmap', 'प्रवेश रोडमैप')}
            intro={schoolAdmissionNote(school, language)}
        >
            <div className="divide-y divide-slate-900/10 rounded-2xl border border-slate-900/15 bg-white">
                {sections.admission_steps.map((step, idx) => (
                    <div
                        key={step.title_en}
                        className="grid gap-4 p-6 sm:grid-cols-[100px_1fr] sm:items-center sm:p-8"
                    >
                        <div
                            className="font-mono text-2xl font-bold"
                            style={{ color: palette.primary }}
                        >
                            0{idx + 1}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-950">
                                {language === 'hi' && step.title_hi ? step.title_hi : step.title}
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
            eyebrow={translateWebsiteText(language, '04 / CAMPUS', '04 / कैंपस')}
            title={translateWebsiteText(language, 'Spaces & Infrastructure', 'सुविधाएं और बुनियादी ढांचा')}
            intro={translateWebsiteText(
                language,
                'Purpose-built labs, libraries, and student spaces engineered for daily learning.',
                'दैनिक शिक्षण के लिए निर्मित प्रयोगशालाएं, पुस्तकालय और छात्र कक्ष।',
            )}
        >
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {sections.facilities.map((facility) => (
                    <div
                        key={facility.title_en}
                        className="overflow-hidden rounded-2xl border border-slate-900/15 bg-white"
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
                                <Building2 className="size-7" />
                            </div>
                        )}
                        <div className="p-6">
                            <div className="font-mono text-xs uppercase" style={{ color: palette.primary }}>
                                {facility.category || 'CAMPUS'}
                            </div>
                            <h3 className="mt-2 text-lg font-bold text-slate-950">
                                {language === 'hi' && facility.title_hi ? facility.title_hi : facility.title}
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
            eyebrow={translateWebsiteText(language, '05 / CONTACT', '05 / संपर्क')}
            title={translateWebsiteText(language, 'Direct School Desk', 'प्रत्यक्ष स्कूल संपर्क')}
            intro={translateWebsiteText(
                language,
                'Reach our administrative office during working hours.',
                'कार्य समय के दौरान हमारे प्रशासनिक कार्यालय से संपर्क करें।',
            )}
        >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { icon: Phone, label: 'Phone', value: school.phone },
                    { icon: Mail, label: 'Email', value: school.email },
                    { icon: MapPin, label: 'Location', value: schoolLocation(school, language) },
                    {
                        icon: Clock3,
                        label: 'Hours',
                        value: Object.values(sections.contact_hours || {})[0] || 'Mon - Sat, 8 AM - 3 PM',
                    },
                ].map((item) => {
                    const Icon = item.icon;
                    return (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-slate-900/15 bg-white p-6"
                        >
                            <Icon className="size-5" style={{ color: palette.primary }} />
                            <div className="mt-4 font-mono text-xs text-slate-500 uppercase">
                                {item.label}
                            </div>
                            <div className="mt-1.5 text-sm font-bold text-slate-950 break-words">
                                {item.value}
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
            eyebrow={translateWebsiteText(language, '06 / JOURNAL', '06 / ब्लॉग')}
            title={translateWebsiteText(language, 'Dispatches & Updates', 'समाचार और अपडेट')}
            intro={translateWebsiteText(
                language,
                'Stories, notices, and academic reflections from campus.',
                'कैंपस से कहानियां, सूचनाएं और शैक्षणिक अपडेट।',
            )}
        >
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {sections.blog_posts.map((post) => (
                    <div
                        key={post.slug}
                        className="flex flex-col justify-between rounded-2xl border border-slate-900/15 bg-white p-6"
                    >
                        <div>
                            <div className="flex items-center justify-between font-mono text-xs text-slate-500">
                                <span>{post.category}</span>
                                <span>{post.date}</span>
                            </div>
                            <h3 className="mt-4 text-lg font-bold text-slate-950">
                                {language === 'hi' && post.title_hi ? post.title_hi : post.title}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                {language === 'hi' && post.excerpt_hi ? post.excerpt_hi : post.excerpt}
                            </p>
                        </div>
                        <Link
                            href={`/blogs/${post.slug}`}
                            className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase"
                            style={{ color: palette.primary }}
                        >
                            {translateWebsiteText(language, 'Read dispatch', 'पढ़ें')}
                            <ArrowUpRight className="size-4" />
                        </Link>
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
            eyebrow={translateWebsiteText(language, '07 / ARCHIVE', '07 / गैलरी')}
            title={translateWebsiteText(language, 'Campus Visual Archive', 'कैंपस दृश्य संग्रह')}
            intro={translateWebsiteText(
                language,
                'Captured moments from ceremonies, labs, and student showcases.',
                'समारोहों, प्रयोगशालाओं और छात्र कार्यक्रमों की झलकियां।',
            )}
        >
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {gallery.events.map((event) => (
                    <div
                        key={event.slug}
                        className="overflow-hidden rounded-2xl border border-slate-900/15 bg-white"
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
                                <ImageIcon className="size-8" />
                            </div>
                        )}
                        <div className="p-6">
                            <div className="flex items-center gap-3 font-mono text-xs text-slate-500">
                                {event.event_date && (
                                    <span className="inline-flex items-center gap-1">
                                        <CalendarDays className="size-3.5" />
                                        {event.event_date}
                                    </span>
                                )}
                            </div>
                            <h3 className="mt-2 text-lg font-bold text-slate-950">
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
                                    className="font-bold uppercase"
                                    style={{ color: palette.primary }}
                                >
                                    {translateWebsiteText(language, 'Open', 'खोलें')}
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
            className="min-h-screen text-white lg:grid lg:grid-cols-[1fr_480px]"
            style={{ backgroundColor: palette.ink }}
        >
            <Head title={`Login | ${schoolNameText}`} />
            <div className="flex flex-col justify-between p-8 sm:p-14">
                <Link
                    href="/"
                    className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-white/90"
                >
                    <ArrowLeft className="size-3.5" />
                    Return to {schoolShortName(props.school || ({ short_name: schoolNameText } as any), 'en')}
                </Link>
                <div className="my-12 max-w-xl">
                    <div
                        className="font-mono text-xs font-bold tracking-[0.25em] uppercase"
                        style={{ color: palette.accent }}
                    >
                        HALO // PORTAL ACCESS
                    </div>
                    <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
                        {schoolNameText}
                    </h1>
                    <p className="mt-4 text-base leading-7 text-white/70">
                        {props.school?.slogan || 'Unified academic, attendance, and administration workspace.'}
                    </p>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs text-white/50">
                    <ShieldCheck className="size-4" />
                    <span>SECURE TENANT AUTHENTICATION</span>
                </div>
            </div>

            <div className="flex items-center justify-center bg-white p-8 text-slate-950 sm:p-12">
                <div className="w-full max-w-sm">
                    <Compass className="size-7" style={{ color: palette.primary }} />
                    <h2 className="mt-4 text-2xl font-bold tracking-tight">Sign in</h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Use your school credentials to continue.
                    </p>

                    <form
                        className="mt-7 space-y-5"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post('/login');
                        }}
                    >
                        <div className="space-y-2">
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
                        <div className="space-y-2">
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
                            className="w-full text-white"
                            style={{ backgroundColor: palette.primary }}
                        >
                            {form.processing ? <Spinner className="mr-2 size-4" /> : <LockKeyhole className="mr-2 size-4" />}
                            Sign in
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}

const haloPages: TenantThemePages = {
    About,
    Academics,
    Admissions,
    Facilities,
    Contact,
    Blogs,
    Gallery,
    Login,
};

export default haloPages;
