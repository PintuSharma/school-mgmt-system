import type React from 'react';
import type {
    SchoolHeroSlide,
    SchoolTheme,
    SchoolWebsiteProps,
} from '@/types/school';

export type TenantThemeManifest = {
    key: string;
    name: string;
    description: string;
    access: 'free' | 'paid';
    unlock_mode?: 'free' | 'plan' | 'product';
    payment_product_code?: string | null;
    palette: {
        primary: string;
        secondary: string;
        accent: string;
        surface: string;
        ink: string;
    };
};

export type TenantThemeLayoutProps = SchoolWebsiteProps & {
    children: React.ReactNode;
    eyebrow?: string;
    title: string;
    intro: string;
    heroContent?: React.ReactNode;
    hidePageHero?: boolean;
};

export type TenantThemeNavigationProps = {
    page: SchoolWebsiteProps['page'];
    authenticated: boolean;
    links: SchoolWebsiteProps['links'];
    school: SchoolWebsiteProps['school'];
    language: 'en' | 'hi';
    setLanguage: (language: 'en' | 'hi') => void;
    mobile?: boolean;
    mode?: 'full' | 'nav-only' | 'actions-only';
};

export type TenantThemeHomeHeroProps = {
    slides: SchoolHeroSlide[];
    primaryFallbackHref: string;
    secondaryFallbackHref: string;
    schoolName: string;
    schoolPhone?: string;
    schoolEmail?: string;
    schoolLocation?: string;
    schoolBoard?: string;
    schoolHeroTitle?: string;
    schoolHeroDescription?: string;
    theme: SchoolTheme;
    stats?: SchoolWebsiteProps['sections']['stats'];
    authenticated: boolean;
};

export type TenantThemePreviewProps = {
    manifest: TenantThemeManifest;
    active: boolean;
    onSelect: () => void;
};

export type TenantThemeHomeSectionsProps = {
    school: SchoolWebsiteProps['school'];
    sections: SchoolWebsiteProps['sections'];
    page: SchoolWebsiteProps['page'];
    links: SchoolWebsiteProps['links'];
    authenticated: boolean;
};

export type TenantThemePages = {
    About?: React.ComponentType<SchoolWebsiteProps>;
    Academics?: React.ComponentType<SchoolWebsiteProps>;
    Admissions?: React.ComponentType<SchoolWebsiteProps>;
    Facilities?: React.ComponentType<SchoolWebsiteProps>;
    Contact?: React.ComponentType<SchoolWebsiteProps>;
    Blogs?: React.ComponentType<SchoolWebsiteProps>;
    BlogShow?: React.ComponentType<any>;
    Gallery?: React.ComponentType<any>;
    GalleryShow?: React.ComponentType<any>;
    BoardResults?: React.ComponentType<any>;
    PreviousYearPapers?: React.ComponentType<any>;
    PreviousYearPaperShow?: React.ComponentType<any>;
    Login?: React.ComponentType<any>;
};

export type TenantThemeModule = {
    manifest: TenantThemeManifest;
    Shell: React.ComponentType<TenantThemeLayoutProps>;
    Navigation: React.ComponentType<TenantThemeNavigationProps>;
    HomeHero: React.ComponentType<TenantThemeHomeHeroProps>;
    PreviewCard: React.ComponentType<TenantThemePreviewProps>;
    HomeSections?: React.ComponentType<TenantThemeHomeSectionsProps>;
    HomeTestimonials?: React.ComponentType<TenantThemeHomeSectionsProps>;
    pages?: TenantThemePages;
};
