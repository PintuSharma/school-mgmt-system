export const englishLetterSuggestions = [
    'subject',
    'reference',
    'regarding',
    'official',
    'letter',
    'order',
    'notice',
    'circular',
    'appointment',
    'training',
    'programme',
    'attendance',
    'compliance',
    'necessary',
    'district',
    'school',
    'office',
    'principal',
    'student',
    'teacher',
    'staff',
    'department',
    'collector',
    'information',
    'instructions',
    'requested',
    'directed',
    'required',
    'submission',
    'report',
    'meeting',
    'committee',
    'permission',
    'approved',
    'schedule',
    'session',
    'administration',
    'education',
    'government',
];

export const hindiLetterSuggestions = [
    'विषय',
    'संदर्भ',
    'कार्यालय',
    'आदेश',
    'सूचना',
    'परिपत्र',
    'प्रतिलिपि',
    'प्रशिक्षण',
    'उपस्थिति',
    'अनुपालन',
    'आवश्यक',
    'कार्यवाही',
    'विद्यालय',
    'जिला',
    'अधिकारी',
    'कलेक्टर',
    'प्रधानाचार्य',
    'शिक्षक',
    'विद्यार्थी',
    'कर्मचारी',
    'समिति',
    'बैठक',
    'कार्यक्रम',
    'अनुदेश',
    'निर्देश',
    'प्रेषित',
    'संबंधित',
    'प्रस्तुत',
    'स्वीकृत',
    'प्रमाणित',
    'सत्र',
    'शिक्षा',
    'राजस्थान',
    'सरकार',
    'सूचनार्थ',
    'पालनार्थ',
    'हस्ताक्षर',
];

export const hindiPhoneticSuggestions = [
    'rajasthan sarkar',
    'jila shiksha adhikari',
    'jila collector',
    'karyalay jila shiksha adhikari',
    'mukhya block shiksha adhikari',
    'pradhanacharya rajkiya uchch madhyamik vidyalay',
    'rajasthan',
    'sarkar',
    'karyalay',
    'jila',
    'adhikari',
    'pradhanacharya',
    'vidyalay',
    'suchana',
    'adesh',
    'pratilipi',
    'prashikshan',
    'upasthiti',
    'anupalan',
    'karyavahi',
    'sambandhit',
    'karmachari',
    'shikshak',
    'vidyarthi',
    'baithak',
    'karyakram',
    'nirdesh',
    'tatkal',
    'palanarth',
    'suchanarth',
];

export const hindiPhoneticPhraseSuggestions = [
    'rajasthan sarkar',
    'jila shiksha adhikari',
    'jila collector',
    'karyalay jila shiksha adhikari',
    'karyalay jila collector',
    'pradhanacharya rajkiya uchch madhyamik vidyalay',
    'suchanarth evam aavashyak karyavahi hetu',
    'prati lipi suchanarth prashit',
    'upalabdh karaya jata hai',
    'aavashyak karyavahi karen',
];

export function matchWordSuggestions(
    query: string,
    dictionary: string[],
    limit = 5,
) {
    const normalizedQuery = query.trim().toLowerCase();

    if (normalizedQuery.length < 2) {
        return [];
    }

    return dictionary
        .filter((word) => word.toLowerCase().startsWith(normalizedQuery))
        .slice(0, limit);
}

export function matchHindiInputSuggestions(
    query: string,
    limit = 5,
) {
    const normalizedQuery = query.trim().toLowerCase();

    if (normalizedQuery.length < 2) {
        return [];
    }

    const phraseMatches = hindiPhoneticPhraseSuggestions.filter((phrase) =>
        phrase.toLowerCase().startsWith(normalizedQuery),
    );
    const trailingWord = normalizedQuery.split(/\s+/).pop() ?? normalizedQuery;
    const wordMatches = hindiPhoneticSuggestions.filter((word) =>
        word.toLowerCase().startsWith(trailingWord),
    );

    return [...new Set([...phraseMatches, ...wordMatches])].slice(0, limit);
}
