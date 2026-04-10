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
