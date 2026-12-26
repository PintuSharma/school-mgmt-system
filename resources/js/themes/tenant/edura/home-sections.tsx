import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    BookOpen,
    BriefcaseBusiness,
    CalendarClock,
    ChartNoAxesCombined,
    Clock3,
    GraduationCap,
    Layers3,
    ShieldCheck,
    Sparkles,
    Users
    
} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type {
    SchoolBlogPost,
    SchoolFacility,
    SchoolGalleryEvent,
    SchoolProgram,
} from '@/types/school';
import type { TenantThemeHomeSectionsProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

type CategoryTile = {
    title: string;
    subtitle: string;
    accent: string;
    icon: LucideIcon;
    active: boolean;
};

type FeaturedCourse = {
    title: string;
    description: string;
    image: string | null;
    badge: string;
    category: string;
    duration: string;
    lessons: string;
    audience: string;
    mentor: string;
    price: string;
    href: string;
    icon: LucideIcon;
};

export default function EduraHomeSections({
    school,
    sections,
    page,
    links,
    authenticated,
}: TenantThemeHomeSectionsProps) {
    const nav = Array.isArray(page?.nav) ? page.nav : [];
    const galleryEvents = sections?.recent_gallery_events ?? [];
    const facilities = sections?.facilities ?? [];
    const blogPosts = sections?.blog_posts ?? [];
    const programs = sections?.programs ?? [];
    const highlights = sections?.highlights ?? [];
    const announcements = sections?.announcements ?? [];

    const aboutHref =
        nav.find((item) => item.key === 'About Us')?.href ??
        nav[0]?.href ??
        '/';
    const academicsHref =
        nav.find((item) => item.key === 'Academics')?.href ??
        aboutHref;
    const blogsHref =
        nav.find((item) => item.key === 'Blogs')?.href ??
        nav[0]?.href ??
        '/';
    const contactHref =
        nav.find((item) => item.key === 'Contact')?.href ??
        links.login;
    const admissionsHref =
        nav.find((item) => item.key === 'Admissions')?.href ??
        links.login;
    const collageImages = resolveShowcaseImages(
        galleryEvents,
        facilities,
        blogPosts,
    );
    const categoryTiles = buildCategoryTiles(
        programs,
        facilities,
        highlights,
    );
    const featuredCourses = buildFeaturedCourses(
        programs,
        blogPosts,
        facilities,
        galleryEvents,
        academicsHref,
        blogsHref,
        school.short_name,
        school.board,
    );
    const insightCards = buildInsightCards(
        school.board,
        school.established,
        school.location,
    );
    const benefitList = buildBenefitList(
        highlights,
        programs,
        announcements,
        school.short_name,
    );
    const collageBadge = school.established
        ? `Since ${school.established}`
        : school.board || 'School excellence';
    const storyCard = blogPosts[0];
    const featureCard = facilities[0];
    const focusTitle =
        programs[0]?.title ??
        highlights[0] ??
        'Admissions and campus communication';

    return (
        <>
            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
                <div className="grid gap-8 lg:grid-cols-[1.03fr_0.97fr] lg:items-center">
                    <div className="relative rounded-[2rem] bg-[linear-gradient(135deg,#ffffff_0%,#eef5ff_100%)] p-4 shadow-[0_34px_76px_-50px_rgba(13,63,145,0.32)] ring-1 ring-[#dce9ff] sm:p-5">
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_15%,rgba(22,93,255,0.08),transparent_22%),radial-gradient(circle_at_86%_14%,rgba(14,140,255,0.12),transparent_18%)]" />
                        <div className="absolute top-5 right-5 rounded-full border border-[#d2e4ff] bg-white px-4 py-2 text-[11px] font-semibold tracking-[0.18em] text-[#165dff] uppercase shadow-sm">
                            {collageBadge}
                        </div>

                        <div className="relative z-10 grid gap-4 sm:grid-cols-[1.06fr_0.94fr]">
                            <MediaCard
                                image={collageImages[0]}
                                title={school.short_name}
                                subtitle={school.board || 'School profile'}
                                className="min-h-[18rem] sm:min-h-[25rem]"
                            />

                            <div className="grid gap-4">
                                <MediaCard
                                    image={collageImages[1]}
                                    title={storyCard?.title || 'Campus stories'}
                                    subtitle={
                                        storyCard?.category || 'Latest updates'
                                    }
                                    className="min-h-[10rem]"
                                />

                                <div className="grid gap-4 sm:grid-cols-[0.88fr_1.12fr]">
                                    <div className="rounded-[1.6rem] border border-[#dce9ff] bg-[#165dff] p-5 text-white shadow-[0_24px_48px_-34px_rgba(22,93,255,0.5)]">
                                        <div className="inline-flex size-12 items-center justify-center rounded-full bg-white/16">
                                            <Sparkles className="size-5" />
                                        </div>
                                        <div className="mt-5 text-[11px] font-semibold tracking-[0.18em] text-white/72 uppercase">
                                            {sections.programs[0]
                                                ? 'Featured program'
                                                : 'School highlight'}
                                        </div>
                                        <div className="mt-2 text-xl font-black leading-tight">
                                            {shorten(focusTitle, 52)}
                                        </div>
                                    </div>

                                    <MediaCard
                                        image={collageImages[2]}
                                        title={
                                            featureCard?.title_en ||
                                            'Student growth'
                                        }
                                        subtitle={
                                            featureCard?.category_en ||
                                            'Campus feature'
                                        }
                                        className="min-h-[9rem]"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-[#165dff] uppercase">
                            <span className="h-3 w-3 rounded-full bg-[#165dff]" />
                            School spotlight
                        </div>

                        <h2 className="mt-4 max-w-xl text-3xl font-black tracking-[-0.045em] text-[#10213a] sm:text-4xl">
                            A homepage that helps families understand{' '}
                            {school.short_name} at a glance.
                        </h2>

                        <p className="mt-4 text-base leading-8 text-[#5d718c]">
                            {school.overview ||
                                `${school.short_name} presents admissions, academics, campus life, and school updates in a clearer homepage flow that feels closer to a premium education landing page.`}
                        </p>

                        <div className="mt-6 space-y-3">
                            {benefitList.map((item) => (
                                <div
                                    key={item}
                                    className="flex items-start gap-3 text-sm text-[#28405d]"
                                >
                                    <span className="mt-0.5 inline-flex size-6 items-center justify-center rounded-full bg-[#eaf4ff] text-[#165dff]">
                                        <BadgeCheck className="size-3.5" />
                                    </span>
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Button
                                asChild
                                className="h-12 rounded-xl border-0 px-6 text-sm font-semibold text-white shadow-[0_22px_38px_-24px_rgba(22,93,255,0.72)]"
                                style={{
                                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                }}
                            >
                                <Link href={aboutHref}>
                                    About school
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>

                            <Button
                                asChild
                                variant="outline"
                                className="h-12 rounded-xl border-[#dce9ff] bg-white px-6 text-sm font-semibold text-[#16365f] hover:bg-[#f8fbff]"
                            >
                                <Link href={admissionsHref}>
                                    Explore admissions
                                </Link>
                            </Button>
                        </div>

                        <div className="mt-8 grid gap-3 sm:grid-cols-3">
                            {insightCards.map(({ icon: Icon, label, value }) => (
                                <div
                                    key={label}
                                    className="rounded-[1.25rem] border border-[#dce9ff] bg-white px-4 py-4 shadow-sm"
                                >
                                    <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#165dff]">
                                        <Icon className="size-4" />
                                    </span>
                                    <div className="mt-4 text-[11px] font-semibold tracking-[0.18em] text-[#7b8ea7] uppercase">
                                        {label}
                                    </div>
                                    <div className="mt-2 text-sm font-semibold text-[#10213a]">
                                        {value}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {categoryTiles.map(({ icon: Icon, ...item }) => (
                        <div
                            key={item.title}
                            className={`rounded-[1.4rem] px-5 py-4 shadow-sm ring-1 transition ${item.active ? 'bg-[#165dff] text-white ring-[#165dff] shadow-[0_24px_52px_-34px_rgba(22,93,255,0.56)]' : 'bg-white text-[#16365f] ring-[#dce9ff]'}`}
                        >
                            <div className="flex items-start gap-3">
                                <span
                                    className={`inline-flex size-11 items-center justify-center rounded-full ${item.active ? 'bg-white/16 text-white' : 'bg-[#eef5ff] text-[#165dff]'}`}
                                >
                                    <Icon className="size-5" />
                                </span>
                                <div>
                                    <div className="text-base font-black leading-tight">
                                        {item.title}
                                    </div>
                                    <div
                                        className={`mt-1 text-sm ${item.active ? 'text-white/74' : 'text-[#6f829d]'}`}
                                    >
                                        {item.subtitle}
                                    </div>
                                    <div
                                        className={`mt-3 inline-flex rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.18em] uppercase ${item.active ? 'bg-white/12 text-white' : 'bg-[#f5f9ff] text-[#165dff]'}`}
                                    >
                                        {item.accent}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
                <div className="text-center">
                    <div className="text-[11px] font-semibold tracking-[0.24em] text-[#165dff] uppercase">
                        Featured sections
                    </div>
                    <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#10213a]">
                        Programs, updates, and campus highlights
                    </h2>
                    <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#5d718c]">
                        Programs, blog posts, facilities, and gallery content
                        can all feed this section so the homepage stays dynamic
                        as the school adds real content.
                    </p>
                </div>

                <div className="mt-8 grid gap-6 xl:grid-cols-4">
                    {featuredCourses.map(({ icon: Icon, ...course }) => (
                        <Card
                            key={course.title}
                            className="overflow-hidden rounded-[1.8rem] border border-[#dce9ff] bg-white p-0 shadow-[0_30px_64px_-46px_rgba(13,63,145,0.28)]"
                        >
                            <div className="relative aspect-[1.08] overflow-hidden bg-[linear-gradient(135deg,#eaf4ff_0%,#d0e5ff_100%)]">
                                {course.image ? (
                                    <img
                                        src={course.image}
                                        alt={course.title}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.55),transparent_24%),linear-gradient(135deg,#0e8cff_0%,#165dff_100%)]" />
                                )}

                                {!course.image && (
                                    <div className="absolute inset-0 flex items-center justify-center text-white/92">
                                        <div className="rounded-[1.8rem] border border-white/18 bg-white/10 p-5 backdrop-blur">
                                            <Icon className="size-12" />
                                        </div>
                                    </div>
                                )}

                                <div className="absolute left-4 top-4 rounded-full bg-[#ff4d4d] px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-white uppercase shadow-sm">
                                    {course.badge}
                                </div>

                                <div className="absolute right-4 top-4 rounded-full bg-white/92 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#165dff] uppercase shadow-sm">
                                    {course.price}
                                </div>

                                <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,rgba(10,25,47,0),rgba(10,25,47,0.82))] px-5 py-4 text-white">
                                    <div className="text-[11px] font-semibold tracking-[0.18em] text-white/72 uppercase">
                                        {course.category}
                                    </div>
                                    <div className="mt-1 text-sm font-semibold">
                                        {course.duration}
                                    </div>
                                </div>
                            </div>

                            <div className="px-5 py-5">
                                <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#165dff] uppercase">
                                    <Sparkles className="size-3.5" />
                                    Dynamic school section
                                </div>

                                <h3 className="mt-3 text-xl font-black tracking-[-0.03em] text-[#10213a]">
                                    {course.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-[#5d718c]">
                                    {course.description}
                                </p>

                                <div className="mt-5 grid grid-cols-3 gap-2 rounded-[1.2rem] bg-[#f7fbff] p-3 text-center text-xs text-[#6f829d] ring-1 ring-[#e6f0ff]">
                                    <div>
                                        <div className="font-semibold text-[#10213a]">
                                            {course.lessons}
                                        </div>
                                        <div className="mt-1 uppercase tracking-[0.14em]">
                                            Focus
                                        </div>
                                    </div>
                                    <div>
                                        <div className="font-semibold text-[#10213a]">
                                            {course.audience}
                                        </div>
                                        <div className="mt-1 uppercase tracking-[0.14em]">
                                            Audience
                                        </div>
                                    </div>
                                    <div>
                                        <div className="font-semibold text-[#10213a]">
                                            {course.duration}
                                        </div>
                                        <div className="mt-1 uppercase tracking-[0.14em]">
                                            Snapshot
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#e8f0ff] pt-4">
                                    <div className="flex items-center gap-3">
                                        <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#eaf4ff] text-sm font-black text-[#165dff]">
                                            {course.mentor.charAt(0)}
                                        </span>
                                        <div>
                                            <div className="text-xs font-semibold tracking-[0.16em] text-[#7b8ea7] uppercase">
                                                Managed by
                                            </div>
                                            <div className="text-sm font-semibold text-[#10213a]">
                                                {course.mentor}
                                            </div>
                                        </div>
                                    </div>

                                    <Link
                                        href={course.href}
                                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#16365f] no-underline"
                                    >
                                        Explore
                                        <ArrowRight className="size-4 text-[#165dff]" />
                                    </Link>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                <div className="mt-10 flex justify-center">
                    <Button
                        asChild
                        className="h-12 rounded-xl border-0 px-7 text-sm font-semibold text-white shadow-[0_22px_38px_-24px_rgba(22,93,255,0.72)]"
                        style={{
                            background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                        }}
                    >
                        <Link href={authenticated ? links.dashboard : contactHref}>
                            {authenticated
                                ? 'Open dashboard'
                                : 'Explore school'}
                            <ArrowRight className="ml-2 size-4" />
                        </Link>
                    </Button>
                </div>
            </section>
        </>
    );
}

function MediaCard({
    image,
    title,
    subtitle,
    className,
}: {
    image: string | null;
    title: string;
    subtitle: string;
    className?: string;
}) {
    return (
        <div
            className={`group relative overflow-hidden rounded-[1.7rem] border border-[#dce9ff] bg-[linear-gradient(135deg,#eaf4ff_0%,#d4e7ff_100%)] ${className ?? ''}`}
        >
            {image ? (
                <img
                    src={image}
                    alt={title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
            ) : (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_20%,rgba(255,255,255,0.55),transparent_24%),linear-gradient(135deg,#0e8cff_0%,#165dff_100%)]" />
            )}

            {!image && (
                <div className="absolute inset-0 flex items-center justify-center text-white/88">
                    <BookOpen className="size-12" />
                </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,rgba(10,25,47,0),rgba(10,25,47,0.82))] px-5 py-4 text-white">
                <div className="text-[11px] font-semibold tracking-[0.18em] text-white/72 uppercase">
                    {subtitle}
                </div>
                <div className="mt-1 text-lg font-black">{title}</div>
            </div>
        </div>
    );
}

function resolveShowcaseImages(
    galleryEvents: SchoolGalleryEvent[],
    facilities: SchoolFacility[],
    blogPosts: SchoolBlogPost[],
) {
    const images = [
        ...galleryEvents.map((event) => event.cover_image_url).filter(Boolean),
        ...facilities
            .flatMap((facility) => [
                facility.image_url,
                ...(facility.images ?? []).map((image) => image.image_url),
            ])
            .filter(Boolean),
        ...blogPosts.map((post) => post.image).filter(Boolean),
    ];

    return [images[0] ?? null, images[1] ?? null, images[2] ?? null];
}

function buildBenefitList(
    highlights: string[],
    programs: SchoolProgram[],
    announcements: string[],
    schoolName: string,
) {
    const items = [
        ...highlights,
        ...programs
            .slice(0, 1)
            .map(
                (program) =>
                    `Explore ${program.title} and other academic pathways with less scrolling.`,
            ),
        ...announcements.slice(0, 1).map((announcement) => shorten(announcement, 90)),
        `${schoolName} keeps admissions, programs, and school communication easy to navigate.`,
    ];

    return items.filter(Boolean).map((item) => shorten(item, 100)).slice(0, 3);
}

function buildInsightCards(board: string, established: string, location: string) {
    return [
        {
            label: 'Board',
            value: board || 'Academic board',
            icon: ShieldCheck,
        },
        {
            label: 'Established',
            value: established || 'School legacy',
            icon: CalendarClock,
        },
        {
            label: 'Location',
            value: location || 'Campus ready',
            icon: BriefcaseBusiness,
        },
    ];
}

function buildCategoryTiles(
    programs: SchoolProgram[],
    facilities: SchoolFacility[],
    highlights: string[],
): CategoryTile[] {
    const source =
        programs.length > 0
            ? programs.slice(0, 4).map((program) => ({
                  title: program.title,
                  subtitle: program.description,
              }))
            : facilities.length > 0
              ? facilities.slice(0, 4).map((facility) => ({
                    title: facility.title_en,
                    subtitle:
                        facility.short_description_en ||
                        facility.description_en ||
                        'Campus feature for students and families.',
                }))
            : highlights.slice(0, 4).map((highlight) => ({
                  title: highlight,
                  subtitle: 'School pathway for confident learners',
              }));
    const resolvedSource =
        source.length > 0
            ? source
            : [
                  {
                      title: 'Admissions help',
                      subtitle:
                          'Clear next steps for families exploring the school.',
                  },
                  {
                      title: 'Academic programs',
                      subtitle:
                          'Present classes, curriculum, and learning pathways.',
                  },
                  {
                      title: 'Campus life',
                      subtitle:
                          'Showcase events, facilities, and student experiences.',
                  },
                  {
                      title: 'School updates',
                      subtitle:
                          'Keep parents informed with polished, readable notices.',
                  },
              ];

    const icons = [ChartNoAxesCombined, Layers3, GraduationCap, Users];
    const accents = ['Featured', 'Academic', 'Campus', 'Updated'];

    return resolvedSource.map((item, index) => ({
        title: item.title,
        subtitle: shorten(item.subtitle, 56),
        accent: accents[index] ?? 'Featured',
        icon: icons[index % icons.length],
        active: index === 0,
    }));
}

function buildFeaturedCourses(
    programs: SchoolProgram[],
    blogPosts: SchoolBlogPost[],
    facilities: SchoolFacility[],
    galleryEvents: SchoolGalleryEvent[],
    academicsHref: string,
    blogsHref: string,
    schoolName: string,
    schoolBoard: string,
): FeaturedCourse[] {
    const sourceCards: FeaturedCourse[] = [
        ...programs.slice(0, 2).map((program, index) => ({
            title: program.title,
            description: shorten(program.description, 110),
            image:
                galleryEvents[index]?.cover_image_url ??
                facilities[index]?.image_url ??
                null,
            badge: index === 0 ? 'Featured Program' : 'Academic Pathway',
            category: 'Programs',
            duration: schoolBoard || 'Academic overview',
            lessons: index === 0 ? 'Curriculum' : 'Progression',
            audience: 'Students',
            mentor: 'Academic Team',
            price: index === 0 ? 'Featured' : 'Open',
            href: academicsHref,
            icon: index === 0 ? GraduationCap : ChartNoAxesCombined,
        })),
        ...blogPosts.slice(0, 1).map((post) => ({
            title: post.title,
            description: shorten(post.excerpt, 110),
            image: post.image,
            badge: 'Latest Story',
            category: post.category || 'School Update',
            duration: post.date || 'Latest update',
            lessons: post.tags?.[0] || 'School story',
            audience: 'Families',
            mentor: post.author || 'Editorial Team',
            price: 'Published',
            href: blogsHref,
            icon: BookOpen,
        })),
        ...facilities.slice(0, 1).map((facility) => ({
            title: facility.title_en,
            description: shorten(
                facility.short_description_en ||
                    facility.description_en ||
                    'A polished campus experience that supports modern learning.',
                110,
            ),
            image:
                facility.image_url ??
                facility.images?.[0]?.image_url ??
                galleryEvents[2]?.cover_image_url ??
                null,
            badge: 'Campus Feature',
            category: facility.category_en || 'Campus Feature',
            duration: facility.category_en || 'Campus spotlight',
            lessons: facility.highlights_en?.[0] || 'Infrastructure',
            audience: 'Students',
            mentor: 'Campus Team',
            price: facility.is_featured ? 'Featured' : 'Open',
            href: academicsHref,
            icon: Layers3,
        })),
    ];

    const fallbackCards: FeaturedCourse[] = [
        {
            title: 'School overview and admissions',
            description:
                `${schoolName} can present admissions, notices, and key school details with clear next steps for families.`,
            image: galleryEvents[0]?.cover_image_url ?? null,
            badge: 'Admissions',
            category: 'Admissions',
            duration: 'Next steps',
            lessons: 'Enquiry',
            audience: 'Parents',
            mentor: 'Admissions Desk',
            price: 'Open',
            href: academicsHref,
            icon: Users,
        },
        {
            title: 'Academic programs and outcomes',
            description:
                'Highlight core academic tracks, board affiliation, and class progression in a more engaging format.',
            image: galleryEvents[1]?.cover_image_url ?? null,
            badge: 'Academics',
            category: 'Programs',
            duration: schoolBoard || 'Academic profile',
            lessons: 'Curriculum',
            audience: 'Students',
            mentor: 'Academic Team',
            price: 'Featured',
            href: academicsHref,
            icon: ChartNoAxesCombined,
        },
        {
            title: 'Campus stories and student life',
            description:
                'Use school events and community updates as premium cards instead of plain text lists.',
            image: galleryEvents[2]?.cover_image_url ?? null,
            badge: 'Community',
            category: 'Community',
            duration: 'Community updates',
            lessons: 'Gallery',
            audience: 'Visitors',
            mentor: 'Community Team',
            price: 'Live',
            href: blogsHref,
            icon: BookOpen,
        },
        {
            title: 'Digital support for families',
            description:
                'Keep announcements, schedules, and contact flows easy to understand with a brighter, more intentional homepage.',
            image: null,
            badge: 'Support',
            category: 'Support',
            duration: 'Contact help',
            lessons: 'Support',
            audience: 'Families',
            mentor: 'Support Desk',
            price: 'Available',
            href: blogsHref,
            icon: Clock3,
        },
    ];

    return [...sourceCards, ...fallbackCards].slice(0, 4);
}

function shorten(value: string | null | undefined, limit: number) {
    const normalized = (value ?? '').trim().replace(/\s+/g, ' ');

    if (normalized.length <= limit) {
        return normalized;
    }

    return `${normalized.slice(0, limit - 1).trim()}...`;
}
