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

export const SAMPLE_OFFICE_ORDER_HINDI = {
    title: 'कार्यालय आदेश - जनगणना 2027 प्रशिक्षण',
    language_mode: 'hindi',
    reference_no: 'न.पा.म./जनगणना-2027/2026-27/2081',
    issued_on: '2026-12-16',
    subject_en: '',
    subject_hi: '',
    recipient_en: '',
    recipient_hi: '',
    header_en: '',
    header_hi:
        '<p style="text-align: right; font-size: 11px;">ई-मेल:- npmandar25@gmail.com</p><p style="text-align: center; font-size: 17px;"><strong>कार्यालय नगर जनगणना अधिकारी/अधिशाषी अधिकारी</strong></p><p style="text-align: center;"><strong>नगर पालिका मण्डार, जिला - सिरोही (राज.)</strong></p><p style="text-align: center; font-size: 12px;">उप-तहसील कार्यालय के सामने, मण्डार</p>',
    content_en: '',
    content_hi:
        '<p style="text-align: center;"><strong>।।कार्यालय आदेश।।</strong></p><p style="text-align: justify;">श्रीमान् निदेशक जनगणना कार्यालय निदेशालय राजस्थान जयपुर के आदेश के क्रम में जनगणना 2027 के द्वितीय चरण के लिए नियुक्त <strong>पर्यवेक्षकों/प्रगणकों</strong> का नगर निकाय स्तर पर प्रशिक्षण का आयोजन किया जा रहा हैं। उक्त प्रशिक्षण में पर्यवेक्षकों/प्रगणकों को प्रशिक्षित किया जाना हैं। जिसके लिए प्रशिक्षण बैच निर्धारित किया जाता हैं।</p><p style="text-align: center;"><strong>प्रशिक्षण स्थल : सर्वयोग इंटरनेशनल स्कूल सोनेला (मण्डार) जिला-सिरोही (राज0)।</strong><br><strong>समय : सुबह 9.30 से सायं 5.30 बजे तक</strong></p><table class="official-letter-table"><thead><tr><th style="text-align: center;">दिनांक</th><th style="text-align: center;">सुपरवाईजर सर्किल सं</th><th style="text-align: center;">बैच सं.</th><th style="text-align: center;">प्रतिभागियो की सं.</th><th style="text-align: center;">फील्ड ट्रेनर की सं.</th></tr></thead><tbody><tr><td style="text-align: center;">18.12.2026 से<br>19.12.2026 व<br>21.12.2026</td><td style="text-align: center;">001 से 006 तक</td><td style="text-align: center;">01</td><td style="text-align: center;">49</td><td style="text-align: center;">2</td></tr></tbody></table><p style="text-align: justify;">सभी पर्यवेक्षक/प्रगणको की सेवाए तत्काल प्रभाव से अधिग्रहित कर निर्देशित किया जाता हैं कि जनगणना-2027 प्रशिक्षण में भाग लेना सुनिश्चित करें, अन्यथा अनुपस्थित होने की स्थिति में जनगणना अधिनियमों के तहत अग्रिम कार्यवाही की जावेगी।</p><p>संलग्न : कार्मिको की सूची (सुपरवाईजर/प्रगणक)</p>',
    footer_en: '',
    footer_hi:
        '<p style="text-align: right; margin-top: 24px;"><strong>नगर जनगणना अधिकारी</strong><br>(जनगणना-2027)<br><strong>अधिशाषी अधिकारी</strong><br><strong>नगरपालिका मण्डार (राज.)</strong></p><table style="width: 100%; border: 0; border-collapse: collapse; margin-top: 10px;"><tbody><tr><td style="border: 0; padding: 0;">क्रमांक. न.पा.म./जनगणना-2027/2026-27/2082-2087</td><td style="border: 0; padding: 0; text-align: right;">दिनांक 16/12/2026</td></tr></tbody></table><p>प्रतिलिपि आवश्यक कार्यवाही एवं सूचनार्थ हेतु :-</p><ol><li>श्रीमान् प्रमुख जनगणना अधिकारी एवं जिला कलेक्टर महोदय, सिरोही।</li><li>श्रीमान् उपखण्ड चार्ज जनगणना अधिकारी (उपखण्ड अधिकारी) महोदय, रेवदर।</li><li>मुख्य ब्लॉक शिक्षा अधिकारी, समग्र शिक्षा, सिरोही को भेजकर लेख है कि उक्त आदेश में वर्णित सम्बन्धित कार्मिकों से उक्त आदेश की आज दिनांक तामिल करवाकर अविलम्ब पालना करवाया जाना सुनिश्चित करावे।</li><li>सम्बंधित कार्यालयाध्यक्ष ....................................... को पालनार्थ।</li><li>सबंधित कार्मिक ............................................. को पालनार्थ।</li><li>कार्यालय प्रति।</li></ol><p style="text-align: right; margin-top: 24px;"><strong>नगर जनगणना अधिकारी</strong><br>(जनगणना-2027)<br><strong>अधिशाषी अधिकारी</strong><br><strong>नगरपालिका मण्डार (राज.)</strong></p>',
};

