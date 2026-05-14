export type SchoolStat = {
    label: string;
    value: string;
};

export type SchoolProgram = {
    title: string;
    description: string;
};

export type SchoolFacility = {
    title_en: string;
    title_hi: string | null;
    category_en: string | null;
    category_hi: string | null;
    icon: string | null;
    image_url: string | null;
    images: SchoolFacilityImage[];
    short_description_en: string;
    short_description_hi: string | null;
    description_en: string | null;
    description_hi: string | null;
    highlights_en: string[];
    highlights_hi: string[];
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

export type SchoolGalleryMedia = {
    id: number;
    media_type: 'image' | 'video';
    file_url: string;
};

export type SchoolGalleryEvent = {
    title: string;
    slug: string;
    excerpt: string | null;
    event_date: string | null;
    location: string | null;
    cover_image_url: string | null;
    views_count: number;
    shares_count: number;
    likes_count: number;
    comments_count: number;
    images_count: number;
    videos_count: number;
    show_url: string;
    media?: SchoolGalleryMedia[];
};

export type SchoolTestimonial = {
    name: string;
    role: string;
    quote: string;
    photo_url?: string | null;
};

export type SchoolTheme = {
    key: string;
    name: string;
    description: string;
    access: 'free' | 'paid';
    unlock_mode?: 'free' | 'plan' | 'product';
    payment_product_code?: string | null;
    primary: string;
    secondary: string;
    accent: string;
    surface: string;
    ink: string;
};

export type SchoolHeroSlideImage = {
    image_url: string;
    alt_text_en: string | null;
    alt_text_hi: string | null;
};

export type SchoolHeroSlide = {
    id: string;
    badge_en: string | null;
    badge_hi: string | null;
    title_en: string | null;
    title_hi: string | null;
    description_en: string | null;
    description_hi: string | null;
    primary_label_en: string | null;
    primary_label_hi: string | null;
    primary_href: string | null;
    secondary_label_en: string | null;
    secondary_label_hi: string | null;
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
    logo_url: string | null;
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
    staff_testimonials: SchoolTestimonial[];
    announcements: string[];
    admission_steps: SchoolStep[];
    documents_required: string[];
    blog_posts: SchoolBlogPost[];
    recent_gallery_events: SchoolGalleryEvent[];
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

export type PreviousYearPaperCard = {
    id: number;
    title: string;
    slug: string;
    board: string;
    exam_year: number;
    exam_session: string;
    language: string;
    class_name: string | null;
    subject_name: string | null;
    show_url: string;
    answer_url?: string;
    description?: string | null;
    paper_text?: string;
    pdf_url?: string | null;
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
    previous_year_papers?: {
        items: PreviousYearPaperCard[];
        index_url: string;
    };
};
