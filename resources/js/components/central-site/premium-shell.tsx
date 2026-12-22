import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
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
                    <div className="ub-container py-16 md:py-20">
                        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#222222] pb-12 sm:flex-row sm:items-end">
                            <div>
                                <Link
                                    href="/"
                                    className="ub-wordmark text-[2rem]"
                                >
                                    <span>SchoolMS</span>
                                    <span
                                        className="ub-wordmark-dot !size-2.5"
                                        aria-hidden="true"
                                    />
                                </Link>
                                <div className="mt-4">
                                    <Link
                                        href="/contact"
                                        className="ub-underline-link ub-underline-link-light text-[15px]"
                                    >
                                        Visit Help &amp; Onboarding
                                    </Link>
                                </div>
                            </div>

                            <Link
                                href="/school-website-request"
                                className="ub-btn ub-btn-brand"
                            >
                                Request school website
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>

                        <div className="mt-12 grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-4">
                            {footerGroups.map((group) => (
                                <div key={group.title}>
                                    <h3 className="text-[14px] font-semibold text-white">
                                        {group.title}
                                    </h3>
                                    <ul className="mt-5 flex list-none flex-col gap-3.5 p-0">
                                        {group.links.map((item) => (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    className="ub-footer-link"
                                                >
                                                    {item.label}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                            <div>
                                <h3 className="text-[14px] font-semibold text-white">
                                    Architecture
                                </h3>
                                <ul className="mt-5 flex list-none flex-col gap-3.5 p-0 text-[14px] text-[#c8c8c8]">
                                    <li>Custom school domains</li>
                                    <li>Isolated tenant databases</li>
                                    <li>CBSE · ICSE · State Boards</li>
                                    <li>SSL-ready public sites</li>
                                </ul>
                            </div>
                        </div>

                        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#222222] pt-8 text-[12.5px] text-[#9a9a9a] sm:flex-row sm:items-center">
                            <div>
                                © {new Date().getFullYear()} SchoolMS Platform.
                            </div>
                            <div className="flex flex-wrap items-center gap-6">
                                <span>Multi-Tenant School SaaS</span>
                                <span>India</span>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}
