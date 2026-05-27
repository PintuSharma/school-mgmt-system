export type SchoolStat = {
    label: string;
    label_en: string;
    label_hi: string | null;
    value: string;
};

export type SchoolProgram = {
    title: string;
    title_en: string;
    title_hi: string | null;
    description: string;
    description_en: string;
    description_hi: string | null;
};

export type SchoolFacility = {
    title: string;
    title_en: string;
    title_hi: string | null;
    category: string | null;
    category_en: string | null;
    category_hi: string | null;
    icon: string | null;
    image_url: string | null;
    images: SchoolFacilityImage[];
    short_description: string;
    short_description_en: string;
    short_description_hi: string | null;
    description: string | null;
    description_en: string | null;
    description_hi: string | null;
    highlights: string[];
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
    title_en: string;
    title_hi: string | null;
    description: string;
    description_en: string;
    description_hi: string | null;
};

export type SchoolBlogPost = {
    title: string;
    title_en: string;
    title_hi: string | null;
    slug: string;
    category: string;
    category_en: string;
    category_hi: string | null;
    excerpt: string;
    excerpt_en: string;
    excerpt_hi: string | null;
    date: string;
    author: string;
    image: string | null;
    tags: string[];
    tags_en: string[];
    tags_hi: string[];
};

export type SchoolGalleryMedia = {
    id: number;
    media_type: 'image' | 'video';
    file_url: string;
};

export type SchoolGalleryEvent = {
    title: string;
    title_en: string;
    title_hi: string | null;
    slug: string;
    excerpt: string | null;
    excerpt_en: string | null;
    excerpt_hi: string | null;
    description: string | null;
    description_en?: string | null;
    description_hi?: string | null;
    event_date: string | null;
    location: string | null;
    location_en: string | null;
    location_hi: string | null;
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
    role_en: string;
    role_hi: string | null;
    quote: string;
    quote_en: string;
    quote_hi: string | null;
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
    name_hi: string | null;
    short_name: string;
    short_name_hi: string | null;
    slogan: string;
    slogan_en: string;
    slogan_hi: string | null;
    logo_url: string | null;
    board: string;
    board_en: string;
    board_hi: string | null;
    location: string;
    location_en: string;
    location_hi: string | null;
    established: string;
    principal: string;
    principal_en: string;
    principal_hi: string | null;
    phone: string;
    email: string;
    overview: string;
    overview_en: string;
    overview_hi: string | null;
    hero_title: string;
    hero_title_en: string;
    hero_title_hi: string | null;
    hero_description: string;
    hero_description_en: string;
    hero_description_hi: string | null;
    admission_note: string;
    admission_note_en: string;
    admission_note_hi: string | null;
    plan: string | null;
    plan_label: string | null;
    domain: string;
    theme: SchoolTheme;
    hero_slides: SchoolHeroSlide[];
};

export type SchoolSections = {
    stats: SchoolStat[];
    highlights: string[];
    highlights_en: string[];
    highlights_hi: string[];
    programs: SchoolProgram[];
    facilities: SchoolFacility[];
    staff_testimonials: SchoolTestimonial[];
    announcements: string[];
    announcements_en: string[];
    announcements_hi: string[];
    admission_steps: SchoolStep[];
    documents_required: string[];
    documents_required_en: string[];
    documents_required_hi: string[];
    blog_posts: SchoolBlogPost[];
    recent_gallery_events: SchoolGalleryEvent[];
    contact_hours: Record<string, string>;
    contact_hours_en?: Record<string, string>;
    contact_hours_hi?: Record<string, string>;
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
