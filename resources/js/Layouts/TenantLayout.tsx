import {
    Armchair,
    ClipboardList,
    BookOpenCheck,
    BookText,
    BriefcaseBusiness,
    Building2,
    CalendarCheck2,
    CalendarRange,
    CreditCard,
    FilePenLine,
    FilePlus2,
    FileText,
    ImagePlay,
    GraduationCap,
    LayoutDashboard,
    Megaphone,
    MessageSquare,
    MonitorPlay,
    NotebookPen,
    Palette,
    Presentation,
    Settings2,
    Star,
    Trophy,
    UserCheck,
} from 'lucide-react';
import React from 'react';
import '../../css/custom/school-backend.css';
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
        href: '/website-settings',
        label: 'Website Settings',
        icon: Settings2,
        permissions: ['tenant.website-settings.manage'],
    },
    {
        href: '/schoolms-review',
        label: 'Share Review',
        icon: Star,
        permissions: ['tenant.website-settings.manage'],
    },
    {
        href: '/website-theme',
        label: 'Website Theme',
        icon: Palette,
        permissions: ['tenant.website-settings.manage'],
    },
    {
        href: '/home-slider',
        label: 'Home Slider',
        icon: MonitorPlay,
        permissions: ['tenant.home-slider.manage'],
    },
    {
        href: '/facilities/manage',
        label: 'Facilities',
        icon: Building2,
        permissions: ['tenant.facilities.view'],
    },
    {
        href: '/gallery/manage',
        label: 'Gallery',
        icon: ImagePlay,
        permissions: ['tenant.gallery.view'],
    },
    {
        href: '/blogs/manage',
        label: 'Blogs',
        icon: BookText,
        permissions: ['tenant.blogs.manage'],
        children: [
            {
                href: '/blogs/manage',
                label: 'Blog Posts',
                icon: BookText,
                permissions: ['tenant.blogs.manage'],
                exact: true,
            },
            {
                href: '/blogs/manage/categories',
                label: 'Categories',
                icon: Palette,
                permissions: ['tenant.blogs.manage'],
            },
            {
                href: '/blogs/manage/tags',
                label: 'Tags',
                icon: Star,
                permissions: ['tenant.blogs.manage'],
            },
            {
                href: '/blogs/manage/create',
                label: 'Create Post',
                icon: FilePlus2,
                permissions: ['tenant.blogs.manage'],
            },
        ],
    },
    {
        href: '/students',
        label: 'Students',
        icon: GraduationCap,
        permissions: ['tenant.students.view'],
    },
    {
        href: '/udise',
        label: 'UDISE',
        icon: ClipboardList,
        permissions: ['tenant.students.view'],
    },
    {
        href: '/staff',
        label: 'Staff',
        icon: BriefcaseBusiness,
        permissions: ['tenant.staff.view'],
        children: [
            {
                href: '/staff',
                label: 'Staff Index',
                icon: BriefcaseBusiness,
                permissions: ['tenant.staff.view'],
                exact: true,
            },
            {
                href: '/work-charges',
                label: 'Work Charges',
                icon: BriefcaseBusiness,
                permissions: ['tenant.staff.view'],
            },
        ],
    },
    {
        href: '/classes',
        label: 'Classes',
        icon: BookOpenCheck,
        permissions: ['tenant.classes.view'],
    },
    {
        href: '/subjects',
        label: 'Subjects',
        icon: BookOpenCheck,
        permissions: ['tenant.subjects.view'],
        children: [
            {
                href: '/subjects',
                label: 'Subjects Index',
                icon: BookOpenCheck,
                permissions: ['tenant.subjects.view'],
                exact: true,
            },
            {
                href: '/subjects/create',
                label: 'Create Subject',
                icon: BookOpenCheck,
                permissions: ['tenant.subjects.manage'],
            },
        ],
    },
    {
        href: '/attendance',
        label: 'Attendance',
        icon: CalendarCheck2,
        permissions: ['tenant.attendance.view'],
    },
    {
        href: '/e-content',
        label: 'E-Content',
        icon: BookText,
        permissions: ['tenant.e-content.view'],
    },
    {
        href: '/announcements',
        label: 'Announcements',
        icon: Megaphone,
        permissions: ['tenant.announcements.view'],
    },
    {
        href: '/fees',
        label: 'Fees',
        icon: CreditCard,
        permissions: ['tenant.fees.view', 'tenant.fees.pay'],
    },
    {
        href: '/exams',
        label: 'Exams',
        icon: FileText,
        permissions: ['tenant.exams.view'],
    },
    {
        href: '/marks',
        label: 'Marks Entry',
        icon: NotebookPen,
        permissions: ['tenant.marks.view'],
        feature: 'marks-entry-system',
    },
    {
        href: '/board-results/manage',
        label: 'Board Results',
        icon: Trophy,
        permissions: ['tenant.board-results.view'],
        feature: 'board-result-live-fetch',
    },
    {
        href: '/seating-arrangement',
        label: 'Seating Arrangement',
        icon: Armchair,
        roles: ['admin'],
        permissions: ['tenant.final-exam-seating.view'],
        feature: 'final-exam-seating-arrangement',
        children: [
            {
                href: '/seating-arrangement',
                label: 'Seating Arrangements',
                icon: Armchair,
                roles: ['admin'],
                permissions: ['tenant.final-exam-seating.view'],
                feature: 'final-exam-seating-arrangement',
                exact: true,
            },
            {
                href: '/seating-arrangement/create',
                label: 'Create Seating',
                icon: FilePlus2,
                roles: ['admin'],
                permissions: ['tenant.final-exam-seating.view'],
                feature: 'final-exam-seating-arrangement',
            },
        ],
    },
    {
        href: '/question-papers',
        label: 'Question Papers',
        icon: FileText,
        permissions: ['tenant.question-papers.view'],
        feature: 'question-paper-generator',
    },
    {
        href: '/timetables',
        label: 'Timetables',
        icon: CalendarRange,
        permissions: ['tenant.timetables.view'],
        feature: 'timetable-generator',
        children: [
            {
                href: '/timetables',
                label: 'Timetables Listing',
                icon: CalendarRange,
                permissions: ['tenant.timetables.view'],
                exact: true,
            },
            {
                href: '/timetables/automatic-create',
                label: 'Auto Generate',
                icon: CalendarCheck2,
                permissions: ['tenant.timetables.manage'],
                feature: 'timetable-generator',
            },
            {
                href: '/classwise-timetable-entries',
                label: 'Class-wise Entries',
                icon: BookOpenCheck,
                permissions: ['tenant.timetables.view'],
                feature: 'timetable-generator',
            },
            {
                href: '/teacher-timetable-entries',
                label: 'Teacher-wise Entries',
                icon: BriefcaseBusiness,
                permissions: ['tenant.timetables.view'],
                feature: 'timetable-generator',
            },
            {
                href: '/free-period-assignments',
                label: 'Free Period Assignment',
                icon: UserCheck,
                permissions: ['tenant.timetables.view'],
                feature: 'timetable-generator',
            },
        ],
    },
    {
        href: '/posters',
        label: 'Poster Studio',
        icon: Presentation,
        permissions: ['tenant.posters.view'],
        feature: 'poster-studio',
    },
    {
        href: '/official-letters',
        label: 'Official Letters',
        icon: FilePenLine,
        permissions: ['tenant.official-letters.view'],
        children: [
            {
                href: '/official-letters',
                label: 'Letters',
                icon: FilePenLine,
                permissions: ['tenant.official-letters.view'],
                exact: true,
            },
            {
                href: '/official-letter-templates',
                label: 'Templates',
                icon: BookText,
                permissions: ['tenant.official-letters.manage'],
            },
        ],
    },
    {
        href: '/chat',
        label: 'Support Chat',
        icon: MessageSquare,
    },
    {
        href: '/reports/attendance',
        label: 'Reports',
        icon: FileText,
        permissions: ['tenant.attendance.view'],
        children: [
            {
                href: '/reports/attendance',
                label: 'Attendance',
                icon: FileText,
                permissions: ['tenant.attendance.view'],
                exact: true,
            },
            {
                href: '/attendance/logs',
                label: 'Logs',
                icon: FileText,
                permissions: ['tenant.attendance.view'],
                exact: true,
            },
        ],
    },
];

type TenantLayoutProps = {
    children: React.ReactNode;
    title?: string;
    showHeaderBanner?: boolean;
};

export default function TenantLayout({
    children,
    title = 'School Admin Dashboard',
    showHeaderBanner = true,
}: TenantLayoutProps) {
    return (
        <DashboardShell
            title={title}
            subtitle="Run academics, attendance, staffing, admissions, and fee follow-up from one unified workspace."
            panelLabel="School Admin"
            navLinks={navLinks}
            accentClassName="brand-gradient-bg"
            activeItemClassName="bg-[var(--dashboard-brand-soft)]"
            activeItemIconClassName="brand-gradient-bg"
            showHeaderBanner={showHeaderBanner}
        >
            {children}
        </DashboardShell>
    );
}
