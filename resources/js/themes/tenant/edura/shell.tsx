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
import { useWebsiteLanguage } from '@/components/school/website-language';
import { Button } from '@/components/ui/button';
import { resolveTenantPageBanner } from '../page-banner-artwork';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import manifest from './theme.json';

const palette = manifest.palette;
const themeClassName = `theme-${manifest.key}`;
const sectionClassName = `${themeClassName}__section`;
const headingClassName = `${themeClassName}__heading`;
const paragraphClassName = `${themeClassName}__paragraph`;
const cardClassName = `${themeClassName}__card`;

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
    const nav = Array.isArray(page?.nav) ? page.nav : [];
    const contactHref =
        nav.find((item) => item.key === 'Contact')?.href ?? links.login;
    const admissionsHref =
        nav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const officeHours =
        Object.entries(sections?.contact_hours ?? {}).find(
            ([, value]) => value,
        )?.[1] ?? 'Mon - Sat 8:00 - 15:00';
    const footerStory = resolveFooterStory(
        school.admission_note,
        school.overview,
        sections?.announcements ?? [],
        sections?.highlights ?? [],
        school.short_name,
    );
    const quickLinks = nav.slice(0, 5);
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
        <div
            className={`${themeClassName} min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#f7fbff_0%,#eef5ff_38%,#f9fcff_100%)] text-[#10213a]`}
        >
            <Head title={`${page.name} | ${school.short_name}`} />

            <div className="bg-[linear-gradient(135deg,#0f2747_0%,#165dff_62%,#0e8cff_100%)] text-white">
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

            <header className="sticky top-0 z-40 border-b border-[#dce9ff] bg-[linear-gradient(135deg,rgba(255,255,255,0.95),rgba(239,245,255,0.94),rgba(219,234,254,0.88))] backdrop-blur">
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
                    <section
                        className={`${sectionClassName} mx-auto max-w-7xl px-4 pt-8 pb-4 sm:px-6 lg:px-8`}
                    >
                        <div className="overflow-hidden rounded-[2rem] border border-[#dce9ff] bg-[linear-gradient(135deg,#ffffff_0%,#eef5ff_100%)] px-6 py-8 shadow-[0_30px_76px_-48px_rgba(13,63,145,0.28)] sm:px-8 sm:py-10 lg:px-10">
                            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
                                <div>
                                    <div
                                        className={`${paragraphClassName} text-[11px] font-semibold tracking-[0.22em] text-[#165dff] uppercase`}
                                    >
                                        {eyebrow ?? school.board}
                                    </div>
                                    <h1
                                        className={`${headingClassName} mt-4 max-w-3xl text-4xl font-black tracking-[-0.05em] text-[#10213a] sm:text-5xl`}
                                    >
                                        {title}
                                    </h1>
                                    <p
                                        className={`${paragraphClassName} mt-4 max-w-2xl text-base leading-8 text-[#5d718c]`}
                                    >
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

                                <div className="flex min-w-0 flex-col gap-4">
                                    <div className="overflow-hidden rounded-[1.5rem] border border-[#dce9ff] bg-white p-2 shadow-sm">
                                        <img
                                            src={resolveTenantPageBanner(
                                                page.name,
                                                school,
                                            )}
                                            alt={title || page.name}
                                            className="aspect-[16/10] w-full rounded-[1.1rem] object-cover"
                                        />
                                    </div>
                                    <div
                                        className={`${cardClassName} rounded-[1.8rem] border border-[#dce9ff] bg-white p-6 shadow-sm`}
                                    >
                                        <div
                                            className={`${paragraphClassName} text-[11px] font-semibold tracking-[0.22em] text-[#165dff] uppercase`}
                                        >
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
                        </div>
                    </section>
                )}

                {page.name === 'Home' ? (
                    children
                ) : (
                    <section
                        className={`${sectionClassName} mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8`}
                    >
                        <div className="overflow-hidden rounded-[2rem] border border-[#dce9ff] bg-white px-4 py-5 shadow-[0_28px_64px_-44px_rgba(13,63,145,0.22)] sm:px-6 sm:py-6">
                            {children}
                        </div>
                    </section>
                )}
            </main>

            <footer
                className={`${sectionClassName} mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8`}
            >
                <div className="relative overflow-hidden rounded-[2.1rem] bg-[linear-gradient(135deg,#0a2342_0%,#165dff_52%,#38bdf8_100%)] px-5 py-5 text-white shadow-[0_30px_80px_-44px_rgba(13,63,145,0.48)] sm:px-6">
                    <div className="absolute inset-x-8 top-[-3.25rem] h-24 rounded-full bg-[linear-gradient(90deg,rgba(255,255,255,0.2),rgba(125,211,252,0.24),rgba(191,219,254,0.2))] blur-3xl motion-safe:animate-pulse" />

                    <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <span className="inline-flex size-11 items-center justify-center rounded-[1rem] bg-white/12 text-white ring-1 ring-white/14">
                                    <GraduationCap className="size-5" />
                                </span>
                                <div>
                                    <div
                                        className={`${headingClassName} text-base font-black tracking-[-0.03em] uppercase sm:text-lg`}
                                    >
                                        {school.short_name}
                                    </div>
                                    <div
                                        className={`${paragraphClassName} text-[11px] font-semibold tracking-[0.22em] text-white/68 uppercase`}
                                    >
                                        {school.board || 'School Website'}
                                    </div>
                                </div>
                            </div>

                            <p
                                className={`${paragraphClassName} mt-3 max-w-xl text-sm text-white/82`}
                            >
                                {footerStory}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                            {quickLinks.slice(0, 4).map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className="rounded-full border border-white/14 bg-white/10 px-3 py-2 text-xs font-medium text-white/88 transition hover:-translate-y-0.5 hover:bg-white/16 sm:text-sm"
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="relative mt-5 flex flex-col gap-3 border-t border-white/14 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap gap-2.5">
                            {reachItems.slice(0, 2).map((item) => (
                                <span
                                    key={item.label}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-2 text-xs text-white/86 sm:text-sm"
                                >
                                    {item.value}
                                </span>
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                            <Link
                                href={contactHref}
                                className="inline-flex items-center justify-center rounded-full border border-white/14 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/16 sm:text-sm"
                            >
                                Contact
                            </Link>
                            <Link
                                href={admissionsHref}
                                className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#16365f] hover:bg-white/92 sm:text-sm"
                            >
                                Admissions
                            </Link>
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

function firstFilled(...values: Array<string | null | undefined>) {
    return values.find((value) => value && value.trim())?.trim() || '';
}
