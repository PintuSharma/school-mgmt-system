export type OfficialLetterLike = {
    issued_on?: string | null;
    subject_en?: string | null;
    subject_hi?: string | null;
    recipient_en?: string | null;
    recipient_hi?: string | null;
};

export function decodeHtmlEntities(value?: string | null) {
    if (!value) {
        return '';
    }

    if (typeof window === 'undefined') {
        return value;
    }

    const textarea = window.document.createElement('textarea');
    textarea.innerHTML = value;

    return textarea.value;
}

export function previewHtml(value?: string | null) {
    const decoded = decodeHtmlEntities(value);

    return decoded.trim() === '' ? '' : decoded;
}

export function stripHtml(value?: string | null) {
    return decodeHtmlEntities(value)
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function resolveOfficialLetterPlaceholders(
    value: string | null | undefined,
    letter: OfficialLetterLike,
) {
    if (!value) {
        return '';
    }

    const replacements: Record<string, string> = {
        '{{date}}': letter.issued_on || '',
        '{{subject}}':
            stripHtml(letter.subject_hi) || stripHtml(letter.subject_en) || '',
        '{{recipient_name}}':
            stripHtml(letter.recipient_hi) || stripHtml(letter.recipient_en) || '',
    };

    return Object.entries(replacements).reduce(
        (output, [placeholder, replacement]) =>
            output.replaceAll(placeholder, replacement),
        value,
    );
}

export function localizedBlock(
    languageMode: string,
    englishValue?: string | null,
    hindiValue?: string | null,
) {
    if (languageMode === 'english') {
        return [englishValue].filter(Boolean).join('');
    }

    if (languageMode === 'hindi') {
        return [hindiValue || englishValue].filter(Boolean).join('');
    }

    return [hindiValue, englishValue].filter(Boolean).join('<br><br>');
}
