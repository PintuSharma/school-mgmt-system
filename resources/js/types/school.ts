export type SchoolStat = {
    label: string;
    value: string;
};

export type SchoolProgram = {
    title: string;
    description: string;
};

export type SchoolStep = {
    title: string;
    description: string;
};

export type SchoolBlogPost = {
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    date: string;
    author: string;
    image: string | null;
    tags: string[];
};

export type SchoolTheme = {
    primary: string;
    secondary: string;
    accent: string;
    surface: string;
    ink: string;
};

export type SchoolProfile = {
    name: string;
    short_name: string;
    slogan: string;
    board: string;
    location: string;
    established: string;
    principal: string;
    phone: string;
    email: string;
    overview: string;
    hero_title: string;
    hero_description: string;
    admission_note: string;
    plan: string | null;
    plan_label: string | null;
    domain: string;
    theme: SchoolTheme;
};

export type SchoolSections = {
    stats: SchoolStat[];
    highlights: string[];
    programs: SchoolProgram[];
    facilities: string[];
    announcements: string[];
    admission_steps: SchoolStep[];
    documents_required: string[];
    blog_posts: SchoolBlogPost[];
    contact_hours: Record<string, string>;
};

export type SchoolPageNavItem = {
    label: string;
    href: string;
    key: string;
};

export type SchoolPageMeta = {
    name: string;
    description: string;
    nav: SchoolPageNavItem[];
};

export type SchoolWebsiteProps = {
    host: string;
    authenticated: boolean;
    links: {
        login: string;
        dashboard: string;
    };
    school: SchoolProfile;
    sections: SchoolSections;
    page: SchoolPageMeta;
};
