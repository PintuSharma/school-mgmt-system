import { Head, Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Mail,
    MapPin,
    ShieldCheck,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import '../../../css/custom/superadmin-frontend.css';
import CentralNavbar from './central-navbar';
import { footerGroups } from './site-content';
import VidhyaleLogoMark from './vidhyale-logo';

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

                    <div className="ub-container relative z-10 py-9 md:py-14">
                        {/* Main Footer Columns */}
                        <div className="grid gap-7 lg:grid-cols-[1.25fr_repeat(3,minmax(0,0.62fr))_0.9fr] lg:gap-10">
                            <div>
                                <Link href="/" className="ub-brand-lockup">
                                    <span
                                        className="ub-brand-mark"
                                        aria-hidden="true"
                                    >
                                        <VidhyaleLogoMark className="size-5" />
                                    </span>
                                    <span className="flex min-w-0 flex-col">
                                        <span className="ub-brand-eyebrow">
                                            vidhyale.in
                                        </span>
                                        <span className="ub-brand-name">
                                            Vidhyale
                                        </span>
                                    </span>
                                </Link>

                                <p className="mt-3.5 max-w-xs text-[13.5px] leading-relaxed text-[#b4b0c2] md:mt-5 md:text-[14px]">
                                    Multi-tenant websites and campus operations
                                    software crafted for Indian schools and
                                    education trusts.
                                </p>

                                <div className="mt-4 flex flex-wrap gap-1.5 md:mt-5 md:gap-2">
                                    {['CBSE', 'ICSE', 'RBSE', 'SSL Ready'].map(
                                        (tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-[#d6d1e3] md:px-3 md:py-1"
                                            >
                                                {tag}
                                            </span>
                                        ),
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:contents">
                                {footerGroups.map((group) => (
                                    <div key={group.title}>
                                        <h3 className="font-[DM_Sans] text-[11.5px] font-bold tracking-[0.14em] text-[#9b96aa] uppercase">
                                            {group.title}
                                        </h3>
                                        <ul className="mt-3 flex list-none flex-col gap-2 p-0 md:mt-4 md:gap-3">
                                            {group.links.map((item) => (
                                                <li key={item.href}>
                                                    <Link
                                                        href={item.href}
                                                        className="ub-footer-link"
                                                    >
                                                        <span>
                                                            {item.label}
                                                        </span>
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>

                            <div className="ub-footer-support-card">
                                <div className="flex items-center gap-2 text-[12px] font-bold tracking-[0.08em] text-[#d7a6ff] uppercase">
                                    <ShieldCheck className="size-4" />
                                    Onboarding Desk
                                </div>
                                <div className="mt-2.5 flex flex-col gap-2 text-[13px] text-[#c4c0d1] md:mt-3 md:gap-2.5">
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
                                    className="mt-3.5 inline-flex items-center gap-1 text-[13px] font-semibold text-white transition hover:text-[#d7a6ff] md:mt-4"
                                >
                                    Contact support
                                    <ArrowUpRight className="size-3.5" />
                                </Link>
                            </div>
                        </div>

                        {/* Bottom Legal / Status Bar */}
                        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 text-[12px] text-[#9b96aa] sm:flex-row sm:items-center md:mt-12 md:pt-7 md:text-[12.5px]">
                            <div className="flex flex-wrap items-center gap-4">
                                <span>
                                    © {new Date().getFullYear()} Vidhyale
                                    (vidhyale.in).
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
