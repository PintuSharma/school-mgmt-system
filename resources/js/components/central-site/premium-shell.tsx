import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    GraduationCap,
    Mail,
    MapPin,
    ShieldCheck,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import '../../../css/custom/superadmin-frontend.css';
import CentralNavbar from './central-navbar';
import { footerGroups } from './site-content';

type PremiumShellProps = PropsWithChildren<{
    title: string;
    description: string;
    currentPath: string;
}>;

export default function PremiumShell({
    title,
    description,
    currentPath,
    children,
}: PremiumShellProps) {
    return (
        <div className="ub-backdrop">
            <div className="ub-shell">
                <Head title={title}>
                    <meta name="description" content={description} />
                </Head>

                <CentralNavbar currentPath={currentPath} />

                <main>{children}</main>

                <footer className="ub-footer">
                    <div className="ub-footer-aurora" aria-hidden="true" />

                    <div className="ub-container relative z-10 py-14 md:py-16">
                        {/* Spotlight CTA Banner */}
                        <div className="ub-footer-spotlight">
                            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                                <div className="max-w-2xl">
                                    <span className="ub-footer-chip">
                                        <span
                                            className="ub-stat-badge-dot"
                                            aria-hidden="true"
                                        />
                                        Go live in 3–5 business days
                                    </span>
                                    <h2 className="mt-4 font-[DM_Sans] text-[clamp(1.65rem,2.6vw,2.35rem)] leading-[1.08] font-bold tracking-[-0.035em] text-white">
                                        Ready to give your school its own modern
                                        website?
                                    </h2>
                                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#c9c4d6]">
                                        Custom domain, SSL, admissions forms,
                                        digital notices, and an isolated
                                        database set up end-to-end by our team.
                                    </p>
                                </div>

                                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                                    <Link
                                        id="footer-request-cta"
                                        href="/school-website-request"
                                        className="ub-btn ub-btn-brand !rounded-full px-6"
                                    >
                                        Request Website
                                        <ArrowRight className="size-4" />
                                    </Link>
                                    <Link
                                        id="footer-login-cta"
                                        href="/admin/login"
                                        className="ub-btn ub-btn-white !rounded-full px-6"
                                    >
                                        Admin Login
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* Main Footer Columns */}
                        <div className="mt-14 grid gap-10 lg:grid-cols-[1.25fr_repeat(3,minmax(0,0.62fr))_0.9fr]">
                            <div>
                                <Link href="/" className="ub-brand-lockup">
                                    <span
                                        className="ub-brand-mark"
                                        aria-hidden="true"
                                    >
                                        <GraduationCap className="size-5 stroke-[2.2]" />
                                    </span>
                                    <span className="flex min-w-0 flex-col">
                                        <span className="ub-brand-eyebrow">
                                            School MS
                                        </span>
                                        <span className="ub-brand-name">
                                            School Platform
                                        </span>
                                    </span>
                                </Link>

                                <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-[#b4b0c2]">
                                    Multi-tenant websites and campus operations
                                    software crafted for Indian schools and
                                    education trusts.
                                </p>

                                <div className="mt-5 flex flex-wrap gap-2">
                                    {['CBSE', 'ICSE', 'RBSE', 'SSL Ready'].map(
                                        (tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold tracking-[0.04em] text-[#d6d1e3]"
                                            >
                                                {tag}
                                            </span>
                                        ),
                                    )}
                                </div>
                            </div>

                            {footerGroups.map((group) => (
                                <div key={group.title}>
                                    <h3 className="font-[DM_Sans] text-[12px] font-bold tracking-[0.14em] text-[#9b96aa] uppercase">
                                        {group.title}
                                    </h3>
                                    <ul className="mt-4 flex list-none flex-col gap-3 p-0">
                                        {group.links.map((item) => (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    className="ub-footer-link"
                                                >
                                                    <span>{item.label}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}

                            <div className="ub-footer-support-card">
                                <div className="flex items-center gap-2 text-[12px] font-bold tracking-[0.08em] text-[#d7a6ff] uppercase">
                                    <ShieldCheck className="size-4" />
                                    Onboarding Desk
                                </div>
                                <div className="mt-3 flex flex-col gap-2.5 text-[13px] text-[#c4c0d1]">
                                    <div className="flex items-start gap-2">
                                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#9b96aa]" />
                                        <span>Rajasthan, India</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <Mail className="mt-0.5 size-3.5 shrink-0 text-[#9b96aa]" />
                                        <span>
                                            Guided domain &amp; DNS setup
                                        </span>
                                    </div>
                                </div>
                                <Link
                                    href="/contact"
                                    className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-white transition hover:text-[#d7a6ff]"
                                >
                                    Contact support
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                            </div>
                        </div>

                        {/* Bottom Legal / Status Bar */}
                        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-[12.5px] text-[#9b96aa] sm:flex-row sm:items-center">
                            <div className="flex flex-wrap items-center gap-4">
                                <span>
                                    © {new Date().getFullYear()} SchoolMS
                                    Platform.
                                </span>
                                <span className="hidden text-white/20 sm:inline">
                                    |
                                </span>
                                <span className="inline-flex items-center gap-2 text-[#c8c4d4]">
                                    <span
                                        className="ub-stat-badge-dot"
                                        aria-hidden="true"
                                    />
                                    All systems operational
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-5">
                                <span>Isolated tenant databases</span>
                                <span>Built for Indian schools</span>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}
