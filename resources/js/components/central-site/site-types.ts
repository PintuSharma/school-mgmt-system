export type Metric = {
    label: string;
    value: string;
};

export type PlanPreview = {
    name: string;
    slug: string;
    price: string;
    description: string;
    features: string[];
    autoProvision: boolean;
};

export type BlogPreview = {
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    date: string;
    author: string;
    image: string | null;
};

export type SharedCentralPageProps = {
    currentPath: string;
    stats: Metric[];
    plans: PlanPreview[];
    recentBlogs: BlogPreview[];
};

export type TestimonialPreview = {
    id: number;
    schoolName: string;
    schoolLogoUrl: string | null;
    schoolDomain: string | null;
    board: string | null;
    reviewerName: string;
    reviewerRole: string | null;
    title: string | null;
    review: string;
    rating: number;
};

export type TestimonialSummary = {
    totalApproved: number;
    averageRating: string;
};

export type CentralHomePageProps = SharedCentralPageProps & {
    testimonials: TestimonialPreview[];
    testimonialSummary: TestimonialSummary;
};
