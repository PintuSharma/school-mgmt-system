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
    Sparkles,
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
const gradient = `linear-gradient(135deg, ${palette.primary}, ${palette.secondary}, ${palette.accent})`;

function About(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();
    const highlights = schoolHighlights(sections, language);

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'About Us', 'हमारे बारे में')}
            title={schoolName(school, language)}
            intro={schoolSlogan(school, language)}
        >
            <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl p-[2px]" style={{ background: gradient }}>
                    <div className="h-full rounded-[22px] bg-white p-8">
                        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: gradient }}>
                            <Sparkles className="size-3.5" />
                            {translateWebsiteText(language, 'School Overview', 'स्कूल परिचय')}
                        </span>
                        <p className="mt-4 text-sm leading-7 text-slate-700">{schoolOverview(school, language)}</p>
                        <div className="mt-6 grid grid-cols-2 gap-3">
                            {[
                                { k: 'Board', v: schoolBoard(school, language) },
                                { k: 'Established', v: school.established },
                                { k: 'Principal', v: schoolPrincipal(school, language) },
                                { k: 'Location', v: schoolLocation(school, language) },
                            ].map((m) => (
                                <div key={m.k} className="rounded-xl p-3" style={{ backgroundColor: palette.surface }}>
                                    <div className="text-xs font-semibold text-slate-500 uppercase">{m.k}</div>
                                    <div className="mt-1 text-sm font-bold" style={{ color: palette.ink }}>{m.v}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid gap-4">
                    {highlights.map((item, idx) => (
                        <div key={item} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="text-xs font-extrabold uppercase" style={{ color: palette.primary }}>
                                Pillar 0{idx + 1}
                            </div>
                            <p className="mt-2 text-sm leading-6 text-slate-700">{item}</p>
                        </div>
                    ))}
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
            eyebrow={translateWebsiteText(language, 'Academics', 'शैक्षणिक')}
            title={translateWebsiteText(language, 'Dynamic Learning Tracks', 'गतिशील शिक्षण स्तर')}
            intro={translateWebsiteText(language, 'Creative and rigorous curriculum stages.', 'रचनात्मक और सुदृढ़ पाठ्यक्रम।')}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.programs.map((program) => (
                    <div key={program.title_en} className="rounded-3xl p-[1.5px]" style={{ background: gradient }}>
                        <div className="h-full rounded-[22px] bg-white p-7">
                            <BookOpen className="size-6" style={{ color: palette.primary }} />
                            <h3 className="mt-4 text-lg font-bold" style={{ color: palette.ink }}>{programTitle(program, language)}</h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600">{programDescription(program, language)}</p>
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
            title={translateWebsiteText(language, 'Admission Journey', 'प्रवेश यात्रा')}
            intro={schoolAdmissionNote(school, language)}
        >
            <div className="grid gap-5 md:grid-cols-4">
                {sections.admission_steps.map((step, idx) => (
                    <div key={step.title_en} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                        <span className="inline-flex size-9 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ background: gradient }}>
                            {idx + 1}
                        </span>
                        <h3 className="mt-4 text-base font-bold" style={{ color: palette.ink }}>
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
            eyebrow={translateWebsiteText(language, 'Facilities', 'सुविधाएं')}
            title={translateWebsiteText(language, 'Campus Facilities', 'कैंपस सुविधाएं')}
            intro={translateWebsiteText(language, 'Spaces built for exploration and teamwork.', 'अन्वेषण और टीमवर्क के लिए निर्मित स्थान।')}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.facilities.map((facility) => (
                    <div key={facility.title_en} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        {facility.image_url ? (
                            <img src={facility.image_url} alt={facility.title} className="h-44 w-full object-cover" />
                        ) : (
                            <div className="flex h-32 items-center justify-center text-white" style={{ background: gradient }}>
                                <Building2 className="size-7" />
                            </div>
                        )}
                        <div className="p-6">
                            <h3 className="text-base font-bold" style={{ color: palette.ink }}>
                                {language === 'hi' && facility.title_hi ? facility.title_hi : facility.title}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                {language === 'hi' && facility.short_description_hi ? facility.short_description_hi : facility.short_description}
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
            eyebrow={translateWebsiteText(language, 'Contact', 'संपर्क')}
            title={translateWebsiteText(language, 'Connect With Us', 'हमसे जुड़ें')}
            intro={translateWebsiteText(language, 'Reach our school office.', 'हमारे स्कूल कार्यालय से संपर्क करें।')}
        >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { icon: Phone, label: 'Phone', value: school.phone },
                    { icon: Mail, label: 'Email', value: school.email },
                    { icon: MapPin, label: 'Address', value: schoolLocation(school, language) },
                    { icon: Clock3, label: 'Hours', value: Object.values(sections.contact_hours || {})[0] || 'Mon - Sat, 8 AM - 3 PM' },
                ].map((c) => {
                    const Icon = c.icon;
                    return (
                        <div key={c.label} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="inline-flex size-10 items-center justify-center rounded-xl text-white" style={{ background: gradient }}>
                                <Icon className="size-5" />
                            </div>
                            <div className="mt-4 text-xs font-bold text-slate-500 uppercase">{c.label}</div>
                            <div className="mt-1 text-sm font-bold break-words" style={{ color: palette.ink }}>{c.value}</div>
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
            eyebrow={translateWebsiteText(language, 'Blogs', 'ब्लॉग')}
            title={translateWebsiteText(language, 'Campus Feed', 'कैंपस अपडेट')}
            intro={translateWebsiteText(language, 'News, stories, and announcements.', 'समाचार और घोषणाएं।')}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.blog_posts.map((post) => (
                    <div key={post.slug} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="text-xs font-bold" style={{ color: palette.primary }}>{post.category}</div>
                        <h3 className="mt-2 text-lg font-bold" style={{ color: palette.ink }}>
                            {language === 'hi' && post.title_hi ? post.title_hi : post.title}
                        </h3>
                        <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                            {language === 'hi' && post.excerpt_hi ? post.excerpt_hi : post.excerpt}
                        </p>
                        <Link href={`/blogs/${post.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: palette.primary }}>
                            {translateWebsiteText(language, 'Read', 'पढ़ें')}
                            <ArrowRight className="size-4" />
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
            eyebrow={translateWebsiteText(language, 'Gallery', 'गैलरी')}
            title={translateWebsiteText(language, 'Event Showcase', 'कार्यक्रम प्रदर्शनी')}
            intro={translateWebsiteText(language, 'Highlights from campus life.', 'कैंपस जीवन की झलकियां।')}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {gallery.events.map((event) => (
                    <div key={event.slug} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        {event.cover_image_url ? (
                            <img src={event.cover_image_url} alt={event.title} className="h-44 w-full object-cover" />
                        ) : (
                            <div className="flex h-44 items-center justify-center text-white" style={{ background: gradient }}>
                                <ImageIcon className="size-8" />
                            </div>
                        )}
                        <div className="p-5">
                            {event.event_date && (
                                <div className="flex items-center gap-1 text-xs text-slate-500">
                                    <CalendarDays className="size-3.5" />
                                    {event.event_date}
                                </div>
                            )}
                            <h3 className="mt-2 text-base font-bold" style={{ color: palette.ink }}>{event.title}</h3>
                            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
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
        <div className="flex min-h-screen items-center justify-center px-4 py-10" style={{ background: gradient }}>
            <Head title={`Login | ${schoolNameText}`} />
            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
                <div className="flex items-center justify-between">
                    <div className="inline-flex size-11 items-center justify-center rounded-2xl text-white" style={{ background: gradient }}>
                        <GraduationCap className="size-5" />
                    </div>
                    <Link href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <ArrowLeft className="size-3.5" />
                        Website
                    </Link>
                </div>
                <h1 className="mt-5 text-2xl font-bold" style={{ color: palette.ink }}>{schoolNameText}</h1>
                <p className="mt-1 text-sm text-slate-600">Sign in to your Prism school portal.</p>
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
                        <Label htmlFor="remember" className="text-sm font-normal">Remember me</Label>
                    </div>
                    <Button type="submit" disabled={form.processing} className="w-full border-0 text-white" style={{ background: gradient }}>
                        {form.processing ? <Spinner className="mr-2 size-4" /> : <LockKeyhole className="mr-2 size-4" />}
                        Sign in
                    </Button>
                </form>
            </div>
        </div>
    );
}

const prismPages: TenantThemePages = {
    About,
    Academics,
    Admissions,
    Facilities,
    Contact,
    Blogs,
    Gallery,
    Login,
};

export default prismPages;
