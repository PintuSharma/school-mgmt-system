<?php

namespace Database\Seeders;

use App\Models\Tenant\OfficialLetter;
use App\Models\Tenant\OfficialLetterTemplate;
use App\Models\Tenant\User;
use Illuminate\Database\Seeder;

class TenantDemoOfficialLetterSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::query()->orderBy('id')->first();

        $templates = collect($this->templates())
            ->mapWithKeys(function (array $item) use ($creator): array {
                $template = OfficialLetterTemplate::query()->updateOrCreate(
                    [
                        'name' => $item['name'],
                    ],
                    [
                        'language_mode' => $item['language_mode'],
                        'header_en' => $item['header_en'],
                        'header_hi' => $item['header_hi'],
                        'header_hi_kruti' => $item['header_hi'],
                        'content_en' => $item['content_en'],
                        'content_hi' => $item['content_hi'],
                        'content_hi_kruti' => $item['content_hi'],
                        'footer_en' => $item['footer_en'],
                        'footer_hi' => $item['footer_hi'],
                        'footer_hi_kruti' => $item['footer_hi'],
                        'created_by' => $creator?->id,
                        'updated_by' => $creator?->id,
                    ],
                );

                return [$item['name'] => $template];
            });

        foreach ($this->letters() as $item) {
            OfficialLetter::query()->updateOrCreate(
                [
                    'title' => $item['title'],
                ],
                [
                    'template_id' => $templates[$item['template_name']]->id ?? null,
                    'language_mode' => $item['language_mode'],
                    'status' => $item['status'],
                    'reference_no' => $item['reference_no'],
                    'issued_on' => $item['issued_on'],
                    'subject' => $item['subject_en'],
                    'subject_en' => $item['subject_en'],
                    'subject_hi' => $item['subject_hi'],
                    'recipient' => $item['recipient_hi'],
                    'recipient_en' => $item['recipient_en'],
                    'recipient_hi' => $item['recipient_hi'],
                    'header_en' => $item['header_en'],
                    'header_hi' => $item['header_hi'],
                    'header_hi_kruti' => $item['header_hi'],
                    'content_en' => $item['content_en'],
                    'content_hi' => $item['content_hi'],
                    'content_hi_kruti' => $item['content_hi'],
                    'footer_en' => $item['footer_en'],
                    'footer_hi' => $item['footer_hi'],
                    'footer_hi_kruti' => $item['footer_hi'],
                    'meta' => [
                        'seeded_by' => self::class,
                        'demo' => true,
                        'editable_demo' => true,
                    ],
                    'created_by' => $creator?->id,
                    'updated_by' => $creator?->id,
                    'published_at' => $item['status'] === 'published' ? now()->subDays(1) : null,
                ],
            );
        }
    }

    protected function templates(): array
    {
        return [
            [
                'name' => 'District Office Order Format',
                'language_mode' => 'bilingual',
                'header_en' => '<p>Office of the District Census Officer and District Collector, Sirohi (Raj.)</p><p><strong>Official Order</strong></p>',
                'header_hi' => '<p>कार्यालय प्रमुख जनगणना अधिकारी एवं जिला कलेक्टर, सिरोही (राज.)</p><p><strong>संशोधित आदेश</strong></p>',
                'content_en' => '<p>In continuation of the earlier office order, the following staff members are deputed for official training and field responsibilities.</p><p>All concerned are directed to remain present as per time schedule.</p>',
                'content_hi' => '<p>पूर्व आदेश के क्रम में निम्नांकित कार्मिकों को प्रशिक्षण एवं क्षेत्रीय दायित्व हेतु नियुक्त किया जाता है।</p><p>समस्त संबंधित अधिकारी एवं कर्मचारी निर्धारित समयानुसार उपस्थित होना सुनिश्चित करें।</p>',
                'footer_en' => '<p>District Census Officer</p><p>and Additional District Collector</p><p>Sirohi</p>',
                'footer_hi' => '<p>जिला जनगणना अधिकारी</p><p>एवं अतिरिक्त जिला कलेक्टर</p><p>सिरोही</p>',
            ],
            [
                'name' => 'Editable School Letter Draft',
                'language_mode' => 'english',
                'header_en' => '<p><strong>[Edit School / Office Name Here]</strong></p><p>[Edit Department / Address Here]</p>',
                'header_hi' => '<p><strong>[यहाँ विद्यालय / कार्यालय का नाम लिखें]</strong></p><p>[यहाँ विभाग / पता लिखें]</p>',
                'content_en' => '<p>[Edit opening paragraph here.]</p><p>[Edit detailed instructions, list, or order text here.]</p><ul><li>[Editable point 1]</li><li>[Editable point 2]</li><li>[Editable point 3]</li></ul>',
                'content_hi' => '<p>[यहाँ प्रारंभिक अनुच्छेद लिखें।]</p><p>[यहाँ मुख्य आदेश / सूचना / निर्देश लिखें।]</p><ul><li>[संपादन योग्य बिंदु 1]</li><li>[संपादन योग्य बिंदु 2]</li><li>[संपादन योग्य बिंदु 3]</li></ul>',
                'footer_en' => '<p>[Edit signatory name]</p><p>[Edit designation]</p><p>[Edit office / district]</p>',
                'footer_hi' => '<p>[हस्ताक्षरकर्ता का नाम लिखें]</p><p>[पदनाम लिखें]</p><p>[कार्यालय / जिला लिखें]</p>',
            ],
            [
                'name' => 'Office Order Header & Footer (कार्यालय आदेश प्रारूप)',
                'language_mode' => 'hindi',
                'header_en' => '',
                'header_hi' => '<p style="text-align: right; font-size: 11px;">ई-मेल:- npmandar25@gmail.com</p><p style="text-align: center; font-size: 17px;"><strong>कार्यालय नगर जनगणना अधिकारी/अधिशाषी अधिकारी</strong></p><p style="text-align: center;"><strong>नगर पालिका मण्डार, जिला - सिरोही (राज.)</strong></p><p style="text-align: center; font-size: 12px;">उप-तहसील कार्यालय के सामने, मण्डार</p>',
                'content_en' => '',
                'content_hi' => '',
                'footer_en' => '',
                'footer_hi' => '<p style="text-align: right; margin-top: 24px;"><strong>नगर जनगणना अधिकारी</strong><br>(जनगणना-2027)<br><strong>अधिशाषी अधिकारी</strong><br><strong>नगरपालिका मण्डार (राज.)</strong></p><table style="width: 100%; border: 0; border-collapse: collapse; margin-top: 10px;"><tbody><tr><td style="border: 0; padding: 0;">क्रमांक. न.पा.म./जनगणना-2027/2026-27/2082-2087</td><td style="border: 0; padding: 0; text-align: right;">दिनांक 16/12/2026</td></tr></tbody></table><p>प्रतिलिपि आवश्यक कार्यवाही एवं सूचनार्थ हेतु :-</p><ol><li>श्रीमान् प्रमुख जनगणना अधिकारी एवं जिला कलेक्टर महोदय, सिरोही।</li><li>श्रीमान् उपखण्ड चार्ज जनगणना अधिकारी (उपखण्ड अधिकारी) महोदय, रेवदर।</li><li>मुख्य ब्लॉक शिक्षा अधिकारी, समग्र शिक्षा, सिरोही को भेजकर लेख है कि उक्त आदेश में वर्णित सम्बन्धित कार्मिकों से उक्त आदेश की आज दिनांक तामिल करवाकर अविलम्ब पालना करवाया जाना सुनिश्चित करावे।</li><li>सम्बंधित कार्यालयाध्यक्ष ....................................... को पालनार्थ।</li><li>सबंधित कार्मिक ............................................. को पालनार्थ।</li><li>कार्यालय प्रति।</li></ol><p style="text-align: right; margin-top: 24px;"><strong>नगर जनगणना अधिकारी</strong><br>(जनगणना-2027)<br><strong>अधिशाषी अधिकारी</strong><br><strong>नगरपालिका मण्डार (राज.)</strong></p>',
            ],
        ];
    }

    protected function letters(): array
    {
        return [
            [
                'template_name' => 'Office Order Header & Footer (कार्यालय आदेश प्रारूप)',
                'language_mode' => 'hindi',
                'title' => 'कार्यालय आदेश - जनगणना 2027 प्रशिक्षण (मण्डार)',
                'status' => 'published',
                'reference_no' => 'न.पा.म./जनगणना-2027/2026-27/2081',
                'issued_on' => '2026-12-16',
                'subject_en' => '',
                'subject_hi' => '',
                'recipient_en' => '',
                'recipient_hi' => '',
                'header_en' => '',
                'header_hi' => '<p style="text-align: right; font-size: 11px;">ई-मेल:- npmandar25@gmail.com</p><p style="text-align: center; font-size: 17px;"><strong>कार्यालय नगर जनगणना अधिकारी/अधिशाषी अधिकारी</strong></p><p style="text-align: center;"><strong>नगर पालिका मण्डार, जिला - सिरोही (राज.)</strong></p><p style="text-align: center; font-size: 12px;">उप-तहसील कार्यालय के सामने, मण्डार</p>',
                'content_en' => '',
                'content_hi' => '<p style="text-align: center;"><strong>।।कार्यालय आदेश।।</strong></p><p style="text-align: justify;">श्रीमान् निदेशक जनगणना कार्यालय निदेशालय राजस्थान जयपुर के आदेश के क्रम में जनगणना 2027 के द्वितीय चरण के लिए नियुक्त <strong>पर्यवेक्षकों/प्रगणकों</strong> का नगर निकाय स्तर पर प्रशिक्षण का आयोजन किया जा रहा हैं। उक्त प्रशिक्षण में पर्यवेक्षकों/प्रगणकों को प्रशिक्षित किया जाना हैं। जिसके लिए प्रशिक्षण बैच निर्धारित किया जाता हैं।</p><p style="text-align: center;"><strong>प्रशिक्षण स्थल : सर्वयोग इंटरनेशनल स्कूल सोनेला (मण्डार) जिला-सिरोही (राज0)।</strong><br><strong>समय : सुबह 9.30 से सायं 5.30 बजे तक</strong></p><table class="official-letter-table"><thead><tr><th style="text-align: center;">दिनांक</th><th style="text-align: center;">सुपरवाईजर सर्किल सं</th><th style="text-align: center;">बैच सं.</th><th style="text-align: center;">प्रतिभागियो की सं.</th><th style="text-align: center;">फील्ड ट्रेनर की सं.</th></tr></thead><tbody><tr><td style="text-align: center;">18.12.2026 से<br>19.12.2026 व<br>21.12.2026</td><td style="text-align: center;">001 से 006 तक</td><td style="text-align: center;">01</td><td style="text-align: center;">49</td><td style="text-align: center;">2</td></tr></tbody></table><p style="text-align: justify;">सभी पर्यवेक्षक/प्रगणको की सेवाए तत्काल प्रभाव से अधिग्रहित कर निर्देशित किया जाता हैं कि जनगणना-2027 प्रशिक्षण में भाग लेना सुनिश्चित करें, अन्यथा अनुपस्थित होने की स्थिति में जनगणना अधिनियमों के तहत अग्रिम कार्यवाही की जावेगी।</p><p>संलग्न : कार्मिको की सूची (सुपरवाईजर/प्रगणक)</p>',
                'footer_en' => '',
                'footer_hi' => '<p style="text-align: right; margin-top: 24px;"><strong>नगर जनगणना अधिकारी</strong><br>(जनगणना-2027)<br><strong>अधिशाषी अधिकारी</strong><br><strong>नगरपालिका मण्डार (राज.)</strong></p><table style="width: 100%; border: 0; border-collapse: collapse; margin-top: 10px;"><tbody><tr><td style="border: 0; padding: 0;">क्रमांक. न.पा.म./जनगणना-2027/2026-27/2082-2087</td><td style="border: 0; padding: 0; text-align: right;">दिनांक 16/12/2026</td></tr></tbody></table><p>प्रतिलिपि आवश्यक कार्यवाही एवं सूचनार्थ हेतु :-</p><ol><li>श्रीमान् प्रमुख जनगणना अधिकारी एवं जिला कलेक्टर महोदय, सिरोही।</li><li>श्रीमान् उपखण्ड चार्ज जनगणना अधिकारी (उपखण्ड अधिकारी) महोदय, रेवदर।</li><li>मुख्य ब्लॉक शिक्षा अधिकारी, समग्र शिक्षा, सिरोही को भेजकर लेख है कि उक्त आदेश में वर्णित सम्बन्धित कार्मिकों से उक्त आदेश की आज दिनांक तामिल करवाकर अविलम्ब पालना करवाया जाना सुनिश्चित करावे।</li><li>सम्बंधित कार्यालयाध्यक्ष ....................................... को पालनार्थ।</li><li>सबंधित कार्मिक ............................................. को पालनार्थ।</li><li>कार्यालय प्रति।</li></ol><p style="text-align: right; margin-top: 24px;"><strong>नगर जनगणना अधिकारी</strong><br>(जनगणना-2027)<br><strong>अधिशाषी अधिकारी</strong><br><strong>नगरपालिका मण्डार (राज.)</strong></p>',
            ],
            [
                'template_name' => 'District Office Order Format',
                'language_mode' => 'bilingual',
                'title' => 'Field Trainer Appointment Order 2026',
                'status' => 'published',
                'reference_no' => 'सांख्यिकी/जनगणना-2027/2026-27/78',
                'issued_on' => '2026-04-21',
                'subject_en' => 'Revised order for appointment of master trainers and field trainers for Census 2027 training.',
                'subject_hi' => 'जनगणना 2027 प्रशिक्षण हेतु मास्टर ट्रेनर एवं फील्ड ट्रेनर नियुक्ति के संबंध में संशोधित आदेश।',
                'recipient_en' => '<ol><li>Director, Census Operations, Rajasthan, Jaipur</li><li>Joint Director, Economics and Statistics Department, Jaipur</li><li>Sub Divisional Officer, Shivganj and Pindwara</li></ol>',
                'recipient_hi' => '<p>प्रति,</p><ol><li>श्रीमान निदेशक महोदय, जनगणना कार्य निदेशालय, राजस्थान जयपुर।</li><li>श्रीमान निदेशक एवं संयुक्त शासन सचिव, आर्थिक एवं सांख्यिकी निदेशालय, जयपुर।</li><li>उपखण्ड अधिकारी, शिवगंज एवं पिण्डवाड़ा।</li></ol>',
                'header_en' => '<p>Government of Rajasthan</p><p><strong>Office of the Chief Census Officer and District Collector, Sirohi (Raj.)</strong></p>',
                'header_hi' => '<p>राजस्थान सरकार</p><p><strong>कार्यालय प्रमुख जनगणना अधिकारी एवं जिला कलेक्टर, सिरोही (राज.)</strong></p>',
                'content_en' => '<p>With reference to the office order dated 12.04.2026, the following master trainers and field trainers are deputed for the first phase Census 2027 training camp.</p><p>They shall remain present on 22.04.2026 and 24.04.2026 from 09:30 AM to 05:30 PM at Gayatri Bhatt Polytechnic College, Mandwa Road, Sirohi for district-level training.</p><p>The concerned controlling officers shall relieve them in time and ensure compliance.</p>',
                'content_hi' => '<p>कार्यालय के आदेश क्रमांक सांख्यिकी/जनगणना-2027/2025-26/राजकाज रेफ. नं. 21560847 दिनांक 12.04.2026 के अंतर्गत जनगणना 2027 के प्रथम चरण हेतु नियुक्ति की गई थी।</p><p>अब निम्नांकित मास्टर ट्रेनर एवं फील्ड ट्रेनर को दिनांक 22.04.2026 एवं 24.04.2026 को प्रातः 09:30 से सायं 05:30 बजे तक गायत्री भट्ट पॉलीटेक्निक कॉलेज, माण्डवा रोड, सिरोही में जिला स्तरीय प्रशिक्षण हेतु उपस्थित होना सुनिश्चित करना है।</p><p>चार्ज अधिकारी संबंधित कार्मिकों को समय पर कार्यमुक्त कर प्रशिक्षण में उपस्थिति सुनिश्चित करें।</p>',
                'footer_en' => '<p>District Census Officer</p><p>and Additional District Collector</p><p>Sirohi</p>',
                'footer_hi' => '<p>जिला जनगणना अधिकारी</p><p>एवं अतिरिक्त जिला कलेक्टर</p><p>सिरोही</p>',
            ],
            [
                'template_name' => 'District Office Order Format',
                'language_mode' => 'bilingual',
                'title' => 'Compliance and Copy Distribution Order',
                'status' => 'draft',
                'reference_no' => 'क्रमांक: 79-85/21.04.2026',
                'issued_on' => '2026-04-21',
                'subject_en' => 'For compliance and necessary action regarding attendance in training programme.',
                'subject_hi' => 'प्रशिक्षण कार्यक्रम में उपस्थिति एवं आवश्यक कार्यवाही हेतु।',
                'recipient_en' => '<p>For information and necessary compliance to all concerned officers, charge officers, and appointed trainers.</p><p>Copy enclosed for record.</p>',
                'recipient_hi' => '<p>प्रतिलिपि:- सूचनार्थ एवं आवश्यक कार्यवाही हेतु।</p><p>समस्त संबंधित अधिकारी, चार्ज अधिकारी, मास्टर ट्रेनर एवं फील्ड ट्रेनर को पालनार्थ प्रेषित।</p>',
                'header_en' => '<p><strong>Office of the District Census Officer and Additional District Collector, Sirohi</strong></p>',
                'header_hi' => '<p><strong>कार्यालय जिला जनगणना अधिकारी एवं अतिरिक्त जिला कलेक्टर, सिरोही</strong></p>',
                'content_en' => '<ol><li>All controlling officers shall issue relieving orders in advance.</li><li>Attendance of every appointed trainer shall be recorded in the district training register.</li><li>A compliance report shall be submitted to the district office after completion of the training session.</li></ol>',
                'content_hi' => '<ol><li>समस्त चार्ज अधिकारी नियुक्त कार्मिकों को प्रशिक्षण में उपस्थिति हेतु समय पर कार्यमुक्त करें।</li><li>प्रत्येक नियुक्त मास्टर ट्रेनर/फील्ड ट्रेनर की उपस्थिति जिला प्रशिक्षण पंजिका में अंकित की जाए।</li><li>प्रशिक्षण पूर्ण होने के पश्चात अनुपालन प्रतिवेदन जिला कार्यालय को उपलब्ध कराया जाए।</li></ol>',
                'footer_en' => '<p>By Order</p><p>District Census Officer, Sirohi</p>',
                'footer_hi' => '<p>आदेशानुसार,</p><p>जिला जनगणना अधिकारी, सिरोही</p>',
            ],
            [
                'template_name' => 'Editable School Letter Draft',
                'language_mode' => 'hindi',
                'title' => 'Editable Final Letter Draft',
                'status' => 'draft',
                'reference_no' => 'ड्राफ्ट/संपादन/2026-27/01',
                'issued_on' => '2026-04-22',
                'subject_en' => 'Editable sample for final school letter.',
                'subject_hi' => 'अंतिम विद्यालय पत्र हेतु संपादन योग्य नमूना।',
                'recipient_en' => '<p>[Edit final recipient details here]</p>',
                'recipient_hi' => '<p>[यहाँ अंतिम प्राप्तकर्ता का विवरण लिखें]</p>',
                'header_en' => '<p><strong>[Edit final office header here]</strong></p>',
                'header_hi' => '<p><strong>[यहाँ अंतिम कार्यालय शीर्षक लिखें]</strong></p>',
                'content_en' => '<p>[Open this draft and replace each placeholder with your final letter content.]</p>',
                'content_hi' => '<p>[इस ड्राफ्ट को खोलकर प्रत्येक प्लेसहोल्डर को अपने अंतिम पत्र के पाठ से बदलें।]</p><p>[आप हेडर, मुख्य सामग्री और फुटर तीनों को संपादित कर सकते हैं।]</p>',
                'footer_en' => '<p>[Edit final signatory block here]</p>',
                'footer_hi' => '<p>[यहाँ अंतिम हस्ताक्षर ब्लॉक लिखें]</p>',
            ],
        ];
    }
}
