import { BookText, ClipboardList, Globe2, LayoutDashboard, Users } from 'lucide-react';
import React from 'react';
import DashboardShell from '@/Components/DashboardShell';
import admin from '@/routes/admin';

const navLinks = [
    { href: admin.dashboard(), label: 'Dashboard', icon: LayoutDashboard },
    {
        href: '/admin/school-website-requests',
        label: 'Website Requests',
        icon: Globe2,
    },
    { href: admin.tenants.index(), label: 'Tenants', icon: Users },
    { href: '/admin/blogs', label: 'Blogs', icon: BookText },
    { href: admin.plans.index(), label: 'Plans', icon: ClipboardList },
];

type AdminLayoutProps = {
    children: React.ReactNode;
    title?: string;
};

export default function AdminLayout({
    children,
    title = 'Super Admin Dashboard',
}: AdminLayoutProps) {
    return (
        <DashboardShell
            title={title}
            subtitle="Track tenant growth, plan adoption, approvals, and platform momentum from one modern control room."
            panelLabel="Super Admin"
            navLinks={navLinks}
            accentClassName="bg-gradient-to-br from-sky-500 via-cyan-400 to-indigo-500"
        >
            {children}
        </DashboardShell>
    );
}
