import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolWebsiteProps } from '@/types/school';
import { Link } from '@inertiajs/react';
import {
    CalendarDays,
    FileQuestion,
    Heart,
    ImageIcon,
    MapPin,
    MessageCircle,
} from 'lucide-react';

export default function TenantWebsiteHome(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const contactHref =
        props.page.nav.find((item) => item.key === 'Contact')?.href ??
        props.links.login;
    const galleryHref =
        props.page.nav.find((item) => item.key === 'Gallery')?.href ??
        '/gallery';
    const theme = resolveTenantTheme(school.theme.key);
    const HomeHero = theme.HomeHero;
    const HomeSections = theme.HomeSections;

    if (HomeSections) {
        return (
            <TenantWebsiteLayout
                {...props}
                eyebrow="School Website"
                title={school.hero_title}
                intro={school.hero_description}
                heroContent={
                    <HomeHero
                        slides={school.hero_slides}
                        primaryFallbackHref={
                            props.authenticated
                                ? props.links.dashboard
                                : props.links.login
                        }
                        secondaryFallbackHref={contactHref}
                        schoolName={school.short_name}
                        schoolPhone={school.phone}
                        schoolEmail={school.email}
                        schoolLocation={school.location}
                        schoolBoard={school.board}
                        schoolHeroTitle={school.hero_title}
                        schoolHeroDescription={school.hero_description}
                        theme={school.theme}
                        stats={sections.stats}
                        authenticated={props.authenticated}
                    />
                }
            >
                <HomeSections
                    school={school}
                    sections={sections}
                    page={props.page}
                    links={props.links}
                    authenticated={props.authenticated}
                />
            </TenantWebsiteLayout>
        );
    }

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="School Website"
            title={school.hero_title}
            intro={school.hero_description}
            heroContent={
                <HomeHero
                    slides={school.hero_slides}
                    primaryFallbackHref={
                        props.authenticated
                            ? props.links.dashboard
                            : props.links.login
                    }
                    secondaryFallbackHref={contactHref}
                    schoolName={school.short_name}
                    schoolPhone={school.phone}
                    schoolEmail={school.email}
                    schoolLocation={school.location}
                    schoolBoard={school.board}
                    schoolHeroTitle={school.hero_title}
                    schoolHeroDescription={school.hero_description}
                    theme={school.theme}
                    stats={sections.stats}
                    authenticated={props.authenticated}
                />
            }
        >
            <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr]">
                <Card className="rounded-[32px] border-black/5 px-6 py-6 shadow-sm sm:px-8 sm:py-8">
                    <div
                        className="text-sm font-semibold tracking-[0.22em] uppercase"
                        style={{ color: school.theme.primary }}
                    >
                        About The School
                    </div>
                    <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                        A complete digital front door for {school.short_name}.
                    </h2>
                    <p className="mt-4 text-base leading-7 text-slate-600">
                        {school.overview}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        {sections.highlights.map((item) => (
                            <span
                                key={item}
                                className="rounded-full px-3 py-2 text-xs font-medium break-words sm:px-4 sm:py-2 sm:text-sm"
                                style={{
                                    backgroundColor: school.theme.accent,
                                    color: school.theme.ink,
                                }}
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                </Card>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {sections.programs.map((program) => (
                        <Card
                            key={program.title}
                            className="rounded-[28px] px-5 py-5 shadow-sm sm:px-6 sm:py-6"
                        >
                            <h3
                                className="text-lg font-semibold sm:text-xl"
                                style={{ color: school.theme.ink }}
                            >
                                {program.title}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {program.description}
                            </p>
                        </Card>
                    ))}
                </div>
            </div>

            <section className="mt-8">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div
                            className="text-sm font-semibold tracking-[0.22em] uppercase"
                            style={{ color: school.theme.primary }}
                        >
                            Recent Events
                        </div>
                        <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                            Fresh moments from campus life.
                        </h2>
                    </div>
                    <Button
                        asChild
                        variant="ghost"
                        className="w-fit px-3 text-xs sm:px-4 sm:text-sm"
                    >
                        <Link href={galleryHref}>Open gallery</Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {sections.recent_gallery_events.map((event) => (
                        <Card
                            key={event.slug}
                            className="overflow-hidden rounded-[30px] border-black/5 p-0 shadow-sm"
                        >
                            <div className="aspect-[4/3] bg-slate-100">
                                {event.cover_image_url ? (
                                    <img
                                        src={event.cover_image_url}
                                        alt={event.title}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div
                                        className="flex h-full items-center justify-center text-white"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        <ImageIcon className="size-10" />
                                    </div>
                                )}
                            </div>
                            <div className="px-5 py-5 sm:px-6 sm:py-6">
                                <div className="flex flex-wrap gap-2 text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                    <span className="rounded-full bg-slate-100 px-2 py-1 sm:px-3 sm:py-1">
                                        {event.images_count} images
                                    </span>
                                    <span className="rounded-full bg-slate-100 px-2 py-1 sm:px-3 sm:py-1">
                                        {event.videos_count} videos
                                    </span>
                                </div>
                                <h3 className="mt-4 text-lg font-semibold text-slate-950 sm:text-xl">
                                    {event.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                    {event.excerpt}
                                </p>
                                <div className="mt-4 grid gap-2 text-sm text-slate-500">
                                    <div className="flex items-center gap-2 break-words">
                                        <CalendarDays className="size-4 flex-shrink-0" />
                                        <span>
                                            {event.event_date ?? 'Recent event'}
                                        </span>
                                    </div>
                                    {event.location && (
                                        <div className="flex items-center gap-2 break-words">
                                            <MapPin className="size-4 flex-shrink-0" />
                                            <span>{event.location}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-500">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 whitespace-nowrap sm:px-3 sm:py-1">
                                        <Heart className="size-4 flex-shrink-0" />
                                        {event.likes_count}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 whitespace-nowrap sm:px-3 sm:py-1">
                                        <MessageCircle className="size-4 flex-shrink-0" />
                                        {event.comments_count}
                                    </span>
                                </div>
                                <div className="mt-6">
                                    <Link
                                        href={event.show_url}
                                        className="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-white no-underline shadow-lg sm:px-5 sm:py-3"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        View event
                                    </Link>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </section>

            {props.previous_year_papers &&
            props.previous_year_papers.items.length > 0 ? (
                <section className="mt-8">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div
                                className="text-sm font-semibold tracking-[0.22em] uppercase"
                                style={{ color: school.theme.primary }}
                            >
                                Previous Year Papers
                            </div>
                            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                                Board-wise papers ready for practice.
                            </h2>
                        </div>
                        <Button
                            asChild
                            variant="ghost"
                            className="w-fit px-3 text-xs sm:px-4 sm:text-sm"
                        >
                            <Link href={props.previous_year_papers.index_url}>
                                Open paper library
                            </Link>
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {props.previous_year_papers.items.map((paper) => (
                            <Card
                                key={paper.id}
                                className="rounded-[28px] border-black/5 px-5 py-5 shadow-sm sm:px-6 sm:py-6"
                            >
                                <div
                                    className="inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase"
                                    style={{
                                        backgroundColor: school.theme.accent,
                                        color: school.theme.ink,
                                    }}
                                >
                                    {paper.exam_session.replaceAll('_', ' ')}
                                </div>
                                <h3 className="mt-4 text-lg font-semibold text-slate-950 sm:text-xl">
                                    {paper.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                    {paper.board} • {paper.exam_year}
                                    {paper.subject_name
                                        ? ` • ${paper.subject_name}`
                                        : ''}
                                </p>
                                <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                    {paper.class_name ? (
                                        <span className="rounded-full bg-slate-100 px-3 py-1">
                                            {paper.class_name}
                                        </span>
                                    ) : null}
                                    <span className="rounded-full bg-slate-100 px-3 py-1">
                                        {paper.language}
                                    </span>
                                </div>
                                <div className="mt-6">
                                    <Link
                                        href={paper.show_url}
                                        className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white no-underline shadow-lg sm:px-5 sm:py-3"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        <FileQuestion className="size-4" />
                                        View paper
                                    </Link>
                                </div>
                            </Card>
                        ))}
                    </div>
                </section>
            ) : null}
        </TenantWebsiteLayout>
    );
}
