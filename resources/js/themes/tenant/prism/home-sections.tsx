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

    return (
        <div className="space-y-8 pb-8">
            <section className="rounded-[2.6rem] bg-[#020a18] px-6 py-10 text-white sm:px-10 sm:py-14">
                <div className="mx-auto max-w-5xl text-center">
                    <div className="theme-prism-brand text-[11px] tracking-[0.28em] text-white/44">
                        Take a closer look
                    </div>
                    <h2 className="theme-prism-title mt-6 text-4xl leading-[0.95] font-semibold tracking-[-0.06em] sm:text-5xl lg:text-7xl">
                        A modern school website,
                        <br className="hidden sm:block" /> reimagined like a
                        launch page.
                    </h2>
                    <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-white/68 sm:text-xl">
                        Inspired by premium product storytelling: larger
                        sections, cleaner copy, richer visual contrast, and a
                        stronger sense of progression as you scroll.
                    </p>
                </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
                {featureCards.map((card, index) => (
                    <div
                        key={`${card.title}-${index}`}
                        className="rounded-[2.4rem] bg-white px-6 py-8 shadow-[0_28px_80px_-48px_rgba(15,23,42,0.42)] sm:px-8 sm:py-10"
                    >
                        <div className="inline-flex size-13 items-center justify-center rounded-[1.6rem] bg-[linear-gradient(135deg,#e0f2fe_0%,#c7d2fe_58%,#fecdd3_100%)] text-slate-950">
                            <card.icon className="size-6" />
                        </div>
                        <div className="theme-prism-brand mt-6 text-[11px] tracking-[0.24em] text-slate-400">
                            Feature {String(index + 1).padStart(2, '0')}
                        </div>
                        <h3 className="theme-prism-title mt-4 text-3xl leading-tight font-semibold tracking-[-0.05em] text-slate-950 sm:text-4xl">
                            {card.title}
                        </h3>
                        <p className="mt-4 text-sm leading-8 text-slate-600 sm:text-base">
                            {card.body}
                        </p>
                    </div>
                ))}
            </section>

            <section className="rounded-[2.8rem] bg-[#020a18] px-6 py-10 text-white sm:px-10 sm:py-14">
                <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
                    <div>
                        <div className="theme-prism-brand text-[11px] tracking-[0.28em] text-white/42">
                            Showcase
                        </div>
                        <h3 className="theme-prism-title mt-6 text-4xl leading-[0.96] font-semibold tracking-[-0.06em] sm:text-5xl lg:text-6xl">
                            Big visuals.
                            <br />
                            Quiet confidence.
                        </h3>
                        <p className="mt-6 max-w-xl text-base leading-8 text-white/66">
                            Present school life, facilities, updates, and trust
                            signals in a calmer, more deliberate sequence.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {mediaCards.map((card, index) => (
                            <div
                                key={`${card.label}-${index}`}
                                className={`overflow-hidden rounded-[2rem] border border-white/8 bg-white/6 backdrop-blur ${
                                    index === 0 ? 'sm:col-span-2' : ''
                                }`}
                            >
                                <div className="aspect-[16/10] bg-[linear-gradient(145deg,#dbeafe_0%,#e0e7ff_52%,#fecdd3_100%)]">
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
                                    <div className="theme-prism-brand text-[10px] tracking-[0.22em] text-white/42">
                                        {card.label}
                                    </div>
                                    <div className="theme-prism-title mt-3 text-2xl font-semibold text-white">
                                        {card.title}
                                    </div>
                                    <p className="mt-3 text-sm leading-7 text-white/64">
                                        {card.body}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="rounded-[2.6rem] bg-white px-6 py-10 sm:px-10 sm:py-14">
                    <div className="theme-prism-brand text-[11px] tracking-[0.28em] text-slate-400">
                        Communication
                    </div>
                    <h3 className="theme-prism-title mt-5 text-4xl leading-[0.96] font-semibold tracking-[-0.06em] text-slate-950 sm:text-5xl">
                        Updates that feel
                        <br className="hidden sm:block" /> important at first
                        glance.
                    </h3>
                    <div className="mt-8 space-y-4">
                        {[
                            {
                                title: sections.highlights[0] || 'Admissions',
                                body: 'Keep important notices visible inside large clean modules.',
                                icon: Megaphone,
                            },
                            {
                                title:
                                    sections.highlights[1] ||
                                    'Facilities and trust',
                                body: 'Present campus strengths with more confidence and less clutter.',
                                icon: ShieldCheck,
                            },
                        ].map((item) => (
                            <div
                                key={item.title}
                                className="rounded-[1.8rem] border border-slate-200 bg-slate-50 px-5 py-5"
                            >
                                <div className="inline-flex size-11 items-center justify-center rounded-[1.2rem] bg-slate-950 text-white">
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

                <div className="rounded-[2.6rem] bg-[linear-gradient(180deg,#050d1d_0%,#0d1d38_100%)] px-6 py-10 text-white sm:px-10 sm:py-14">
                    <div className="theme-prism-brand text-[11px] tracking-[0.28em] text-white/42">
                        Action
                    </div>
                    <h3 className="theme-prism-title mt-5 text-4xl leading-[0.96] font-semibold tracking-[-0.06em] sm:text-5xl">
                        Ready for admissions,
                        <br className="hidden sm:block" /> gallery, and school
                        updates.
                    </h3>
                    <p className="mt-5 max-w-xl text-base leading-8 text-white/66">
                        A homepage should guide families naturally. This layout
                        gives each next action more presence.
                    </p>

                    <div className="mt-8 flex flex-col gap-3">
                        <Button
                            asChild
                            className="h-12 justify-between rounded-full border-0 px-6 text-sm font-semibold text-slate-950"
                            style={{
                                background:
                                    'linear-gradient(135deg, #f8fafc 0%, #dbeafe 40%, #c7d2fe 78%, #fecdd3 100%)',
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

                    <div className="mt-10 flex items-center gap-2 text-sm text-white/54">
                        <Sparkles className="size-4 text-sky-300" />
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
