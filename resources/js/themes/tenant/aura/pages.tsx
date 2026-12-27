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
            <div className="space-y-8">
                <div
                    className="rounded-[2.25rem] border border-stone-200/80 p-8 sm:p-12"
                    style={{ backgroundColor: palette.surface }}
                >
                    <p className="font-serif text-xl leading-9 text-stone-800 sm:text-2xl">
                        {schoolOverview(school, language)}
                    </p>
                    <div className="mt-8 grid gap-6 border-t border-stone-300/60 pt-8 sm:grid-cols-4">
                        {[
                            { label: translateWebsiteText(language, 'Board', 'बोर्ड'), value: schoolBoard(school, language) },
                            { label: translateWebsiteText(language, 'Established', 'स्थापना'), value: school.established },
                            { label: translateWebsiteText(language, 'Principal', 'प्रधानाचार्य'), value: schoolPrincipal(school, language) },
                            { label: translateWebsiteText(language, 'Campus', 'कैंपस'), value: schoolLocation(school, language) },
                        ].map((item) => (
                            <div key={item.label}>
                                <div className="text-xs tracking-[0.2em] text-stone-500 uppercase">{item.label}</div>
                                <div className="mt-1.5 font-serif text-base font-medium text-stone-900">{item.value}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {highlights.map((item, idx) => (
                        <div key={item} className="rounded-[2rem] border border-stone-200 bg-white p-7">
                            <div className="font-serif text-3xl font-light" style={{ color: palette.primary }}>
                                0{idx + 1}
                            </div>
                            <p className="mt-3 text-sm leading-7 text-stone-700">{item}</p>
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
            title={translateWebsiteText(language, 'Thoughtful Academic Stages', 'सुविचारित शैक्षणिक स्तर')}
            intro={translateWebsiteText(
                language,
                'A calm, rigorous curriculum that nurtures curiosity and character.',
                'जिज्ञासा और चरित्र का निर्माण करने वाला संतुलित पाठ्यक्रम।',
            )}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.programs.map((program) => (
                    <div key={program.title_en} className="rounded-[2rem] border border-stone-200 bg-white p-8">
                        <BookOpen className="size-6" style={{ color: palette.primary }} />
                        <h3 className="mt-5 font-serif text-2xl text-stone-900">
                            {programTitle(program, language)}
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-stone-600">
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
            title={translateWebsiteText(language, 'Joining Our Community', 'हमारे समुदाय से जुड़ें')}
            intro={schoolAdmissionNote(school, language)}
        >
            <div className="grid gap-6 md:grid-cols-2">
                {sections.admission_steps.map((step, idx) => (
                    <div
                        key={step.title_en}
                        className="rounded-[2rem] border border-stone-200/80 p-8"
                        style={{ backgroundColor: idx % 2 === 0 ? palette.surface : '#ffffff' }}
                    >
                        <span className="font-serif text-sm tracking-widest uppercase" style={{ color: palette.primary }}>
                            Step 0{idx + 1}
                        </span>
                        <h3 className="mt-2 font-serif text-xl text-stone-900">
                            {language === 'hi' && step.title_hi ? step.title_hi : step.title}
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-stone-600">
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
            eyebrow={translateWebsiteText(language, 'Campus', 'कैंपस')}
            title={translateWebsiteText(language, 'Spaces Crafted for Focus', 'एकाग्रता के लिए निर्मित स्थान')}
            intro={translateWebsiteText(
                language,
                'Libraries, studios, laboratories, and open grounds.',
                'पुस्तकालय, प्रयोगशालाएं और खुले खेल मैदान।',
            )}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.facilities.map((facility) => (
                    <div key={facility.title_en} className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white">
                        {facility.image_url ? (
                            <img src={facility.image_url} alt={facility.title} className="h-48 w-full object-cover" />
                        ) : (
                            <div
                                className="flex h-36 items-center justify-center"
                                style={{ backgroundColor: palette.surface, color: palette.primary }}
                            >
                                <Building2 className="size-8" />
                            </div>
                        )}
                        <div className="p-7">
                            <h3 className="font-serif text-xl text-stone-900">
                                {language === 'hi' && facility.title_hi ? facility.title_hi : facility.title}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-stone-600">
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
            eyebrow={translateWebsiteText(language, 'Contact', 'संपर्क')}
            title={translateWebsiteText(language, 'Visit or Write to Us', 'हमसे मिलें या लिखें')}
            intro={translateWebsiteText(language, 'Our office welcomes families and visitors.', 'हमारा कार्यालय परिवारों का स्वागत करता है।')}
        >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { icon: Phone, label: 'Phone', value: school.phone },
                    { icon: Mail, label: 'Email', value: school.email },
                    { icon: MapPin, label: 'Address', value: schoolLocation(school, language) },
                    {
                        icon: Clock3,
                        label: 'Hours',
                        value: Object.values(sections.contact_hours || {})[0] || 'Mon - Sat, 8 AM - 3 PM',
                    },
                ].map((c) => {
                    const Icon = c.icon;
                    return (
                        <div key={c.label} className="rounded-[2rem] border border-stone-200 bg-white p-7">
                            <Icon className="size-5" style={{ color: palette.primary }} />
                            <div className="mt-4 text-xs tracking-[0.2em] text-stone-500 uppercase">{c.label}</div>
                            <div className="mt-1.5 font-serif text-base text-stone-900 break-words">{c.value}</div>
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
            eyebrow={translateWebsiteText(language, 'Journal', 'पत्रिका')}
            title={translateWebsiteText(language, 'Campus Notes & Essays', 'कैंपस लेख और समाचार')}
            intro={translateWebsiteText(language, 'Reflections, events, and school announcements.', 'स्कूल की घटनाएं और घोषणाएं।')}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.blog_posts.map((post) => (
                    <div key={post.slug} className="flex flex-col rounded-[2rem] border border-stone-200 bg-white p-7">
                        <div className="text-xs tracking-wider text-stone-500 uppercase">{post.date}</div>
                        <h3 className="mt-3 font-serif text-xl text-stone-900">
                            {language === 'hi' && post.title_hi ? post.title_hi : post.title}
                        </h3>
                        <p className="mt-2 flex-1 text-sm leading-6 text-stone-600">
                            {language === 'hi' && post.excerpt_hi ? post.excerpt_hi : post.excerpt}
                        </p>
                        <Link
                            href={`/blogs/${post.slug}`}
                            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium"
                            style={{ color: palette.primary }}
                        >
                            {translateWebsiteText(language, 'Continue reading', 'आगे पढ़ें')}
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
            title={translateWebsiteText(language, 'Life on Campus', 'कैंपस जीवन')}
            intro={translateWebsiteText(language, 'Curated moments from the academic year.', 'शैक्षणिक वर्ष के चुनिंदा पल।')}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {gallery.events.map((event) => (
                    <div key={event.slug} className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white">
                        {event.cover_image_url ? (
                            <img src={event.cover_image_url} alt={event.title} className="h-48 w-full object-cover" />
                        ) : (
                            <div
                                className="flex h-48 items-center justify-center"
                                style={{ backgroundColor: palette.surface, color: palette.primary }}
                            >
                                <ImageIcon className="size-8" />
                            </div>
                        )}
                        <div className="p-6">
                            {event.event_date && (
                                <div className="flex items-center gap-1 text-xs text-stone-500">
                                    <CalendarDays className="size-3.5" />
                                    {event.event_date}
                                </div>
                            )}
                            <h3 className="mt-2 font-serif text-lg text-stone-900">{event.title}</h3>
                            <div className="mt-4 flex items-center justify-between text-xs text-stone-500">
                                <div className="flex items-center gap-3">
                                    <span className="inline-flex items-center gap-1"><Eye className="size-3.5" />{event.views_count}</span>
                                    <span className="inline-flex items-center gap-1"><Heart className="size-3.5" />{event.likes_count}</span>
                                    <span className="inline-flex items-center gap-1"><MessageCircle className="size-3.5" />{event.comments_count}</span>
                                </div>
                                <Link href={event.show_url} className="font-semibold" style={{ color: palette.primary }}>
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
            className="flex min-h-screen items-center justify-center px-4 py-12"
            style={{ backgroundColor: palette.surface }}
        >
            <Head title={`Login | ${schoolNameText}`} />
            <div className="w-full max-w-lg rounded-[2.5rem] border border-stone-200 bg-white p-10 shadow-lg">
                <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                    <ArrowLeft className="size-3.5" />
                    Back to {schoolNameText}
                </Link>
                <div className="mt-6 flex items-center gap-3">
                    <div
                        className="inline-flex size-11 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: palette.primary }}
                    >
                        <GraduationCap className="size-5" />
                    </div>
                    <div>
                        <h1 className="font-serif text-2xl text-stone-900">{schoolNameText}</h1>
                        <p className="text-xs text-stone-500">Aura Editorial Portal</p>
                    </div>
                </div>
                <form
                    className="mt-8 space-y-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/login');
                    }}
                >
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
                        <Label htmlFor="remember" className="text-sm font-normal">Keep me signed in</Label>
                    </div>
                    <Button
                        type="submit"
                        disabled={form.processing}
                        className="w-full rounded-full text-white"
                        style={{ backgroundColor: palette.primary }}
                    >
                        {form.processing ? <Spinner className="mr-2 size-4" /> : <LockKeyhole className="mr-2 size-4" />}
                        Sign in
                    </Button>
                </form>
            </div>
        </div>
    );
}

const auraPages: TenantThemePages = {
    About,
    Academics,
    Admissions,
    Facilities,
    Contact,
    Blogs,
    Gallery,
    Login,
};

export default auraPages;
