<?php

namespace Database\Seeders;

use App\Models\Central\AdminEContent;
use App\Models\Central\AdminEContentInteraction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AdminDemoEContentSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::query()->orderBy('id')->first();

        foreach ($this->items() as $item) {
            $content = AdminEContent::query()->updateOrCreate(
                [
                    'tenant_id' => null,
                    'source_type' => 'super_admin',
                    'class_name' => $item['class_name'],
                    'section_name' => $item['section_name'],
                    'title_en' => $item['title_en'],
                ],
                [
                    'status' => 'approved',
                    'class_name_hi' => $item['class_name'],
                    'section_name_hi' => $item['section_name'],
                    'uploaded_by' => $creator?->id,
                    'submitted_by_name' => $creator?->name,
                    'submitted_by_email' => $creator?->email,
                    'reviewed_by' => $creator?->id,
                    'reviewed_at' => now()->subDays($item['days_ago']),
                    'approved_at' => now()->subDays($item['days_ago']),
                    'language_mode' => 'bilingual',
                    'title' => $item['title_en'],
                    'title_hi' => $item['title_hi'],
                    'board_name' => $item['board_name_en'],
                    'board_name_en' => $item['board_name_en'],
                    'board_name_hi' => $item['board_name_hi'],
                    'subject_name' => $item['subject_name_en'],
                    'subject_name_en' => $item['subject_name_en'],
                    'subject_name_hi' => $item['subject_name_hi'],
                    'subject_slug' => Str::slug($item['subject_name_en']),
                    'lesson_name' => $item['lesson_name_en'] ?? null,
                    'lesson_name_en' => $item['lesson_name_en'] ?? null,
                    'lesson_name_hi' => $item['lesson_name_hi'] ?? null,
                    'lesson_slug' => filled($item['lesson_name_en'] ?? null) ? Str::slug((string) $item['lesson_name_en']) : null,
                    'topic_covered' => $item['topic_covered_en'],
                    'topic_covered_en' => $item['topic_covered_en'],
                    'topic_covered_hi' => $item['topic_covered_hi'],
                    'topic_slug' => Str::slug($item['topic_covered_en']),
                    'content_type' => $item['content_type'],
                    'description' => $item['description_en'],
                    'description_en' => $item['description_en'],
                    'description_hi' => $item['description_hi'],
                    'external_url' => $item['external_url'],
                    'duration_seconds' => $item['duration_seconds'] ?? null,
                    'display_order' => $item['display_order'] ?? 0,
                    'is_published' => true,
                    'published_at' => now()->subDays($item['days_ago']),
                    'like_count' => $item['like_count'],
                    'dislike_count' => $item['dislike_count'],
                    'view_count' => $item['view_count'],
                    'share_count' => $item['share_count'],
                    'comment_count' => $item['comment_count'],
                    'comments' => $item['comments'] ?? [],
                ],
            );

            if (($item['interactions'] ?? []) !== []) {
                AdminEContentInteraction::query()
                    ->where('admin_e_content_id', $content->id)
                    ->delete();

                foreach ($item['interactions'] as $index => $interaction) {
                    AdminEContentInteraction::query()->create([
                        'admin_e_content_id' => $content->id,
                        'interaction_type' => $interaction['interaction_type'],
                        'trigger_at_seconds' => $interaction['trigger_at_seconds'],
                        'title_en' => $interaction['title_en'] ?? null,
                        'title_hi' => $interaction['title_hi'] ?? null,
                        'prompt_en' => $interaction['prompt_en'] ?? null,
                        'prompt_hi' => $interaction['prompt_hi'] ?? null,
                        'answer_en' => $interaction['answer_en'] ?? null,
                        'answer_hi' => $interaction['answer_hi'] ?? null,
                        'options' => $interaction['options'] ?? null,
                        'sort_order' => $index,
                        'is_active' => true,
                    ]);
                }
            }
        }
    }

    protected function items(): array
    {
        $items = [
            [
                'class_name' => '12',
                'section_name' => 'A',
                'title_en' => 'Interactive Science Video Lesson',
                'title_hi' => 'इंटरएक्टिव विज्ञान वीडियो पाठ',
                'board_name_en' => 'RBSE',
                'board_name_hi' => 'आरबीएसई',
                'subject_name_en' => 'Science',
                'subject_name_hi' => 'विज्ञान',
                'lesson_name_en' => 'Solar System',
                'lesson_name_hi' => 'सौर मंडल',
                'topic_covered_en' => 'Solar system motion, gravity, and rotation',
                'topic_covered_hi' => 'सौर मंडल की गति, गुरुत्वाकर्षण और घूर्णन',
                'content_type' => 'video',
                'description_en' => 'Demo bilingual media lesson with timed quiz and question-answer prompts during playback.',
                'description_hi' => 'प्लेबैक के दौरान समयबद्ध क्विज और प्रश्नोत्तर संकेतों वाला डेमो द्विभाषी मीडिया पाठ।',
                'external_url' => 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
                'duration_seconds' => 132,
                'display_order' => 10,
                'days_ago' => 1,
                'like_count' => 27,
                'dislike_count' => 0,
                'view_count' => 189,
                'share_count' => 39,
                'comment_count' => 7,
                'interactions' => [
                    [
                        'interaction_type' => 'question_answer',
                        'trigger_at_seconds' => 18,
                        'title_en' => 'Teacher question',
                        'title_hi' => 'शिक्षक प्रश्न',
                        'prompt_en' => 'Why do planets keep moving around the Sun instead of falling straight into it?',
                        'prompt_hi' => 'ग्रह सीधे सूर्य में गिरने के बजाय उसके चारों ओर घूमते क्यों रहते हैं?',
                        'answer_en' => 'Because gravity pulls them inward while their forward motion keeps bending the path into an orbit.',
                        'answer_hi' => 'क्योंकि गुरुत्वाकर्षण उन्हें भीतर की ओर खींचता है, लेकिन उनकी आगे की गति उनके मार्ग को मोड़कर कक्षा बना देती है।',
                    ],
                    [
                        'interaction_type' => 'quiz',
                        'trigger_at_seconds' => 44,
                        'title_en' => 'Quick quiz',
                        'title_hi' => 'त्वरित क्विज',
                        'prompt_en' => 'Which force is mainly responsible for keeping planets in orbit?',
                        'prompt_hi' => 'ग्रहों को कक्षा में बनाए रखने के लिए मुख्य रूप से कौन-सा बल जिम्मेदार है?',
                        'options' => [
                            ['id' => 'gravity', 'label_en' => 'Gravity', 'label_hi' => 'गुरुत्वाकर्षण', 'is_correct' => true, 'feedback_en' => 'Correct. Gravity provides the inward pull needed for orbital motion.', 'feedback_hi' => 'सही। गुरुत्वाकर्षण कक्षीय गति के लिए आवश्यक अंदर की ओर खिंचाव देता है।'],
                            ['id' => 'friction', 'label_en' => 'Friction', 'label_hi' => 'घर्षण', 'is_correct' => false, 'feedback_en' => 'Not quite. Space has very little friction affecting planetary orbit.', 'feedback_hi' => 'यह सही नहीं है। अंतरिक्ष में ग्रहों की कक्षा पर प्रभाव डालने वाला घर्षण बहुत कम होता है।'],
                        ],
                    ],
                ],
                'comments' => [
                    'interactive_demo' => [
                        'duration_seconds' => 132,
                        'subtitle_en' => 'Interactive bilingual e-content player with timed quiz and question-answer prompts.',
                        'subtitle_hi' => 'समय आधारित क्विज और प्रश्नोत्तर संकेतों वाला द्विभाषी ई-कंटेंट प्लेयर।',
                        'resources' => [
                            [
                                'label_en' => 'Worksheet PDF',
                                'label_hi' => 'वर्कशीट PDF',
                                'type' => 'worksheet',
                            ],
                            [
                                'label_en' => 'Teacher notes',
                                'label_hi' => 'शिक्षक नोट्स',
                                'type' => 'notes',
                            ],
                            [
                                'label_en' => 'Practice questions',
                                'label_hi' => 'अभ्यास प्रश्न',
                                'type' => 'quiz',
                            ],
                        ],
                        'checkpoints' => [
                            [
                                'id' => 'intro-qa',
                                'type' => 'question_answer',
                                'time_seconds' => 18,
                                'title_en' => 'Teacher question',
                                'title_hi' => 'शिक्षक प्रश्न',
                                'prompt_en' => 'Why do planets keep moving around the Sun instead of falling straight into it?',
                                'prompt_hi' => 'ग्रह सीधे सूर्य में गिरने के बजाय उसके चारों ओर घूमते क्यों रहते हैं?',
                                'answer_en' => 'Because gravity pulls them inward while their forward motion keeps bending the path into an orbit.',
                                'answer_hi' => 'क्योंकि गुरुत्वाकर्षण उन्हें भीतर की ओर खींचता है, लेकिन उनकी आगे की गति उनके मार्ग को मोड़कर कक्षा बना देती है।',
                            ],
                            [
                                'id' => 'gravity-quiz',
                                'type' => 'quiz',
                                'time_seconds' => 44,
                                'title_en' => 'Quick quiz',
                                'title_hi' => 'त्वरित क्विज',
                                'prompt_en' => 'Which force is mainly responsible for keeping planets in orbit?',
                                'prompt_hi' => 'ग्रहों को कक्षा में बनाए रखने के लिए मुख्य रूप से कौन-सा बल जिम्मेदार है?',
                                'options' => [
                                    [
                                        'id' => 'gravity',
                                        'label_en' => 'Gravity',
                                        'label_hi' => 'गुरुत्वाकर्षण',
                                        'is_correct' => true,
                                        'feedback_en' => 'Correct. Gravity provides the inward pull needed for orbital motion.',
                                        'feedback_hi' => 'सही। गुरुत्वाकर्षण कक्षीय गति के लिए आवश्यक अंदर की ओर खिंचाव देता है।',
                                    ],
                                    [
                                        'id' => 'friction',
                                        'label_en' => 'Friction',
                                        'label_hi' => 'घर्षण',
                                        'is_correct' => false,
                                        'feedback_en' => 'Not quite. Space has very little friction affecting planetary orbit.',
                                        'feedback_hi' => 'यह सही नहीं है। अंतरिक्ष में ग्रहों की कक्षा पर प्रभाव डालने वाला घर्षण बहुत कम होता है।',
                                    ],
                                    [
                                        'id' => 'magnetism',
                                        'label_en' => 'Magnetism',
                                        'label_hi' => 'चुंबकत्व',
                                        'is_correct' => false,
                                        'feedback_en' => 'Magnetism is not the main force governing most planetary orbits.',
                                        'feedback_hi' => 'अधिकांश ग्रहों की कक्षा को नियंत्रित करने वाला मुख्य बल चुंबकत्व नहीं है।',
                                    ],
                                ],
                            ],
                            [
                                'id' => 'rotation-qa',
                                'type' => 'question_answer',
                                'time_seconds' => 76,
                                'title_en' => 'Concept answer',
                                'title_hi' => 'अवधारणा उत्तर',
                                'prompt_en' => 'What is the difference between rotation and revolution?',
                                'prompt_hi' => 'घूर्णन और परिक्रमण में क्या अंतर है?',
                                'answer_en' => 'Rotation means spinning on an axis. Revolution means moving around another object in an orbit.',
                                'answer_hi' => 'घूर्णन का अर्थ है अपनी धुरी पर घूमना। परिक्रमण का अर्थ है किसी अन्य पिंड के चारों ओर कक्षा में घूमना।',
                            ],
                            [
                                'id' => 'exit-quiz',
                                'type' => 'quiz',
                                'time_seconds' => 108,
                                'title_en' => 'Exit check',
                                'title_hi' => 'अंतिम जाँच',
                                'prompt_en' => 'Earth gets day and night because of its...',
                                'prompt_hi' => 'पृथ्वी पर दिन और रात होते हैं क्योंकि वह...',
                                'options' => [
                                    [
                                        'id' => 'rotation',
                                        'label_en' => 'Rotation on its axis',
                                        'label_hi' => 'अपनी धुरी पर घूमती है',
                                        'is_correct' => true,
                                        'feedback_en' => 'Exactly. Rotation causes different parts of Earth to face the Sun.',
                                        'feedback_hi' => 'बिलकुल सही। घूर्णन के कारण पृथ्वी के अलग-अलग भाग सूर्य की ओर आते हैं।',
                                    ],
                                    [
                                        'id' => 'revolution',
                                        'label_en' => 'Revolution around the Sun',
                                        'label_hi' => 'सूर्य के चारों ओर परिक्रमण',
                                        'is_correct' => false,
                                        'feedback_en' => 'Revolution affects seasons more than the day-night cycle.',
                                        'feedback_hi' => 'परिक्रमण का संबंध दिन-रात से अधिक ऋतुओं से है।',
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
            [
                'class_name' => '12',
                'section_name' => null,
                'title_en' => 'RBSE Science Revision Pack',
                'title_hi' => 'आरबीएसई विज्ञान पुनरावृत्ति पैक',
                'board_name_en' => 'RBSE',
                'board_name_hi' => 'आरबीएसई',
                'subject_name_en' => 'Science',
                'subject_name_hi' => 'विज्ञान',
                'lesson_name_en' => 'Light and Human Eye',
                'lesson_name_hi' => 'प्रकाश और मानव नेत्र',
                'topic_covered_en' => 'Light, human eye, and diagrams',
                'topic_covered_hi' => 'प्रकाश, मानव नेत्र और आरेख',
                'content_type' => 'notes',
                'description_en' => 'Bilingual revision support for Class 10 science with topic-wise checkpoints and last-week practice guidance.',
                'description_hi' => 'कक्षा 10 विज्ञान के लिए द्विभाषी पुनरावृत्ति सामग्री, विषयवार चेकपॉइंट और अंतिम सप्ताह की अभ्यास योजना सहित।',
                'external_url' => 'https://example.com/shared/rbse-science-revision-pack',
                'days_ago' => 3,
                'like_count' => 21,
                'dislike_count' => 1,
                'view_count' => 148,
                'share_count' => 32,
                'comment_count' => 6,
            ],
            [
                'class_name' => '12',
                'section_name' => 'A',
                'title_en' => 'Mathematics Worksheet Set 4',
                'title_hi' => 'गणित वर्कशीट सेट 4',
                'board_name_en' => 'RBSE',
                'board_name_hi' => 'आरबीएसई',
                'subject_name_en' => 'Mathematics',
                'subject_name_hi' => 'गणित',
                'lesson_name_en' => 'Algebra',
                'lesson_name_hi' => 'बीजगणित',
                'topic_covered_en' => 'Algebraic identities and factorisation',
                'topic_covered_hi' => 'बीजगणितीय सर्वसमिकाएँ और गुणनखंड',
                'content_type' => 'worksheet',
                'description_en' => 'Practice worksheet for stepwise working and board-style short answers.',
                'description_hi' => 'स्टेपवाइज़ कार्यप्रणाली और बोर्ड शैली के लघु उत्तरों के अभ्यास हेतु वर्कशीट।',
                'external_url' => 'https://example.com/shared/mathematics-worksheet-set-4',
                'days_ago' => 2,
                'like_count' => 18,
                'dislike_count' => 0,
                'view_count' => 121,
                'share_count' => 24,
                'comment_count' => 4,
            ],
        ];

        $subjects = [
            ['en' => 'Science', 'hi' => 'विज्ञान', 'lesson_en' => 'Biology Systems', 'lesson_hi' => 'जीव विज्ञान तंत्र'],
            ['en' => 'Physics', 'hi' => 'भौतिक विज्ञान', 'lesson_en' => 'Motion and Force', 'lesson_hi' => 'गति और बल'],
            ['en' => 'Chemistry', 'hi' => 'रसायन विज्ञान', 'lesson_en' => 'Chemical Reactions', 'lesson_hi' => 'रासायनिक अभिक्रियाएँ'],
            ['en' => 'Mathematics', 'hi' => 'गणित', 'lesson_en' => 'Algebra Mastery', 'lesson_hi' => 'बीजगणित अभ्यास'],
            ['en' => 'English', 'hi' => 'अंग्रेजी', 'lesson_en' => 'Writing Skills', 'lesson_hi' => 'लेखन कौशल'],
        ];

        for ($index = 1; $index <= 50; $index++) {
            $subject = $subjects[($index - 1) % count($subjects)];
            $topicEn = $subject['lesson_en'].' Topic '.$index;
            $topicHi = $subject['lesson_hi'].' टॉपिक '.$index;

            $items[] = [
                'class_name' => '12',
                'section_name' => 'A',
                'title_en' => $subject['en'].' Smart Lesson '.$index,
                'title_hi' => $subject['hi'].' स्मार्ट पाठ '.$index,
                'board_name_en' => 'RBSE',
                'board_name_hi' => 'आरबीएसई',
                'subject_name_en' => $subject['en'],
                'subject_name_hi' => $subject['hi'],
                'lesson_name_en' => $subject['lesson_en'],
                'lesson_name_hi' => $subject['lesson_hi'],
                'topic_covered_en' => $topicEn,
                'topic_covered_hi' => $topicHi,
                'content_type' => 'video',
                'description_en' => 'High-volume demo lesson for testing search, filter, and interactive learning flow on the student dashboard.',
                'description_hi' => 'स्टूडेंट डैशबोर्ड पर खोज, फ़िल्टर और इंटरेक्टिव लर्निंग फ्लो जाँचने के लिए डेमो वीडियो पाठ।',
                'external_url' => 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
                'duration_seconds' => 240 + $index,
                'display_order' => 100 + $index,
                'days_ago' => max(1, $index % 10),
                'like_count' => 10 + $index,
                'dislike_count' => 0,
                'view_count' => 120 + ($index * 7),
                'share_count' => 20 + $index,
                'comment_count' => 3 + ($index % 4),
                'interactions' => [
                    [
                        'interaction_type' => 'question_answer',
                        'trigger_at_seconds' => 20,
                        'title_en' => 'Key concept',
                        'title_hi' => 'मुख्य अवधारणा',
                        'prompt_en' => 'What is the main idea of this lesson segment?',
                        'prompt_hi' => 'इस पाठ खंड का मुख्य विचार क्या है?',
                        'answer_en' => 'It explains the core concept in a short and easy revision format.',
                        'answer_hi' => 'यह मुख्य अवधारणा को छोटे और आसान रिवीजन प्रारूप में समझाता है।',
                    ],
                    [
                        'interaction_type' => 'quiz',
                        'trigger_at_seconds' => 55,
                        'title_en' => 'Quick check',
                        'title_hi' => 'त्वरित जाँच',
                        'prompt_en' => 'Did you understand the central idea shown in the video?',
                        'prompt_hi' => 'क्या आपने वीडियो में दिखाई गई मुख्य अवधारणा समझी?',
                        'options' => [
                            [
                                'id' => 'yes',
                                'label_en' => 'Yes, clearly',
                                'label_hi' => 'हाँ, स्पष्ट रूप से',
                                'is_correct' => true,
                                'feedback_en' => 'Great. Move to the next concept with confidence.',
                                'feedback_hi' => 'बहुत अच्छा। अब अगले कॉन्सेप्ट पर बढ़ें।',
                            ],
                            [
                                'id' => 'revise',
                                'label_en' => 'Need one more revision',
                                'label_hi' => 'एक बार और दोहराना है',
                                'is_correct' => false,
                                'feedback_en' => 'Pause and replay this section once more.',
                                'feedback_hi' => 'रुककर इस भाग को एक बार फिर देखें।',
                            ],
                        ],
                    ],
                ],
            ];
        }

        return $items;
    }
}
