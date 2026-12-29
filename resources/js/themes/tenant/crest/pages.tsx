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
    Star,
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
            eyebrow={translateWebsiteText(language, 'Our Story', 'हमारी कहानी')}
            title={schoolName(school, language)}
            intro={schoolSlogan(school, language)}
        >
            <div className="space-y-10">
                <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
                        <span
                            className="inline-flex rounded-full px-3.5 py-1 text-xs font-bold text-white"
                            style={{ backgroundColor: palette.primary }}
                        >
                            {translateWebsiteText(language, 'School Story', 'स्कूल परिचय')}
                        </span>
                        <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                            {schoolOverview(school, language)}
                        </p>
                        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6">
                            {[
                                { k: translateWebsiteText(language, 'Board', 'बोर्ड'), v: schoolBoard(school, language) },
                                { k: translateWebsiteText(language, 'Established', 'स्थापना'), v: school.established },
                                { k: translateWebsiteText(language, 'Principal', 'प्रधानाचार्य'), v: schoolPrincipal(school, language) },
                                { k: translateWebsiteText(language, 'Campus', 'कैंपस'), v: schoolLocation(school, language) },
                            ].map((item) => (
                                <div key={item.k} className="rounded-2xl p-3.5" style={{ backgroundColor: palette.surface }}>
                                    <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                                        {item.k}
                                    </div>
                                    <div className="mt-1 text-sm font-bold text-slate-950">
                                        {item.v}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-4">
                        {highlights.map((item, idx) => (
                            <div
                                key={item}
                                className="flex items-start gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 crest-card-lift"
                            >
                                <span
                                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold text-white"
                                    style={{ backgroundColor: palette.primary }}
                                >
                                    0{idx + 1}
                                </span>
                                <p className="text-sm leading-6 text-slate-700">{item}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {sections.staff_testimonials.length > 0 && (
                    <div className="grid gap-6 md:grid-cols-3">
                        {sections.staff_testimonials.slice(0, 3).map((item) => (
                            <div key={item.name} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
                                <div className="flex items-center gap-1 text-amber-500">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Star key={s} className="size-4 fill-current" />
                                    ))}
                                </div>
                                <Quote className="mt-4 size-5 opacity-40" style={{ color: palette.primary }} />
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {language === 'hi' && item.quote_hi ? item.quote_hi : item.quote}
                                </p>
                                <div className="mt-4 border-t border-slate-100 pt-3">
                                    <div className="text-sm font-bold text-slate-950">{item.name}</div>
                                    <div className="text-xs text-slate-500">
                                        {language === 'hi' && item.role_hi ? item.role_hi : item.role}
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
            eyebrow={translateWebsiteText(language, 'OUR PROGRAMMES', 'हमारे कार्यक्रम')}
            title={translateWebsiteText(
                language,
                'Discover the Right Learning Journey',
                'सही शिक्षण यात्रा की खोज करें',
            )}
            intro={translateWebsiteText(
                language,
                'Structured stages combining foundational mastery, STEM, and holistic growth.',
                'बुनियादी दक्षता, STEM और समग्र विकास को जोड़ने वाले संरचित स्तर।',
            )}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.programs.map((program, idx) => (
                    <div key={program.title_en} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
                        <span
                            className="inline-flex size-11 items-center justify-center rounded-2xl text-white"
                            style={{ backgroundColor: idx % 2 === 0 ? palette.primary : palette.ink }}
                        >
                            <BookOpen className="size-5" />
                        </span>
                        <h3 className="mt-5 text-xl font-bold text-slate-950">
                            {programTitle(program, language)}
                        </h3>
                        <p className="mt-2.5 text-sm leading-6 text-slate-600">
                            {programDescription(program, language)}
                        </p>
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
                'Admission Enquiry & Enrolment Process',
                'प्रवेश पूछताछ एवं नामांकन प्रक्रिया',
            )}
            intro={schoolAdmissionNote(school, language)}
        >
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                {sections.admission_steps.map((step, idx) => (
                    <div key={step.title_en} className="rounded-3xl border border-slate-200/80 bg-white p-6 crest-card-lift">
                        <span
                            className="inline-flex size-10 items-center justify-center rounded-full text-sm font-extrabold text-white"
                            style={{ backgroundColor: palette.primary }}
                        >
                            {idx + 1}
                        </span>
                        <h3 className="mt-4 text-lg font-bold text-slate-950">
                            {language === 'hi' && step.title_hi ? step.title_hi : step.title}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            {language === 'hi' && step.description_hi ? step.description_hi : step.description}
                        </p>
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
            eyebrow={translateWebsiteText(language, 'Campus Facilities', 'कैंपस सुविधाएं')}
            title={translateWebsiteText(
                language,
                'Smart Labs, Libraries & Student Spaces',
                'स्मार्ट लैब, पुस्तकालय और छात्र कक्ष',
            )}
            intro={translateWebsiteText(
                language,
                'Hands-on environments that spark curiosity and confidence.',
                'जिज्ञासा और आत्मविश्वास जगाने वाला व्यावहारिक वातावरण।',
            )}
        >
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {sections.facilities.map((facility) => (
                    <div key={facility.title_en} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
                        {facility.image_url ? (
                            <img src={facility.image_url} alt={facility.title} className="h-48 w-full object-cover" />
                        ) : (
                            <div className="flex h-36 items-center justify-center text-white" style={{ backgroundColor: palette.ink }}>
                                <Building2 className="size-8 text-amber-300" />
                            </div>
                        )}
                        <div className="p-6">
                            {facility.category && (
                                <span
                                    className="inline-flex rounded-full px-3 py-1 text-xs font-bold"
                                    style={{ backgroundColor: palette.surface, color: palette.primary }}
                                >
                                    {language === 'hi' && facility.category_hi ? facility.category_hi : facility.category}
                                </span>
                            )}
                            <h3 className="mt-3 text-lg font-bold text-slate-950">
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
            eyebrow={translateWebsiteText(language, 'Contact Us', 'संपर्क करें')}
            title={translateWebsiteText(
                language,
                'Connect With Our Admissions & School Desk',
                'प्रवेश और विद्यालय कार्यालय से संपर्क करें',
            )}
            intro={translateWebsiteText(
                language,
                'Schedule a campus tour or reach out for admissions and parent support.',
                'कैंपस विज़िट शेड्यूल करें या प्रवेश सहायता के लिए संपर्क करें।',
            )}
        >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { icon: Phone, label: 'Phone', value: school.phone },
                    { icon: Mail, label: 'Email', value: school.email },
                    { icon: MapPin, label: 'Address', value: schoolLocation(school, language) },
                    {
                        icon: Clock3,
                        label: 'Working Hours',
                        value: Object.values(sections.contact_hours || {})[0] || 'Mon - Sat: 08:30 AM - 05:00 PM',
                    },
                ].map((c) => {
                    const Icon = c.icon;
                    return (
                        <div key={c.label} className="rounded-3xl border border-slate-200/80 bg-white p-6 crest-card-lift">
                            <span
                                className="inline-flex size-11 items-center justify-center rounded-2xl text-white"
                                style={{ backgroundColor: palette.primary }}
                            >
                                <Icon className="size-5" />
                            </span>
                            <div className="mt-4 text-xs font-bold tracking-wider text-slate-400 uppercase">{c.label}</div>
                            <div className="mt-1 text-sm font-bold text-slate-950 break-words">{c.value}</div>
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
            eyebrow={translateWebsiteText(language, 'Our Blogs', 'हमारे ब्लॉग')}
            title={translateWebsiteText(language, 'News, Guides & Campus Stories', 'समाचार, मार्गदर्शिका और लेख')}
            intro={translateWebsiteText(language, 'Stories and updates from our school community.', 'हमारे स्कूल समुदाय की कहानियां और अपडेट।')}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.blog_posts.map((post) => (
                    <div key={post.slug} className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
                        {post.image ? (
                            <img src={post.image} alt={post.title} className="h-44 w-full object-cover" />
                        ) : (
                            <div className="h-2 w-full" style={{ backgroundColor: palette.primary }} />
                        )}
                        <div className="flex flex-1 flex-col p-6">
                            <div className="flex items-center justify-between text-xs text-slate-500">
                                <span className="font-bold" style={{ color: palette.primary }}>{post.category}</span>
                                <span>{post.date}</span>
                            </div>
                            <h3 className="mt-2.5 text-lg font-bold text-slate-950">
                                {language === 'hi' && post.title_hi ? post.title_hi : post.title}
                            </h3>
                            <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                                {language === 'hi' && post.excerpt_hi ? post.excerpt_hi : post.excerpt}
                            </p>
                            <Link
                                href={`/blogs/${post.slug}`}
                                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold"
                                style={{ color: palette.primary }}
                            >
                                {translateWebsiteText(language, 'Read More', 'और पढ़ें')}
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
            eyebrow={translateWebsiteText(language, 'Gallery', 'गैलरी')}
            title={translateWebsiteText(language, 'School Life in Pictures', 'तस्वीरों में स्कूल जीवन')}
            intro={translateWebsiteText(language, 'Everyday moments of learning, friendship, and celebration.', 'सीखने, दोस्ती और उत्सव के पल।')}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {gallery.events.map((event) => (
                    <div key={event.slug} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
                        {event.cover_image_url ? (
                            <img src={event.cover_image_url} alt={event.title} className="h-48 w-full object-cover" />
                        ) : (
                            <div className="flex h-48 items-center justify-center text-white" style={{ backgroundColor: palette.ink }}>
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
                            <h3 className="mt-2 text-lg font-bold text-slate-950">{event.title}</h3>
                            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                                <div className="flex items-center gap-3">
                                    <span className="inline-flex items-center gap-1"><Eye className="size-3.5" />{event.views_count}</span>
                                    <span className="inline-flex items-center gap-1"><Heart className="size-3.5" />{event.likes_count}</span>
                                    <span className="inline-flex items-center gap-1"><MessageCircle className="size-3.5" />{event.comments_count}</span>
                                </div>
                                <Link href={event.show_url} className="font-bold" style={{ color: palette.primary }}>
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
            style={{ backgroundColor: palette.surface }}
        >
            <Head title={`Login | ${schoolNameText}`} />
            <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl lg:grid-cols-2">
                <div
                    className="flex flex-col justify-between p-8 text-white sm:p-10"
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.ink} 100%)`,
                    }}
                >
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                            <ArrowLeft className="size-3.5" />
                            Back to website
                        </Link>
                        <div
                            className="mt-8 inline-flex size-12 items-center justify-center rounded-full bg-white shadow-md"
                            style={{ color: palette.primary }}
                        >
                            <GraduationCap className="size-6" />
                        </div>
                        <h1 className="mt-6 text-3xl font-extrabold">{schoolNameText}</h1>
                        <p className="mt-3 text-sm leading-6 text-white/85">
                            {props.school?.slogan || 'Sign in to access student, parent, and faculty tools.'}
                        </p>
                    </div>
                    <div className="mt-8 flex items-center gap-2 text-xs text-amber-200">
                        <ShieldCheck className="size-4" />
                        <span>Scholar Crest School Portal</span>
                    </div>
                </div>

                <div className="p-8 sm:p-10">
                    <h2 className="text-2xl font-extrabold text-slate-950">Portal Sign In</h2>
                    <p className="mt-1 text-sm text-slate-600">Enter your school account credentials.</p>
                    <form
                        className="mt-6 space-y-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post('/login');
                        }}
                    >
                        <div className="space-y-1.5">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} required autoFocus />
                            <InputError message={form.errors.email} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="password">Password</Label>
                            <PasswordInput id="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} required />
                            <InputError message={form.errors.password} />
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox id="remember" checked={form.data.remember} onCheckedChange={(c) => form.setData('remember', Boolean(c))} />
                            <Label htmlFor="remember" className="text-sm font-normal">Keep me signed in</Label>
                        </div>
                        <Button type="submit" disabled={form.processing} className="w-full rounded-full text-white" style={{ backgroundColor: palette.primary }}>
                            {form.processing ? <Spinner className="mr-2 size-4" /> : <LockKeyhole className="mr-2 size-4" />}
                            Sign in
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}

const crestPages: TenantThemePages = {
    About,
    Academics,
    Admissions,
    Facilities,
    Contact,
    Blogs,
    Gallery,
    Login,
};

export default crestPages;
