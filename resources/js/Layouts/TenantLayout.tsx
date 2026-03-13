import { Link } from '@inertiajs/react';
import clsx from 'clsx';
import React from 'react';

const navLinks = [
    { href: route('tenant.dashboard'), label: 'Dashboard' },
    { href: route('tenant.students.index'), label: 'Students' },
    { href: route('tenant.teachers.index'), label: 'Teachers' },
    { href: route('tenant.classes.index'), label: 'Classes' },
    { href: route('tenant.subjects.index'), label: 'Subjects' },
    { href: route('tenant.attendance.index'), label: 'Attendance' },
    { href: route('tenant.fees.index'), label: 'Fees' },
    { href: route('tenant.exams.index'), label: 'Exams' },
];

type TenantLayoutProps = {
    children: React.ReactNode;
    title?: string;
};

export default function TenantLayout({ children, title = 'School Admin' }: TenantLayoutProps) {
    const currentPath = typeof window === 'undefined' ? '/' : window.location.pathname;
    const host = typeof window === 'undefined' ? 'tenant' : window.location.host;
    const origin = typeof window === 'undefined' ? '' : window.location.origin;

    return (
        <div className="d-flex flex-column min-vh-100 bg-secondary bg-opacity-10">
            <header className="bg-white border-bottom py-3">
                <div className="container-fluid d-flex align-items-center justify-content-between">
                    <div>
                        <h5 className="mb-0">{title}</h5>
                        <small className="text-muted">{host}</small>
                    </div>
                    <form method="POST" action={route('tenant.logout')}>
                        <button className="btn btn-outline-danger btn-sm" type="submit">
                            Logout
                        </button>
                    </form>
                </div>
            </header>

            <div className="d-flex flex-grow-1">
                <nav className="bg-white border-end" style={{ width: 240 }}>
                    <div className="p-3 border-bottom">
                        <strong className="text-muted">School Panel</strong>
                    </div>
                    <div className="nav flex-column">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={clsx('nav-link px-3 py-2', {
                                    'text-primary fw-semibold bg-primary bg-opacity-10': currentPath.startsWith(
                                        new URL(link.href, origin || 'http://localhost').pathname,
                                    ),
                                })}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </nav>

                <main className="flex-grow-1 p-4">{children}</main>
            </div>
        </div>
    );
}
