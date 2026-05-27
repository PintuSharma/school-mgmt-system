import * as React from 'react';

export type WebsiteLanguage = 'en' | 'hi';

const STORAGE_KEY = 'tenant-website-language';

function resolveStoredLanguage(): WebsiteLanguage {
    if (typeof window === 'undefined') {
        return 'en';
    }

    const storedLanguage = window.localStorage.getItem(STORAGE_KEY);

    return storedLanguage === 'hi' ? 'hi' : 'en';
}

const WebsiteLanguageContext = React.createContext<{
    language: WebsiteLanguage;
    setLanguage: (language: WebsiteLanguage) => void;
} | null>(null);

export function WebsiteLanguageProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [language, setLanguage] = React.useState<WebsiteLanguage>(
        resolveStoredLanguage,
    );

    React.useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    const handleLanguageChange = React.useCallback(
        (nextLanguage: WebsiteLanguage) => {
            setLanguage(nextLanguage);
            window.localStorage.setItem(STORAGE_KEY, nextLanguage);
        },
        [],
    );

    return (
        <WebsiteLanguageContext.Provider
            value={{ language, setLanguage: handleLanguageChange }}
        >
            {children}
        </WebsiteLanguageContext.Provider>
    );
}

export function useWebsiteLanguage() {
    const context = React.useContext(WebsiteLanguageContext);

    if (context === null) {
        throw new Error(
            'useWebsiteLanguage must be used within WebsiteLanguageProvider.',
        );
    }

    return context;
}

export function pickLocalizedValue(
    language: WebsiteLanguage,
    englishValue: string | null | undefined,
    hindiValue: string | null | undefined,
) {
    const english = typeof englishValue === 'string' ? englishValue.trim() : '';
    const hindi = typeof hindiValue === 'string' ? hindiValue.trim() : '';

    if (language === 'hi') {
        return hindi || english;
    }

    return english || hindi;
}

export function pickLocalizedList(
    language: WebsiteLanguage,
    englishValues: string[] | null | undefined,
    hindiValues: string[] | null | undefined,
) {
    const english = (englishValues ?? []).filter(Boolean);
    const hindi = (hindiValues ?? []).filter(Boolean);

    if (language === 'hi') {
        return hindi.length > 0 ? hindi : english;
    }

    return english.length > 0 ? english : hindi;
}

export function pickLocalizedRecord(
    language: WebsiteLanguage,
    englishValues: Record<string, string> | null | undefined,
    hindiValues: Record<string, string> | null | undefined,
) {
    const english = englishValues ?? {};
    const hindi = hindiValues ?? {};

    if (language === 'hi') {
        return Object.keys(hindi).length > 0 ? hindi : english;
    }

    return Object.keys(english).length > 0 ? english : hindi;
}
