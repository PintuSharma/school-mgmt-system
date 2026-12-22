import { Head, Link } from '@inertiajs/react';
import { ArrowRight, GraduationCap, Orbit, Sparkles } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import '../../../css/custom/superadmin-frontend.css';
import CentralNavbar from './central-navbar';
import { footerGroups } from './site-content';

type SiteLayoutProps = PropsWithChildren<{
    title: string;
    description: string;
    currentPath: string;
    eyebrow?: string;
    hero?: ReactNode;
}>;

export default function SiteLayout({
    title,
    description,
    currentPath,
    eyebrow = 'School MS Platform',
    hero,
    children,
}: SiteLayoutProps) {
    return (
        <div className="central-site-shell min-h-screen text-slate-950">
            <Head title={title} />

            <div className="central-site-orb central-site-orb-a" />
            <div className="central-site-orb central-site-orb-b" />
            <div className="central-site-grid" />

            <CentralNavbar currentPath={currentPath} />

            <main className="relative z-10">
                <section className="mx-auto w-full max-w-[1380px] px-5 pt-10 pb-6 sm:px-8 md:pt-16 md:pb-10 lg:px-10 xl:px-12">
                    <div className="central-fade-up">
                        <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-orange-200/70 bg-white/80 px-3 py-2 text-[11px] font-semibold tracking-[0.18em] text-orange-600 uppercase shadow-[0_10px_30px_rgba(249,115,22,0.12)] backdrop-blur sm:px-4 sm:text-xs sm:tracking-[0.28em]">
                            <Sparkles className="size-3.5" />
                            <span className="truncate">{eyebrow}</span>
                        </div>
                        <div className="mt-6 grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
                            <div>
                                <h1 className="max-w-4xl font-[Sora] text-[2.15rem] leading-tight font-semibold tracking-tight text-slate-950 sm:text-4xl md:text-6xl">
                                    {title}
                                </h1>
                                <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base md:text-lg md:leading-8">
                                    {description}
                                </p>
                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="w-full rounded-full border-0 bg-slate-950 text-white shadow-[0_18px_40px_rgba(15,23,42,0.18)] sm:w-auto"
                                    >
                                        <Link href="/school-website-request">
                                            Request Website
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="outline"
                                        className="w-full rounded-full border-slate-300 bg-white/75 sm:w-auto"
                                    >
                                        <Link href="/admin/login">
                                            Open Admin Login
                                        </Link>
                                    </Button>
                                </div>
                            </div>

                            <div className="central-fade-up central-fade-up-delay-1">
                                {hero ?? (
                                    <div className="central-hero-card">
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div>
                                                <div className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase sm:text-sm sm:tracking-[0.24em]">
                                                    Central Experience
                                                </div>
                                                <div className="mt-3 font-[Sora] text-xl font-semibold text-slate-950 sm:text-2xl">
                                                    Modern, animated, and ready
                                                    to grow.
                                                </div>
                                            </div>
                                            <span className="rounded-full border border-orange-200 bg-orange-50 p-3 text-orange-600">
                                                <Orbit className="size-5" />
                                            </span>
                                        </div>
                                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                            <div className="rounded-[24px] bg-slate-950 px-5 py-5 text-white">
                                                <div className="text-xs tracking-[0.24em] text-white/60 uppercase">
                                                    Motion
                                                </div>
                                                <div className="mt-3 text-lg font-semibold">
                                                    Gradient orbs, glass
                                                    surfaces, and soft reveal
                                                    animations
                                                </div>
                                            </div>
                                            <div className="rounded-[24px] bg-[linear-gradient(145deg,#eff6ff_0%,#fff7ed_100%)] px-5 py-5 text-slate-900">
                                                <div className="text-xs tracking-[0.24em] text-slate-500 uppercase">
                                                    Structure
                                                </div>
                                                <div className="mt-3 text-lg font-semibold">
                                                    Dedicated pages for every
                                                    top-level menu
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {children}
            </main>

            <footer className="relative z-10 border-t border-white/60 bg-white/70 backdrop-blur-xl">
                <div className="mx-auto grid w-full max-w-[1380px] gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 xl:px-12">
                    <div>
                        <div className="flex items-center gap-3">
                            <span className="central-site-logo">
                                <GraduationCap className="size-5" />
                            </span>
                            <div>
                                <div className="font-[Sora] text-lg font-semibold text-slate-950">
                                    School MS Platform
                                </div>
                                <div className="text-sm text-slate-500">
                                    Multi-school superadmin frontend and rollout
                                    layer
                                </div>
                            </div>
                        </div>
                        <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600">
                            A cleaner central frontend gives schools and
                            partners a stronger first impression while keeping
                            the real operational power inside the platform.
                        </p>
                        <div className="mt-6">
                            <Button
                                asChild
                                className="w-full rounded-full bg-slate-950 text-white sm:w-auto"
                            >
                                <Link href="/school-website-request">
                                    Start a School Website Request
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-3">
                        {footerGroups.map((group) => (
                            <div key={group.title}>
                                <div className="font-[Sora] text-sm font-semibold tracking-[0.24em] text-slate-500 uppercase">
                                    {group.title}
                                </div>
                                <div className="mt-4 flex flex-col gap-3">
                                    {group.links.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className="text-sm text-slate-600 transition hover:text-slate-950"
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}
