import Sanscript from 'sanscript';

const phraseOverrides: Array<[string, string]> = [
    ['jila shiksha adhikari', 'जिला शिक्षा अधिकारी'],
    ['jila collector', 'जिला कलेक्टर'],
    ['rajasthan sarkar', 'राजस्थान सरकार'],
    ['karyalay jila', 'कार्यालय जिला'],
    ['karyalay adesh', 'कार्यालय आदेश'],
    ['prati lipi', 'प्रतिलिपि'],
    ['nagar palika', 'नगर पालिका'],
    ['adhishashi adhikari', 'अधिशाषी अधिकारी'],
    ['jan ganana', 'जनगणना'],
    ['prashikshan sthal', 'प्रशिक्षण स्थल'],
    ['tatkal prabhav se', 'तत्काल प्रभाव से'],
    ['agrim karyavahi', 'अग्रिम कार्यवाही'],
];

const wordOverrides: Record<string, string> = {
    aaj: 'आज',
    rajasthan: 'राजस्थान',
    sarkar: 'सरकार',
    karyalay: 'कार्यालय',
    karyalaya: 'कार्यालय',
    nagar: 'नगर',
    palika: 'पालिका',
    nagarpalika: 'नगरपालिका',
    janganna: 'जनगणना',
    adhishashi: 'अधिशाषी',
    jila: 'जिला',
    sirohi: 'सिरोही',
    mandar: 'मण्डार',
    pradhanacharya: 'प्रधानाचार्य',
    vidyalay: 'विद्यालय',
    vidyalaya: 'विद्यालय',
    suchana: 'सूचना',
    adesh: 'आदेश',
    pratilipi: 'प्रतिलिपि',
    prashikshan: 'प्रशिक्षण',
    upasthiti: 'उपस्थिति',
    anupalan: 'अनुपालन',
    karyavahi: 'कार्यवाही',
    sambandhit: 'संबंधित',
    karmachari: 'कर्मचारी',
    karmik: 'कार्मिक',
    karmikon: 'कार्मिकों',
    shikshak: 'शिक्षक',
    vidyarthi: 'विद्यार्थी',
    baithak: 'बैठक',
    karyakram: 'कार्यक्रम',
    nirdesh: 'निर्देश',
    nirdeshit: 'निर्देशित',
    tatkal: 'तत्काल',
    palanarth: 'पालनार्थ',
    suchanarth: 'सूचनार्थ',
    adhikari: 'अधिकारी',
    collector: 'कलेक्टर',
    prastut: 'प्रस्तुत',
    avashyak: 'आवश्यक',
    kramank: 'क्रमांक',
    dinank: 'दिनांक',
    vishay: 'विषय',
    shriman: 'श्रीमान्',
    mahoday: 'महोदय',
    samay: 'समय',
    sthal: 'स्थल',
    sanlagn: 'संलग्न',
    suchi: 'सूची',
    sunishchit: 'सुनिश्चित',
    anupasthit: 'अनुपस्थित',
    prabhav: 'प्रभाव',
    agrim: 'अग्रिम',
    bhag: 'भाग',
    hetu: 'हेतु',
    prati: 'प्रति',
};

const independentVowels: Record<string, string> = {
    ai: 'ऐ',
    au: 'औ',
    aa: 'आ',
    ii: 'ई',
    ee: 'ई',
    uu: 'ऊ',
    oo: 'ऊ',
    ri: 'ऋ',
    a: 'अ',
    i: 'इ',
    u: 'उ',
    e: 'ए',
    o: 'ओ',
};

const vowelMarks: Record<string, string> = {
    ai: 'ै',
    au: 'ौ',
    aa: 'ा',
    ii: 'ी',
    ee: 'ी',
    uu: 'ू',
    oo: 'ू',
    ri: 'ृ',
    a: '',
    i: 'ि',
    u: 'ु',
    e: 'े',
    o: 'ो',
};

const consonants: Record<string, string> = {
    shri: 'श्री',
    ksha: 'क्ष',
    shch: 'श्च',
    shth: 'ष्ठ',
    shtr: 'ष्ट्र',
    dhr: 'ध्र',
    dhy: 'ध्य',
    chy: 'च्य',
    jya: 'ज्य',
    tya: 'त्य',
    dya: 'द्य',
    nya: 'ण्य',
    rya: 'र्य',
    lya: 'ल्य',
    vya: 'व्य',
    sya: 'स्य',
    ksh: 'क्ष',
    gya: 'ज्ञ',
    jny: 'ज्ञ',
    dny: 'ज्ञ',
    shr: 'श्र',
    chh: 'छ',
    th: 'थ',
    dh: 'ध',
    ph: 'फ',
    bh: 'भ',
    sh: 'श',
    gn: 'ज्ञ',
    kh: 'ख',
    gh: 'घ',
    ch: 'च',
    jh: 'झ',
    ng: 'ङ',
    ny: 'ञ',
    tt: 'ट',
    dd: 'ड',
    nn: 'ण',
    tr: 'त्र',
    gy: 'ज्ञ',
    q: 'क',
    x: 'क्स',
    k: 'क',
    g: 'ग',
    c: 'क',
    j: 'ज',
    t: 'त',
    d: 'द',
    n: 'न',
    p: 'प',
    b: 'ब',
    m: 'म',
    y: 'य',
    r: 'र',
    l: 'ल',
    v: 'व',
    w: 'व',
    s: 'स',
    h: 'ह',
    f: 'फ',
    z: 'ज',
};

const signs: Record<string, string> = {
    '0': '०',
    '1': '१',
    '2': '२',
    '3': '३',
    '4': '४',
    '5': '५',
    '6': '६',
    '7': '७',
    '8': '८',
    '9': '९',
};

const orderedConsonants = Object.keys(consonants).sort(
    (left, right) => right.length - left.length,
);
const orderedVowels = Object.keys(independentVowels).sort(
    (left, right) => right.length - left.length,
);

function matchFromMap(input: string, index: number, keys: string[]) {
    for (const key of keys) {
        if (input.startsWith(key, index)) {
            return key;
        }
    }

    return null;
}

function transliterateToken(token: string) {
    const source = token.toLowerCase();

    if (source in wordOverrides) {
        return wordOverrides[source];
    }

    const transliterated = Sanscript.t(source, 'itrans', 'devanagari', {
        syncope: true,
    });

    if (/[\u0900-\u097F]/.test(transliterated)) {
        return transliterated;
    }

    let index = 0;
    let output = '';

    while (index < source.length) {
        const current = source[index];

        if (current in signs) {
            output += signs[current];
            index += 1;
            continue;
        }

        const consonantKey = matchFromMap(source, index, orderedConsonants);

        if (consonantKey) {
            const consonant = consonants[consonantKey];
            const vowelKey = matchFromMap(
                source,
                index + consonantKey.length,
                orderedVowels,
            );

            if (vowelKey) {
                output += consonant + vowelMarks[vowelKey];
                index += consonantKey.length + vowelKey.length;
                continue;
            }

            const nextConsonant = matchFromMap(
                source,
                index + consonantKey.length,
                orderedConsonants,
            );

            output += consonant + (nextConsonant ? '्' : '');
            index += consonantKey.length;
            continue;
        }

        const vowelKey = matchFromMap(source, index, orderedVowels);

        if (vowelKey) {
            output += independentVowels[vowelKey];
            index += vowelKey.length;
            continue;
        }

        output += token[index];
        index += 1;
    }

    return output;
}

export function transliterateHindiExact(input: string) {
    const normalized = input.trim().toLowerCase().replace(/\s+/g, ' ');

    if (!normalized) {
        return null;
    }

    const exactPhrase = phraseOverrides.find(
        ([roman]) => roman === normalized,
    );

    if (exactPhrase) {
        return exactPhrase[1];
    }

    const exactWord = wordOverrides[normalized];

    if (exactWord) {
        return exactWord;
    }

    return null;
}

export function transliterateHindiPhonetic(input: string) {
    let output = input;

    for (const [roman, hindi] of phraseOverrides) {
        const pattern = new RegExp(
            `\\b${roman.replaceAll(' ', '\\s+')}\\b`,
            'gi',
        );
        output = output.replace(pattern, hindi);
    }

    return output.replace(/[A-Za-z0-9]+/g, (token) =>
        transliterateToken(token),
    );
}

const krutiConjunctMap: Array<[string, string]> = [
    ['क्ष्', '{'],
    ['क्ष', '{k'],
    ['ज्ञ', 'K'],
    ['श्र', 'J'],
    ['त्र्', '«'],
    ['त्र', '='],
    ['त्त्', 'Ù'],
    ['त्त', 'Ùk'],
    ['क्त', 'ä'],
    ['क्र', 'Ø'],
    ['प्र', 'ç'],
    ['ग्र', 'xz'],
    ['ब्र', 'cz'],
    ['भ्र', 'Hkz'],
    ['म्र', 'ez'],
    ['स्र', 'lz'],
    ['व्र', 'oz'],
    ['फ्र', 'Qz'],
    ['ट्र', 'Vª'],
    ['ड्र', 'Mª'],
    ['ढ्र', '<ª'],
    ['द्र', 'æ'],
    ['द्व', 'n~o'],
    ['द्य', '|'],
    ['द्द', 'í'],
    ['द्ध', '}'],
    ['ट्ट', 'ê'],
    ['ट्ठ', 'ë'],
    ['ड्ड', 'ì'],
    ['ड्ढ', 'ï'],
    ['हृ', 'â'],
    ['ह्म', 'ã'],
    ['ह्य', 'á'],
    ['रु', '#'],
    ['रू', ':'],
];

const krutiHalfConsonantMap: Record<string, string> = {
    'क्': 'D',
    'ख्': '[',
    'ग्': 'X',
    'घ्': '?',
    'च्': 'P',
    'ज्': 'T',
    'ण्': '.',
    'त्': 'R',
    'थ्': 'F',
    'ध्': '/',
    'न्': 'U',
    'प्': 'I',
    'फ्': '¶',
    'ब्': 'C',
    'भ्': 'H',
    'म्': 'E',
    'य्': '¸',
    'ल्': 'Y',
    'व्': 'O',
    'श्': '\'',
    'ष्': '"',
    'स्': 'L',
};

const krutiCharMap: Record<string, string> = {
    'अ': 'v',
    'आ': 'vk',
    'इ': 'b',
    'ई': 'bZ',
    'उ': 'm',
    'ऊ': 'Å',
    'ए': ',',
    'ऐ': ',s',
    'ओ': 'vks',
    'औ': 'vkS',
    'ऋ': '_',
    'क': 'd',
    'ख': '[k',
    'ग': 'x',
    'घ': '?k',
    'ङ': '³',
    'च': 'p',
    'छ': 'N',
    'ज': 't',
    'झ': '>',
    'ञ': '¥',
    'ट': 'V',
    'ठ': 'B',
    'ड': 'M',
    'ढ': '<',
    'ण': '.k',
    'त': 'r',
    'थ': 'Fk',
    'द': 'n',
    'ध': '/k',
    'न': 'u',
    'प': 'i',
    'फ': 'Q',
    'ब': 'c',
    'भ': 'Hk',
    'म': 'e',
    'य': ';',
    'र': 'j',
    'ल': 'y',
    'व': 'o',
    'श': '\'k',
    'ष': '"k',
    'स': 'l',
    'ह': 'g',
    'ळ': 'G',
    'क़': 'd+',
    'ख़': '[+k',
    'ग़': 'x+',
    'ज़': 't+',
    'ड़': 'M+',
    'ढ़': '<+',
    'फ़': 'Q+',
    'य़': ';+',
    'ा': 'k',
    'ि': '\uE001',
    'ी': 'h',
    'ु': 'q',
    'ू': 'w',
    'ृ': '`',
    'े': 's',
    'ै': 'S',
    'ो': 'ks',
    'ौ': 'kS',
    'ं': 'a',
    'ः': '%',
    'ँ': '¡',
    'ॅ': 'W',
    '्': '~',
    '़': '+',
    '।': 'A',
    '॥': 'AA',
    ',': ']',
    '.': '-',
    '-': '&',
    '/': '@',
    '(': '¼',
    ')': '½',
    '०': '0',
    '१': '1',
    '२': '2',
    '३': '3',
    '४': '4',
    '५': '5',
    '६': '6',
    '७': '7',
    '८': '8',
    '९': '9',
};

const halfConsonantRegex = new RegExp(
    `(${Object.keys(krutiHalfConsonantMap).join('|')})(?=[क-ह\u0958-\u095F])`,
    'g',
);

function convertUnicodePlainTextToKruti(text: string) {
    let output = text.normalize('NFC');
    const emailPlaceholders: Record<string, string> = {};

    // 1. Protect email addresses so they render in sans-serif instead of Kruti glyphs
    output = output.replace(
        /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
        (email) => {
            const token = `\uE010${Object.keys(emailPlaceholders).length}\uE011`;
            emailPlaceholders[token] =
                `<span style="font-family: sans-serif;">${email}</span>`;

            return token;
        },
    );

    // 2. Convert ASCII punctuation first before Kruti mapping introduces '.', '-', '/', etc.
    output = output.replace(/[,\-./()]/g, (char) => krutiCharMap[char] ?? char);

    // 3. Move reph (र्) to the end of the following syllable cluster using a temporary marker
    output = output.replace(
        /र्((?:[क-हक़-य़][़]?(?:्[क-हक़-य़][़]?)*)[ािीुूृेैोौंःँॅ]*)/g,
        (_, cluster: string) => `${cluster}\uE002`,
    );

    // 4. Move short-i matra (ि) before its Unicode consonant cluster (including half-consonants)
    output = output.replace(
        /((?:[क-हक़-य़][़]?्)*[क-हक़-य़][़]?)ि/g,
        '\uE001$1',
    );

    // 5. Replace multi-character conjuncts
    for (const [unicode, kruti] of krutiConjunctMap) {
        output = output.replaceAll(unicode, kruti);
    }

    // 6. Replace half-consonants that precede another consonant
    output = output.replace(
        halfConsonantRegex,
        (match) => krutiHalfConsonantMap[match] ?? match,
    );

    // 7. Replace remaining Devanagari characters and Hindi danda
    output = output.replace(/[\u0900-\u097F।॥]/g, (char) => {
        return krutiCharMap[char] ?? char;
    });

    // 8. Wrap colons so they render as ':' instead of Kruti 'रू'
    output = output.replaceAll(':', '<span style="font-family: sans-serif;">:</span>');

    // 9. Replace temporary markers with Kruti 'f' and 'Z'
    output = output.replaceAll('\uE001', 'f');
    output = output.replaceAll('\uE002', 'Z');

    // 10. Restore protected email addresses
    for (const [token, html] of Object.entries(emailPlaceholders)) {
        output = output.replaceAll(token, html);
    }

    return output;
}

export function toKrutiDevCompatibility(input: string) {
    return input
        .split(/(<[^>]+>|&[a-zA-Z0-9#]+;)/g)
        .map((segment) =>
            segment.startsWith('<') || segment.startsWith('&')
                ? segment
                : convertUnicodePlainTextToKruti(segment),
        )
        .join('');
}
