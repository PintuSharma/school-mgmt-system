import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    FileText,
    GraduationCap,
    LayoutGrid,
    Newspaper,
    School2,
    ShieldCheck,
    Users,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { TenantThemeHomeSectionsProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

type PortalCard = {
    title: string;
    href: string;
    icon: ComponentType<{ className?: string }>;
    description: string;
    background: string;
};

export default function ShalaDarpanThemeHomeSections({
    school,
    sections,
    page,
    links,
    authenticated,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const pageNav = Array.isArray(page?.nav) ? page.nav : [];
    const safeSections = {
        announcements: Array.isArray(sections?.announcements)
            ? sections.announcements
            : [],
        blog_posts: Array.isArray(sections?.blog_posts) ? sections.blog_posts : [],
        recent_gallery_events: Array.isArray(sections?.recent_gallery_events)
            ? sections.recent_gallery_events
            : [],
        programs: Array.isArray(sections?.programs) ? sections.programs : [],
    };
    const aboutHref =
        pageNav.find((item) => item.key === 'About Us')?.href ??
        pageNav[0]?.href ??
        '/';
    const admissionsHref =
        pageNav.find((item) => item.key === 'Admissions')?.href ??
        links.login;
    const contactHref =
        pageNav.find((item) => item.key === 'Contact')?.href ?? links.login;
    const galleryHref =
        pageNav.find((item) => item.key === 'Gallery')?.href ?? '/gallery';
    const portalCards: PortalCard[] = [
        {
            title: 'Admissions',
            href: admissionsHref,
            icon: GraduationCap,
            description: 'Open application forms and admission notes.',
            background: '#9c4208',
        },
        {
            title: 'About School',
            href: aboutHref,
            icon: School2,
            description: 'Quick overview of the school and its identity.',
            background: '#159fe6',
        },
        {
            title: 'News',
            href: pageNav.find((item) => item.key === 'Blogs')?.href ?? '/news',
            icon: Newspaper,
            description: 'Announcements, circulars, and school updates.',
            background: '#406262',
        },
        {
            title: 'Documents',
            href:
                pageNav.find((item) => item.key === 'Documents')?.href ??
                pageNav.find((item) => item.key === 'Downloads')?.href ??
                '/',
            icon: FileText,
            description: 'Forms, downloads, and important files.',
            background: '#d36535',
        },
        {
            title: 'Students',
            href:
                pageNav.find((item) => item.key === 'Students')?.href ??
                links.dashboard,
            icon: Users,
            description: 'Student-focused links and portal access.',
            background: '#ad004f',
        },
        {
            title: 'Gallery',
            href: galleryHref,
            icon: LayoutGrid,
            description: 'Photos, events, and activity snapshots.',
            background: '#f1c400',
        },
        {
            title: 'Contact',
            href: contactHref,
            icon: ShieldCheck,
            description: 'Phone, email, and school address details.',
            background: '#6b46c1',
        },
        {
            title: authenticated ? 'Dashboard' : 'Login',
            href: authenticated ? links.dashboard : links.login,
            icon: CalendarDays,
            description: 'Enter the secure school portal.',
            background: '#218c9a',
        },
    ];

    const announcements = safeSections.announcements.length
        ? safeSections.announcements
        : safeSections.blog_posts.map((post) => post.title_en).slice(0, 4);
    const updates = [
        safeSections.blog_posts[0]?.title_en || 'School news and notices',
        safeSections.recent_gallery_events[0]?.title_en || 'Campus achievements',
        safeSections.programs[0]?.title_en || 'Academic programs',
        school.plan_label || 'Website services',
    ].filter(Boolean);

    return (
        <div className="shala-darpan-home-sections space-y-8">
            <section>
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="text-sm font-semibold tracking-[0.22em] text-[#024d84] uppercase">
                            {translateWebsiteText(
                                language,
                                'School Management Portals',
                                'स्कूल प्रबंधन पोर्टल',
                            )}
                        </div>
                        <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-[#10233c] sm:text-3xl">
                            {translateWebsiteText(
                                language,
                                'Quick access for school, staff, and citizen users.',
                                'विद्यालय, स्टाफ और नागरिकों के लिए तेज़ पहुँच।',
                            )}
                        </h2>
                    </div>
                    <Button asChild variant="ghost" className="w-fit px-3">
                        <Link href={galleryHref}>
                            {translateWebsiteText(
                                language,
                                'View more',
                                'और देखें',
                            )}
                            <ArrowRight className="ml-2 size-4" />
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {portalCards.map(
                        (
                            { icon: Icon, title, href, description, background },
                            index,
                        ) => (
                            <Card
                                key={title}
                                className={cn(
                                    'animate__animated animate__fadeInUp portal-card shala-darpan-home-portal-card overflow-hidden rounded-[1.5rem] border-0 p-0 shadow-[0_22px_48px_-30px_rgba(17,26,51,0.55)]',
                                )}
                                data-portal-tone="dark"
                                style={{
                                    background,
                                    animationDelay: `${index * 90}ms`,
                                }}
                            >
                                <Link
                                    href={href}
                                    className="flex h-full min-h-[11rem] flex-col items-center justify-center p-5 text-center text-white transition hover:bg-black/5"
                                >
                                    <div className="inline-flex size-14 items-center justify-center rounded-2xl text-white">
                                        <Icon className="size-8" />
                                    </div>
                                    <div className="mt-4 max-w-[10rem]">
                                        <h3 className="text-[1.05rem] font-black leading-6 text-white">
                                            {title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-white/92">
                                            {description}
                                        </p>
                                    </div>
                                </Link>
                            </Card>
                        ),
                    )}
                </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                <Card className="shala-darpan-home-news-card overflow-hidden rounded-[1.8rem] border-[#d6e5f1] p-0 shadow-sm">
                    <div className="border-b border-[#d9e8f2] bg-[linear-gradient(135deg,#ffffff_0%,#eef5fb_100%)] px-5 py-4 sm:px-6">
                        <div className="text-sm font-semibold tracking-[0.2em] text-[#024d84] uppercase">
                            {translateWebsiteText(
                                language,
                                'News, Circulars, and Updates',
                                'समाचार, परिपत्र और अपडेट',
                            )}
                        </div>
                        <h3 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#10233c]">
                            {translateWebsiteText(
                                language,
                                'Important items in a more official, portal-style layout.',
                                'आधिकारिक पोर्टल-शैली में महत्वपूर्ण सूचनाएं।',
                            )}
                        </h3>
                    </div>

                    <div className="grid gap-4 p-5 sm:p-6 sm:grid-cols-2">
                        {[
                            {
                                title: 'News',
                                items: announcements.slice(0, 2),
                                color: palette.primary,
                            },
                            {
                                title: 'Circulars',
                                items: updates.slice(0, 2),
                                color: palette.secondary,
                            },
                            {
                                title: 'Achievements',
                                items: safeSections.recent_gallery_events
                                    .slice(0, 2)
                                    .map((item) => item.title_en),
                                color: palette.accent,
                            },
                            {
                                title: 'Press Release',
                                items: safeSections.blog_posts
                                    .slice(0, 2)
                                    .map((item) => item.title_en),
                                color: '#1d4ed8',
                            },
                        ].map((group) => (
                            <div
                                key={group.title}
                                className="rounded-[1.35rem] border border-[#d6e5f1] bg-white p-4 shadow-sm"
                            >
                                <div
                                    className="text-sm font-semibold tracking-[0.16em] uppercase"
                                    style={{ color: group.color }}
                                >
                                    {group.title}
                                </div>
                                <div className="mt-3 space-y-3">
                                    {group.items.length > 0 ? (
                                        group.items.map((item) => (
                                            <div
                                                key={item}
                                                className="flex items-start gap-3 text-sm text-[#2f4b63]"
                                            >
                                                <span
                                                    className="mt-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-white"
                                                    style={{
                                                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                                    }}
                                                >
                                                    <ArrowRight className="size-3" />
                                                </span>
                                                <span className="break-words">
                                                    {item}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-sm text-[#5a738a]">
                                            {translateWebsiteText(
                                                language,
                                                'No updates available yet.',
                                                'अभी कोई अपडेट उपलब्ध नहीं है।',
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <div className="space-y-6">
                    <Card className="rounded-[1.8rem] border-[#d6e5f1] bg-[linear-gradient(180deg,#024d84_0%,#0b6ea8_100%)] p-6 text-white shadow-[0_30px_70px_-48px_rgba(2,77,132,0.6)]">
                        <div className="text-sm font-semibold tracking-[0.2em] text-white/78 uppercase">
                            {translateWebsiteText(
                                language,
                                'Official portal note',
                                'आधिकारिक पोर्टल नोट',
                            )}
                        </div>
                        <h3 className="mt-3 text-2xl font-black tracking-[-0.04em]">
                            {school.short_name}
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-white/90">
                            {school.overview ||
                                'Structured for notices, quick links, contact information, and public-facing school communication.'}
                        </p>
                    </Card>

                    <Card className="rounded-[1.8rem] border-[#d6e5f1] p-6 shadow-sm">
                        <div className="text-sm font-semibold tracking-[0.2em] text-[#024d84] uppercase">
                            {translateWebsiteText(
                                language,
                                'Client / Partner Links',
                                'सहयोगी लिंक',
                            )}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-3">
                            {[
                                school.board || 'Government of Rajasthan',
                                school.location || 'Education Department',
                                school.plan_label || 'School portal',
                                'Shala Darpan',
                                'Citizen Corner',
                                'Staff Portal',
                            ].map((item) => (
                                <span
                                    key={item}
                                    className="inline-flex rounded-full border border-[#d6e5f1] bg-[#f7fbff] px-3 py-2 text-xs font-semibold tracking-[0.14em] text-[#31506d] uppercase"
                                >
                                    {item}
                                </span>
                            ))}
                        </div>
                    </Card>
                </div>
            </section>

            <section className="rounded-[1.8rem] border border-[#d6e5f1] bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="text-sm font-semibold tracking-[0.2em] text-[#024d84] uppercase">
                            {translateWebsiteText(
                                language,
                                'Key school facts',
                                'मुख्य विद्यालय जानकारी',
                            )}
                        </div>
                        <h3 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#10233c]">
                            {translateWebsiteText(
                                language,
                                'A compact summary for families and visitors.',
                                'परिवारों और आगंतुकों के लिए संक्षिप्त सारांश।',
                            )}
                        </h3>
                    </div>
                    <Button asChild variant="ghost" className="w-fit px-3">
                        <Link href={contactHref}>
                            {translateWebsiteText(
                                language,
                                'Contact school',
                                'स्कूल से संपर्क करें',
                            )}
                            <ArrowRight className="ml-2 size-4" />
                        </Link>
                    </Button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: 'Established',
                            value: school.established || 'N/A',
                        },
                        {
                            label: 'Domain',
                            value: school.domain,
                        },
                        {
                            label: 'Phone',
                            value: school.phone || 'N/A',
                        },
                        {
                            label: 'Email',
                            value: school.email || 'N/A',
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-[1.3rem] border border-[#d6e5f1] bg-[linear-gradient(180deg,#fbfdff_0%,#f4f8fc_100%)] px-4 py-4 shadow-sm"
                        >
                            <div className="text-xs font-semibold tracking-[0.18em] text-[#6b8297] uppercase">
                                {item.label}
                            </div>
                            <div className="mt-2 text-sm font-semibold text-[#10233c]">
                                {item.value}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
