import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type {
    SchoolBlogPost,
    SchoolFacility,
    SchoolGalleryEvent,
    SchoolProgram,
} from '@/types/school';
import type { TenantThemeHomeSectionsProps } from '../types';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    ImageIcon,
    Megaphone,
    MonitorSmartphone,
    ShieldCheck,
    Sparkles,
    Trophy,
} from 'lucide-react';

export default function PrismThemeHomeSections({
    school,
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
        <div className="theme-prism-3d space-y-8">
            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="prism-3d-card prism-3d-float rounded-[2rem] border border-white/10 bg-[#07111f]/92 p-6 text-white backdrop-blur-2xl sm:p-8">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-4 py-2 text-[11px] font-semibold tracking-[0.2em] uppercase">
                            <Sparkles className="size-3.5 text-sky-300" />
                            Premium school story
                        </div>
                        <h2 className="theme-prism-title mt-5 text-3xl font-bold tracking-[-0.05em] sm:text-4xl">
                            A 3D-first homepage for admissions, trust, and
                            campus identity.
                        </h2>
                        <p className="mt-4 text-base leading-8 text-white/72">
                            {school.overview ||
                                `${school.short_name} now gets a layered visual system with stronger hierarchy, better content framing, and a premium landing-page feel.`}
                        </p>

                        <div className="mt-7 grid gap-3 sm:grid-cols-2">
                            {featureCards
                                .slice(0, 4)
                                .map(({ title, body, icon: Icon }) => (
                                    <div
                                        key={title}
                                        className="rounded-[1.5rem] border border-white/10 bg-white/6 p-4 backdrop-blur"
                                    >
                                        <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white/10 text-sky-300">
                                            <Icon className="size-5" />
                                        </span>
                                        <div className="theme-prism-title mt-4 text-lg font-bold">
                                            {title}
                                        </div>
                                        <p className="mt-2 text-sm leading-6 text-white/68">
                                            {body}
                                        </p>
                                    </div>
                                ))}
                        </div>

                        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                            <Button
                                asChild
                                className="h-12 rounded-full border-0 px-6 text-sm font-semibold text-slate-950 shadow-[0_22px_55px_-28px_rgba(251,146,60,0.7)]"
                                style={{
                                    background:
                                        'linear-gradient(135deg, #e0f2fe 0%, #fdba74 100%)',
                                }}
                            >
                                <Link href={admissionsHref}>
                                    Explore admissions
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="h-12 rounded-full border-white/12 bg-white/6 px-6 text-sm font-semibold text-white hover:bg-white/10"
                            >
                                <Link href={aboutHref}>About school</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        {mediaCards.map((item, index) => (
                            <Card
                                key={`${item.title}-${index}`}
                                className={`prism-3d-card prism-3d-float overflow-hidden rounded-[2rem] border-white/10 p-0 backdrop-blur-xl ${index === 0 ? 'bg-white/90 md:col-span-2' : 'bg-white/84'}`}
                            >
                                <div className="aspect-[16/10] bg-[linear-gradient(135deg,#dbeafe_0%,#eff6ff_45%,#fdba74_100%)]">
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-slate-950">
                                            <ImageIcon className="size-10" />
                                        </div>
                                    )}
                                </div>
                                <div className="p-5 sm:p-6">
                                    <div className="text-[11px] font-semibold tracking-[0.2em] text-slate-500 uppercase">
                                        {item.label}
                                    </div>
                                    <div className="theme-prism-title mt-3 text-2xl font-bold text-slate-950">
                                        {item.title}
                                    </div>
                                    <p className="mt-3 text-sm leading-7 text-slate-600">
                                        {item.body}
                                    </p>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {featureCards.map(({ title, body, icon: Icon }) => (
                        <div
                            key={title}
                            className="prism-3d-card prism-3d-float rounded-[1.6rem] border border-slate-200/70 bg-white/88 px-5 py-5 backdrop-blur-xl"
                        >
                            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#0f172a,#0ea5e9)] text-white shadow-lg">
                                <Icon className="size-5" />
                            </span>
                            <div className="theme-prism-title mt-4 text-lg font-bold text-slate-950">
                                {title}
                            </div>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                {body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                <div className="prism-3d-card prism-3d-float rounded-[2.2rem] border border-white/10 bg-[linear-gradient(135deg,#082032_0%,#0f172a_54%,#1d4ed8_100%)] px-6 py-7 text-white sm:px-8 sm:py-9">
                    <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                        <div>
                            <div className="text-[11px] font-semibold tracking-[0.22em] text-white/58 uppercase">
                                Designed like a paid theme
                            </div>
                            <h3 className="theme-prism-title mt-3 text-3xl font-bold tracking-[-0.05em] sm:text-4xl">
                                Better typography, stronger color depth, and
                                dimensional content blocks.
                            </h3>
                            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/72">
                                The Prism 3D theme gives school websites a more
                                premium visual identity without changing the
                                underlying content workflow.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Button
                                asChild
                                className="h-12 rounded-full border-0 px-6 text-sm font-semibold text-slate-950"
                                style={{
                                    background:
                                        'linear-gradient(135deg, #e0f2fe 0%, #fdba74 100%)',
                                }}
                            >
                                <Link href={galleryHref}>View gallery</Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="h-12 rounded-full border-white/16 bg-white/7 px-6 text-sm font-semibold text-white hover:bg-white/12"
                            >
                                <Link href={blogsHref}>Read updates</Link>
                            </Button>
                        </div>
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
                'Showcase curriculum tracks with clearer structure and stronger premium framing.',
            icon: BookOpen,
        },
        {
            title: facilities[0]?.title_en ?? 'Smart facilities',
            body:
                facilities[0]?.description_en ??
                'Promote labs, campus spaces, and digital learning assets in modern feature cards.',
            icon: MonitorSmartphone,
        },
        {
            title: highlights[0] ?? 'Trust signals',
            body:
                highlights[1] ??
                'Present achievements, values, and school strengths in a more polished way.',
            icon: ShieldCheck,
        },
        {
            title: 'Announcement ready',
            body: 'Notices, admission updates, and school communication stand out with better contrast.',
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
                'Highlight school life with larger visuals, clearer hierarchy, and stronger first impressions.',
            image: events[0]?.cover_image_url ?? null,
        },
        {
            label: 'Featured update',
            title: posts[0]?.title ?? 'School communication',
            body:
                posts[0]?.excerpt ??
                'Blog posts and notices become part of a premium content rhythm instead of isolated text blocks.',
            image: posts[0]?.image ?? null,
        },
        {
            label: 'Signature facility',
            title: facilities[0]?.title_en ?? 'Learning environment',
            body:
                facilities[0]?.description_en ??
                'Turn campus infrastructure into a branded story for families comparing schools online.',
            image: facilities[0]?.image_url ?? null,
        },
    ];
}
