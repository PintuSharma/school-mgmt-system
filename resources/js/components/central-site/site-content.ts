export type SiteLink = {
    label: string;
    href: string;
};

export type StoryCard = {
    title: string;
    description: string;
};

export const siteLinks: SiteLink[] = [
    { label: 'Home', href: '/' },
    { label: 'Modules', href: '/modules' },
    { label: 'Themes', href: '/themes' },
    { label: 'Facilities', href: '/facilities' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Blog', href: '/blog' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
];

export const heroTags = [
    'Multi-school command center',
    'Custom domain & SSL',
    'Isolated tenant databases',
];

export const storyCards: StoryCard[] = [
    {
        title: 'Launch in days, not months',
        description:
            'Provision a complete school website, map your custom .in or .edu.in domain with SSL, and go live without hiring an agency.',
    },
    {
        title: 'Operate with total clarity',
        description:
            'Publish admission notices, exam schedules, galleries, and faculty profiles from an intuitive role-based campus portal.',
    },
    {
        title: 'Scale across campuses',
        description:
            'Every school keeps its own brand identity and strictly isolated database while trust leadership oversees all branches centrally.',
    },
];

export const moduleCards: StoryCard[] = [
    {
        title: 'Tenant Provisioning & DNS',
        description:
            'Spin up new school portals, connect custom domains with automatic SSL, and manage active subscriptions from one central console.',
    },
    {
        title: 'Public School Websites',
        description:
            'Publish admissions pages, academic calendars, board results, photo galleries, and contact directories tailored to your campus.',
    },
    {
        title: 'Live Notice Board & Circulars',
        description:
            'Share holiday announcements, exam timetables, and downloadable PDF circulars in seconds without developer intervention.',
    },
    {
        title: 'Admissions & Enquiry Capture',
        description:
            'Collect prospective parent enquiries online, track follow-ups, and convert admissions inquiries into enrolled student records.',
    },
    {
        title: 'Role-Based Campus Portals',
        description:
            'Keep principals, office accountants, class teachers, and parents inside clean, dedicated workspaces matched to their permissions.',
    },
    {
        title: 'Isolated Tenant Databases',
        description:
            'Every school stores students, staff, attendance, marks, and fee records inside its own strictly separated database.',
    },
];

export const facilityCards: StoryCard[] = [
    {
        title: 'Mobile-First Campus Design',
        description:
            'Crisp, fast-loading pages built for parents browsing on smartphones as well as desktop visitors evaluating your school.',
    },
    {
        title: 'Custom Domain & Free SSL',
        description:
            'Connect an existing school domain or register a new one with automated HTTPS certificates and guided DNS setup.',
    },
    {
        title: 'Theme & Brand Personalization',
        description:
            'Switch between curated academic color themes, upload your school crest, and customize hero banners without touching code.',
    },
    {
        title: 'Verified Reviews & Trust Signals',
        description:
            'Showcase approved parent and principal testimonials, board affiliations (CBSE, ICSE, RBSE), and campus milestones.',
    },
];

export const values: StoryCard[] = [
    {
        title: 'Institutional Trust',
        description:
            'Parents judge a school in seconds. We give every campus a credible, transparent digital presence backed by real security.',
    },
    {
        title: 'Operational Simplicity',
        description:
            'Principals and office staff should never need a developer to post a notice, update fees, or publish exam results.',
    },
    {
        title: 'Data Isolation',
        description:
            'Every school runs on its own isolated database boundary so student, staff, and financial records stay strictly separated.',
    },
];

export const milestones = [
    'Multi-campus onboarding with automated domain & SSL setup',
    'Isolated tenant database provisioning per school',
    'Curated academic themes with live preview switching',
    'Integrated admissions, digital notices, and parent portals',
];

export const contactChannels = [
    {
        title: 'Launch a school website',
        body: 'Choose your plan, check domain availability, and submit your school details to go live in 3–5 business days.',
        href: '/school-website-request',
        cta: 'Request Website',
    },
    {
        title: 'Access admin console',
        body: 'Sign in to manage your school website, admissions enquiries, digital notices, and campus settings.',
        href: '/admin/login',
        cta: 'Admin Login',
    },
    {
        title: 'Explore product updates',
        body: 'Read rollout stories, feature releases, and digital campus guides from the SchoolMS team.',
        href: '/blog',
        cta: 'Read Journal',
    },
];

export const footerGroups = [
    {
        title: 'Platform',
        links: [
            { label: 'Home', href: '/' },
            { label: 'About', href: '/about' },
            { label: 'Pricing', href: '/pricing' },
            { label: 'Modules', href: '/modules' },
        ],
    },
    {
        title: 'Explore',
        links: [
            { label: 'Facilities', href: '/facilities' },
            { label: 'Blog', href: '/blog' },
            { label: 'Admin User Manual', href: '/admin-manual' },
            { label: 'Contact', href: '/contact' },
        ],
    },
    {
        title: 'Action',
        links: [
            { label: 'Request Website', href: '/school-website-request' },
            { label: 'Admin Login', href: '/admin/login' },
        ],
    },
];
