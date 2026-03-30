export type SchoolStat = {
    label: string;
    value: string;
};

export type SchoolProgram = {
    title: string;
    description: string;
};

export type SchoolFacility = {
    title: string;
    category: string | null;
    icon: string | null;
    image_url: string | null;
    images: SchoolFacilityImage[];
    short_description: string;
    description: string | null;
    highlights: string[];
    is_featured: boolean;
    sort_order: number;
};

export type SchoolFacilityImage = {
    image_url: string;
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

export type SchoolHeroSlideImage = {
    image_url: string;
    alt_text: string | null;
};

export type SchoolHeroSlide = {
    id: string;
    badge: string | null;
    title: string | null;
    description: string | null;
    primary_label: string | null;
    primary_href: string | null;
    secondary_label: string | null;
    secondary_href: string | null;
    image_url: string | null;
    images: SchoolHeroSlideImage[];
    tone: string;
    is_active: boolean;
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
    hero_slides: SchoolHeroSlide[];
};

export type SchoolSections = {
    stats: SchoolStat[];
    highlights: string[];
    programs: SchoolProgram[];
    facilities: SchoolFacility[];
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
