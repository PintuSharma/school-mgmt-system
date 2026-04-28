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

        $template = OfficialLetterTemplate::query()->updateOrCreate(
            [
                'name' => 'District Office Order Format',
            ],
            [
                'language_mode' => 'bilingual',
                'header_en' => implode("\n", [
                    'Office of the District Census Officer and District Collector, Sirohi (Raj.)',
                    'Official Order',
                ]),
                'header_hi' => implode("\n", [
                    'कार्यालय प्रमुख जनगणना अधिकारी एवं जिला कलेक्टर, सिरोही (राज.)',
                    'संशोधित आदेश',
                ]),
                'header_hi_kruti' => implode("\n", [
                    'कार्यालय प्रमुख जनगणना अधिकारी एवं जिला कलेक्टर, सिरोही (राज.)',
                    'संशोधित आदेश',
                ]),
                'content_en' => implode("\n", [
                    'In continuation of the earlier office order, the following staff members are deputed for official training and field responsibilities.',
                    'All concerned are directed to remain present as per time schedule.',
                ]),
                'content_hi' => implode("\n", [
                    'पूर्व आदेश के क्रम में निम्नांकित कार्मिकों को प्रशिक्षण एवं क्षेत्रीय दायित्व हेतु नियुक्त किया जाता है।',
                    'समस्त संबंधित अधिकारी एवं कर्मचारी निर्धारित समयानुसार उपस्थित होना सुनिश्चित करें।',
                ]),
                'content_hi_kruti' => implode("\n", [
                    'पूर्व आदेश के क्रम में निम्नांकित कार्मिकों को प्रशिक्षण एवं क्षेत्रीय दायित्व हेतु नियुक्त किया जाता है।',
                    'समस्त संबंधित अधिकारी एवं कर्मचारी निर्धारित समयानुसार उपस्थित होना सुनिश्चित करें।',
                ]),
                'footer_en' => implode("\n", [
                    'District Census Officer',
                    'and Additional District Collector',
                    'Sirohi',
                ]),
                'footer_hi' => implode("\n", [
                    'जिला जनगणना अधिकारी',
                    'एवं अतिरिक्त जिला कलेक्टर',
                    'सिरोही',
                ]),
                'footer_hi_kruti' => implode("\n", [
                    'जिला जनगणना अधिकारी',
                    'एवं अतिरिक्त जिला कलेक्टर',
                    'सिरोही',
                ]),
                'created_by' => $creator?->id,
                'updated_by' => $creator?->id,
            ],
        );

        foreach ($this->letters() as $item) {
            OfficialLetter::query()->updateOrCreate(
                [
                    'title' => $item['title'],
                ],
                [
                    'template_id' => $template->id,
                    'language_mode' => 'bilingual',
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
                    ],
                    'created_by' => $creator?->id,
                    'updated_by' => $creator?->id,
                    'published_at' => $item['status'] === 'published' ? now()->subDays(1) : null,
                ],
            );
        }
    }

    protected function letters(): array
    {
        return [
            [
                'title' => 'Field Trainer Appointment Order 2026',
                'status' => 'published',
                'reference_no' => 'सांख्यिकी/जनगणना-2027/2026-27/78',
                'issued_on' => '2026-04-21',
                'subject_en' => 'Revised order for appointment of master trainers and field trainers for Census 2027 training.',
                'subject_hi' => 'जनगणना 2027 प्रशिक्षण हेतु मास्टर ट्रेनर एवं फील्ड ट्रेनर नियुक्ति के संबंध में संशोधित आदेश।',
                'recipient_en' => implode("\n", [
                    '1. Director, Census Operations, Rajasthan, Jaipur',
                    '2. Joint Director, Economics and Statistics Department, Jaipur',
                    '3. Sub Divisional Officer, Shivganj and Pindwara',
                ]),
                'recipient_hi' => implode("\n", [
                    'प्रति,',
                    '1. श्रीमान निदेशक महोदय, जनगणना कार्य निदेशालय, राजस्थान जयपुर।',
                    '2. श्रीमान निदेशक एवं संयुक्त शासन सचिव, आर्थिक एवं सांख्यिकी निदेशालय, जयपुर।',
                    '3. उपखण्ड अधिकारी, शिवगंज एवं पिण्डवाड़ा।',
                ]),
                'header_en' => implode("\n", [
                    'Government of Rajasthan',
                    'Office of the Chief Census Officer and District Collector, Sirohi (Raj.)',
                ]),
                'header_hi' => implode("\n", [
                    'राजस्थान सरकार',
                    'कार्यालय प्रमुख जनगणना अधिकारी एवं जिला कलेक्टर, सिरोही (राज.)',
                ]),
                'content_en' => implode("\n\n", [
                    'With reference to the office order dated 12.04.2026, the following master trainers and field trainers are deputed for the first phase Census 2027 training camp.',
                    'They shall remain present on 22.04.2026 and 24.04.2026 from 09:30 AM to 05:30 PM at Gayatri Bhatt Polytechnic College, Mandwa Road, Sirohi for district-level training.',
                    'The concerned controlling officers shall relieve them in time and ensure compliance.',
                ]),
                'content_hi' => implode("\n\n", [
                    'कार्यालय के आदेश क्रमांक सांख्यिकी/जनगणना-2027/2025-26/राजकाज रेफ. नं. 21560847 दिनांक 12.04.2026 के अंतर्गत जनगणना 2027 के प्रथम चरण हेतु नियुक्ति की गई थी।',
                    'अब निम्नांकित मास्टर ट्रेनर एवं फील्ड ट्रेनर को दिनांक 22.04.2026 एवं 24.04.2026 को प्रातः 09:30 से सायं 05:30 बजे तक गायत्री भट्ट पॉलीटेक्निक कॉलेज, माण्डवा रोड, सिरोही में जिला स्तरीय प्रशिक्षण हेतु उपस्थित होना सुनिश्चित करना है।',
                    'चार्ज अधिकारी संबंधित कार्मिकों को समय पर कार्यमुक्त कर प्रशिक्षण में उपस्थिति सुनिश्चित करें।',
                ]),
                'footer_en' => implode("\n", [
                    'District Census Officer',
                    'and Additional District Collector',
                    'Sirohi',
                ]),
                'footer_hi' => implode("\n", [
                    'जिला जनगणना अधिकारी',
                    'एवं अतिरिक्त जिला कलेक्टर',
                    'सिरोही',
                ]),
            ],
            [
                'title' => 'Compliance and Copy Distribution Order',
                'status' => 'draft',
                'reference_no' => 'क्रमांक: 79-85/21.04.2026',
                'issued_on' => '2026-04-21',
                'subject_en' => 'For compliance and necessary action regarding attendance in training programme.',
                'subject_hi' => 'प्रशिक्षण कार्यक्रम में उपस्थिति एवं आवश्यक कार्यवाही हेतु।',
                'recipient_en' => implode("\n", [
                    'For information and necessary compliance to all concerned officers, charge officers, and appointed trainers.',
                    'Copy enclosed for record.',
                ]),
                'recipient_hi' => implode("\n", [
                    'प्रतिलिपि:- सूचनार्थ एवं आवश्यक कार्यवाही हेतु।',
                    'समस्त संबंधित अधिकारी, चार्ज अधिकारी, मास्टर ट्रेनर एवं फील्ड ट्रेनर को पालनार्थ प्रेषित।',
                ]),
                'header_en' => 'Office of the District Census Officer and Additional District Collector, Sirohi',
                'header_hi' => 'कार्यालय जिला जनगणना अधिकारी एवं अतिरिक्त जिला कलेक्टर, सिरोही',
                'content_en' => implode("\n", [
                    '1. All controlling officers shall issue relieving orders in advance.',
                    '2. Attendance of every appointed trainer shall be recorded in the district training register.',
                    '3. A compliance report shall be submitted to the district office after completion of the training session.',
                ]),
                'content_hi' => implode("\n", [
                    '1. समस्त चार्ज अधिकारी नियुक्त कार्मिकों को प्रशिक्षण में उपस्थिति हेतु समय पर कार्यमुक्त करें।',
                    '2. प्रत्येक नियुक्त मास्टर ट्रेनर/फील्ड ट्रेनर की उपस्थिति जिला प्रशिक्षण पंजिका में अंकित की जाए।',
                    '3. प्रशिक्षण पूर्ण होने के पश्चात अनुपालन प्रतिवेदन जिला कार्यालय को उपलब्ध कराया जाए।',
                ]),
                'footer_en' => implode("\n", [
                    'By Order',
                    'District Census Officer, Sirohi',
                ]),
                'footer_hi' => implode("\n", [
                    'आदेशानुसार,',
                    'जिला जनगणना अधिकारी, सिरोही',
                ]),
            ],
        ];
    }
}
