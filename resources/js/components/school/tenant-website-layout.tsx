import * as React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, GraduationCap, Menu, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    WebsiteLanguageProvider,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { SchoolWebsiteProps } from '@/types/school';

type TenantWebsiteLayoutProps = SchoolWebsiteProps & {
    children: React.ReactNode;
    eyebrow?: string;
    title: string;
    intro: string;
    heroContent?: React.ReactNode;
};

export default function TenantWebsiteLayout({
    children,
    host,
    authenticated,
    links,
    school,
    sections,
    page,
    eyebrow,
    title,
    intro,
    heroContent,
}: TenantWebsiteLayoutProps) {
    return (
        <WebsiteLanguageProvider>
            <TenantWebsiteShell
                children={children}
                host={host}
                authenticated={authenticated}
                links={links}
                school={school}
                sections={sections}
                page={page}
                eyebrow={eyebrow}
                title={title}
                intro={intro}
                heroContent={heroContent}
            />
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteShell({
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
}: TenantWebsiteLayoutProps) {
    const [menuOpen, setMenuOpen] = React.useState(false);
    const { language, setLanguage } = useWebsiteLanguage();
    const contactHref =
        page.nav.find((item) => item.key === 'Contact')?.href ?? links.login;
    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;

    return (
        <div
            className="min-h-screen text-slate-900"
            style={
                {
                    backgroundImage: `radial-gradient(circle at top left, ${school.theme.accent}, transparent 22%), linear-gradient(180deg, #ffffff 0%, ${school.theme.surface} 58%, #ffffff 100%)`,
                } as React.CSSProperties
            }
        >
            <Head title={`${page.name} | ${school.short_name}`} />

            <header className="sticky top-0 z-40 border-b border-black/5 bg-white/85 backdrop-blur">
                <div className="mx-auto max-w-7xl px-5 py-4">
                    <div className="flex items-center justify-between gap-4">
                        <Link
                            href={page.nav[0]?.href ?? '/'}
                            className="flex items-center gap-3"
                        >
                            <span
                                className="inline-flex size-12 items-center justify-center rounded-2xl text-white shadow-lg"
                                style={{
                                    background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                }}
                            >
                                <GraduationCap className="size-5" />
                            </span>
                            <div>
                                <div className="text-xs font-semibold tracking-[0.24em] text-slate-500 uppercase">
                                    {school.short_name}
                                </div>
                                <div className="text-lg font-semibold">
                                    {school.name}
                                </div>
                            </div>
                        </Link>

                        <button
                            type="button"
                            className="inline-flex rounded-xl border p-2 md:hidden"
                            onClick={() => setMenuOpen((value) => !value)}
                        >
                            <Menu className="size-5" />
                        </button>

                        <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 md:flex">
                            {page.nav.map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className={
                                        item.key === page.name
                                            ? 'text-slate-950'
                                            : 'hover:text-slate-950'
                                    }
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>

                        <div className="hidden items-center gap-2 md:flex">
                            <div className="inline-flex rounded-full border border-black/10 bg-white p-1">
                                {(['en', 'hi'] as const).map((option) => (
                                    <button
                                        key={option}
                                        type="button"
                                        className={`rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition ${language === option ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                                        onClick={() => setLanguage(option)}
                                    >
                                        {option === 'en' ? 'English' : 'हिंदी'}
                                    </button>
                                ))}
                            </div>
                            {!authenticated && (
                                <Button asChild variant="ghost">
                                    <Link href={links.login}>Login</Link>
                                </Button>
                            )}
                            <Button
                                asChild
                                className="border-0 text-white"
                                style={{
                                    background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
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
                                        ? 'Dashboard'
                                        : 'School Portal'}
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {menuOpen && (
                        <div className="mt-4 grid gap-2 rounded-3xl border border-black/5 bg-white p-4 md:hidden">
                            <div className="mb-2 inline-flex rounded-full border border-black/10 bg-slate-50 p-1">
                                {(['en', 'hi'] as const).map((option) => (
                                    <button
                                        key={option}
                                        type="button"
                                        className={`rounded-full px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase transition ${language === option ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                                        onClick={() => setLanguage(option)}
                                    >
                                        {option === 'en' ? 'English' : 'हिंदी'}
                                    </button>
                                ))}
                            </div>
                            {page.nav.map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className="rounded-2xl px-3 py-2 text-sm font-medium text-slate-700"
                                >
                                    {item.label}
                                </Link>
                            ))}
                            <Link
                                href={
                                    authenticated
                                        ? links.dashboard
                                        : links.login
                                }
                                className="rounded-2xl px-3 py-2 text-sm font-semibold text-slate-950"
                            >
                                {authenticated ? 'Dashboard' : 'School Portal'}
                            </Link>
                        </div>
                    )}
                </div>
            </header>

            <main>
                {heroContent ? (
                    <>
                        <section className="relative overflow-hidden">
                            {heroContent}
                        </section>
                        <section className="relative overflow-hidden">
                            <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[1.15fr_0.85fr]">
                                <div>
                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                        {sections.stats.map((item) => (
                                            <Card
                                                key={item.label}
                                                className="rounded-[28px] border-white/70 bg-white/90 px-5 py-5 shadow-sm"
                                            >
                                                <div className="text-xs tracking-[0.2em] text-slate-500 uppercase">
                                                    {item.label}
                                                </div>
                                                <div
                                                    className="mt-2 text-3xl font-semibold"
                                                    style={{
                                                        color: school.theme.ink,
                                                    }}
                                                >
                                                    {item.value}
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                </div>

                                <Card className="overflow-hidden rounded-[32px] border-white/70 bg-white/92 p-0 shadow-xl">
                                    <div
                                        className="px-8 py-7 text-white"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        <div className="text-sm tracking-[0.24em] text-white/75 uppercase">
                                            {school.slogan}
                                        </div>
                                        <div className="mt-3 text-2xl font-semibold">
                                            {school.hero_description}
                                        </div>
                                    </div>
                                    <div className="space-y-5 p-8">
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
                                        {school.plan_label && (
                                            <div
                                                className="inline-flex rounded-full px-4 py-2 text-sm font-semibold"
                                                style={{
                                                    backgroundColor:
                                                        school.theme.accent,
                                                    color: school.theme.ink,
                                                }}
                                            >
                                                Package: {school.plan_label}
                                            </div>
                                        )}
                                        <div
                                            className="rounded-[28px] border px-5 py-5"
                                            style={{
                                                backgroundColor:
                                                    school.theme.surface,
                                            }}
                                        >
                                            <div
                                                className="text-sm font-semibold"
                                                style={{
                                                    color: school.theme.ink,
                                                }}
                                            >
                                                Latest Announcements
                                            </div>
                                            <div className="mt-4 space-y-3">
                                                {sections.announcements.map(
                                                    (item) => (
                                                        <div
                                                            key={item}
                                                            className="flex items-start gap-3 text-sm text-slate-700"
                                                        >
                                                            <span
                                                                className="mt-1 inline-flex size-6 items-center justify-center rounded-full text-white"
                                                                style={{
                                                                    backgroundColor:
                                                                        school
                                                                            .theme
                                                                            .primary,
                                                                }}
                                                            >
                                                                <ArrowRight className="size-3.5" />
                                                            </span>
                                                            <span>{item}</span>
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </section>
                    </>
                ) : (
                    <section className="relative overflow-hidden">
                        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.15fr_0.85fr] md:py-18">
                            <div>
                                <>
                                    <div
                                        className="inline-flex rounded-full border border-white/70 px-4 py-2 text-xs font-semibold tracking-[0.24em] uppercase"
                                        style={{
                                            backgroundColor: '#ffffffd6',
                                            color: school.theme.ink,
                                        }}
                                    >
                                        {eyebrow ?? school.board}
                                    </div>
                                    <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
                                        {title}
                                    </h1>
                                    <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                                        {intro}
                                    </p>

                                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                        <Button
                                            asChild
                                            size="lg"
                                            className="border-0 text-white"
                                            style={{
                                                background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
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
                                                    : 'Enter Portal'}
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="lg"
                                            className="bg-white/80"
                                        >
                                            <Link href={contactHref}>
                                                Contact School
                                            </Link>
                                        </Button>
                                    </div>
                                </>

                                <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    {sections.stats.map((item) => (
                                        <Card
                                            key={item.label}
                                            className="rounded-[28px] border-white/70 bg-white/90 px-5 py-5 shadow-sm"
                                        >
                                            <div className="text-xs tracking-[0.2em] text-slate-500 uppercase">
                                                {item.label}
                                            </div>
                                            <div
                                                className="mt-2 text-3xl font-semibold"
                                                style={{
                                                    color: school.theme.ink,
                                                }}
                                            >
                                                {item.value}
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            </div>

                            <Card className="overflow-hidden rounded-[32px] border-white/70 bg-white/92 p-0 shadow-xl">
                                <div
                                    className="px-8 py-7 text-white"
                                    style={{
                                        background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                    }}
                                >
                                    <div className="text-sm tracking-[0.24em] text-white/75 uppercase">
                                        {school.slogan}
                                    </div>
                                    <div className="mt-3 text-2xl font-semibold">
                                        {school.hero_description}
                                    </div>
                                </div>
                                <div className="space-y-5 p-8">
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
                                    {school.plan_label && (
                                        <div
                                            className="inline-flex rounded-full px-4 py-2 text-sm font-semibold"
                                            style={{
                                                backgroundColor:
                                                    school.theme.accent,
                                                color: school.theme.ink,
                                            }}
                                        >
                                            Package: {school.plan_label}
                                        </div>
                                    )}
                                    <div
                                        className="rounded-[28px] border px-5 py-5"
                                        style={{
                                            backgroundColor:
                                                school.theme.surface,
                                        }}
                                    >
                                        <div
                                            className="text-sm font-semibold"
                                            style={{ color: school.theme.ink }}
                                        >
                                            Latest Announcements
                                        </div>
                                        <div className="mt-4 space-y-3">
                                            {sections.announcements.map(
                                                (item) => (
                                                    <div
                                                        key={item}
                                                        className="flex items-start gap-3 text-sm text-slate-700"
                                                    >
                                                        <span
                                                            className="mt-1 inline-flex size-6 items-center justify-center rounded-full text-white"
                                                            style={{
                                                                backgroundColor:
                                                                    school.theme
                                                                        .primary,
                                                            }}
                                                        >
                                                            <ArrowRight className="size-3.5" />
                                                        </span>
                                                        <span>{item}</span>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </section>
                )}

                <section className="mx-auto max-w-7xl px-5 pb-14">
                    {children}
                </section>

                <section className="mx-auto max-w-7xl px-5 pb-16">
                    <Card className="overflow-hidden rounded-[34px] border-0 p-0 shadow-xl">
                        <div className="grid md:grid-cols-[1.1fr_0.9fr]">
                            <div className="bg-white px-8 py-10">
                                <div
                                    className="text-sm font-semibold tracking-[0.22em] uppercase"
                                    style={{ color: school.theme.primary }}
                                >
                                    Admissions & Portal
                                </div>
                                <h2
                                    className="mt-4 text-3xl font-semibold"
                                    style={{ color: school.theme.ink }}
                                >
                                    Join {school.short_name} and stay connected
                                    from the first enquiry.
                                </h2>
                                <p className="mt-4 text-sm leading-7 text-slate-600">
                                    {school.admission_note}
                                </p>
                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        className="border-0 text-white"
                                        style={{
                                            background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                        }}
                                    >
                                        <Link href={admissionsHref}>
                                            View Admissions
                                        </Link>
                                    </Button>
                                    <Button asChild variant="outline">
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
                                className="px-8 py-10 text-white"
                                style={{
                                    background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                                }}
                            >
                                <div className="inline-flex items-center gap-2 text-sm tracking-[0.22em] text-white/75 uppercase">
                                    <Phone className="size-4" />
                                    Reach The School
                                </div>
                                <div className="mt-6 space-y-4">
                                    <InfoRow
                                        inverted
                                        label="Phone"
                                        value={school.phone}
                                    />
                                    <InfoRow
                                        inverted
                                        label="Email"
                                        value={school.email}
                                    />
                                    <InfoRow
                                        inverted
                                        label="Office Hours"
                                        value={
                                            sections.contact_hours[
                                                'School Office'
                                            ]
                                        }
                                    />
                                    <InfoRow
                                        inverted
                                        label="Location"
                                        value={school.location}
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>
                </section>
            </main>

            <footer className="border-t border-black/5 bg-white/85">
                <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
                    <div>
                        <div className="font-semibold text-slate-900">
                            {school.name}
                        </div>
                        <div>{school.board}</div>
                    </div>
                    <div className="flex flex-wrap gap-4">
                        {page.nav.map((item) => (
                            <Link
                                key={item.key}
                                href={item.href}
                                className="hover:text-slate-950"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}

function InfoRow({
    label,
    value,
    inverted = false,
}: {
    label: string;
    value: string;
    inverted?: boolean;
}) {
    return (
        <div
            className={`flex items-center justify-between gap-4 border-b pb-3 text-sm ${inverted ? 'border-white/20' : 'border-slate-200'}`}
        >
            <span className={inverted ? 'text-white/70' : 'text-slate-500'}>
                {label}
            </span>
            <span
                className={`text-right font-semibold ${inverted ? 'text-white' : 'text-slate-900'}`}
            >
                {value}
            </span>
        </div>
    );
}
