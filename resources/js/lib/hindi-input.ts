import Sanscript from 'sanscript';

const phraseOverrides: Array<[string, string]> = [
    ['jila shiksha adhikari', 'जिला शिक्षा अधिकारी'],
    ['jila collector', 'जिला कलेक्टर'],
    ['rajasthan sarkar', 'राजस्थान सरकार'],
    ['karyalay jila', 'कार्यालय जिला'],
    ['prati lipi', 'प्रतिलिपि'],
];

const wordOverrides: Record<string, string> = {
    aaj: 'आज',
    rajasthan: 'राजस्थान',
    sarkar: 'सरकार',
    karyalay: 'कार्यालय',
    karyalaya: 'कार्यालय',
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
    shikshak: 'शिक्षक',
    vidyarthi: 'विद्यार्थी',
    baithak: 'बैठक',
    karyakram: 'कार्यक्रम',
    nirdesh: 'निर्देश',
    tatkal: 'तत्काल',
    palanarth: 'पालनार्थ',
    suchanarth: 'सूचनार्थ',
    adhikari: 'अधिकारी',
    collector: 'कलेक्टर',
    prastut: 'प्रस्तुत',
    avashyak: 'आवश्यक',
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

const krutiPhraseMap: Array<[string, string]> = [
    ['क्ष', '{k'],
    ['ज्ञ', 'K'],
    ['श्र', 'J'],
    ['त्र', '='],
    ['त्त', 'Ùk'],
    ['क्त', 'ä'],
    ['क्र', 'Ø'],
    ['प्र', 'ç'],
    ['ग्र', 'xz'],
    ['द्र', 'æ'],
    ['द्द', 'í'],
    ['ट्ट', 'ê'],
    ['ट्ठ', 'ë'],
    ['ड्ड', 'ì'],
    ['ड्ढ', 'ï'],
    ['हृ', 'â'],
    ['रु', '#'],
    ['रू', ':'],
];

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
    'ि': 'f',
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
    '।': 'A',
    ',': ']',
    '.': '-',
    '-': '&',
    '/': '@',
    '०': 'å',
    '१': 'ƒ',
    '२': '„',
    '३': '…',
    '४': '†',
    '५': '‡',
    '६': 'ˆ',
    '७': '‰',
    '८': 'Š',
    '९': '‹',
};

function convertUnicodePlainTextToKruti(text: string) {
    let output = text.normalize('NFC');

    for (const [unicode, kruti] of krutiPhraseMap) {
        output = output.replaceAll(unicode, kruti);
    }

    output = output.replace(
        /र्((?:[क-हक़-य़][़]?(?:्[क-हक़-य़][़]?)*)[ािीुूृेैोौंःँॅ]*)/g,
        (_, cluster: string) => `${cluster}Z`,
    );

    output = output.replace(/[\u0900-\u097F]|।/g, (char) => {
        return krutiCharMap[char] ?? char;
    });

    output = output.replace(
        /((?:[A-Za-zÀ-ÿ+?@[\]{};"'=<>\\/|`~\-]+))f/g,
        'f$1',
    );

    output = output.replace(
        /((?:[A-Za-zÀ-ÿ+?@[\]{};"'=<>\\/|`~\-]+))(ks|kS|k|h|q|w|`|s|S|W|a|%|¡)Z/g,
        '$1Z$2',
    );

    return output;
}

export function toKrutiDevCompatibility(input: string) {
    return input
        .split(/(<[^>]+>)/g)
        .map((segment) =>
            segment.startsWith('<')
                ? segment
                : convertUnicodePlainTextToKruti(segment),
        )
        .join('');
}
