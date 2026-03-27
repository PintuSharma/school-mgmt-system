import {
    BookOpenCheck,
    BookText,
    CalendarCheck2,
    CreditCard,
    GraduationCap,
    LayoutDashboard,
    Settings2,
    Users,
} from 'lucide-react';
import React from 'react';
import DashboardShell from '@/Components/DashboardShell';

const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/website-settings', label: 'Website Settings', icon: Settings2 },
    { href: '/blogs/manage', label: 'Blogs', icon: BookText },
    { href: '/students', label: 'Students', icon: GraduationCap },
    { href: '/teachers', label: 'Teachers', icon: Users },
    { href: '/classes', label: 'Classes', icon: BookOpenCheck },
    { href: '/attendance', label: 'Attendance', icon: CalendarCheck2 },
    { href: '/fees', label: 'Fees', icon: CreditCard },
];

type TenantLayoutProps = {
    children: React.ReactNode;
    title?: string;
};

export default function TenantLayout({
    children,
    title = 'School Admin Dashboard',
}: TenantLayoutProps) {
    return (
        <DashboardShell
            title={title}
            subtitle="Keep admissions, teaching, attendance, and fee collection aligned with a cleaner school operations cockpit."
            panelLabel="School Admin"
            navLinks={navLinks}
            accentClassName="bg-gradient-to-br from-emerald-500 via-teal-400 to-cyan-500"
        >
            {children}
        </DashboardShell>
    );
}
