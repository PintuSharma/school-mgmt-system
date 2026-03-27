import { Link, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import React from 'react';

const navLinks = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/website-settings', label: 'Website Settings' },
    { href: '/students', label: 'Students' },
    { href: '/teachers', label: 'Teachers' },
    { href: '/classes', label: 'Classes' },
    { href: '/subjects', label: 'Subjects' },
    { href: '/attendance', label: 'Attendance' },
    { href: '/fees', label: 'Fees' },
    { href: '/exams', label: 'Exams' },
];

type TenantLayoutProps = {
    children: React.ReactNode;
    title?: string;
};

type FlashProps = {
    flash?: {
        success?: string;
        error?: string;
    };
};

export default function TenantLayout({
    children,
    title = 'School Admin',
}: TenantLayoutProps) {
    const currentPath =
        typeof window === 'undefined' ? '/' : window.location.pathname;
    const host =
        typeof window === 'undefined' ? 'tenant' : window.location.host;
    const origin = typeof window === 'undefined' ? '' : window.location.origin;
    const { flash } = usePage<FlashProps>().props;

    return (
        <div className="d-flex flex-column min-vh-100 bg-opacity-10 bg-secondary">
            <header className="border-bottom bg-white py-3">
                <div className="container-fluid d-flex align-items-center justify-content-between">
                    <div>
                        <h5 className="mb-0">{title}</h5>
                        <small className="text-muted">{host}</small>
                    </div>
                    <form method="POST" action="/logout">
                        <button
                            className="btn btn-outline-danger btn-sm"
                            type="submit"
                        >
                            Logout
                        </button>
                    </form>
                </div>
            </header>

            <div className="d-flex flex-grow-1">
                <nav className="border-end bg-white" style={{ width: 240 }}>
                    <div className="border-bottom p-3">
                        <strong className="text-muted">School Panel</strong>
                    </div>
                    <div className="nav flex-column">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={clsx('nav-link px-3 py-2', {
                                    'fw-semibold bg-opacity-10 bg-primary text-primary':
                                        currentPath.startsWith(
                                            new URL(
                                                link.href,
                                                origin || 'http://localhost',
                                            ).pathname,
                                        ),
                                })}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </nav>

                <main className="flex-grow-1 p-4">
                    {flash?.success && (
                        <div className="alert alert-success">
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="alert alert-danger">{flash.error}</div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
