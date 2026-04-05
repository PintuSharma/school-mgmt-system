import {
    BookText,
    ClipboardList,
    CreditCard,
    Globe2,
    LayoutDashboard,
    Megaphone,
    Settings2,
    Tags,
    Users,
} from 'lucide-react';
import React from 'react';
import DashboardShell from '@/Components/DashboardShell';
import admin from '@/routes/admin';

const navLinks = [
    {
        href: admin.dashboard(),
        label: 'Dashboard',
        icon: LayoutDashboard,
        exact: true,
    },
    {
        href: '/admin/school-website-requests',
        label: 'Website Requests',
        icon: Globe2,
    },
    { href: admin.tenants.index(), label: 'Tenants', icon: Users },
    { href: '/admin/announcements', label: 'Broadcasts', icon: Megaphone },
    {
        href: '/admin/communication-settings',
        label: 'Comm Settings',
        icon: Settings2,
    },
    { href: '/admin/blogs', label: 'Blogs', icon: BookText },
    { href: admin.features.index(), label: 'Features', icon: Tags },
    { href: admin.plans.index(), label: 'Plans', icon: ClipboardList },
    { href: '/admin/payments', label: 'Payments', icon: CreditCard },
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
            subtitle="Track tenant growth, approvals, subscription health, and launch momentum from a polished super admin command center."
            panelLabel="Super Admin"
            navLinks={navLinks}
            accentClassName="bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-500"
            activeItemClassName="bg-[linear-gradient(135deg,rgba(109,40,217,0.18),rgba(79,70,229,0.24))]"
            activeItemIconClassName="bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-500"
        >
            {children}
        </DashboardShell>
    );
}
