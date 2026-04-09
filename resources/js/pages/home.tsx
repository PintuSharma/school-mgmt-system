import * as React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    CalendarRange,
    ChevronRight,
    GraduationCap,
    Landmark,
    MapPin,
    Megaphone,
    Phone,
    ShieldCheck,
    Sparkles,
    Star,
    Trophy,
    Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type HomeProps = {
    host: string;
    context: 'central' | 'tenant';
    canRegister: boolean;
    authenticated: boolean;
    links: {
        login: string;
        register?: string;
        dashboard: string;
    };
    recentBlogs: BlogPostPreview[];
    school: null | {
        id: string;
        name: string;
        plan: string | null;
        domain: string;
        profile: SchoolProfile;
    };
};

type SchoolProfile = {
    name: string;
    short_name: string;
    slogan: string;
    board: string;
    location: string;
    established: string;
    principal: string;
    phone: string;
    email: string;
    hero_title: string;
    hero_description: string;
    admission_note: string;
    plan: string | null;
    domain: string;
    theme: {
        primary: string;
        secondary: string;
        accent: string;
        surface: string;
        ink: string;
    };
    stats: Array<{
        label: string;
        value: string;
    }>;
    highlights: string[];
    programs: Array<{
        title: string;
        description: string;
    }>;
    facilities: string[];
    announcements: string[];
    blog_posts: BlogPostPreview[];
};

type BlogPostPreview = {
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    date: string;
    author: string;
    image: string | null;
};

export default function Home({
    host,
    context,
    canRegister,
    authenticated,
    links,
    recentBlogs,
    school,
}: HomeProps) {
    const isTenant = context === 'tenant' && Boolean(school?.profile);
    const profile: SchoolProfile = school?.profile ?? {
        name: 'School MS Platform',
        short_name: 'SCHOOLMS',
        slogan: 'One super-admin platform for many schools, domains, and databases.',
        board: 'Education Platform',
        location: host,
        established: '2026',
        principal: 'Super Admin',
        phone: 'Configured by tenant',
        email: 'admin@schoolms.test',
        hero_title: 'schoolms.test',
        hero_description:
            'Create schools from one super-admin panel. Each school gets its own domain, its own database, and its own dynamic public website.',
        admission_note:
            'Admissions and contact details can be configured for each school domain.',
        plan: null,
        domain: host,
        theme: {
            primary: '#1d4ed8',
            secondary: '#0f766e',
            accent: '#dbeafe',
            surface: '#eff6ff',
            ink: '#172554',
        },
        stats: [],
        highlights: [],
        programs: [],
        facilities: [],
        announcements: [],
        blog_posts: [],
    };
    const displayName = isTenant ? profile.name : 'School MS Platform';
    const theme = profile.theme;
    const blogPosts = isTenant ? profile.blog_posts : recentBlogs;

    const platformFeatures = [
        'Super admin creates and manages multiple schools from one platform',
        'Each school domain gets its own separate tenant database automatically',
        'Every school website changes dynamically based on the active domain',
    ];

    const stats = isTenant
        ? profile.stats
        : [
              { label: 'Domains', value: 'Unlimited' },
              { label: 'Databases', value: 'Separate' },
              { label: 'Websites', value: 'Dynamic' },
              { label: 'Modules', value: 'School Ready' },
          ];

    const highlights = isTenant ? profile.highlights : platformFeatures;
    const programs = isTenant
        ? profile.programs
        : [
              {
                  title: 'Super Admin Control',
                  description:
                      'Use schoolms.test to create schools, assign domains, choose plans, and provision tenant databases automatically.',
              },
              {
                  title: 'Separate School Database',
                  description:
                      'Each school gets its own tenant database with users, classes, students, staff, attendance, fees, and exams tables.',
              },
              {
                  title: 'Dynamic Domain Website',
                  description:
                      'When a user opens a school domain, the public website and portal reflect that school’s branding and data.',
              },
          ];
    const facilities = isTenant
        ? profile.facilities
        : [
              'Separate database per school with tenant migrations on provisioning',
              'Distinct branding, content, and contact details per school domain',
              'Public website pages for academics, admissions, blogs, facilities, and contact',
              'Login and dashboard links that follow the active school context',
          ];
    const notices = isTenant ? profile.announcements : platformFeatures;

    return (
        <div
            className="min-h-screen bg-background text-foreground"
            style={
                {
                    colorScheme: 'light',
                    '--background': 'oklch(1 0 0)',
                    '--foreground': 'oklch(0.145 0 0)',
                    '--card': 'oklch(1 0 0)',
                    '--card-foreground': 'oklch(0.145 0 0)',
                    '--popover': 'oklch(1 0 0)',
                    '--popover-foreground': 'oklch(0.145 0 0)',
                    '--primary': 'oklch(0.205 0 0)',
                    '--primary-foreground': 'oklch(0.985 0 0)',
                    '--secondary': 'oklch(0.97 0 0)',
                    '--secondary-foreground': 'oklch(0.205 0 0)',
                    '--muted': 'oklch(0.97 0 0)',
                    '--muted-foreground': 'oklch(0.556 0 0)',
                    '--accent': 'oklch(0.97 0 0)',
                    '--accent-foreground': 'oklch(0.205 0 0)',
                    '--border': 'oklch(0.922 0 0)',
                    '--input': 'oklch(0.922 0 0)',
                    '--ring': 'oklch(0.87 0 0)',
                    backgroundImage: isTenant
                        ? `radial-gradient(circle at top left, ${theme.accent}, transparent 28%), linear-gradient(180deg, #fff 0%, ${theme.surface} 42%, #fff 100%)`
                        : undefined,
                } as React.CSSProperties
            }
        >
            <Head
                title={context === 'tenant' ? displayName : 'School Platform'}
            />

            <header className="relative border-b border-black/5 bg-white/85 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                    <Link href="/" className="flex items-center gap-3">
                        <span
                            className="inline-flex size-11 items-center justify-center rounded-2xl text-white shadow-lg"
                            style={{
                                background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                            }}
                        >
                            <GraduationCap className="size-5" />
                        </span>
                        <div>
                            <div className="text-sm font-semibold tracking-[0.24em] text-muted-foreground">
                                {isTenant ? profile.short_name : 'MULTI SCHOOL'}
                            </div>
                            <div className="text-lg font-semibold text-foreground">
                                {displayName}
                            </div>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
                        <a href="#about" className="hover:text-foreground">
                            About
                        </a>
                        <a href="#academics" className="hover:text-foreground">
                            Academics
                        </a>
                        <a href="#facilities" className="hover:text-foreground">
                            Facilities
                        </a>
                        <a href="#blog" className="hover:text-foreground">
                            Blog
                        </a>
                        <a
                            href={isTenant ? '#admissions' : '#platform'}
                            className="hover:text-foreground"
                        >
                            {isTenant ? 'Admissions' : 'Platform'}
                        </a>
                    </nav>

                    <div className="flex items-center gap-2">
                        {!isTenant && (
                            <Button variant="outline" asChild>
                                <Link href="/school-website-request">
                                    Request Website
                                </Link>
                            </Button>
                        )}
                        {!authenticated && (
                            <Button variant="ghost" asChild>
                                <Link href={links.login}>Login</Link>
                            </Button>
                        )}
                        <Button
                            asChild
                            className="border-0 text-white shadow-md"
                            style={{
                                background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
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
                                    : isTenant
                                      ? 'School Portal'
                                      : 'Admin Portal'}
                            </Link>
                        </Button>
                    </div>
                </div>
            </header>

            <main>
                <section className="relative overflow-hidden">
                    <div className="absolute inset-0 opacity-60">
                        <div
                            className="absolute top-0 left-0 h-72 w-72 rounded-full blur-3xl"
                            style={{ backgroundColor: `${theme.secondary}30` }}
                        />
                        <div
                            className="absolute right-0 bottom-0 h-72 w-72 rounded-full blur-3xl"
                            style={{ backgroundColor: `${theme.primary}26` }}
                        />
                    </div>

                    <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[1.2fr_0.8fr] md:py-20">
                        <div className="flex flex-col justify-center">
                            <div
                                className="inline-flex w-fit items-center gap-2 rounded-full border border-white/70 px-4 py-2 text-xs font-semibold tracking-[0.24em] uppercase"
                                style={{
                                    backgroundColor: '#ffffffcc',
                                    color: theme.ink,
                                }}
                            >
                                <Sparkles className="size-3.5" />
                                <span>
                                    {isTenant
                                        ? `${profile.board} Campus`
                                        : 'Super Admin Multi-School Platform'}
                                </span>
                            </div>

                            <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl md:text-6xl">
                                {isTenant
                                    ? profile.hero_title
                                    : 'One main domain for super admin, one separate domain and database for every school.'}
                            </h1>
                            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                                {isTenant
                                    ? profile.hero_description
                                    : 'From schoolms.test, the super admin can create schools like `ggssmandar.test`. Each new school gets its own database, tenant tables, and dynamic website based on the entered domain.'}
                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <Button
                                    asChild
                                    size="lg"
                                    className="border-0 text-white shadow-lg"
                                    style={{
                                        background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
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
                                            ? 'Continue to Dashboard'
                                            : isTenant
                                              ? 'Enter School Portal'
                                              : 'Explore Admin Portal'}
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="bg-white/90"
                                >
                                    <a
                                        href={
                                            isTenant
                                                ? '#admissions'
                                                : '#platform'
                                        }
                                    >
                                        {isTenant
                                            ? 'View Admissions'
                                            : 'See Platform Features'}
                                    </a>
                                </Button>
                            </div>

                            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {stats.map((item) => (
                                    <Card
                                        key={item.label}
                                        className="gap-2 rounded-[28px] border-white/70 bg-white/85 px-5 py-5 shadow-sm backdrop-blur"
                                    >
                                        <div className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
                                            {item.label}
                                        </div>
                                        <div
                                            className="text-3xl font-semibold"
                                            style={{ color: theme.ink }}
                                        >
                                            {item.value}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>

                        <div className="relative">
                            <Card className="overflow-hidden rounded-[32px] border-white/70 bg-white/90 p-0 shadow-xl">
                                <div
                                    className="p-8 text-white"
                                    style={{
                                        background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                                    }}
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <div className="text-sm tracking-[0.24em] text-white/70 uppercase">
                                                {isTenant
                                                    ? 'School Notice Board'
                                                    : 'Platform Snapshot'}
                                            </div>
                                            <div className="mt-2 text-2xl font-semibold">
                                                {isTenant
                                                    ? profile.slogan
                                                    : 'Tenant-aware education experience'}
                                            </div>
                                        </div>
                                        <Landmark className="size-8 text-white/80" />
                                    </div>
                                </div>

                                <div className="space-y-5 p-8">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <InfoChip
                                            icon={MapPin}
                                            label="Location"
                                            value={
                                                isTenant
                                                    ? profile.location
                                                    : host
                                            }
                                            theme={theme}
                                        />
                                        <InfoChip
                                            icon={CalendarRange}
                                            label="Established"
                                            value={
                                                isTenant
                                                    ? profile.established
                                                    : 'Ready'
                                            }
                                            theme={theme}
                                        />
                                        <InfoChip
                                            icon={Users}
                                            label="Principal"
                                            value={
                                                isTenant
                                                    ? profile.principal
                                                    : 'Central Admin'
                                            }
                                            theme={theme}
                                        />
                                        <InfoChip
                                            icon={Phone}
                                            label="Contact"
                                            value={
                                                isTenant
                                                    ? profile.phone
                                                    : 'Use portal credentials'
                                            }
                                            theme={theme}
                                        />
                                    </div>

                                    <div
                                        className="rounded-[28px] border px-5 py-5"
                                        style={{
                                            backgroundColor: theme.surface,
                                        }}
                                    >
                                        <div
                                            className="text-sm font-semibold"
                                            style={{ color: theme.ink }}
                                        >
                                            {isTenant
                                                ? 'Latest Announcements'
                                                : 'What this homepage now supports'}
                                        </div>
                                        <div className="mt-4 space-y-3">
                                            {notices.map((item) => (
                                                <div
                                                    key={item}
                                                    className="flex items-start gap-3 text-sm text-foreground/80"
                                                >
                                                    <span
                                                        className="mt-1 inline-flex size-5 items-center justify-center rounded-full text-white"
                                                        style={{
                                                            backgroundColor:
                                                                theme.primary,
                                                        }}
                                                    >
                                                        <ChevronRight className="size-3" />
                                                    </span>
                                                    <span>{item}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </section>

                <section
                    id="about"
                    className="mx-auto max-w-7xl px-6 py-8 md:py-14"
                >
                    <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
                        <Card className="rounded-[32px] border-black/5 px-8 py-8 shadow-sm">
                            <div
                                className="flex items-center gap-3 text-sm font-semibold tracking-[0.22em] uppercase"
                                style={{ color: theme.primary }}
                            >
                                <Building2 className="size-4" />
                                <span>
                                    {isTenant
                                        ? 'About The School'
                                        : 'About The Platform'}
                                </span>
                            </div>
                            <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                                {isTenant
                                    ? `A complete digital front door for ${profile.short_name}.`
                                    : 'Each domain can behave like its own school website.'}
                            </h2>
                            <p className="mt-4 text-base leading-7 text-muted-foreground">
                                {isTenant
                                    ? `${profile.name} presents academics, facilities, notices, and admissions in a format that feels like a real school homepage while still connecting directly to the management portal.`
                                    : 'The homepage now supports school-domain branding so different domains can show different names, colors, sections, contact details, and campus content from the same codebase.'}
                            </p>
                            <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
                                <ShieldCheck
                                    className="size-4"
                                    style={{ color: theme.primary }}
                                />
                                <span>
                                    {isTenant
                                        ? `Portal domain: ${profile.domain}`
                                        : `Current host: ${host}`}
                                </span>
                            </div>
                            {isTenant && profile.plan && (
                                <div
                                    className="mt-6 inline-flex w-fit rounded-full border px-4 py-2 text-sm font-medium"
                                    style={{
                                        backgroundColor: theme.accent,
                                        color: theme.ink,
                                    }}
                                >
                                    Active plan: {profile.plan}
                                </div>
                            )}
                        </Card>

                        <div className="grid gap-6 sm:grid-cols-2">
                            {highlights.map((item, index) => (
                                <Card
                                    key={item}
                                    className={cn(
                                        'rounded-[28px] px-6 py-6 shadow-sm',
                                        index === 0 && 'sm:col-span-2',
                                    )}
                                >
                                    <div className="flex items-start gap-4">
                                        <span
                                            className="inline-flex size-12 items-center justify-center rounded-2xl text-white"
                                            style={{
                                                background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                                            }}
                                        >
                                            {index === 0 ? (
                                                <Star className="size-5" />
                                            ) : index === 1 ? (
                                                <Trophy className="size-5" />
                                            ) : (
                                                <Megaphone className="size-5" />
                                            )}
                                        </span>
                                        <div>
                                            <div
                                                className="font-semibold"
                                                style={{ color: theme.ink }}
                                            >
                                                {isTenant
                                                    ? `School Highlight ${index + 1}`
                                                    : `Platform Benefit ${index + 1}`}
                                            </div>
                                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                                {item}
                                            </p>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    id="academics"
                    className="mx-auto max-w-7xl px-6 py-8 md:py-14"
                >
                    <div className="flex items-end justify-between gap-6">
                        <div>
                            <div
                                className="text-sm font-semibold tracking-[0.22em] uppercase"
                                style={{ color: theme.primary }}
                            >
                                Academic Journey
                            </div>
                            <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                                {isTenant
                                    ? 'Everything families expect from a school homepage.'
                                    : 'School-focused sections ready to reuse per tenant.'}
                            </h2>
                        </div>
                    </div>

                    <div className="mt-8 grid gap-6 md:grid-cols-3">
                        {programs.map((program) => (
                            <Card
                                key={program.title}
                                className="rounded-[30px] border-black/5 px-7 py-7 shadow-sm"
                            >
                                <div
                                    className="inline-flex size-12 items-center justify-center rounded-2xl text-white"
                                    style={{ backgroundColor: theme.primary }}
                                >
                                    <BookOpen className="size-5" />
                                </div>
                                <h3
                                    className="mt-5 text-xl font-semibold"
                                    style={{ color: theme.ink }}
                                >
                                    {program.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                    {program.description}
                                </p>
                            </Card>
                        ))}
                    </div>
                </section>

                <section
                    id="facilities"
                    className="mx-auto max-w-7xl px-6 py-8 md:py-14"
                >
                    <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr]">
                        <Card
                            className="rounded-[32px] px-8 py-8 shadow-sm"
                            style={{ backgroundColor: theme.surface }}
                        >
                            <div
                                className="text-sm font-semibold tracking-[0.22em] uppercase"
                                style={{ color: theme.primary }}
                            >
                                Campus & Support
                            </div>
                            <h2
                                className="mt-4 text-3xl font-semibold tracking-tight"
                                style={{ color: theme.ink }}
                            >
                                {isTenant
                                    ? 'Facilities that support daily learning and communication.'
                                    : 'Designed to feel like a school site, not a generic dashboard landing page.'}
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-foreground/75">
                                {isTenant
                                    ? 'Visitors can quickly understand what the school offers before moving into authenticated workflows for admin, staff, or office operations.'
                                    : 'This layout gives every school a public-facing identity layer while keeping the management system and tenant separation intact.'}
                            </p>
                        </Card>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {facilities.map((facility) => (
                                <Card
                                    key={facility}
                                    className="rounded-[28px] px-6 py-6 shadow-sm"
                                >
                                    <div className="flex items-start gap-4">
                                        <span
                                            className="mt-1 inline-flex size-10 items-center justify-center rounded-2xl text-white"
                                            style={{
                                                backgroundColor:
                                                    theme.secondary,
                                            }}
                                        >
                                            <ShieldCheck className="size-4" />
                                        </span>
                                        <p className="text-sm leading-6 text-foreground/80">
                                            {facility}
                                        </p>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    id="blog"
                    className="mx-auto max-w-7xl px-6 py-8 md:py-14"
                >
                    <div className="flex items-end justify-between gap-6">
                        <div>
                            <div
                                className="text-sm font-semibold tracking-[0.22em] uppercase"
                                style={{ color: theme.primary }}
                            >
                                Blog & Stories
                            </div>
                            <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                                {isTenant
                                    ? `Latest updates from ${profile.short_name}.`
                                    : 'Recent stories from the superadmin platform.'}
                            </h2>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
                                {isTenant
                                    ? 'Show families and visitors what is happening across the campus with timely posts, highlights, and academic updates.'
                                    : 'Published platform posts now appear directly on the main site so visitors can see announcements, product updates, and school website progress.'}
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 grid gap-6 md:grid-cols-3">
                        {blogPosts.map((post, index) => (
                            <Card
                                key={`${post.slug}-${index}`}
                                className="overflow-hidden rounded-[30px] border-black/5 p-0 shadow-sm"
                            >
                                <div
                                    className="h-48"
                                    style={{
                                        background: post.image
                                            ? `linear-gradient(180deg, rgba(12, 18, 36, 0.08), rgba(12, 18, 36, 0.34)), url(${post.image}) center/cover`
                                            : `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                                    }}
                                />
                                <div className="px-6 py-6">
                                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tracking-[0.16em] uppercase text-muted-foreground">
                                        <span
                                            className="rounded-full px-3 py-1"
                                            style={{
                                                backgroundColor: theme.accent,
                                                color: theme.ink,
                                            }}
                                        >
                                            {post.category}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <CalendarRange className="size-3.5" />
                                            {post.date}
                                        </span>
                                    </div>
                                    <h3
                                        className="mt-4 text-xl font-semibold leading-tight"
                                        style={{ color: theme.ink }}
                                    >
                                        {post.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                        {post.excerpt}
                                    </p>
                                    <div className="mt-5 flex items-center justify-between gap-4 text-sm">
                                        <span className="text-muted-foreground">
                                            {post.author}
                                        </span>
                                        <span
                                            className="font-medium"
                                            style={{ color: theme.primary }}
                                        >
                                            Latest post
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </section>

                <section
                    id={isTenant ? 'admissions' : 'platform'}
                    className="mx-auto max-w-7xl px-6 py-10 md:py-16"
                >
                    <Card className="overflow-hidden rounded-[36px] border-0 p-0 shadow-xl">
                        <div className="grid md:grid-cols-[1.1fr_0.9fr]">
                            <div
                                className="px-8 py-10 md:px-10 md:py-12"
                                style={{ backgroundColor: '#fff' }}
                            >
                                <div
                                    className="text-sm font-semibold tracking-[0.22em] uppercase"
                                    style={{ color: theme.primary }}
                                >
                                    {isTenant
                                        ? 'Admissions & Contact'
                                        : 'Ready For More Schools'}
                                </div>
                                <h2
                                    className="mt-4 text-3xl font-semibold tracking-tight"
                                    style={{ color: theme.ink }}
                                >
                                    {isTenant
                                        ? `Join ${profile.short_name} and stay connected from the first enquiry.`
                                        : 'Add more school domains and give each one its own homepage.'}
                                </h2>
                                <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
                                    {isTenant
                                        ? profile.admission_note
                                        : 'The same `home` route now presents different content depending on the active tenant host, which fits domains like `ggsssmandar.local` and `ggssmagriward.local`.'}
                                </p>

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="border-0 text-white"
                                        style={{
                                            background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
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
                                                : isTenant
                                                  ? 'Proceed to Portal Login'
                                                  : 'Open Admin Login'}
                                        </Link>
                                    </Button>
                                    {context === 'central' &&
                                        canRegister &&
                                        links.register &&
                                        !authenticated && (
                                            <Button
                                                asChild
                                                size="lg"
                                                variant="outline"
                                            >
                                                <Link href={links.register}>
                                                    Create Central Account
                                                </Link>
                                            </Button>
                                        )}
                                </div>
                            </div>

                            <div
                                className="px-8 py-10 text-white md:px-10 md:py-12"
                                style={{
                                    background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                                }}
                            >
                                <div className="text-sm font-semibold tracking-[0.22em] text-white/70 uppercase">
                                    {isTenant
                                        ? 'Reach The School'
                                        : 'Current Host'}
                                </div>
                                <div className="mt-6 space-y-5">
                                    <ContactRow label="Domain" value={host} />
                                    <ContactRow
                                        label="Phone"
                                        value={
                                            isTenant
                                                ? profile.phone
                                                : 'Configured by tenant'
                                        }
                                    />
                                    <ContactRow
                                        label="Email"
                                        value={
                                            isTenant
                                                ? profile.email
                                                : 'Available per school'
                                        }
                                    />
                                    <ContactRow
                                        label="Location"
                                        value={
                                            isTenant
                                                ? profile.location
                                                : 'Resolved from tenant domain'
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>
                </section>
            </main>

            <footer className="border-t border-black/5 bg-white/80">
                <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3">
                        <span
                            className="inline-flex size-9 items-center justify-center rounded-2xl text-white"
                            style={{
                                background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                            }}
                        >
                            <GraduationCap className="size-4" />
                        </span>
                        <span>{displayName}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        <span>
                            {isTenant ? profile.board : 'Tenant aware platform'}
                        </span>
                        <span>{host}</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function InfoChip({
    icon: Icon,
    label,
    value,
    theme,
}: {
    icon: typeof MapPin;
    label: string;
    value: string;
    theme: SchoolProfile['theme'];
}) {
    return (
        <div className="rounded-[24px] border bg-white px-4 py-4 shadow-sm">
            <div className="flex items-center gap-3">
                <span
                    className="inline-flex size-10 items-center justify-center rounded-2xl text-white"
                    style={{ backgroundColor: theme.primary }}
                >
                    <Icon className="size-4" />
                </span>
                <div>
                    <div className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                        {label}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-foreground">
                        {value}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ContactRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-3 text-sm">
            <span className="text-white/70">{label}</span>
            <span className="text-right font-medium text-white">{value}</span>
        </div>
    );
}
