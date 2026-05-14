import type { WebsiteLanguage } from './website-language';

export function translateWebsiteText(
    language: WebsiteLanguage,
    english: string,
    hindi: string,
) {
    return language === 'hi' ? hindi : english;
}

export function translateWebsiteNavLabel(
    language: WebsiteLanguage,
    key: string,
) {
    const labels: Record<string, { en: string; hi: string }> = {
        Home: { en: 'Home', hi: 'होम' },
        'About Us': { en: 'About Us', hi: 'हमारे बारे में' },
        Academics: { en: 'Academics', hi: 'शैक्षणिक' },
        Admissions: { en: 'Admissions', hi: 'प्रवेश' },
        Facilities: { en: 'Facilities', hi: 'सुविधाएं' },
        Gallery: { en: 'Gallery', hi: 'गैलरी' },
        'Board Results': { en: 'Board Results', hi: 'बोर्ड परिणाम' },
        'Previous Papers': { en: 'Previous Papers', hi: 'पिछले प्रश्नपत्र' },
        Blogs: { en: 'Blogs', hi: 'ब्लॉग' },
        Contact: { en: 'Contact', hi: 'संपर्क' },
    };

    const label = labels[key];

    if (! label) {
        return key;
    }

    return language === 'hi' ? label.hi : label.en;
}

export function translatePortalLabel(
    language: WebsiteLanguage,
    authenticated: boolean,
) {
    if (authenticated) {
        return translateWebsiteText(language, 'Dashboard', 'डैशबोर्ड');
    }

    return translateWebsiteText(language, 'School Portal', 'स्कूल पोर्टल');
}

export function translateLoginLabel(language: WebsiteLanguage) {
    return translateWebsiteText(language, 'Login', 'लॉगिन');
}

export function translateLoginRegisterLabel(language: WebsiteLanguage) {
    return translateWebsiteText(
        language,
        'Login / Register',
        'लॉगिन / रजिस्टर',
    );
}

export function translateOpenDashboardLabel(language: WebsiteLanguage) {
    return translateWebsiteText(
        language,
        'Open Dashboard',
        'डैशबोर्ड खोलें',
    );
}

export function translateEnterPortalLabel(language: WebsiteLanguage) {
    return translateWebsiteText(
        language,
        'Enter Portal',
        'पोर्टल खोलें',
    );
}
