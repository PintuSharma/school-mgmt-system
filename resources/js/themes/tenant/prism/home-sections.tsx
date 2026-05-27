import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Megaphone,
    MonitorSmartphone,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type {
    SchoolBlogPost,
    SchoolFacility,
    SchoolProgram,
} from '@/types/school';
import type { TenantThemeHomeSectionsProps } from '../types';

export default function PrismThemeHomeSections({
    sections,
    page,
    links,
}: TenantThemeHomeSectionsProps) {
    const aboutHref =
        page.nav.find((item) => item.key === 'About Us')?.href ??
        page.nav[0]?.href ??
        '/';
    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const galleryHref =
        page.nav.find((item) => item.key === 'Gallery')?.href ?? aboutHref;
    const blogsHref =
        page.nav.find((item) => item.key === 'Blogs')?.href ?? aboutHref;

    const featureCards = buildFeatureCards(
        sections.programs,
        sections.facilities,
    );
    const overviewCards = buildOverviewCards(sections);
    const communicationCards = buildCommunicationCards(
        sections.announcements,
        sections.highlights,
        sections.blog_posts,
    );
    const actionPills = buildActionPills(
        sections.programs,
        sections.facilities,
        sections.announcements,
    );

    return (
        <div className="relative -mt-6 space-y-8 pb-10 lg:-mt-8 lg:space-y-10">
            <style>{`
                @keyframes prismSectionFade {
                    0% { opacity: 0; transform: translate3d(0, 26px, 0); }
                    100% { opacity: 1; transform: translate3d(0, 0, 0); }
                }
                @keyframes prismDrift {
                    0%, 100% { transform: translate3d(0, 0, 0); }
                    50% { transform: translate3d(0, -12px, 0); }
                }
            `}</style>

            <section
                className="relative overflow-hidden rounded-[2.8rem] border border-white/55 bg-[linear-gradient(135deg,rgba(255,255,255,0.97),rgba(247,244,255,0.94)_48%,rgba(240,249,255,0.88)_100%)] px-6 py-10 shadow-[0_40px_120px_-62px_rgba(62,16,132,0.34)] ring-1 ring-white/35 sm:px-10 sm:py-14"
                style={{ animation: 'prismSectionFade 0.8s ease-out both' }}
            >
                <div className="absolute top-0 -right-12 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.22),transparent_70%)]" />
                <div
                    className="absolute bottom-0 left-0 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.16),transparent_72%)]"
                    style={{ animation: 'prismDrift 10s ease-in-out infinite' }}
                />
                <div className="absolute inset-x-10 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.9),transparent)]" />
                <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
                    <div>
                        <div className="theme-prism-brand text-[11px] tracking-[0.32em] text-violet-500">
                            Take a closer look
                        </div>
                        <h2 className="theme-prism-title mt-5 max-w-4xl text-4xl leading-[0.92] font-semibold tracking-[-0.06em] text-slate-950 sm:text-5xl lg:text-7xl">
                            A school website
                            <br className="hidden sm:block" /> with premium
                            visual rhythm.
                        </h2>
                        <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-xl">
                            Each section now tells a different part of the
                            story, instead of repeating the same color block
                            from top to bottom.
                        </p>

                        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {featureCards.map((card, index) => (
                                <div
                                    key={`${card.title}-${index}`}
                                    className={`group relative overflow-hidden rounded-[1.7rem] border px-4 py-4 transition duration-300 hover:-translate-y-1 ${
                                        index % 2 === 0
                                            ? 'border-white/70 bg-[linear-gradient(145deg,#ffffff_0%,#faf5ff_54%,#f7fbff_100%)] text-slate-950 shadow-[0_26px_70px_-48px_rgba(91,33,182,0.24)]'
                                            : 'border-white/12 bg-[linear-gradient(145deg,#2a0a63_0%,#462096_62%,#6d28d9_100%)] text-white shadow-[0_26px_70px_-46px_rgba(62,16,132,0.48)]'
                                    }`}
                                    style={{
                                        animation: `prismSectionFade ${0.95 + index * 0.08}s ease-out both`,
                                    }}
                                >
                                    <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)] opacity-70" />
                                    <div
                                        className={`inline-flex size-11 items-center justify-center rounded-[1rem] ${
                                            index % 2 === 0
                                                ? 'bg-[linear-gradient(135deg,#f3e8ff_0%,#dbeafe_42%,#fcd34d_100%)] text-slate-950'
                                                : 'bg-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]'
                                        }`}
                                    >
                                        <card.icon className="size-5" />
                                    </div>
                                    <div
                                        className={`theme-prism-brand mt-4 text-[10px] tracking-[0.22em] ${
                                            index % 2 === 0
                                                ? 'text-slate-400'
                                                : 'text-white/52'
                                        }`}
                                    >
                                        Feature {String(index + 1).padStart(2, '0')}
                                    </div>
                                    <h3 className="theme-prism-title mt-2 text-lg leading-tight font-semibold sm:text-xl">
                                        {card.title}
                                    </h3>
                                    <p
                                        className={`mt-2 text-xs leading-6 sm:text-sm ${
                                            index % 2 === 0
                                                ? 'text-slate-600'
                                                : 'text-white/72'
                                        }`}
                                    >
                                        {card.body}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                        {overviewCards.map((item) => (
                            <div
                                key={item.label}
                                className={`flex min-h-[8rem] flex-col justify-center rounded-[1.8rem] border px-5 py-4 shadow-[0_20px_50px_-38px_rgba(15,23,42,0.24)] transition duration-300 hover:-translate-y-1 lg:min-h-[7.5rem] ${item.style}`}
                            >
                                <div className="theme-prism-brand text-[10px] tracking-[0.24em] opacity-60">
                                    {item.label}
                                </div>
                                <div className="theme-prism-title mt-2 text-2xl font-semibold">
                                    {item.value}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section
                className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]"
                style={{ animation: 'prismSectionFade 1.08s ease-out both' }}
            >
                <div className="rounded-[2.6rem] border border-white/70 bg-[linear-gradient(180deg,#ffffff_0%,#faf5ff_62%,#f3f8ff_100%)] px-6 py-10 shadow-[0_34px_100px_-62px_rgba(91,33,182,0.26)] ring-1 ring-white/35 sm:px-10 sm:py-14 lg:min-h-[37rem]">
                    <div className="theme-prism-brand text-[11px] tracking-[0.28em] text-violet-500">
                        Communication
                    </div>
                    <h3 className="theme-prism-title mt-5 text-4xl leading-[0.96] font-semibold tracking-[-0.06em] text-slate-950 sm:text-5xl">
                        Updates that feel
                        <br className="hidden sm:block" /> important at first
                        glance.
                    </h3>
                    <div className="mt-8 space-y-4">
                        {communicationCards.map((item, index) => (
                            <div
                                key={item.title}
                                className={`rounded-[1.8rem] border px-5 py-5 shadow-[0_18px_50px_-38px_rgba(15,23,42,0.14)] transition duration-300 hover:-translate-y-1 lg:min-h-[11.75rem] ${
                                    index === 0
                                        ? 'border-amber-200 bg-[linear-gradient(135deg,#fff7ed_0%,#ffffff_100%)]'
                                        : 'border-violet-100 bg-[linear-gradient(135deg,#f7f2ff_0%,#eef5ff_100%)]'
                                }`}
                            >
                                <div
                                    className={`inline-flex size-11 items-center justify-center rounded-[1.2rem] text-white ${
                                        index === 0
                                            ? 'bg-[linear-gradient(135deg,#f59e0b,#fb7185)]'
                                            : 'bg-[linear-gradient(135deg,#3d0f86,#8b5cf6)]'
                                    }`}
                                >
                                    <item.icon className="size-5" />
                                </div>
                                <div className="theme-prism-title mt-4 text-2xl font-semibold text-slate-950">
                                    {item.title}
                                </div>
                                <p className="mt-3 text-sm leading-7 text-slate-600">
                                    {item.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative overflow-hidden rounded-[2.6rem] border border-white/12 bg-[linear-gradient(180deg,#1c0a39_0%,#32106a_58%,#4c1d95_100%)] px-6 py-10 text-white shadow-[0_38px_110px_-58px_rgba(39,8,90,0.9)] sm:px-10 sm:py-14 lg:min-h-[37rem]">
                    <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.18),transparent_72%)]" />
                    <div
                        className="absolute bottom-[-1rem] left-[-2rem] h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.16),transparent_72%)]"
                        style={{
                            animation: 'prismDrift 11s ease-in-out infinite',
                        }}
                    />
                    <div className="absolute inset-x-12 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.6),transparent)]" />
                    <div className="theme-prism-brand relative text-[11px] tracking-[0.28em] text-white/42">
                        Action
                    </div>
                    <h3 className="theme-prism-title relative mt-5 text-4xl leading-[0.96] font-semibold tracking-[-0.06em] sm:text-5xl">
                        Ready for admissions,
                        <br className="hidden sm:block" /> gallery, and school
                        updates.
                    </h3>
                    <p className="relative mt-5 max-w-xl text-base leading-8 text-white/66">
                        A homepage should guide families naturally. This layout
                        gives each next action more presence.
                    </p>

                    <div className="relative mt-8 flex flex-col gap-3">
                        <Button
                            asChild
                            className="h-12 justify-between rounded-full border-0 px-6 text-sm font-semibold text-[#2b1344] shadow-[0_20px_54px_-28px_rgba(245,158,11,0.52)] transition duration-300 hover:scale-[1.02]"
                            style={{
                                background:
                                    'linear-gradient(135deg, #ffffff 0%, #ede9fe 40%, #d8b4fe 76%, #f59e0b 138%)',
                            }}
                        >
                            <Link href={admissionsHref}>
                                Start admissions
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="h-12 justify-between rounded-full border-white/16 bg-white/8 px-6 text-sm font-semibold text-white transition duration-300 hover:scale-[1.02] hover:bg-white/12"
                        >
                            <Link href={galleryHref}>
                                View gallery
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="h-12 justify-between rounded-full border-white/16 bg-white/8 px-6 text-sm font-semibold text-white transition duration-300 hover:scale-[1.02] hover:bg-white/12"
                        >
                            <Link href={blogsHref}>
                                Read updates
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    </div>

                    <div className="relative mt-10 flex flex-wrap items-center gap-2 text-sm text-white/56">
                        <Sparkles className="size-4 text-amber-300" />
                        Product-style pacing, adapted for school websites.
                    </div>

                    <div className="relative mt-5 flex flex-wrap gap-2.5">
                        {actionPills.map((item) => (
                            <span
                                key={item}
                                className="rounded-full border border-white/12 bg-white/8 px-3 py-1.5 text-[11px] text-white/72 backdrop-blur"
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}

function buildFeatureCards(
    programs: SchoolProgram[],
    facilities: SchoolFacility[],
) {
    const dynamicCards = [
        ...programs.slice(0, 2).map((program) => ({
            title: program.title,
            body: shorten(
                program.description,
                90,
                'Academic pathways presented with stronger clarity.',
            ),
            icon: BookOpen,
        })),
        ...facilities.slice(0, 2).map((facility) => ({
            title: facility.title_en,
            body: shorten(
                facility.short_description_en ||
                    facility.description_en ||
                    facility.highlights_en[0],
                90,
                'Campus facilities framed as part of the school story.',
            ),
            icon: MonitorSmartphone,
        })),
    ];

    return dynamicCards.slice(0, 3);
}

function buildOverviewCards(
    sections: TenantThemeHomeSectionsProps['sections'],
) {
    const programCount = sections.programs.length;
    const facilityCount = sections.facilities.length;
    const updateCount =
        sections.announcements.length +
        sections.blog_posts.length +
        sections.recent_gallery_events.length;

    return [
        {
            label: 'Programs',
            value: `${programCount || 0} active`,
            style: 'border-violet-200 bg-violet-100/80 text-violet-950',
        },
        {
            label: 'Facilities',
            value: `${facilityCount || 0} showcased`,
            style: 'border-amber-200 bg-amber-50 text-amber-950',
        },
        {
            label: 'Updates',
            value: `${updateCount || 0} live`,
            style: 'border-slate-200 bg-white text-slate-950',
        },
    ];
}

function buildCommunicationCards(
    announcements: string[],
    highlights: string[],
    posts: SchoolBlogPost[],
) {
    const cards = [
        ...announcements.slice(0, 1).map((announcement) => ({
            title: 'Recent announcement',
            body: shorten(
                announcement,
                150,
                'School communication stays visible for parents and students.',
            ),
            icon: Megaphone,
        })),
        ...highlights.slice(0, 1).map((highlight, index) => ({
            title: highlight,
            body: shorten(
                highlights[index + 1] || posts[0]?.excerpt,
                150,
                'Key school strengths are easier to notice at a glance.',
            ),
            icon: ShieldCheck,
        })),
        ...posts.slice(0, 1).map((post) => ({
            title: post.title,
            body: shorten(
                post.excerpt,
                150,
                'Published articles keep the homepage fresh and informative.',
            ),
            icon: Sparkles,
        })),
    ];

    return cards.slice(0, 2);
}

function buildActionPills(
    programs: SchoolProgram[],
    facilities: SchoolFacility[],
    announcements: string[],
) {
    return [
        programs[0]?.title,
        facilities[0]?.title_en,
        announcements[0] ? 'Live announcements' : null,
    ]
        .filter((item): item is string => Boolean(item))
        .map((item) => shorten(item, 28, item))
        .slice(0, 3);
}

function shorten(value?: string | null, limit = 120, fallback = '') {
    const text = value?.trim();

    if (!text) {
        return fallback;
    }

    if (text.length <= limit) {
        return text;
    }

    return `${text.slice(0, limit).trimEnd()}...`;
}
