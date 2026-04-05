<?php

namespace Database\Seeders;

use App\Models\Tenant\Exam;
use App\Models\Tenant\QuestionPaper;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Subject;
use App\Models\Tenant\User;
use Illuminate\Database\Seeder;

class TenantDemoQuestionPaperSeeder extends Seeder
{
    public function run(): void
    {
        $class = SchoolClass::query()->firstOrCreate(
            [
                'name_en' => '10',
                'section_en' => null,
            ],
            [
                'name' => '10',
                'name_hi' => '10',
                'section' => null,
                'section_hi' => null,
                'grade' => 'Secondary',
                'grade_en' => 'Secondary',
                'grade_hi' => 'माध्यमिक',
                'teacher_id' => null,
            ],
        );

        $subject = Subject::query()->firstOrCreate(
            [
                'class_id' => $class->id,
                'name_en' => 'Science',
            ],
            [
                'name' => 'Science',
                'name_hi' => 'विज्ञान',
                'code' => 'SCI-10',
                'code_en' => 'SCI-10',
                'code_hi' => 'विज्ञान-10',
                'credits' => 4,
            ],
        );

        $exam = Exam::query()->firstOrCreate(
            [
                'class_id' => $class->id,
                'subject_id' => $subject->id,
                'name' => 'Annual Examination',
                'type' => 'question_paper',
            ],
            [
                'date' => now()->addDays(7)->toDateString(),
                'max_score' => 80,
                'pass_score' => 27,
            ],
        );

        $creator = User::query()->orderBy('id')->first();

        $paper = QuestionPaper::query()->updateOrCreate(
            [
                'paper_code' => 'DEMO-QP-SCI-10',
            ],
            [
                'title' => 'Class 10 Science Demo Question Paper',
                'exam_type' => 'varshik',
                'language_mode' => 'bilingual',
                'status' => 'published',
                'series' => 'Question Paper Demo Series',
                'set_number' => 'SET-1',
                'academic_session' => '2025-26',
                'class_id' => $class->id,
                'subject_id' => $subject->id,
                'exam_id' => $exam->id,
                'scheduled_on' => $exam->date,
                'duration_minutes' => 180,
                'max_marks' => 80,
                'pass_marks' => 27,
                'instructions' => 'Answer all questions. Read every section carefully before writing.',
                'instructions_en' => 'Answer all questions. Read every section carefully before writing.',
                'instructions_hi' => 'सभी प्रश्न हल करें। उत्तर लिखने से पहले प्रत्येक खंड को ध्यान से पढ़ें।',
                'header_notes' => 'Check the total number of printed pages before starting.',
                'header_notes_en' => 'Check the total number of printed pages before starting.',
                'header_notes_hi' => 'प्रारंभ करने से पहले मुद्रित पृष्ठों की कुल संख्या जांच लें।',
                'footer_notes' => 'Draw neat diagrams wherever required.',
                'footer_notes_en' => 'Draw neat diagrams wherever required.',
                'footer_notes_hi' => 'जहां आवश्यक हो वहां साफ-सुथरे चित्र बनाइए।',
                'pdf_settings' => [
                    'show_qr_note' => true,
                    'show_roll_boxes' => true,
                    'show_watermark' => false,
                ],
                'meta' => [
                    'seeded_by' => self::class,
                    'demo' => true,
                ],
                'created_by' => $creator?->id,
                'updated_by' => $creator?->id,
                'published_at' => now(),
            ],
        );

        $paper->sections()->delete();

        $this->seedSections($paper);
    }

    protected function seedSections(QuestionPaper $paper): void
    {
        $sections = [
            [
                'sort_order' => 1,
                'title' => 'Section A',
                'title_en' => 'Section A',
                'title_hi' => 'खंड अ',
                'instructions' => 'Choose the correct option.',
                'instructions_en' => 'Choose the correct option.',
                'instructions_hi' => 'सही विकल्प चुनिए।',
                'question_type' => 'objective',
                'marks_per_question' => 1,
                'question_count' => 4,
                'answer_word_limit' => null,
                'questions' => [
                    [
                        'question_type' => 'objective',
                        'difficulty_level' => 'easy',
                        'marks' => 1,
                        'answer_lines' => 0,
                        'text' => 'Which gas is essential for photosynthesis?',
                        'text_en' => 'Which gas is essential for photosynthesis?',
                        'text_hi' => 'प्रकाश संश्लेषण के लिए कौन-सी गैस आवश्यक है?',
                        'options' => ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'],
                        'options_en' => ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'],
                        'options_hi' => ['ऑक्सीजन', 'कार्बन डाइऑक्साइड', 'नाइट्रोजन', 'हाइड्रोजन'],
                        'answer_key' => 'Carbon dioxide',
                        'answer_key_en' => 'Carbon dioxide',
                        'answer_key_hi' => 'कार्बन डाइऑक्साइड',
                    ],
                    [
                        'question_type' => 'objective',
                        'difficulty_level' => 'easy',
                        'marks' => 1,
                        'answer_lines' => 0,
                        'text' => 'The SI unit of electric current is ampere.',
                        'text_en' => 'The SI unit of electric current is:',
                        'text_hi' => 'विद्युत धारा की SI इकाई है:',
                        'options' => ['Volt', 'Watt', 'Ampere', 'Ohm'],
                        'options_en' => ['Volt', 'Watt', 'Ampere', 'Ohm'],
                        'options_hi' => ['वोल्ट', 'वॉट', 'ऐम्पियर', 'ओम'],
                        'answer_key' => 'Ampere',
                        'answer_key_en' => 'Ampere',
                        'answer_key_hi' => 'ऐम्पियर',
                    ],
                    [
                        'question_type' => 'objective',
                        'difficulty_level' => 'medium',
                        'marks' => 1,
                        'answer_lines' => 0,
                        'text' => 'Which part of the human eye controls the amount of light entering it?',
                        'text_en' => 'Which part of the human eye controls the amount of light entering it?',
                        'text_hi' => 'मानव नेत्र का कौन-सा भाग उसमें प्रवेश करने वाले प्रकाश की मात्रा को नियंत्रित करता है?',
                        'options' => ['Cornea', 'Retina', 'Iris', 'Optic nerve'],
                        'options_en' => ['Cornea', 'Retina', 'Iris', 'Optic nerve'],
                        'options_hi' => ['कॉर्निया', 'रेटिना', 'आइरिस', 'दृष्टि तंत्रिका'],
                        'answer_key' => 'Iris',
                        'answer_key_en' => 'Iris',
                        'answer_key_hi' => 'आइरिस',
                    ],
                    [
                        'question_type' => 'objective',
                        'difficulty_level' => 'medium',
                        'marks' => 1,
                        'answer_lines' => 0,
                        'text' => 'What is the pH of a neutral solution at room temperature?',
                        'text_en' => 'What is the pH of a neutral solution at room temperature?',
                        'text_hi' => 'कक्ष तापमान पर उदासीन विलयन का pH कितना होता है?',
                        'options' => ['5', '7', '9', '14'],
                        'options_en' => ['5', '7', '9', '14'],
                        'options_hi' => ['5', '7', '9', '14'],
                        'answer_key' => '7',
                        'answer_key_en' => '7',
                        'answer_key_hi' => '7',
                    ],
                ],
            ],
            [
                'sort_order' => 2,
                'title' => 'Section B',
                'title_en' => 'Section B',
                'title_hi' => 'खंड ब',
                'instructions' => 'Answer each question in 30 to 50 words.',
                'instructions_en' => 'Answer each question in 30 to 50 words.',
                'instructions_hi' => 'प्रत्येक प्रश्न का उत्तर 30 से 50 शब्दों में दीजिए।',
                'question_type' => 'short',
                'marks_per_question' => 3,
                'question_count' => 3,
                'answer_word_limit' => 50,
                'questions' => [
                    [
                        'question_type' => 'short',
                        'difficulty_level' => 'medium',
                        'marks' => 3,
                        'answer_lines' => 4,
                        'text' => 'State two differences between physical and chemical changes.',
                        'text_en' => 'State two differences between physical and chemical changes.',
                        'text_hi' => 'भौतिक और रासायनिक परिवर्तनों के बीच दो अंतर लिखिए।',
                        'options' => [],
                        'options_en' => [],
                        'options_hi' => [],
                        'answer_key' => 'Physical changes do not form new substances and are usually reversible. Chemical changes form new substances and are often irreversible.',
                        'answer_key_en' => 'Physical changes do not form new substances and are usually reversible. Chemical changes form new substances and are often irreversible.',
                        'answer_key_hi' => 'भौतिक परिवर्तन में नया पदार्थ नहीं बनता और वे सामान्यतः प्रत्यावर्ती होते हैं। रासायनिक परिवर्तन में नया पदार्थ बनता है और वे प्रायः अप्रत्यावर्ती होते हैं।',
                    ],
                    [
                        'question_type' => 'short',
                        'difficulty_level' => 'medium',
                        'marks' => 3,
                        'answer_lines' => 4,
                        'text' => 'Why are forests called green lungs?',
                        'text_en' => 'Why are forests called green lungs?',
                        'text_hi' => 'वनों को हरित फेफड़े क्यों कहा जाता है?',
                        'options' => [],
                        'options_en' => [],
                        'options_hi' => [],
                        'answer_key' => 'Forests absorb carbon dioxide and release oxygen, helping maintain atmospheric balance and support life.',
                        'answer_key_en' => 'Forests absorb carbon dioxide and release oxygen, helping maintain atmospheric balance and support life.',
                        'answer_key_hi' => 'वन कार्बन डाइऑक्साइड को अवशोषित कर ऑक्सीजन छोड़ते हैं, जिससे वायुमंडलीय संतुलन बना रहता है और जीवन को सहारा मिलता है।',
                    ],
                    [
                        'question_type' => 'short',
                        'difficulty_level' => 'hard',
                        'marks' => 3,
                        'answer_lines' => 4,
                        'text' => 'Define focal length and principal focus of a convex lens.',
                        'text_en' => 'Define focal length and principal focus of a convex lens.',
                        'text_hi' => 'उत्तल लेंस की फोकस दूरी और मुख्य फोकस की परिभाषा लिखिए।',
                        'options' => [],
                        'options_en' => [],
                        'options_hi' => [],
                        'answer_key' => 'Principal focus is the point where rays parallel to the principal axis converge after refraction. Focal length is the distance between the optical centre and the principal focus.',
                        'answer_key_en' => 'Principal focus is the point where rays parallel to the principal axis converge after refraction. Focal length is the distance between the optical centre and the principal focus.',
                        'answer_key_hi' => 'मुख्य फोकस वह बिंदु है जहां मुख्य अक्ष के समांतर किरणें अपवर्तन के बाद मिलती हैं। फोकस दूरी, प्रकाशीय केंद्र और मुख्य फोकस के बीच की दूरी है।',
                    ],
                ],
            ],
            [
                'sort_order' => 3,
                'title' => 'Section C',
                'title_en' => 'Section C',
                'title_hi' => 'खंड स',
                'instructions' => 'Answer in detail. Diagrams may be used wherever necessary.',
                'instructions_en' => 'Answer in detail. Diagrams may be used wherever necessary.',
                'instructions_hi' => 'विस्तार से उत्तर दीजिए। जहां आवश्यक हो वहां चित्र बनाइए।',
                'question_type' => 'long',
                'marks_per_question' => 5,
                'question_count' => 2,
                'answer_word_limit' => 150,
                'questions' => [
                    [
                        'question_type' => 'long',
                        'difficulty_level' => 'hard',
                        'marks' => 5,
                        'answer_lines' => 8,
                        'text' => 'Explain the process of respiration in human beings with the help of a flow sequence.',
                        'text_en' => 'Explain the process of respiration in human beings with the help of a flow sequence.',
                        'text_hi' => 'मानवों में श्वसन की प्रक्रिया को क्रमबद्ध प्रवाह के साथ समझाइए।',
                        'options' => [],
                        'options_en' => [],
                        'options_hi' => [],
                        'answer_key' => 'Air enters through nostrils, passes through trachea into lungs, oxygen diffuses into blood in alveoli, cells use oxygen for energy release, and carbon dioxide is carried back for exhalation.',
                        'answer_key_en' => 'Air enters through nostrils, passes through trachea into lungs, oxygen diffuses into blood in alveoli, cells use oxygen for energy release, and carbon dioxide is carried back for exhalation.',
                        'answer_key_hi' => 'वायु नासाछिद्रों से प्रवेश करती है, श्वासनली से फेफड़ों तक पहुंचती है, अल्वियोली में ऑक्सीजन रक्त में विसरित होती है, कोशिकाएं ऊर्जा के लिए ऑक्सीजन का उपयोग करती हैं, और कार्बन डाइऑक्साइड वापस लाकर बाहर निकाली जाती है।',
                    ],
                    [
                        'question_type' => 'long',
                        'difficulty_level' => 'hard',
                        'marks' => 5,
                        'answer_lines' => 8,
                        'text' => 'Describe the construction and working of an electric motor.',
                        'text_en' => 'Describe the construction and working of an electric motor.',
                        'text_hi' => 'विद्युत मोटर की संरचना और कार्यविधि का वर्णन कीजिए।',
                        'options' => [],
                        'options_en' => [],
                        'options_hi' => [],
                        'answer_key' => 'An electric motor has a rectangular coil, magnets, split ring commutator, brushes, and a battery. When current flows, the coil experiences force in opposite directions, rotates, and the commutator reverses current to keep it moving.',
                        'answer_key_en' => 'An electric motor has a rectangular coil, magnets, split ring commutator, brushes, and a battery. When current flows, the coil experiences force in opposite directions, rotates, and the commutator reverses current to keep it moving.',
                        'answer_key_hi' => 'विद्युत मोटर में आयताकार कुंडली, चुंबक, स्प्लिट रिंग कम्यूटेटर, ब्रश और बैटरी होती है। धारा प्रवाहित होने पर कुंडली पर विपरीत दिशाओं में बल लगता है, वह घूमती है, और कम्यूटेटर धारा की दिशा बदलकर गति बनाए रखता है।',
                    ],
                ],
            ],
        ];

        foreach ($sections as $sectionData) {
            $questions = $sectionData['questions'];
            unset($sectionData['questions']);

            $section = $paper->sections()->create([
                ...$sectionData,
                'meta' => [
                    'seeded_by' => self::class,
                ],
            ]);

            foreach ($questions as $index => $questionData) {
                $section->questions()->create([
                    ...$questionData,
                    'sort_order' => $index + 1,
                    'question_number' => $index + 1,
                    'meta' => [
                        'seeded_by' => self::class,
                    ],
                ]);
            }
        }
    }
}
