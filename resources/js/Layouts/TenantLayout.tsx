import {
    BookOpenCheck,
    BookText,
    BriefcaseBusiness,
    CalendarCheck2,
    CreditCard,
    GraduationCap,
    LayoutDashboard,
    MonitorPlay,
    Settings2,
} from 'lucide-react';
import React from 'react';
import DashboardShell from '@/Components/DashboardShell';

const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/website-settings', label: 'Website Settings', icon: Settings2 },
    { href: '/home-slider', label: 'Home Slider', icon: MonitorPlay },
    { href: '/blogs/manage', label: 'Blogs', icon: BookText },
    { href: '/students', label: 'Students', icon: GraduationCap },
    { href: '/staff', label: 'Staff', icon: BriefcaseBusiness },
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
            subtitle="Run academics, attendance, staffing, admissions, and fee follow-up from a premium school operations dashboard."
            panelLabel="School Admin"
            navLinks={navLinks}
            accentClassName="bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-500"
            activeItemClassName="bg-[linear-gradient(135deg,rgba(109,40,217,0.18),rgba(79,70,229,0.24))]"
            activeItemIconClassName="bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-500"
        >
            {children}
        </DashboardShell>
    );
}
