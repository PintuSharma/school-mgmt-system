import { Button } from '@/components/ui/button';
import { useWebsiteLanguage } from '@/components/school/website-language';
import { Head, Link } from '@inertiajs/react';
import {
    Facebook,
    GraduationCap,
    Instagram,
    Mail,
    MapPin,
    Menu,
    Phone,
    Twitter,
} from 'lucide-react';
import * as React from 'react';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import manifest from './theme.json';

const palette = manifest.palette;

export default function EduraThemeShell({
    children,
    authenticated,
    links,
    school,
    sections,
    page,
    eyebrow,
    title,
    intro,
    heroContent,
    hidePageHero,
}: TenantThemeLayoutProps) {
    const [menuOpen, setMenuOpen] = React.useState(false);
    const { language, setLanguage } = useWebsiteLanguage();
    const contactHref =
        page.nav.find((item) => item.key === 'Contact')?.href ?? links.login;
    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const officeHours =
        Object.entries(sections.contact_hours).find(
            ([, value]) => value,
        )?.[1] ?? 'Mon - Sat 8:00 - 15:00';
    const footerStory = resolveFooterStory(
        school.admission_note,
        school.overview,
        sections.announcements,
        sections.highlights,
        school.short_name,
    );
    const footerNotes = buildFooterNotes(
        sections.announcements,
        sections.highlights,
        sections.programs,
        school.short_name,
    );
    const quickLinks = page.nav.slice(0, 5);
    const reachItems = [
        {
            label: 'Phone',
            value: school.phone || 'Use the contact page for phone enquiries',
        },
        {
            label: 'Email',
            value: school.email || 'Add a school email from settings',
        },
        {
            label: 'Location',
            value: school.location || 'Share your campus address here',
        },
        {
            label: 'Office Hours',
            value: officeHours || 'Update office timings from contact settings',
        },
    ];

    return (
        <div className="min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#f7fbff_0%,#eef5ff_38%,#f9fcff_100%)] text-[#10213a]">
            <Head title={`${page.name} | ${school.short_name}`} />

            <div className="bg-[#0f2747] text-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-3 py-2 text-[11px] font-medium sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-white/84">
                        {school.phone && (
                            <span className="inline-flex items-center gap-1.5">
                                <Phone className="size-3.5" />
                                {school.phone}
                            </span>
                        )}
                        {school.email && (
                            <span className="inline-flex items-center gap-1.5">
                                <Mail className="size-3.5" />
                                {school.email}
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin className="size-3.5" />
                            {officeHours}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="inline-flex items-center gap-2 text-white/78">
                            <span>Follow Us:</span>
                            <span className="inline-flex gap-1">
                                {[Facebook, Instagram, Twitter].map(
                                    (Icon, index) => (
                                        <Link
                                            key={index}
                                            href={contactHref}
                                            className="inline-flex size-5 items-center justify-center rounded-full bg-white/10 text-white/86 transition hover:bg-white/18"
                                        >
                                            <Icon className="size-3" />
                                        </Link>
                                    ),
                                )}
                            </span>
                        </div>
                        <Link
                            href={authenticated ? links.dashboard : links.login}
                            className="font-semibold text-white transition hover:text-white/82"
                        >
                            {authenticated ? 'Dashboard' : 'Login / Register'}
                        </Link>
                    </div>
                </div>
            </div>

            <header className="sticky top-0 z-40 border-b border-[#dce9ff] bg-white/95 backdrop-blur">
                <div className="w-full px-3 py-3 sm:px-5">
                    <div className="flex items-center gap-3">
                        <Link
                            href={page.nav[0]?.href ?? '/'}
                            className="flex min-w-0 items-center"
                        >
                            <div
                                className="flex items-center gap-3 rounded-[0.95rem] px-4 py-3 text-white shadow-[0_22px_42px_-28px_rgba(22,93,255,0.8)]"
                                style={{
                                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                }}
                            >
                                <span className="inline-flex size-9 items-center justify-center overflow-hidden rounded-full bg-white/18">
                                    {school.logo_url ? (
                                        <img
                                            src={school.logo_url}
                                            alt={school.short_name}
                                            className="h-full w-full bg-white object-contain p-1"
                                        />
                                    ) : (
                                        <GraduationCap className="size-5" />
                                    )}
                                </span>
                                <div className="min-w-0">
                                    <div className="truncate text-xl font-black tracking-[-0.03em] uppercase">
                                        {school.short_name}
                                    </div>
                                    <div className="text-[11px] font-medium tracking-[0.24em] text-white/78 uppercase">
                                        School Website
                                    </div>
                                </div>
                            </div>
                        </Link>

                        <div className="hidden min-w-0 flex-1 lg:flex lg:justify-center">
                            <div className="w-full max-w-7xl min-w-0">
                                <Navigation
                                    page={page}
                                    authenticated={authenticated}
                                    links={links}
                                    school={school}
                                    language={language}
                                    setLanguage={setLanguage}
                                    mode="nav-only"
                                />
                            </div>
                        </div>

                        <div className="hidden flex-shrink-0 items-center lg:flex">
                            <Navigation
                                page={page}
                                authenticated={authenticated}
                                links={links}
                                school={school}
                                language={language}
                                setLanguage={setLanguage}
                                mode="actions-only"
                            />
                        </div>

                        <button
                            type="button"
                            className="inline-flex rounded-2xl border border-[#dce9ff] bg-white p-3 text-[#165dff] shadow-sm transition hover:bg-[#f8fbff] lg:hidden"
                            onClick={() => setMenuOpen((value) => !value)}
                            aria-label="Open navigation"
                        >
                            <Menu className="size-5" />
                        </button>
                    </div>

                    {menuOpen && (
                        <Navigation
                            page={page}
                            authenticated={authenticated}
                            links={links}
                            school={school}
                            language={language}
                            setLanguage={setLanguage}
                            mobile
                        />
                    )}
                </div>
            </header>

            <main className="pb-16">
                {heroContent ? (
                    heroContent
                ) : hidePageHero ? null : (
                    <section className="mx-auto max-w-7xl px-4 pt-8 pb-4 sm:px-6 lg:px-8">
                        <div className="overflow-hidden rounded-[2rem] border border-[#dce9ff] bg-[linear-gradient(135deg,#ffffff_0%,#eef5ff_100%)] px-6 py-8 shadow-[0_30px_76px_-48px_rgba(13,63,145,0.28)] sm:px-8 sm:py-10 lg:px-10">
                            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
                                <div>
                                    <div className="text-[11px] font-semibold tracking-[0.22em] text-[#165dff] uppercase">
                                        {eyebrow ?? school.board}
                                    </div>
                                    <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-[-0.05em] text-[#10213a] sm:text-5xl">
                                        {title}
                                    </h1>
                                    <p className="mt-4 max-w-2xl text-base leading-8 text-[#5d718c]">
                                        {intro}
                                    </p>

                                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                                        <Button
                                            asChild
                                            className="h-12 rounded-xl border-0 px-6 text-sm font-semibold text-white shadow-[0_22px_38px_-24px_rgba(22,93,255,0.72)]"
                                            style={{
                                                background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                            }}
                                        >
                                            <Link
                                                href={
                                                    authenticated
                                                        ? links.dashboard
                                                        : admissionsHref
                                                }
                                            >
                                                {authenticated
                                                    ? 'Open dashboard'
                                                    : 'Apply now'}
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="h-12 rounded-xl border-[#dce9ff] bg-white px-6 text-sm font-semibold text-[#16365f] hover:bg-[#f8fbff]"
                                        >
                                            <Link href={contactHref}>
                                                Contact school
                                            </Link>
                                        </Button>
                                    </div>
                                </div>

                                <div className="rounded-[1.8rem] border border-[#dce9ff] bg-white p-6 shadow-sm">
                                    <div className="text-[11px] font-semibold tracking-[0.22em] text-[#165dff] uppercase">
                                        School Snapshot
                                    </div>
                                    <div className="mt-4 space-y-4">
                                        <InfoRow
                                            label="Board"
                                            value={school.board}
                                        />
                                        <InfoRow
                                            label="Location"
                                            value={school.location}
                                        />
                                        <InfoRow
                                            label="Established"
                                            value={school.established}
                                        />
                                        <InfoRow
                                            label="Principal"
                                            value={school.principal}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {page.name === 'Home' ? (
                    children
                ) : (
                    <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                        <div className="overflow-hidden rounded-[2rem] border border-[#dce9ff] bg-white px-4 py-5 shadow-[0_28px_64px_-44px_rgba(13,63,145,0.22)] sm:px-6 sm:py-6">
                            {children}
                        </div>
                    </section>
                )}
            </main>

            <footer className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
                <div className="overflow-hidden rounded-[2.1rem] bg-[linear-gradient(135deg,#0f2d54_0%,#165dff_55%,#0e8cff_100%)] px-6 py-8 text-white shadow-[0_30px_80px_-44px_rgba(13,63,145,0.48)] sm:px-8 lg:px-10">
                    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(220px,0.72fr)_minmax(280px,0.86fr)]">
                        <div>
                            <div className="flex items-center gap-3">
                                <span className="inline-flex size-12 items-center justify-center rounded-[1rem] bg-white/12 text-white ring-1 ring-white/14">
                                    <GraduationCap className="size-5" />
                                </span>
                                <div>
                                    <div className="text-lg font-black tracking-[-0.03em] uppercase">
                                        {school.short_name}
                                    </div>
                                    <div className="text-[11px] font-semibold tracking-[0.22em] text-white/68 uppercase">
                                        {school.board || 'School Website'}
                                    </div>
                                </div>
                            </div>

                            <div className="text-[11px] font-semibold tracking-[0.24em] text-white/74 uppercase">
                                Admissions & Portal
                            </div>
                            <h2 className="mt-4 max-w-2xl text-3xl font-black tracking-[-0.045em] sm:text-[2.3rem]">
                                Modern school websites should feel inviting,
                                clear, and ready for action.
                            </h2>
                            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/82">
                                {footerStory}
                            </p>

                            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-white/84">
                                <span className="rounded-full border border-white/16 bg-white/10 px-3 py-1.5">
                                    {school.board || 'Academic profile'}
                                </span>
                                <span className="rounded-full border border-white/16 bg-white/10 px-3 py-1.5">
                                    {officeHours}
                                </span>
                                <span className="rounded-full border border-white/16 bg-white/10 px-3 py-1.5">
                                    {school.domain || 'School portal'}
                                </span>
                            </div>
                            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                                <Button
                                    asChild
                                    className="h-12 rounded-xl border-0 bg-white px-6 text-sm font-semibold text-[#16365f] hover:bg-white/92"
                                >
                                    <Link href={admissionsHref}>
                                        View admissions
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-12 rounded-xl border-white/22 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white/18"
                                >
                                    <Link href={contactHref}>
                                        Contact school
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <div>
                            <div className="text-[11px] font-semibold tracking-[0.22em] text-white/72 uppercase">
                                Quick links
                            </div>
                            <div className="mt-4 grid gap-3">
                                {quickLinks.map((item) => (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        className="rounded-[1rem] border border-white/14 bg-white/10 px-4 py-3 text-sm font-medium text-white/88 transition hover:bg-white/16"
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </div>

                            <div className="mt-6 rounded-[1.5rem] border border-white/14 bg-white/10 p-5 backdrop-blur">
                                <div className="text-[11px] font-semibold tracking-[0.22em] text-white/72 uppercase">
                                    Footer notes
                                </div>
                                <div className="mt-4 space-y-3 text-sm text-white/84">
                                    {footerNotes.map((note) => (
                                        <div
                                            key={note}
                                            className="flex items-start gap-3"
                                        >
                                            <span className="mt-2 h-2 w-2 rounded-full bg-white/72" />
                                            <span>{note}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-[1.8rem] border border-white/14 bg-white/10 p-6 backdrop-blur">
                            <div className="text-[11px] font-semibold tracking-[0.22em] text-white/72 uppercase">
                                Reach us
                            </div>
                            <div className="mt-4 space-y-3">
                                {reachItems.map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-[1rem] border border-white/12 bg-white/5 px-4 py-3"
                                    >
                                        <div className="text-[11px] font-semibold tracking-[0.18em] text-white/62 uppercase">
                                            {item.label}
                                        </div>
                                        <div className="mt-1 text-sm text-white/88">
                                            {item.value}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-6 border-t border-white/14 pt-4 text-xs text-white/68">
                                {school.short_name} •{' '}
                                {school.board || 'School Website'} •{' '}
                                {school.domain}
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between gap-4 rounded-[1rem] border border-[#e6efff] bg-[#f9fcff] px-4 py-3">
            <span className="text-sm text-[#6d8099]">{label}</span>
            <span className="text-sm font-semibold text-[#10213a]">
                {value || 'Not shared'}
            </span>
        </div>
    );
}

function resolveFooterStory(
    admissionNote: string,
    overview: string,
    announcements: string[],
    highlights: string[],
    schoolName: string,
) {
    return (
        firstFilled(admissionNote, overview, announcements[0], highlights[0]) ||
        `${schoolName} can present admissions, academics, campus life, and school updates in one clear premium layout.`
    );
}

function buildFooterNotes(
    announcements: string[],
    highlights: string[],
    programs: TenantThemeLayoutProps['sections']['programs'],
    schoolName: string,
) {
    const notes = [
        ...announcements,
        ...highlights,
        ...programs
            .slice(0, 2)
            .map((program) => `Explore ${program.title} from the homepage.`),
    ]
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 3);

    if (notes.length > 0) {
        return notes.map((item) => shorten(item, 86));
    }

    return [
        `${schoolName} keeps admissions, updates, and school identity together in one place.`,
        'Quick links help parents move from discovery to enquiry without confusion.',
        'Contact details and school profile stay visible even when content is still being filled in.',
    ];
}

function firstFilled(...values: Array<string | null | undefined>) {
    return values.find((value) => value && value.trim())?.trim() || '';
}

function shorten(value: string, limit: number) {
    const normalized = value.trim().replace(/\s+/g, ' ');

    if (normalized.length <= limit) {
        return normalized;
    }

    return `${normalized.slice(0, limit - 1).trim()}...`;
}
