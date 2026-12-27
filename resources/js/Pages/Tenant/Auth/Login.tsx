import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    GraduationCap,
    LockKeyhole,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import React from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolWebsiteProps } from '@/types/school';

type ShowcaseSlide = {
    id: string;
    image: string;
    tag: string;
    quote: string;
    description: string;
    author: string;
    role: string;
};

type TenantLoginProps = {
    name?: string;
    school?: SchoolWebsiteProps['school'] | null;
    sections?: SchoolWebsiteProps['sections'] | null;
};

export default function TenantLogin(props: TenantLoginProps) {
    const theme = resolveTenantTheme(props.school?.theme?.key);
    const CustomLogin = theme.pages?.Login;

    if (CustomLogin) {
        return <CustomLogin {...props} />;
    }

    return <DefaultTenantLogin {...props} />;
}

function DefaultTenantLogin(props: TenantLoginProps) {
    const form = useForm({ email: '', password: '', remember: false });
    const { name } = usePage().props as { name?: string };
    const schoolName = props.school?.name || name || 'School Portal';
    const [activeIndex, setActiveIndex] = React.useState(0);

    const slides: ShowcaseSlide[] = [
        {
            id: 'campus-life',
            image: '/images/central-home/campus-hero.webp',
            tag: 'Unified Campus',
            quote: 'A smoother school portal helps every student and staff member get where they need to go faster.',
            description:
                'Attendance, exams, fees, and academics stay connected in one consistent experience.',
            author: 'School MS Team',
            role: 'Unified tenant experience',
        },
        {
            id: 'smart-class',
            image: '/images/central-home/campus-smart-class.webp',
            tag: 'Smart Learning',
            quote: 'Parents and students need a login experience that feels simple on mobile and effortless on desktop.',
            description:
                'Class lessons, practice papers, and attendance updates stay within reach everywhere.',
            author: 'Academic Operations',
            role: 'Student & parent access',
        },
        {
            id: 'digital-library',
            image: '/images/central-home/campus-library.webp',
            tag: 'Resource Hub',
            quote: 'When the sign-in flow is polished, teachers and office staff spend more time doing real work.',
            description:
                'Clean daily workflows across academics, timetables, and school administration.',
            author: 'Faculty Desk',
            role: 'Staff enablement',
        },
        {
            id: 'command-center',
            image: '/images/dashboard/admin-campus-art.jpg',
            tag: 'Live Analytics',
            quote: 'Real-time visibility into attendance, staffing, and fee collections from a single command center.',
            description:
                'Designed for modern schools that value clarity, speed, and reliability.',
            author: 'Leadership Suite',
            role: 'School administration',
        },
    ];

    React.useEffect(() => {
        const intervalId = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % slides.length);
        }, 5500);

        return () => window.clearInterval(intervalId);
    }, [slides.length]);

    const activeSlide = slides[activeIndex];
    const progressPercent = ((activeIndex + 1) / slides.length) * 100;

    return (
        <>
            <Head title={`${schoolName} — Login`} />

            <div className="dashboard-shell-root relative min-h-screen overflow-hidden bg-[#faf9f7] text-slate-900 dark:bg-[#09090b] dark:text-slate-100">
                {/* Animated Ambient Background Orbs & Grid */}
                <div
                    className="pointer-events-none fixed inset-0 opacity-45 dark:opacity-25"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)',
                        backgroundSize: '48px 48px',
                    }}
                    aria-hidden="true"
                />
                <div
                    className="login-orb-drift pointer-events-none fixed -top-28 -left-24 h-96 w-96 rounded-full bg-orange-400/20 blur-3xl dark:bg-orange-500/15"
                    aria-hidden="true"
                />
                <div
                    className="login-orb-drift-slow pointer-events-none fixed -right-24 -bottom-28 h-[28rem] w-[28rem] rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/15"
                    aria-hidden="true"
                />

                <div className="relative z-10 mx-auto flex min-h-screen max-w-[1640px] items-center justify-center p-3 sm:p-6 lg:p-8">
                    <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white/85 shadow-[0_32px_90px_-24px_rgba(15,23,42,0.16)] backdrop-blur-2xl xl:min-h-[760px] xl:grid-cols-[minmax(0,0.92fr)_minmax(480px,1.08fr)] dark:border-white/10 dark:bg-[#111115]/90 dark:shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)]">
                        {/* Left Panel: Glassmorphic Sign-In Form */}
                        <section className="relative flex flex-col justify-between px-5 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
                            {/* Top Brand Bar */}
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-900 shadow-2xs transition hover:border-orange-300 dark:border-white/10 dark:bg-white/5 dark:text-white"
                                >
                                    <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 via-rose-500 to-indigo-600 text-white shadow-xs">
                                        <GraduationCap className="size-3.5" />
                                    </span>
                                    <span className="dashboard-display max-w-[200px] truncate">
                                        {schoolName}
                                    </span>
                                </Link>

                                <span className="dashboard-mono inline-flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                                    <LockKeyhole className="size-3" />
                                    Secure Portal
                                </span>
                            </div>

                            {/* Form Container */}
                            <div className="mx-auto my-auto w-full max-w-md py-8">
                                <div className="space-y-2.5">
                                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] text-orange-600 uppercase dark:text-orange-400">
                                        <Sparkles className="size-3.5" />
                                        School Sign In
                                    </div>
                                    <h1 className="dashboard-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.2rem] dark:text-white">
                                        Welcome back
                                    </h1>
                                    <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">
                                        Sign in to{' '}
                                        <span className="font-medium text-slate-900 dark:text-slate-200">
                                            {schoolName}
                                        </span>{' '}
                                        with your student, staff, or admin
                                        credentials.
                                    </p>
                                </div>

                                <form
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        form.post('/login');
                                    }}
                                    className="mt-7 space-y-5"
                                >
                                    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                                        <div className="space-y-1.5">
                                            <Label
                                                htmlFor="email"
                                                className="text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                                            >
                                                Email Address
                                            </Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                name="email"
                                                required
                                                autoFocus
                                                autoComplete="email"
                                                value={form.data.email}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'email',
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="name@school.edu"
                                                className="h-11 rounded-xl border-slate-200 bg-white px-3.5 text-sm shadow-2xs transition focus-visible:border-orange-500 focus-visible:ring-orange-500/20 dark:border-white/10 dark:bg-[#0d0d11]"
                                            />
                                            <InputError
                                                message={form.errors.email}
                                                as="span"
                                                className="block text-xs"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label
                                                htmlFor="password"
                                                className="text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300"
                                            >
                                                Password
                                            </Label>
                                            <PasswordInput
                                                id="password"
                                                name="password"
                                                required
                                                autoComplete="current-password"
                                                value={form.data.password}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'password',
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="Enter your password"
                                                className="h-11 rounded-xl border-slate-200 bg-white px-3.5 text-sm shadow-2xs transition focus-visible:border-orange-500 focus-visible:ring-orange-500/20 dark:border-white/10 dark:bg-[#0d0d11]"
                                            />
                                            <InputError
                                                message={form.errors.password}
                                                as="span"
                                                className="block text-xs"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between gap-4 pt-1">
                                            <div className="flex items-center gap-2.5">
                                                <Checkbox
                                                    id="remember"
                                                    name="remember"
                                                    checked={form.data.remember}
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        form.setData(
                                                            'remember',
                                                            checked === true,
                                                        )
                                                    }
                                                />
                                                <Label
                                                    htmlFor="remember"
                                                    className="cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-400"
                                                >
                                                    Remember me
                                                </Label>
                                            </div>

                                            <Link
                                                href="/"
                                                className="text-xs font-semibold text-slate-700 transition hover:text-orange-600 dark:text-slate-300 dark:hover:text-orange-400"
                                            >
                                                Back to site
                                            </Link>
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="h-12 w-full rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-indigo-600 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
                                        disabled={form.processing}
                                    >
                                        {form.processing && <Spinner />}
                                        Sign In to Workspace
                                    </Button>
                                </form>

                                {/* Mobile/Tablet Compact Campus Banner */}
                                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 xl:hidden dark:border-white/10">
                                    <div className="relative h-28">
                                        <img
                                            src={activeSlide.image}
                                            alt={activeSlide.tag}
                                            className="login-ken-burns h-full w-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
                                        <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between text-white">
                                            <span className="text-xs font-semibold">
                                                {activeSlide.tag}
                                            </span>
                                            <span className="dashboard-mono text-[11px] text-amber-300">
                                                {schoolName}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer Pills */}
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                {[
                                    'Student Access',
                                    'Staff Workspace',
                                    'Admin Console',
                                ].map((badge) => (
                                    <span
                                        key={badge}
                                        className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 dark:border-white/10 dark:bg-white/5"
                                    >
                                        {badge}
                                    </span>
                                ))}
                            </div>
                        </section>

                        {/* Right Panel: Animated Campus Imagery & Glassmorphic Showcase */}
                        <aside className="relative hidden overflow-hidden bg-slate-950 text-white xl:block">
                            {/* Crossfading Ken Burns Background Images */}
                            {slides.map((slide, index) => (
                                <img
                                    key={slide.id}
                                    src={slide.image}
                                    alt={slide.tag}
                                    className={`login-ken-burns absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                                        index === activeIndex
                                            ? 'opacity-65'
                                            : 'opacity-0'
                                    }`}
                                />
                            ))}

                            {/* Sunrise + Obsidian Gradient Scrim */}
                            <div
                                className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.38),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.38),transparent_50%),linear-gradient(180deg,rgba(9,9,11,0.55)_0%,rgba(9,9,11,0.82)_100%)]"
                                aria-hidden="true"
                            />

                            {/* Floating Animated Glow Orbs */}
                            <div
                                className="login-orb-drift pointer-events-none absolute top-24 left-12 h-56 w-56 rounded-full bg-orange-500/25 blur-3xl"
                                aria-hidden="true"
                            />
                            <div
                                className="login-orb-drift-slow pointer-events-none absolute right-10 bottom-20 h-64 w-64 rounded-full bg-indigo-500/25 blur-3xl"
                                aria-hidden="true"
                            />

                            {/* Foreground Content */}
                            <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-12">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-white/90 uppercase backdrop-blur-md">
                                        <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
                                        {activeSlide.tag}
                                    </span>
                                    <span className="dashboard-mono inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur-md">
                                        <Sparkles className="size-3" />
                                        SSL + Isolated DB
                                    </span>
                                </div>

                                <div className="my-auto py-8">
                                    <div className="rounded-3xl border border-white/15 bg-black/40 p-8 shadow-2xl backdrop-blur-xl">
                                        <div className="mb-5 flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-amber-300 uppercase">
                                                <ShieldCheck className="size-4" />
                                                Verified Campus Platform
                                            </div>
                                            <span className="dashboard-mono text-xs font-semibold text-white/70">
                                                {String(
                                                    activeIndex + 1,
                                                ).padStart(2, '0')}{' '}
                                                /{' '}
                                                {String(slides.length).padStart(
                                                    2,
                                                    '0',
                                                )}
                                            </span>
                                        </div>

                                        <blockquote className="dashboard-display text-2xl leading-[1.35] font-semibold tracking-tight text-white">
                                            “{activeSlide.quote}”
                                        </blockquote>
                                        <p className="mt-4 text-sm leading-relaxed text-white/75">
                                            {activeSlide.description}
                                        </p>

                                        <div className="mt-7 flex items-center justify-between gap-6 border-t border-white/10 pt-5">
                                            <div>
                                                <p className="dashboard-display text-sm font-semibold text-white">
                                                    {activeSlide.author}
                                                </p>
                                                <p className="mt-0.5 text-xs text-white/65">
                                                    {activeSlide.role}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveIndex(
                                                            (current) =>
                                                                (current -
                                                                    1 +
                                                                    slides.length) %
                                                                slides.length,
                                                        )
                                                    }
                                                    aria-label="Previous slide"
                                                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                                                >
                                                    <ArrowLeft className="size-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveIndex(
                                                            (current) =>
                                                                (current + 1) %
                                                                slides.length,
                                                        )
                                                    }
                                                    aria-label="Next slide"
                                                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                                                >
                                                    <ArrowRight className="size-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-orange-400 via-rose-400 to-indigo-400 transition-all duration-500"
                                            style={{
                                                width: `${progressPercent}%`,
                                            }}
                                        />
                                    </div>
                                    <div className="flex gap-1.5">
                                        {slides.map((slide, index) => (
                                            <button
                                                key={slide.id}
                                                type="button"
                                                aria-label={`Show slide ${index + 1}`}
                                                onClick={() =>
                                                    setActiveIndex(index)
                                                }
                                                className={`h-2 rounded-full transition-all ${
                                                    index === activeIndex
                                                        ? 'w-6 bg-white'
                                                        : 'w-2 bg-white/35 hover:bg-white/65'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </>
    );
}
