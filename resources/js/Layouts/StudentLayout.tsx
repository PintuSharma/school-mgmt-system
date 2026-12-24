import {
    BookOpen,
    BrainCircuit,
    CreditCard,
    LayoutDashboard,
    Languages,
    MessageSquare,
    NotebookPen,
    Presentation,
    ScrollText,
} from 'lucide-react';
import React from 'react';
import DashboardShell from '@/Components/DashboardShell';

const navLinks = [
    {
        href: '/dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        permissions: ['tenant.dashboard.view'],
        exact: true,
    },
    {
        href: '/student/ai-study-assistant',
        label: 'AI Speaking Agent',
        icon: BrainCircuit,
        permissions: ['tenant.dashboard.view'],
    },
    {
        href: '/student/vocabulary',
        label: 'Vocabulary',
        icon: Languages,
        permissions: ['tenant.dashboard.view'],
    },
    {
        href: '/e-content',
        label: 'E-Content',
        icon: BookOpen,
        permissions: ['tenant.e-content.view'],
    },
    {
        href: '/fees',
        label: 'Fees',
        icon: CreditCard,
        permissions: ['tenant.fees.pay'],
    },
    {
        href: '/student/previous-year-papers',
        label: 'Previous Papers',
        icon: ScrollText,
        permissions: ['tenant.previous-year-papers.view'],
    },
    {
        href: '/exams',
        label: 'Exams',
        icon: Presentation,
        permissions: ['tenant.exams.view'],
    },
    {
        href: '/marks',
        label: 'Marks',
        icon: NotebookPen,
        permissions: ['tenant.marks.view'],
    },
    {
        href: '/chat',
        label: 'Help Chat',
        icon: MessageSquare,
    },
];

type StudentLayoutProps = {
    children: React.ReactNode;
    title?: string;
};

export default function StudentLayout({
    children,
    title = 'Student Dashboard',
}: StudentLayoutProps) {
    return (
        <DashboardShell
            title={title}
            subtitle="Study with lessons, practice papers, focus tools, and school support from one student portal."
            panelLabel="Student Portal"
            navLinks={navLinks}
            accentClassName="brand-gradient-bg"
            activeItemClassName="bg-[var(--dashboard-brand-soft)]"
            activeItemIconClassName="brand-gradient-bg"
            showHeaderBanner={false}
        >
            {children}
        </DashboardShell>
    );
}
