import {
    BookText,
    BookOpenCheck,
    ClipboardList,
    CreditCard,
    FilePlus2,
    Globe2,
    LayoutDashboard,
    LineChart,
    MessageSquare,
    Megaphone,
    MonitorSmartphone,
    Palette,
    Settings2,
    Star,
    Tags,
    Users,
    ScrollText,
} from 'lucide-react';
import React from 'react';
import '../../css/custom/superadmin-backend.css';
import DashboardShell from '@/Components/DashboardShell';
import admin from '@/routes/admin';

const navLinks = [
    {
        href: admin.dashboard(),
        label: 'Dashboard',
        icon: LayoutDashboard,
        exact: true,
        permissions: ['admin.dashboard.view'],
    },
    {
        href: '/admin/school-website-requests',
        label: 'Website Requests',
        icon: Globe2,
        roles: ['super-admin'],
        permissions: ['admin.school-website-requests.manage'],
    },
    {
        href: admin.tenants.index(),
        label: 'Tenants',
        icon: Users,
        permissions: ['admin.tenants.view'],
    },
    {
        href: '/admin/announcements',
        label: 'Broadcasts',
        icon: Megaphone,
        permissions: ['admin.announcements.manage'],
    },
    {
        href: '/admin/e-content',
        label: 'E-Content',
        icon: BookOpenCheck,
        permissions: ['admin.e-content.manage'],
    },
    {
        href: '/admin/communication-settings',
        label: 'Comm Settings',
        icon: Settings2,
        permissions: ['admin.communication-settings.manage'],
    },
    {
        href: '/admin/blogs',
        label: 'Blogs',
        icon: BookText,
        permissions: ['admin.blogs.manage'],
        children: [
            {
                href: '/admin/blogs',
                label: 'Blog Posts',
                icon: BookText,
                permissions: ['admin.blogs.manage'],
                exact: true,
            },
            {
                href: '/admin/blogs/categories',
                label: 'Categories',
                icon: Palette,
                permissions: ['admin.blogs.manage'],
            },
            {
                href: '/admin/blogs/tags',
                label: 'Tags',
                icon: Star,
                permissions: ['admin.blogs.manage'],
            },
            {
                href: '/admin/blogs/create',
                label: 'Create Post',
                icon: FilePlus2,
                permissions: ['admin.blogs.manage'],
            },
        ],
    },
    {
        href: '/admin/testimonials',
        label: 'Testimonials',
        icon: Star,
        permissions: ['admin.testimonials.manage'],
    },
    {
        href: '/admin/developer-editor',
        label: 'Developer Editor',
        icon: MonitorSmartphone,
        permissions: ['admin.developer-editor.manage'],
    },
    {
        href: admin.features.index(),
        label: 'Features',
        icon: Tags,
        permissions: ['admin.features.manage'],
    },
    {
        href: admin.plans.index(),
        label: 'Plans',
        icon: ClipboardList,
        permissions: ['admin.plans.manage'],
    },
    {
        href: '/admin/payments',
        label: 'Payments',
        icon: CreditCard,
        permissions: ['admin.payments.view'],
        children: [
            {
                href: '/admin/payments',
                label: 'Overview',
                icon: CreditCard,
                permissions: ['admin.payments.view'],
                exact: true,
            },
            {
                href: '/admin/payments/transactions',
                label: 'Transactions',
                icon: ClipboardList,
                permissions: ['admin.payments.view'],
            },
        ],
    },
    {
        href: '/admin/previous-year-papers',
        label: 'Previous Papers',
        icon: ScrollText,
        permissions: ['admin.previous-year-papers.manage'],
    },
    {
        href: '/admin/reports',
        label: 'Reports',
        icon: LineChart,
        permissions: ['admin.reports.view'],
    },
    {
        href: '/admin/chat',
        label: 'School Chat',
        icon: MessageSquare,
        permissions: ['admin.chat.view'],
    },
];

type AdminLayoutProps = {
    children: React.ReactNode;
    title?: string;
    showHeaderBanner?: boolean;
};

export default function AdminLayout({
    children,
    title = 'Super Admin Dashboard',
    showHeaderBanner = true,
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
            showHeaderBanner={showHeaderBanner}
        >
            {children}
        </DashboardShell>
    );
}
