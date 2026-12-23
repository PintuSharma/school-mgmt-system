import type { SchoolWebsiteProps } from '@/types/school';

const PAGE_BANNER_MAP: Record<string, string> = {
    'about us': '/images/central-home/campus-leadership.webp',
    about: '/images/central-home/campus-leadership.webp',
    academics: '/images/central-home/campus-smart-class.webp',
    admissions: '/images/themes/sunrise/campus-hero.webp',
    facilities: '/images/central-home/campus-classroom.webp',
    gallery: '/images/themes/sunrise/library-study.webp',
    'board results': '/images/central-home/campus-library.webp',
    'previous year papers': '/images/themes/sunrise/classroom-books.webp',
    'previous papers': '/images/themes/sunrise/classroom-books.webp',
    blogs: '/images/central-home/story-desk.webp',
    contact: '/images/central-home/campus-hero.webp',
};

export function resolveTenantPageBanner(
    pageName: string,
    school: SchoolWebsiteProps['school'],
): string {
    const normalized = pageName.trim().toLowerCase();

    if (PAGE_BANNER_MAP[normalized]) {
        return PAGE_BANNER_MAP[normalized];
    }

    const activeSlideImage =
        school.hero_slides?.find((slide) => slide.is_active)?.image_url ||
        school.hero_slides?.[0]?.image_url;

    return activeSlideImage || '/images/central-home/campus-hero.webp';
}
