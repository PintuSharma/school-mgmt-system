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

export function transliterateHindiPhonetic(input: string) {
    return input.replace(/[A-Za-z0-9]+/g, (token) => transliterateToken(token));
}

export function toKrutiDevCompatibility(input: string) {
    return input.normalize('NFC');
}
