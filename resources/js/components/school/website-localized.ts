import type {
    SchoolBlogPost,
    SchoolGalleryEvent,
    SchoolFacility,
    SchoolSections,
    SchoolProfile,
    SchoolProgram,
    SchoolStat,
    SchoolStep,
    SchoolTestimonial,
} from '@/types/school';
import type { WebsiteLanguage } from './website-language';
import {
    pickLocalizedList,
    pickLocalizedRecord,
    pickLocalizedValue,
} from './website-language';

export function schoolName(profile: SchoolProfile, language: WebsiteLanguage) {
    return pickLocalizedValue(language, profile.name, profile.name_hi);
}

export function schoolShortName(
    profile: SchoolProfile,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        profile.short_name,
        profile.short_name_hi,
    );
}

export function schoolSlogan(
    profile: SchoolProfile,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        profile.slogan_en,
        profile.slogan_hi,
    );
}

export function schoolBoard(profile: SchoolProfile, language: WebsiteLanguage) {
    return pickLocalizedValue(language, profile.board_en, profile.board_hi);
}

export function schoolLocation(
    profile: SchoolProfile,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        profile.location_en,
        profile.location_hi,
    );
}

export function schoolPrincipal(
    profile: SchoolProfile,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        profile.principal_en,
        profile.principal_hi,
    );
}

export function schoolOverview(
    profile: SchoolProfile,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        profile.overview_en,
        profile.overview_hi,
    );
}

export function schoolHeroTitle(
    profile: SchoolProfile,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        profile.hero_title_en,
        profile.hero_title_hi,
    );
}

export function schoolHeroDescription(
    profile: SchoolProfile,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        profile.hero_description_en,
        profile.hero_description_hi,
    );
}

export function schoolAdmissionNote(
    profile: SchoolProfile,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        profile.admission_note_en,
        profile.admission_note_hi,
    );
}

export function schoolHighlights(
    sections: SchoolSections,
    language: WebsiteLanguage,
) {
    return pickLocalizedList(
        language,
        sections.highlights_en,
        sections.highlights_hi,
    );
}

export function schoolAnnouncements(
    sections: SchoolSections,
    language: WebsiteLanguage,
) {
    return pickLocalizedList(
        language,
        sections.announcements_en,
        sections.announcements_hi,
    );
}

export function schoolDocumentsRequired(
    sections: SchoolSections,
    language: WebsiteLanguage,
) {
    return pickLocalizedList(
        language,
        sections.documents_required_en,
        sections.documents_required_hi,
    );
}

export function schoolContactHours(
    sections: SchoolSections,
    language: WebsiteLanguage,
) {
    return pickLocalizedRecord(
        language,
        sections.contact_hours_en ?? sections.contact_hours,
        sections.contact_hours_hi,
    );
}

export function statLabel(stat: SchoolStat, language: WebsiteLanguage) {
    return pickLocalizedValue(
        language,
        stat.label_en ?? stat.label ?? '',
        stat.label_hi,
    );
}

export function programTitle(
    program: SchoolProgram,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(language, program.title_en, program.title_hi);
}

export function programDescription(
    program: SchoolProgram,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        program.description_en,
        program.description_hi,
    );
}

export function stepTitle(step: SchoolStep, language: WebsiteLanguage) {
    return pickLocalizedValue(language, step.title_en, step.title_hi);
}

export function stepDescription(step: SchoolStep, language: WebsiteLanguage) {
    return pickLocalizedValue(
        language,
        step.description_en,
        step.description_hi,
    );
}

export function testimonialRole(
    testimonial: SchoolTestimonial,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        testimonial.role_en,
        testimonial.role_hi,
    );
}

export function testimonialQuote(
    testimonial: SchoolTestimonial,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        testimonial.quote_en,
        testimonial.quote_hi,
    );
}

export function blogTitle(post: SchoolBlogPost, language: WebsiteLanguage) {
    return pickLocalizedValue(language, post.title_en, post.title_hi);
}

export function blogCategory(post: SchoolBlogPost, language: WebsiteLanguage) {
    return pickLocalizedValue(language, post.category_en, post.category_hi);
}

export function blogExcerpt(post: SchoolBlogPost, language: WebsiteLanguage) {
    return pickLocalizedValue(language, post.excerpt_en, post.excerpt_hi);
}

export function blogTags(post: SchoolBlogPost, language: WebsiteLanguage) {
    return pickLocalizedList(language, post.tags_en, post.tags_hi);
}

export function galleryTitle(
    event: SchoolGalleryEvent,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(language, event.title_en, event.title_hi);
}

export function galleryExcerpt(
    event: SchoolGalleryEvent,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(language, event.excerpt_en, event.excerpt_hi);
}

export function galleryDescription(
    event: SchoolGalleryEvent,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        event.description_en,
        event.description_hi,
    );
}

export function galleryLocation(
    event: SchoolGalleryEvent,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        event.location_en,
        event.location_hi,
    );
}

export function facilityTitle(
    facility: SchoolFacility,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(language, facility.title_en, facility.title_hi);
}

export function facilityCategory(
    facility: SchoolFacility,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        facility.category_en,
        facility.category_hi,
    );
}

export function facilityShortDescription(
    facility: SchoolFacility,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        facility.short_description_en,
        facility.short_description_hi,
    );
}

export function facilityDescription(
    facility: SchoolFacility,
    language: WebsiteLanguage,
) {
    return pickLocalizedValue(
        language,
        facility.description_en,
        facility.description_hi,
    );
}
