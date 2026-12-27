import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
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
import type { SchoolGalleryEvent, SchoolWebsiteProps } from '@/types/school';
import type { TenantThemePages } from '../types';

function About(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();
    const highlights = schoolHighlights(sections, language);

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'School Profile', 'विद्यालय विवरण')}
            title={schoolName(school, language)}
            intro={schoolSlogan(school, language)}
        >
            <div className="container">
                <div className="row g-4">
                    <div className="col-lg-7">
                        <div className="card h-100 shadow-sm border-0">
                            <div className="card-header text-white fw-bold" style={{ background: 'linear-gradient(90deg, #34286f, #2a68a0)' }}>
                                {translateWebsiteText(language, 'Official School Information', 'आधिकारिक विद्यालय जानकारी')}
                            </div>
                            <div className="card-body">
                                <p className="text-secondary lh-lg">{schoolOverview(school, language)}</p>
                                <table className="table table-bordered table-sm mt-3 mb-0">
                                    <tbody>
                                        <tr>
                                            <th className="w-25 bg-light">{translateWebsiteText(language, 'Board', 'बोर्ड')}</th>
                                            <td>{schoolBoard(school, language)}</td>
                                        </tr>
                                        <tr>
                                            <th className="bg-light">{translateWebsiteText(language, 'Established', 'स्थापना')}</th>
                                            <td>{school.established}</td>
                                        </tr>
                                        <tr>
                                            <th className="bg-light">{translateWebsiteText(language, 'Principal', 'प्रधानाचार्य')}</th>
                                            <td>{schoolPrincipal(school, language)}</td>
                                        </tr>
                                        <tr>
                                            <th className="bg-light">{translateWebsiteText(language, 'Location', 'स्थान')}</th>
                                            <td>{schoolLocation(school, language)}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-5">
                        <div className="card h-100 shadow-sm border-0">
                            <div className="card-header fw-bold" style={{ backgroundColor: '#ffd200', color: '#30185d' }}>
                                {translateWebsiteText(language, 'Key Highlights', 'मुख्य बिंदु')}
                            </div>
                            <ul className="list-group list-group-flush">
                                {highlights.map((item, idx) => (
                                    <li key={item} className="list-group-item d-flex gap-2 align-items-start py-3">
                                        <span className="badge text-bg-primary">{idx + 1}</span>
                                        <span className="small text-secondary">{item}</span>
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

function Academics(props: SchoolWebsiteProps) {
    const { sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Academics', 'शैक्षणिक')}
            title={translateWebsiteText(language, 'Academic Structure & Classes', 'शैक्षणिक संरचना')}
            intro={translateWebsiteText(language, 'Structured curriculum and student assessment stages.', 'संरचित पाठ्यक्रम एवं मूल्यांकन स्तर।')}
        >
            <div className="container">
                <div className="row g-4">
                    {sections.programs.map((program) => (
                        <div key={program.title_en} className="col-md-4">
                            <div className="card h-100 shadow-sm border-0">
                                <div className="card-body">
                                    <BookOpen className="mb-3 text-primary" size={24} />
                                    <h5 className="fw-bold text-dark">{programTitle(program, language)}</h5>
                                    <p className="small text-secondary mb-0">{programDescription(program, language)}</p>
                                </div>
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
            title={translateWebsiteText(language, 'Admission Guidelines', 'प्रवेश दिशानिर्देश')}
            intro={schoolAdmissionNote(school, language)}
        >
            <div className="container">
                <div className="row g-4">
                    {sections.admission_steps.map((step, idx) => (
                        <div key={step.title_en} className="col-md-6 col-lg-3">
                            <div className="card h-100 shadow-sm border-0">
                                <div className="card-body">
                                    <span className="badge mb-2" style={{ backgroundColor: '#34286f' }}>
                                        Step {idx + 1}
                                    </span>
                                    <h6 className="fw-bold text-dark">
                                        {language === 'hi' && step.title_hi ? step.title_hi : step.title}
                                    </h6>
                                    <p className="small text-secondary mb-0">
                                        {language === 'hi' && step.description_hi ? step.description_hi : step.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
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
            eyebrow={translateWebsiteText(language, 'Facilities', 'सुविधाएं')}
            title={translateWebsiteText(language, 'Campus Facilities', 'विद्यालय सुविधाएं')}
            intro={translateWebsiteText(language, 'Infrastructure and student support services.', 'बुनियादी ढांचा और छात्र सेवाएं।')}
        >
            <div className="container">
                <div className="row g-4">
                    {sections.facilities.map((facility) => (
                        <div key={facility.title_en} className="col-md-4">
                            <div className="card h-100 shadow-sm border-0 overflow-hidden">
                                {facility.image_url ? (
                                    <img src={facility.image_url} alt={facility.title} className="card-img-top object-fit-cover" style={{ height: '180px' }} />
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center text-white" style={{ height: '130px', background: '#2a68a0' }}>
                                        <Building2 size={28} />
                                    </div>
                                )}
                                <div className="card-body">
                                    <h6 className="fw-bold text-dark">
                                        {language === 'hi' && facility.title_hi ? facility.title_hi : facility.title}
                                    </h6>
                                    <p className="small text-secondary mb-0">
                                        {language === 'hi' && facility.short_description_hi ? facility.short_description_hi : facility.short_description}
                                    </p>
                                </div>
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
            eyebrow={translateWebsiteText(language, 'Contact', 'संपर्क')}
            title={translateWebsiteText(language, 'Contact Information', 'संपर्क विवरण')}
            intro={translateWebsiteText(language, 'Official office contact details.', 'आधिकारिक कार्यालय संपर्क विवरण।')}
        >
            <div className="container">
                <div className="row g-4">
                    {[
                        { icon: Phone, label: 'Phone', value: school.phone },
                        { icon: Mail, label: 'Email', value: school.email },
                        { icon: MapPin, label: 'Address', value: schoolLocation(school, language) },
                        { icon: Clock3, label: 'Office Hours', value: Object.values(sections.contact_hours || {})[0] || 'Mon - Sat, 8 AM - 3 PM' },
                    ].map((c) => {
                        const Icon = c.icon;
                        return (
                            <div key={c.label} className="col-sm-6 col-lg-3">
                                <div className="card h-100 shadow-sm border-0">
                                    <div className="card-body">
                                        <Icon size={20} className="text-primary mb-2" />
                                        <div className="small text-uppercase text-muted fw-bold">{c.label}</div>
                                        <div className="fw-semibold text-dark mt-1 text-break">{c.value}</div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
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
            eyebrow={translateWebsiteText(language, 'Circulars & News', 'परिपत्र एवं समाचार')}
            title={translateWebsiteText(language, 'School Updates', 'विद्यालय अपडेट')}
            intro={translateWebsiteText(language, 'Latest notices and school stories.', 'नवीनतम सूचनाएं और समाचार।')}
        >
            <div className="container">
                <div className="row g-4">
                    {sections.blog_posts.map((post) => (
                        <div key={post.slug} className="col-md-4">
                            <div className="card h-100 shadow-sm border-0">
                                <div className="card-body d-flex flex-column">
                                    <div className="small text-primary fw-bold">{post.category} • {post.date}</div>
                                    <h6 className="fw-bold text-dark mt-2">
                                        {language === 'hi' && post.title_hi ? post.title_hi : post.title}
                                    </h6>
                                    <p className="small text-secondary flex-grow-1">
                                        {language === 'hi' && post.excerpt_hi ? post.excerpt_hi : post.excerpt}
                                    </p>
                                    <Link href={`/blogs/${post.slug}`} className="small fw-bold text-primary text-decoration-none">
                                        {translateWebsiteText(language, 'Read more →', 'और पढ़ें →')}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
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
            eyebrow={translateWebsiteText(language, 'Gallery', 'गैलरी')}
            title={translateWebsiteText(language, 'Photo Gallery', 'फोटो गैलरी')}
            intro={translateWebsiteText(language, 'School events and celebrations.', 'विद्यालय कार्यक्रम एवं उत्सव।')}
        >
            <div className="container">
                <div className="row g-4">
                    {gallery.events.map((event) => (
                        <div key={event.slug} className="col-md-4">
                            <div className="card h-100 shadow-sm border-0 overflow-hidden">
                                {event.cover_image_url ? (
                                    <img src={event.cover_image_url} alt={event.title} className="card-img-top object-fit-cover" style={{ height: '180px' }} />
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center text-white" style={{ height: '180px', background: '#34286f' }}>
                                        <ImageIcon size={28} />
                                    </div>
                                )}
                                <div className="card-body">
                                    {event.event_date && (
                                        <div className="small text-muted d-flex align-items-center gap-1 mb-1">
                                            <CalendarDays size={13} />
                                            {event.event_date}
                                        </div>
                                    )}
                                    <h6 className="fw-bold text-dark">{event.title}</h6>
                                    <div className="d-flex justify-content-between align-items-center small text-muted mt-3">
                                        <div className="d-flex gap-3">
                                            <span className="d-inline-flex align-items-center gap-1"><Eye size={13} />{event.views_count}</span>
                                            <span className="d-inline-flex align-items-center gap-1"><Heart size={13} />{event.likes_count}</span>
                                            <span className="d-inline-flex align-items-center gap-1"><MessageCircle size={13} />{event.comments_count}</span>
                                        </div>
                                        <Link href={event.show_url} className="fw-bold text-primary text-decoration-none">
                                            {translateWebsiteText(language, 'View', 'देखें')}
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </TenantWebsiteLayout>
    );
}

function Login(props: {
    name?: string;
    school?: SchoolWebsiteProps['school'] | null;
}) {
    const form = useForm({ email: '', password: '', remember: false });
    const schoolNameText = props.school?.name || props.name || 'Integrated Shala Darpan';

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center py-5" style={{ background: 'linear-gradient(135deg, #34286f 0%, #2a68a0 100%)' }}>
            <Head title={`Login | ${schoolNameText}`} />
            <div className="container" style={{ maxWidth: '460px' }}>
                <div className="card border-0 shadow-lg overflow-hidden rounded-4">
                    <div className="card-header text-white p-4 border-0" style={{ background: '#34286f' }}>
                        <Link href="/" className="text-warning small text-decoration-none d-inline-flex align-items-center gap-1">
                            <ArrowLeft size={14} />
                            Back to School Portal
                        </Link>
                        <div className="d-flex align-items-center gap-2 mt-3">
                            <GraduationCap size={26} className="text-warning" />
                            <h4 className="mb-0 fw-bold">{schoolNameText}</h4>
                        </div>
                    </div>
                    <div className="card-body p-4 bg-white">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                form.post('/login');
                            }}
                        >
                            <div className="mb-3">
                                <label htmlFor="email" className="form-label fw-semibold small">Email Address</label>
                                <input
                                    id="email"
                                    type="email"
                                    className="form-control"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    required
                                    autoFocus
                                />
                                <InputError message={form.errors.email} />
                            </div>
                            <div className="mb-3">
                                <label htmlFor="password" className="form-label fw-semibold small">Password</label>
                                <PasswordInput
                                    id="password"
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    required
                                />
                                <InputError message={form.errors.password} />
                            </div>
                            <div className="form-check mb-3">
                                <input
                                    id="remember"
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={form.data.remember}
                                    onChange={(e) => form.setData('remember', e.target.checked)}
                                />
                                <label htmlFor="remember" className="form-check-label small">Remember me</label>
                            </div>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="btn w-100 text-white fw-bold d-inline-flex align-items-center justify-content-center gap-2"
                                style={{ backgroundColor: '#2a68a0' }}
                            >
                                <LockKeyhole size={16} />
                                {form.processing ? 'Signing in...' : 'Sign In'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

const shalaDarpanPages: TenantThemePages = {
    About,
    Academics,
    Admissions,
    Facilities,
    Contact,
    Blogs,
    Gallery,
    Login,
};

export default shalaDarpanPages;
