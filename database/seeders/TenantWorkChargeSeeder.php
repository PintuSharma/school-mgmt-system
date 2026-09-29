<?php

namespace Database\Seeders;

use App\Models\Tenant\WorkCharge;
use Illuminate\Database\Seeder;

class TenantWorkChargeSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->charges() as $order => [$english, $hindi]) {
            [$groupEnglish, $groupHindi] = $this->groupFor($english);
            WorkCharge::query()->updateOrCreate(
                ['name_en' => $english],
                [
                    'group_name_en' => $groupEnglish,
                    'group_name_hi' => $groupHindi,
                    'name_hi' => $hindi,
                    'sort_order' => $order + 1,
                ],
            );
        }
    }

    /** @return array{0: string, 1: string} */
    private function groupFor(string $charge): array
    {
        $groups = [
            'Scholarship and Student Welfare' => ['छात्रवृत्ति', 'Scholarship', 'INSPIRE', 'Aapni Laado', 'CWSN', 'Palanhar', 'Rajshree', 'Accident Insurance', 'NSP', 'Girl Education'],
            'Examinations and Assessments' => ['Examination', 'Exam', 'NMMS', 'NAS', 'Board', 'NIOS', 'MSRA', 'SIQE', 'CCE', 'Talent Search'],
            'School Administration and Records' => ['Charge /', 'IFMS', 'Service Book', 'Office', 'Attendance', 'C.L.', 'S.R.', 'Household', 'Annual School Plan', 'Bank /', 'Staff Meeting'],
            'Academic and Digital Portals' => ['Teachers Arrangement', 'Mentor Teacher', 'Mentor Teacher', 'Gyan Sankalp', 'Shala Darpan', 'UDISE', 'ICT', 'Internet', 'Shala Siddhi'],
            'Student Health, Safety and Welfare' => ['Child Safety', 'Beti Bachao', 'Garima', 'Sanitary', 'Iron Folic', 'Health', 'Self-Defence', 'Fit India', 'School Health', 'Pink and Blue'],
            'Activities, Events and Environment' => ['NSS', 'SPC,', 'Tree Plantation', 'Harit Pathshala', 'Programme', 'Career Day', 'Gargi', 'Festival', 'Cultural', 'Meena', 'No Bag', 'Prayer', 'Kaushal'],
            'Facilities, Maintenance and Supplies' => ['Transport Voucher', 'Electricity', 'Building', 'Cleanliness', 'Old Building', 'Store', 'MDM', 'Sanitary Napkins'],
        ];

        foreach ($groups as $name => $keywords) {
            foreach ($keywords as $keyword) {
                if (str_contains($charge, $keyword)) {
                    return [$name, match ($name) {
                        'Scholarship and Student Welfare' => 'छात्रवृत्ति एवं विद्यार्थी हितकल्याण',
                        'Examinations and Assessments' => 'परीक्षा एवं मूल्यांकन',
                        'School Administration and Records' => 'विद्यालय प्रशासन एवं अभिलेख',
                        'Academic and Digital Portals' => 'शैक्षणिक एवं डिजिटल पोर्टल',
                        'Student Health, Safety and Welfare' => 'विद्यार्थी स्वास्थ्य, सुरक्षा एवं कल्याण',
                        'Activities, Events and Environment' => 'गतिविधियाँ, कार्यक्रम एवं पर्यावरण',
                        default => 'सुविधाएँ, रखरखाव एवं सामग्री',
                    }];
                }
            }
        }

        return ['General School Responsibilities', 'सामान्य विद्यालयीय दायित्व'];
    }

    /** @return array<int, array{0: string, 1: string}> */
    private function charges(): array
    {
        return [
            ['Charge / General In-charge', 'प्रभार'], ['KGBV In-charge', 'केजीबीवी प्रभारी'], ['SNA', 'एसएनए'], ['IFMS', 'आईएफएमएस'],
            ['Teachers Arrangement', 'टीचर्स अरेंजमेंट'], ['Service Book', 'सर्विस बुक'], ['Office In-charge', 'कार्यालय प्रभारी'],
            ['Employee Attendance Register Maintenance', 'कर्मचारी उपस्थिति पंजिका संधारण'], ['C.L. File Maintenance and Other Work', 'सी.एल. फाइल संधारण, अन्य कार्य'],
            ['Scholarship and All Student Welfare Schemes', 'छात्रवृत्ति एवं समस्त विद्यार्थी हितकारी योजनाएँ'], ['Girl Education Promotion Scheme', 'बालिका शिक्षा प्रोत्साहन योजना'],
            ['INSPIRE Award', 'इंस्पायर अवार्ड'], ['Aapni Laado', 'आपणी लाड़ो'], ['CWSN Welfare Schemes', 'सीडब्ल्यूएसएन हितार्थ योजनाएँ'],
            ['NMMS Examination', 'एनएमएमएस परीक्षा'], ['National / State Talent Search Scheme', 'राष्ट्रीय / राज्य प्रतिभा खोज योजना'],
            ['Transport Voucher', 'ट्रांसपोर्ट वाउचर'], ['Navodaya Vidyalaya Entrance Examination', 'नवोदय विद्यालय प्रवेश परीक्षा'],
            ['Palanhar, KGBV STDTR', 'पालनहार, केजीबीवी एसटीडीटीआर'], ['Chief Minister Rajshree Scheme', 'मुख्यमंत्री राजश्री योजना'],
            ['NAS Examination', 'एनएएस परीक्षा'], ['Student Accident Insurance', 'विद्यार्थी दुर्घटना बीमा'], ['NSP Portal In-charge', 'एनएसपी पोर्टल प्रभारी'],
            ['Free Textbook / FTB', 'निःशुल्क पाठ्यपुस्तक / एफटीबी'], ['Board Examination V, VIII, X and XII', 'बोर्ड परीक्षा V, VIII, X एवं XII'],
            ['Mentor Teacher (Head Teacher CCE/SIQE Mentor)', 'मेंटर टीचर (हेड टीचर सीसीई/एसआईक्यूई मेंटर)'],
            ['NSS / Bicycle Distribution / Uniform Distribution', 'एनएसएस / साइकिल वितरण / यूनिफॉर्म वितरण'],
            ['SPC, Youth and Eco, Other Work', 'एसपीसी, यूथ एवं ईको, अन्य कार्य'], ['Tree Plantation', 'वृक्षारोपण'],
            ['All Types of Programmes, Festivals and Jayantis', 'सभी प्रकार के कार्यक्रम / उत्सव / जयंती'], ['Career Day', 'कैरियर डे'],
            ['Gargi Manch', 'गार्गी मंच'], ['Festival and Jayanti Organisation', 'उत्सव, जयंती आयोजन'], ['Cultural Programme', 'संस्कृति कार्यक्रम'],
            ['Child Safety', 'बाल सुरक्षा'], ['Meena Manch', 'मीना मंच'], ['Beti Bachao - Beti Padhao', 'बेटी बचाओ - बेटी पढ़ाओ'],
            ['Garima Petika', 'गरिमा पेटिका'], ['Rani Lakshmibai Bal Vahini', 'रानी लक्ष्मीबाई बाल वाहिनी'], ['Staff Meeting Secretary', 'स्टाफ मीटिंग सचिव'],
            ['No Bag Day', 'नो बैग डे'], ['Kaushal Mitra', 'कौशल मित्र'], ['Mentor Teacher', 'मेंटर टीचर'], ['Shala Darpan In-charge', 'शाला दर्पण प्रभारी'],
            ['Gyan Sankalp Portal', 'ज्ञान संकल्प पोर्टल'], ['MSRA (Classes 6-8) English', 'एमएसआरए (कक्षा 6-8) अंग्रेजी'], ['Admissions', 'प्रवेश'],
            ['Local Examination In-charge', 'स्थानीय परीक्षा प्रभारी'], ['S.R. Entry and Updation', 'एस.आर. एंट्री व अपडेशन'], ['Household Survey', 'हाउस होल्ड सर्वे'],
            ['Harit Pathshala and Tree Plantation', 'हरित पाठशाला व वृक्षारोपण'], ['Electricity and Water System Maintenance', 'बिजली पानी व्यवस्था रखरखाव'],
            ['School Building Security', 'विद्यालय भवन सुरक्षा'], ['Cleanliness and Maintenance of Entire Building and Campus', 'स्वच्छता व रखरखाव (सम्पूर्ण भवन व परिसर)'],
            ['NIOS Examination', 'एनआईओएस परीक्षा'], ['MDM In-charge', 'एमडीएम प्रभारी'], ['MSRA (Classes 6-8) Hindi', 'एमएसआरए (कक्षा 6-8) हिन्दी'],
            ['SIQE / CCE', 'एसआईक्यूई / सीसीई'], ['SMC, SDMC, PTA, MTM Meetings', 'एसएमसी, एसडीएमसी, पीटीए, एमटीएम बैठक'],
            ['Annual School Plan', 'विद्यालय वार्षिक योजना'], ['Old Building In-charge', 'पुराना भवन प्रभारी'], ['Store In-charge', 'भंडार प्रभारी'],
            ['MSRA (Classes 1-5)', 'एमएसआरए (कक्षा 1-5)'], ['Prayer Assembly', 'प्रार्थना सभा'], ['Health and Sports', 'स्वास्थ्य, खेल'],
            ['Sanitary Napkins', 'सेनेटरी नेपकिन'], ['Pink and Blue Tablet', 'पिंक, ब्लू टैबलेट'], ['Iron Folic Acid Tablet', 'आयरन फोलिक टैबलेट'],
            ['Self-Defence Training', 'आत्मरक्षा प्रशिक्षण'], ['Fit India Movement', 'फिट इंडिया मूवमेंट'], ['School Health Ambassador', 'स्कूल हेल्थ अम्बेसडर'],
            ['ICT Lab', 'आईसीटी लैब'], ['UDISE+', 'यूडाइस प्लस'], ['Internet', 'इंटरनेट'], ['Shala Siddhi', 'शाला सिद्धि'],
            ['Shala Samank and Other Work', 'शाला समंक, अन्य कार्य'], ['Office In-charge / Institution Head', 'कार्यालय प्रभारी, संस्थापक'],
            ['All Office-Related Work', 'कार्यालय संबंधी समस्त कार्य'], ['Bank / Post Office Related Work', 'बैंक / डाक संबंधी कार्य'],
        ];
    }
}
