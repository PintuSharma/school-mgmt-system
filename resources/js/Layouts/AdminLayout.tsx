import { Link, usePage } from '@inertiajs/react';
import clsx from 'clsx';
import React from 'react';
import { toUrl } from '@/lib/utils';
import { logout } from '@/routes';
import admin from '@/routes/admin';

const navLinks = [
    { href: admin.dashboard(), label: 'Dashboard' },
    { href: '/admin/school-website-requests', label: 'Website Requests' },
    { href: admin.tenants.index(), label: 'Tenants' },
    { href: admin.plans.index(), label: 'Plans' },
];

type FlashProps = {
    flash?: {
        success?: string;
        error?: string;
    };
};

type AdminLayoutProps = {
    children: React.ReactNode;
    title?: string;
};

export default function AdminLayout({
    children,
    title = 'Super Admin Panel',
}: AdminLayoutProps) {
    const currentPath =
        typeof window === 'undefined' ? '/' : window.location.pathname;
    const { flash } = usePage<FlashProps>().props;

    return (
        <div className="d-flex bg-light" style={{ minHeight: '100vh' }}>
            <aside className="border-end bg-white" style={{ width: 280 }}>
                <div className="p-4">
                    <Link
                        href="/admin"
                        className="text-decoration-none text-dark fs-4 fw-bold"
                    >
                        School SaaS
                    </Link>
                    <p className="mb-0 text-muted">Multi-tenant dashboard</p>
                </div>
                <nav className="nav flex-column px-3">
                    {navLinks.map((link) => (
                        <Link
                            key={toUrl(link.href)}
                            href={link.href}
                            className={clsx('nav-link rounded-3 px-3 py-2', {
                                'fw-bold border-start border-3 border-primary text-primary':
                                    currentPath.startsWith(
                                        new URL(
                                            toUrl(link.href),
                                            window.location.origin,
                                        ).pathname,
                                    ),
                            })}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>
            </aside>

            <main className="flex-grow-1">
                <header className="navbar navbar-light border-bottom bg-white px-4">
                    <div className="container-fluid">
                        <span className="fs-5 fw-semibold">{title}</span>
                        <div>
                            <form method="POST" action={logout().url}>
                                <button
                                    type="submit"
                                    className="btn btn-outline-secondary btn-sm"
                                >
                                    Logout
                                </button>
                            </form>
                        </div>
                    </div>
                </header>

                <div className="container-fluid p-4">
                    {flash?.success && (
                        <div className="alert alert-success">
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="alert alert-danger">{flash.error}</div>
                    )}
                    {children}
                </div>
            </main>
        </div>
    );
}
