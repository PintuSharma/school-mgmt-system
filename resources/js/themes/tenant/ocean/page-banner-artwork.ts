import type { SchoolWebsiteProps } from '@/types/school';
import academicsClassroomImg from './assets/images/academics-classroom.jpg';
import campusHeroImg from './assets/images/campus-hero.jpg';
import headerAdmissionsImg from './assets/images/header-admissions.jpg';
import headerBlogsImg from './assets/images/header-blogs.jpg';
import headerContactImg from './assets/images/header-contact.jpg';
import headerGalleryImg from './assets/images/header-gallery.jpg';
import headerPapersImg from './assets/images/header-papers.jpg';
import headerResultsImg from './assets/images/header-results.jpg';
import libraryStudyImg from './assets/images/library-study.jpg';

const OCEAN_PAGE_BANNER_MAP: Record<string, string> = {
    'about us': campusHeroImg,
    about: campusHeroImg,
    academics: academicsClassroomImg,
    admissions: headerAdmissionsImg,
    'board results': headerResultsImg,
    'previous papers': headerPapersImg,
    'previous year papers': headerPapersImg,
    facilities: libraryStudyImg,
    gallery: headerGalleryImg,
    blogs: headerBlogsImg,
    contact: headerContactImg,
};

export function resolveOceanPageBanner(
    pageName: string,
    school?: SchoolWebsiteProps['school'],
): string {
    const normalized = pageName.trim().toLowerCase();

    if (OCEAN_PAGE_BANNER_MAP[normalized]) {
        return OCEAN_PAGE_BANNER_MAP[normalized];
    }

    const activeSlideImage =
        school?.hero_slides?.find((slide) => slide.is_active)?.image_url ||
        school?.hero_slides?.[0]?.image_url;

    return activeSlideImage || campusHeroImg;
}
