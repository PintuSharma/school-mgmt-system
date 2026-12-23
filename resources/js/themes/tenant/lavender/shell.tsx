import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    MapPin,
    Menu,
    MessageCircle,
    Phone,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import { useWebsiteLanguage } from '@/components/school/website-language';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { resolveTenantPageBanner } from '../page-banner-artwork';
import type { TenantThemeLayoutProps } from '../types';
import HomeShowcase from './home-showcase';
import Navigation from './navigation';
import manifest from './theme.json';

const palette = manifest.palette;
const themeClassName = `theme-${manifest.key}`;
const sectionClassName = `${themeClassName}__section`;
const headingClassName = `${themeClassName}__heading`;
const paragraphClassName = `${themeClassName}__paragraph`;
const cardClassName = `${themeClassName}__card`;

export default function LavenderThemeShell({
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
    const brandLines = splitBrandName(school.short_name);
    const statItems = fillStatItems(
        sections.stats,
        school.board,
        school.established,
        school.plan_label,
    );
    const announcements =
        sections.announcements.length > 0
            ? sections.announcements.slice(0, 3)
            : [
                  'Admissions help, homepage updates, and school announcements can all be published from one dashboard.',
              ];

    return (
        <div
            className={`${themeClassName} min-h-screen overflow-x-hidden text-[#2c2945]`}
            style={{
                background: `linear-gradient(180deg, ${palette.secondary} 0%, ${palette.primary} 52%, #6159dc 100%)`,
            }}
        >
            <Head title={`${page.name} | ${school.short_name}`} />

            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute top-16 left-[-8rem] h-72 w-72 rounded-full bg-white/10 blur-3xl" />
                <div className="absolute top-40 right-[-5rem] h-80 w-80 rounded-full bg-[#c5fff0]/18 blur-3xl" />
                <div className="absolute bottom-[-7rem] left-1/3 h-80 w-80 rounded-full bg-[#ffcfe1]/14 blur-3xl" />
            </div>

            <div className="relative mx-auto w-full max-w-7xl px-3 pt-5 sm:px-5 sm:pt-7">
                <div className="relative overflow-hidden rounded-[2.7rem] border border-white/45 bg-[linear-gradient(135deg,rgba(255,255,255,0.9),rgba(237,233,254,0.86),rgba(243,232,255,0.84))] shadow-[0_38px_110px_-56px_rgba(19,15,72,0.72)] backdrop-blur-2xl motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in">
                    <div className="absolute top-[-1rem] left-[18%] h-24 w-24 rounded-[40%_60%_62%_38%/46%_34%_66%_54%] bg-[#dbe1ff]/56" />
                    <div className="absolute top-[17%] right-[14%] h-40 w-40 rounded-full bg-[#e5fff2]/40 blur-2xl" />
                    <div className="absolute right-[-1rem] bottom-[-2rem] h-40 w-40 rounded-[46%_54%_58%_42%/40%_42%_58%_60%] bg-[#dce3ff]/54 blur-xl" />

                    <header className="relative z-20 px-3 pt-5 sm:px-5 sm:pt-7">
                        <div className="flex items-start gap-4">
                            <Link
                                href={page.nav[0]?.href ?? '/'}
                                className="flex min-w-0 flex-shrink-0 items-start gap-3 pt-1"
                            >
                                <div className="flex flex-col items-start">
                                    <div className="flex items-center gap-3">
                                        <span
                                            className="inline-flex size-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-[1.15rem] text-white shadow-[0_22px_44px_-24px_rgba(73,63,174,0.74)]"
                                            style={{
                                                background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                            }}
                                        >
                                            {school.logo_url ? (
                                                <img
                                                    src={school.logo_url}
                                                    alt={school.short_name}
                                                    className="h-full w-full bg-white object-contain p-2"
                                                />
                                            ) : (
                                                <BookOpen className="size-6" />
                                            )}
                                        </span>
                                        <div className="min-w-0 pt-0.5 leading-none">
                                            <div className="truncate text-xl font-black tracking-[-0.03em] text-[#6c64ef] uppercase sm:text-2xl">
                                                {brandLines[0]}
                                            </div>
                                            <div className="mt-1 truncate text-xl font-black tracking-[-0.03em] text-[#2f2b47] uppercase sm:text-2xl">
                                                {brandLines[1]}
                                            </div>
                                        </div>
                                    </div>
                                    <span
                                        className="mt-2 ml-1 h-1.5 w-[4.5rem] rounded-full"
                                        style={{
                                            background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                        }}
                                    />
                                </div>
                            </Link>

                            <div className="hidden min-w-0 flex-1 md:flex md:justify-center">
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

                            <div className="hidden flex-shrink-0 items-center md:flex">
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
                                className="inline-flex rounded-2xl border border-[#d9d6ff] bg-white/92 p-3 text-[#5f58e6] shadow-sm transition hover:bg-white md:hidden"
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
                    </header>

                    {heroContent ? (
                        <section
                            className={`${sectionClassName} relative z-10 px-3 pt-2 pb-5 sm:px-6 sm:pb-8 lg:px-8`}
                        >
                            {heroContent}
                        </section>
                    ) : hidePageHero ? null : (
                        <section
                            className={`${sectionClassName} relative z-10 px-5 pt-6 pb-8 sm:px-8 sm:pb-10 lg:px-10`}
                        >
                            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center">
                                <div className="max-w-3xl">
                                    <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold tracking-[0.22em] text-[#726ca6] uppercase shadow-sm">
                                        <Sparkles className="size-4 text-[#6f67f6]" />
                                        {eyebrow ?? school.board}
                                    </div>
                                    <h1
                                        className={`${headingClassName} mt-6 max-w-3xl font-serif text-4xl tracking-[-0.04em] text-[#2d2a46] sm:text-5xl lg:text-[4.1rem]`}
                                    >
                                        {title}
                                    </h1>
                                    <p
                                        className={`${paragraphClassName} mt-5 max-w-2xl text-base leading-8 text-[#686487] sm:text-lg`}
                                    >
                                        {intro}
                                    </p>

                                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                        <Button
                                            asChild
                                            size="lg"
                                            className="h-14 rounded-full border-0 px-8 text-sm font-semibold tracking-[0.08em] text-white shadow-[0_24px_46px_-24px_rgba(73,63,174,0.76)]"
                                            style={{
                                                background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                            }}
                                        >
                                            <Link
                                                href={
                                                    authenticated
                                                        ? links.dashboard
                                                        : links.login
                                                }
                                            >
                                                {authenticated
                                                    ? 'Open Dashboard'
                                                    : 'Apply now'}
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="lg"
                                            className="h-14 rounded-full border-[#8d87ff] bg-white px-8 text-sm font-semibold tracking-[0.08em] text-[#6f67f6] hover:bg-[#f7f6ff]"
                                        >
                                            <Link href={contactHref}>
                                                Read More
                                            </Link>
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex min-w-0 flex-col gap-4">
                                    <div className="overflow-hidden rounded-[2rem] border border-[#dad6ff] bg-white p-2 shadow-[0_20px_50px_-34px_rgba(73,63,174,0.45)]">
                                        <img
                                            src={resolveTenantPageBanner(
                                                page.name,
                                                school,
                                            )}
                                            alt={title || page.name}
                                            className="aspect-[16/10] w-full rounded-[1.5rem] object-cover"
                                        />
                                    </div>
                                    <Card
                                        className={`${cardClassName} rounded-[2rem] border border-white/70 bg-white/82 p-6 shadow-[0_22px_60px_-42px_rgba(22,18,70,0.65)] backdrop-blur-xl`}
                                    >
                                        <div className="text-xs font-semibold tracking-[0.22em] text-[#7b76a6] uppercase">
                                            School Snapshot
                                        </div>
                                        <h2
                                            className={`${headingClassName} mt-3 text-2xl font-semibold text-[#2d2a46]`}
                                        >
                                            {school.hero_description}
                                        </h2>
                                        <div className="mt-6 space-y-4">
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
                                            <InfoRow
                                                label="Domain"
                                                value={school.domain}
                                            />
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        </section>
                    )}
                </div>
            </div>

            <section
                className={`${sectionClassName} relative mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 lg:px-8`}
            >
                <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {statItems.map((item, index) => (
                            <Card
                                key={`${item.label}-${index}`}
                                className="rounded-[2rem] border border-white/36 bg-white/82 px-5 py-5 shadow-[0_24px_46px_-34px_rgba(24,19,79,0.66)] backdrop-blur-xl"
                            >
                                <div className="text-[11px] font-semibold tracking-[0.24em] text-[#7f7aa7] uppercase">
                                    {item.label}
                                </div>
                                <div className="mt-3 text-2xl font-semibold text-[#2d2a46]">
                                    {item.value}
                                </div>
                            </Card>
                        ))}
                    </div>

                    <Card
                        className={`${cardClassName} rounded-[2rem] border border-white/36 bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(247,250,255,0.78))] p-6 shadow-[0_24px_46px_-34px_rgba(24,19,79,0.66)] backdrop-blur-xl`}
                    >
                        <div className="text-xs font-semibold tracking-[0.22em] text-[#7b76a6] uppercase">
                            Hero Notes
                        </div>
                        <h2
                            className={`${headingClassName} mt-3 text-2xl font-semibold text-[#2d2a46]`}
                        >
                            Soft gradients, clean course storytelling, and a
                            homepage that feels more premium than templated.
                        </h2>
                        <p
                            className={`${paragraphClassName} mt-4 text-sm leading-7 text-[#676384]`}
                        >
                            {school.overview}
                        </p>

                        {school.plan_label && (
                            <div className="mt-5 inline-flex rounded-full bg-[#e7fff4] px-4 py-2 text-sm font-semibold text-[#27624d]">
                                Package: {school.plan_label}
                            </div>
                        )}

                        <div className="mt-6 border-t border-[#e7e4ff] pt-5">
                            <div className="text-sm font-semibold text-[#2d2a46]">
                                Latest Announcements
                            </div>
                            <div className="mt-4 space-y-3">
                                {announcements.map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-start gap-3 text-sm text-[#5e5a80]"
                                    >
                                        <span
                                            className="mt-0.5 inline-flex size-6 flex-shrink-0 items-center justify-center rounded-full text-white"
                                            style={{
                                                background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                            }}
                                        >
                                            <ArrowRight className="size-3.5" />
                                        </span>
                                        <span className="break-words">
                                            {item}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>
                </div>
            </section>

            <section
                className={`${sectionClassName} relative mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8`}
            >
                <div className="relative overflow-hidden rounded-[2.6rem] border border-white/36 bg-white/78 px-4 py-4 shadow-[0_28px_70px_-42px_rgba(24,19,79,0.68)] backdrop-blur-xl sm:px-6 sm:py-6 [&_[data-slot=card]]:rounded-[2rem] [&_[data-slot=card]]:border-white/64 [&_[data-slot=card]]:bg-white/90 [&_[data-slot=card]]:shadow-[0_24px_50px_-36px_rgba(24,19,79,0.4)] [&_[data-slot=card]]:backdrop-blur-xl">
                    <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_20%_10%,rgba(111,103,246,0.08),transparent_30%),radial-gradient(circle_at_82%_10%,rgba(231,255,244,0.6),transparent_24%)]" />
                    <div className="relative z-10">{children}</div>
                </div>
            </section>

            {page.name === 'Home' && (
                <HomeShowcase
                    school={school}
                    sections={sections}
                    nav={page.nav}
                />
            )}

            <section
                className={`${sectionClassName} mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8`}
            >
                <Card
                    className={`${cardClassName} overflow-hidden rounded-[2.5rem] border border-white/34 bg-white/16 p-0 shadow-[0_32px_78px_-42px_rgba(18,15,66,0.78)] backdrop-blur-xl`}
                >
                    <div className="grid lg:grid-cols-[1.04fr_0.96fr]">
                        <div className="bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(245,248,255,0.9))] px-6 py-8 sm:px-8 sm:py-10">
                            <div className="text-xs font-semibold tracking-[0.24em] text-[#7b76a6] uppercase">
                                Admissions & Portal
                            </div>
                            <h2
                                className={`${headingClassName} mt-4 text-3xl font-semibold tracking-tight text-[#2d2a46]`}
                            >
                                Keep the landing page feeling consistent all the
                                way into admissions and contact.
                            </h2>
                            <p
                                className={`${paragraphClassName} mt-4 text-sm leading-7 text-[#676384]`}
                            >
                                {school.admission_note}
                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <Button
                                    asChild
                                    className="h-12 rounded-full border-0 px-6 text-sm font-semibold tracking-[0.08em] text-white shadow-[0_24px_46px_-24px_rgba(73,63,174,0.76)]"
                                    style={{
                                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                    }}
                                >
                                    <Link href={admissionsHref}>
                                        View Admissions
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-12 rounded-full border-[#8d87ff] bg-white px-6 text-sm font-semibold tracking-[0.08em] text-[#6f67f6] hover:bg-[#f7f6ff]"
                                >
                                    <Link
                                        href={
                                            authenticated
                                                ? links.dashboard
                                                : links.login
                                        }
                                    >
                                        {authenticated
                                            ? 'Open Dashboard'
                                            : 'Portal Login'}
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <div
                            className="px-6 py-8 text-white sm:px-8 sm:py-10"
                            style={{
                                background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                            }}
                        >
                            <div className="inline-flex items-center gap-2 text-sm font-semibold tracking-[0.22em] text-white/80 uppercase">
                                <Phone className="size-4" />
                                Reach The School
                            </div>
                            <div className="mt-6 space-y-4">
                                <InfoRow
                                    inverted
                                    label="Phone"
                                    value={school.phone}
                                    href={toTelHref(school.phone)}
                                />
                                <InfoRow
                                    inverted
                                    label="Email"
                                    value={school.email}
                                    href={
                                        school.email
                                            ? `mailto:${school.email}`
                                            : undefined
                                    }
                                />
                                <InfoRow
                                    inverted
                                    label="Office Hours"
                                    value={
                                        sections.contact_hours[
                                            'School Office'
                                        ] ?? 'Contact the office for timings'
                                    }
                                />
                                <InfoRow
                                    inverted
                                    label="Location"
                                    value={school.location}
                                    href={contactHref}
                                    inertia
                                />
                            </div>
                        </div>
                    </div>
                </Card>
            </section>

            <footer
                className={`${sectionClassName} mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8`}
            >
                <div className="relative overflow-hidden rounded-[2.4rem] border border-white/38 bg-[linear-gradient(135deg,rgba(243,232,255,0.9),rgba(224,231,255,0.88),rgba(255,228,230,0.82))] px-5 py-5 shadow-[0_32px_78px_-46px_rgba(18,15,66,0.72)] backdrop-blur-xl sm:px-6">
                    <div className="absolute inset-x-8 top-[-3.25rem] h-24 rounded-full bg-[linear-gradient(90deg,rgba(111,103,246,0.38),rgba(154,150,255,0.34),rgba(255,179,214,0.34))] blur-3xl motion-safe:animate-pulse" />

                    <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <span
                                    className="inline-flex size-11 items-center justify-center rounded-[1rem] text-white shadow-[0_22px_44px_-24px_rgba(73,63,174,0.74)]"
                                    style={{
                                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                    }}
                                >
                                    <BookOpen className="size-5" />
                                </span>
                                <div>
                                    <div className="text-base font-black text-[#6c64ef] uppercase sm:text-lg">
                                        {brandLines[0]}
                                    </div>
                                    <div className="text-base font-black text-[#2f2b47] uppercase sm:text-lg">
                                        {brandLines[1]}
                                    </div>
                                </div>
                            </div>

                            <p
                                className={`${paragraphClassName} mt-3 max-w-xl text-sm text-[#686487]`}
                            >
                                {school.overview}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                            {page.nav.slice(0, 4).map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className="rounded-full border border-white/70 bg-white/92 px-3 py-2 text-xs font-medium text-[#4f4a72] shadow-sm transition hover:-translate-y-0.5 hover:text-[#6f67f6] sm:text-sm"
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="relative z-10 mt-5 flex flex-col gap-3 border-t border-[#e9e6ff] pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap gap-2.5">
                            <a
                                href={toTelHref(school.phone)}
                                className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-medium text-[#6f67f6] shadow-sm sm:text-sm"
                            >
                                <Phone className="size-4" />
                                {school.phone}
                            </a>
                            <span className="inline-flex items-center gap-2 rounded-full bg-[#f8f7ff] px-3 py-2 text-xs font-medium text-[#5c5790] sm:text-sm">
                                <MapPin className="size-4" />
                                {school.location}
                            </span>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                            <Link
                                href={contactHref}
                                className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#5f59a0] shadow-sm sm:text-sm"
                            >
                                Contact
                            </Link>
                            <Link
                                href={admissionsHref}
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,rgba(111,103,246,1),rgba(154,150,255,1))] px-4 py-2 text-xs font-semibold text-white shadow-[0_18px_34px_-22px_rgba(55,47,160,0.74)] sm:text-sm"
                            >
                                Admissions
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </footer>

            <Link
                href={contactHref}
                className="fixed right-6 bottom-6 z-40 inline-flex size-16 items-center justify-center rounded-full border border-white/60 bg-[linear-gradient(135deg,rgba(111,103,246,1),rgba(154,150,255,1))] text-white shadow-[0_26px_56px_-28px_rgba(32,26,97,0.82)] transition hover:scale-[1.03]"
                aria-label="Contact school"
            >
                <MessageCircle className="size-7" />
            </Link>
        </div>
    );
}

function fillStatItems(
    stats: Array<{ label: string; value: string }>,
    board: string,
    established: string,
    planLabel: string | null,
) {
    const fallback = [
        { label: 'Board', value: board },
        { label: 'Since', value: established },
        { label: 'Theme', value: 'Lavender Learn' },
        { label: 'Package', value: planLabel ?? 'Website Live' },
    ];

    return [...stats, ...fallback].slice(0, 4);
}

function InfoRow({
    label,
    value,
    inverted = false,
    href,
    inertia = false,
}: {
    label: string;
    value: string;
    inverted?: boolean;
    href?: string;
    inertia?: boolean;
}) {
    const labelClassName = inverted ? 'text-white/70' : 'text-[#8a86aa]';
    const valueClassName = inverted ? 'text-white' : 'text-[#2d2a46]';
    const sharedClassName = 'font-medium transition hover:opacity-90';

    return (
        <div
            className={`flex items-center justify-between gap-4 border-b pb-3 text-sm ${inverted ? 'border-white/16' : 'border-[#ebe8ff]'}`}
        >
            <span className={labelClassName}>{label}</span>
            {href ? (
                inertia ? (
                    <Link
                        href={href}
                        className={cn(sharedClassName, valueClassName)}
                    >
                        {value}
                    </Link>
                ) : (
                    <a
                        href={href}
                        className={cn(sharedClassName, valueClassName)}
                    >
                        {value}
                    </a>
                )
            ) : (
                <span className={valueClassName}>{value}</span>
            )}
        </div>
    );
}

function splitBrandName(name: string) {
    const words = name.split(/\s+/).filter(Boolean);

    if (words.length === 0) {
        return ['Class', 'Mate'];
    }

    if (words.length === 1) {
        return [words[0], 'School'];
    }

    return [
        words.slice(0, Math.ceil(words.length / 2)).join(' '),
        words.slice(Math.ceil(words.length / 2)).join(' '),
    ];
}

function toTelHref(phone: string) {
    const normalized = phone.replace(/[^\d+]/g, '');

    return normalized ? `tel:${normalized}` : undefined;
}
