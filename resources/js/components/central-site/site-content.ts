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
    { label: 'About', href: '/about' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Modules', href: '/modules' },
    { label: 'Facilities', href: '/facilities' },
    { label: 'Blog', href: '/blog' },
    { label: 'Contact', href: '/contact' },
];

export const heroTags = [
    'Multi-school command center',
    'Dynamic public websites',
    'Separate tenant databases',
];

export const storyCards: StoryCard[] = [
    {
        title: 'Launch faster',
        description:
            'Provision a new school presence, assign a domain, and present a branded public homepage from one central workflow.',
    },
    {
        title: 'Operate with clarity',
        description:
            'Keep admissions, communication, public content, and platform governance visible from the superadmin side.',
    },
    {
        title: 'Scale cleanly',
        description:
            'Every school can keep its own identity and data boundary while the organization still moves as one platform.',
    },
];

export const moduleCards: StoryCard[] = [
    {
        title: 'Tenant provisioning',
        description:
            'Create schools, attach domains, assign plans, and keep each rollout organized across one central console.',
    },
    {
        title: 'School websites',
        description:
            'Deliver polished public pages for admissions, facilities, academics, blogs, and contact without rebuilding for every campus.',
    },
    {
        title: 'Content operations',
        description:
            'Manage platform blog publishing, highlights, and launch announcements from the same place you govern the product.',
    },
    {
        title: 'Operational visibility',
        description:
            'Track plans, payments, onboarding, and school readiness in a format that feels more strategic than administrative.',
    },
    {
        title: 'Role-aware access',
        description:
            'Keep superadmin workflows distinct from school dashboards so each team sees the right tools at the right time.',
    },
    {
        title: 'Future-ready structure',
        description:
            'The architecture is ready for richer marketing, onboarding, and school-specific storytelling as the platform grows.',
    },
];

export const facilityCards: StoryCard[] = [
    {
        title: 'Animated marketing frontend',
        description:
            'A premium public layer helps the platform feel trustworthy and modern before users even reach the dashboard.',
    },
    {
        title: 'Responsive navigation',
        description:
            'A sticky glass navbar, mobile menu, and stronger footer help the frontend behave like a real product website.',
    },
    {
        title: 'Reusable page system',
        description:
            'Each top-level menu item now has its own page, making the site easier to browse and easier to expand later.',
    },
    {
        title: 'Shared design language',
        description:
            'Fonts, gradients, cards, spacing, and motion now feel coordinated across the entire central frontend.',
    },
];

export const values: StoryCard[] = [
    {
        title: 'Confidence',
        description:
            'The site should make schools and partners feel they are working with a product that is stable, intentional, and actively maintained.',
    },
    {
        title: 'Clarity',
        description:
            'Every section should explain what the platform does without sounding generic or overloaded with dashboard jargon.',
    },
    {
        title: 'Momentum',
        description:
            'Motion, hierarchy, and calls-to-action should move visitors naturally toward the next step.',
    },
];

export const milestones = [
    'Central onboarding for multiple schools',
    'Dynamic domain-based public websites',
    'Platform blog and launch communications',
    'Modernized superadmin frontend with dedicated pages',
];

export const contactChannels = [
    {
        title: 'Start a website request',
        body: 'Share your school details, preferred domain, and plan so the rollout can begin with the right structure.',
        href: '/school-website-request',
        cta: 'Request Website',
    },
    {
        title: 'Open superadmin access',
        body: 'Jump into the platform to review schools, plans, blogs, and operational settings from the admin side.',
        href: '/admin/login',
        cta: 'Admin Login',
    },
    {
        title: 'Review the latest updates',
        body: 'See what is shipping across the platform, from frontend improvements to multi-school rollout progress.',
        href: '/blog',
        cta: 'Read Blog',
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
