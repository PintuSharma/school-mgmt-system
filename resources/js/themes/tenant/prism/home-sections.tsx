import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    ImageIcon,
    Megaphone,
    MonitorSmartphone,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type {
    SchoolBlogPost,
    SchoolFacility,
    SchoolGalleryEvent,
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
        sections.highlights,
    );
    const mediaCards = resolveMediaCards(
        sections.recent_gallery_events,
        sections.blog_posts,
        sections.facilities,
    );
    const communicationCards = [
        {
            title: sections.highlights[0] || 'Admissions open',
            body: 'Keep mission-critical updates visible inside warm editorial cards that stand out immediately.',
            icon: Megaphone,
        },
        {
            title: sections.highlights[1] || 'Facilities and trust',
            body: 'Show campus strengths with calmer spacing, sharper hierarchy, and cleaner visual confidence.',
            icon: ShieldCheck,
        },
    ];

    return (
        <div className="space-y-8 pb-8">
            <section className="relative overflow-hidden rounded-[2.8rem] border border-white/40 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(247,241,255,0.9))] px-6 py-10 shadow-[0_34px_90px_-52px_rgba(62,16,132,0.34)] sm:px-10 sm:py-14">
                <div className="absolute -right-12 top-0 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.22),transparent_70%)]" />
                <div className="absolute bottom-0 left-0 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.18),transparent_72%)]" />
                <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
                    <div>
                        <div className="theme-prism-brand text-[11px] tracking-[0.28em] text-violet-500">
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
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                        {[
                            {
                                label: 'Tone',
                                value: 'Editorial',
                                style:
                                    'border-violet-200 bg-violet-100/80 text-violet-950',
                            },
                            {
                                label: 'Contrast',
                                value: 'Layered',
                                style:
                                    'border-amber-200 bg-amber-50 text-amber-950',
                            },
                            {
                                label: 'Feel',
                                value: 'Premium',
                                style:
                                    'border-slate-200 bg-white text-slate-950',
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className={`rounded-[1.8rem] border px-5 py-4 shadow-sm ${item.style}`}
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

            <section className="grid gap-6 lg:grid-cols-2">
                {featureCards.map((card, index) => (
                    <div
                        key={`${card.title}-${index}`}
                        className={`relative overflow-hidden rounded-[2.4rem] px-6 py-8 sm:px-8 sm:py-10 ${
                            index % 2 === 0
                                ? 'border border-violet-100 bg-white text-slate-950 shadow-[0_28px_80px_-48px_rgba(91,33,182,0.24)]'
                                : 'border border-white/10 bg-[linear-gradient(135deg,#2b0b68_0%,#43118f_70%,#5f21bb_100%)] text-white shadow-[0_30px_90px_-52px_rgba(62,16,132,0.62)]'
                        }`}
                    >
                        <div
                            className={`inline-flex size-13 items-center justify-center rounded-[1.6rem] ${
                                index % 2 === 0
                                    ? 'bg-[linear-gradient(135deg,#f3e8ff_0%,#d8b4fe_58%,#f59e0b_100%)] text-slate-950'
                                    : 'bg-white/12 text-white'
                            }`}
                        >
                            <card.icon className="size-6" />
                        </div>
                        <div
                            className={`theme-prism-brand mt-6 text-[11px] tracking-[0.24em] ${
                                index % 2 === 0
                                    ? 'text-slate-400'
                                    : 'text-white/52'
                            }`}
                        >
                            Feature {String(index + 1).padStart(2, '0')}
                        </div>
                        <h3 className="theme-prism-title mt-4 text-3xl leading-tight font-semibold tracking-[-0.05em] sm:text-4xl">
                            {card.title}
                        </h3>
                        <p
                            className={`mt-4 text-sm leading-8 sm:text-base ${
                                index % 2 === 0
                                    ? 'text-slate-600'
                                    : 'text-white/72'
                            }`}
                        >
                            {card.body}
                        </p>
                        <div
                            className={`absolute right-0 bottom-0 h-28 w-28 rounded-full blur-3xl ${
                                index % 2 === 0
                                    ? 'bg-violet-200/50'
                                    : 'bg-amber-300/20'
                            }`}
                        />
                    </div>
                ))}
            </section>

            <section className="rounded-[2.8rem] border border-slate-200/70 bg-[linear-gradient(180deg,#fff8ef_0%,#ffffff_58%,#f6f2ff_100%)] px-6 py-10 text-slate-950 shadow-[0_28px_80px_-56px_rgba(148,163,184,0.38)] sm:px-10 sm:py-14">
                <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
                    <div>
                        <div className="theme-prism-brand text-[11px] tracking-[0.28em] text-amber-500">
                            Showcase
                        </div>
                        <h3 className="theme-prism-title mt-6 text-4xl leading-[0.96] font-semibold tracking-[-0.06em] sm:text-5xl lg:text-6xl">
                            Big visuals.
                            <br />
                            Quiet confidence.
                        </h3>
                        <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
                            Present school life, facilities, updates, and trust
                            signals in a calmer, more deliberate sequence.
                        </p>
                        <div className="mt-8 rounded-[1.8rem] border border-amber-200 bg-amber-50 px-5 py-5">
                            <div className="theme-prism-brand text-[10px] tracking-[0.24em] text-amber-600">
                                Scroll experience
                            </div>
                            <div className="theme-prism-title mt-3 text-2xl font-semibold text-slate-950">
                                Lighter middle section, cleaner breathing room.
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {mediaCards.map((card, index) => (
                            <div
                                key={`${card.label}-${index}`}
                                className={`overflow-hidden rounded-[2rem] border ${
                                    index === 0
                                        ? 'border-violet-200 bg-[linear-gradient(160deg,#2d0b70_0%,#4b179d_100%)] text-white shadow-[0_30px_90px_-54px_rgba(62,16,132,0.6)]'
                                        : 'border-slate-200 bg-white text-slate-950 shadow-[0_22px_60px_-46px_rgba(15,23,42,0.28)]'
                                } ${
                                    index === 0 ? 'sm:col-span-2' : ''
                                }`}
                            >
                                <div
                                    className={`aspect-[16/10] ${
                                        index === 0
                                            ? 'bg-[linear-gradient(145deg,#f3e8ff_0%,#ddd6fe_52%,#f59e0b_100%)]'
                                            : 'bg-[linear-gradient(145deg,#faf5ff_0%,#ffffff_52%,#fff7ed_100%)]'
                                    }`}
                                >
                                    {card.image ? (
                                        <img
                                            src={card.image}
                                            alt={card.title}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-slate-900">
                                            <ImageIcon className="size-9" />
                                        </div>
                                    )}
                                </div>
                                <div className="px-5 py-5">
                                    <div
                                        className={`theme-prism-brand text-[10px] tracking-[0.22em] ${
                                            index === 0
                                                ? 'text-white/48'
                                                : 'text-slate-400'
                                        }`}
                                    >
                                        {card.label}
                                    </div>
                                    <div className="theme-prism-title mt-3 text-2xl font-semibold">
                                        {card.title}
                                    </div>
                                    <p
                                        className={`mt-3 text-sm leading-7 ${
                                            index === 0
                                                ? 'text-white/70'
                                                : 'text-slate-600'
                                        }`}
                                    >
                                        {card.body}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="rounded-[2.6rem] border border-violet-100 bg-[linear-gradient(180deg,#ffffff_0%,#faf5ff_100%)] px-6 py-10 shadow-[0_26px_80px_-56px_rgba(91,33,182,0.3)] sm:px-10 sm:py-14">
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
                                className={`rounded-[1.8rem] border px-5 py-5 ${
                                    index === 0
                                        ? 'border-amber-200 bg-[linear-gradient(135deg,#fff7ed_0%,#ffffff_100%)]'
                                        : 'border-violet-100 bg-violet-50'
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

                <div className="relative overflow-hidden rounded-[2.6rem] bg-[linear-gradient(180deg,#1f083f_0%,#34106d_64%,#24054d_100%)] px-6 py-10 text-white shadow-[0_34px_96px_-60px_rgba(39,8,90,0.86)] sm:px-10 sm:py-14">
                    <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.18),transparent_72%)]" />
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
                            className="h-12 justify-between rounded-full border-0 px-6 text-sm font-semibold text-[#2b1344]"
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
                            className="h-12 justify-between rounded-full border-white/16 bg-white/6 px-6 text-sm font-semibold text-white hover:bg-white/10"
                        >
                            <Link href={galleryHref}>
                                View gallery
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="h-12 justify-between rounded-full border-white/16 bg-white/6 px-6 text-sm font-semibold text-white hover:bg-white/10"
                        >
                            <Link href={blogsHref}>
                                Read updates
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    </div>

                    <div className="relative mt-10 flex items-center gap-2 text-sm text-white/54">
                        <Sparkles className="size-4 text-amber-300" />
                        Product-style pacing, adapted for school websites.
                    </div>
                </div>
            </section>
        </div>
    );
}

function buildFeatureCards(
    programs: SchoolProgram[],
    facilities: SchoolFacility[],
    highlights: string[],
) {
    return [
        {
            title: programs[0]?.title ?? 'Academic pathways',
            body:
                programs[0]?.description ??
                'Showcase curriculum tracks with larger typography and stronger section pacing.',
            icon: BookOpen,
        },
        {
            title: facilities[0]?.title_en ?? 'Smart facilities',
            body:
                facilities[0]?.description_en ??
                'Turn labs, classrooms, and campus features into premium narrative blocks.',
            icon: MonitorSmartphone,
        },
        {
            title: highlights[0] ?? 'Trust signals',
            body:
                highlights[1] ??
                'Communicate school strengths more clearly with cleaner high-contrast modules.',
            icon: ShieldCheck,
        },
        {
            title: 'Announcement ready',
            body: 'Important notices and admissions updates feel more deliberate and more visible.',
            icon: Megaphone,
        },
    ];
}

function resolveMediaCards(
    events: SchoolGalleryEvent[],
    posts: SchoolBlogPost[],
    facilities: SchoolFacility[],
) {
    return [
        {
            label: 'Campus story',
            title: events[0]?.title ?? 'Daily campus energy',
            body:
                events[0]?.excerpt ??
                'Highlight school life with bigger imagery and a more premium visual rhythm.',
            image: events[0]?.cover_image_url ?? null,
        },
        {
            label: 'Featured update',
            title: posts[0]?.title ?? 'School communication',
            body:
                posts[0]?.excerpt ??
                'Give notices and updates more weight with stronger framing.',
            image: posts[0]?.image ?? null,
        },
        {
            label: 'Signature facility',
            title: facilities[0]?.title_en ?? 'Learning environment',
            body:
                facilities[0]?.description_en ??
                'Position campus infrastructure as part of the school’s brand story.',
            image: facilities[0]?.image_url ?? null,
        },
    ];
}
