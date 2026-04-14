<?php

namespace Database\Seeders;

use App\Models\Central\AdminEContent;
use App\Models\User;
use Illuminate\Database\Seeder;

class AdminDemoEContentSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::query()->orderBy('id')->first();

        foreach ($this->items() as $item) {
            AdminEContent::query()->updateOrCreate(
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
                    'topic_covered' => $item['topic_covered_en'],
                    'topic_covered_en' => $item['topic_covered_en'],
                    'topic_covered_hi' => $item['topic_covered_hi'],
                    'content_type' => $item['content_type'],
                    'description' => $item['description_en'],
                    'description_en' => $item['description_en'],
                    'description_hi' => $item['description_hi'],
                    'external_url' => $item['external_url'],
                    'is_published' => true,
                    'published_at' => now()->subDays($item['days_ago']),
                    'like_count' => $item['like_count'],
                    'dislike_count' => $item['dislike_count'],
                    'view_count' => $item['view_count'],
                    'share_count' => $item['share_count'],
                    'comment_count' => $item['comment_count'],
                    'comments' => [],
                ],
            );
        }
    }

    protected function items(): array
    {
        return [
            [
                'class_name' => '10',
                'section_name' => null,
                'title_en' => 'RBSE Science Revision Pack',
                'title_hi' => 'आरबीएसई विज्ञान पुनरावृत्ति पैक',
                'board_name_en' => 'RBSE',
                'board_name_hi' => 'आरबीएसई',
                'subject_name_en' => 'Science',
                'subject_name_hi' => 'विज्ञान',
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
                'class_name' => '10',
                'section_name' => 'A',
                'title_en' => 'Mathematics Worksheet Set 4',
                'title_hi' => 'गणित वर्कशीट सेट 4',
                'board_name_en' => 'RBSE',
                'board_name_hi' => 'आरबीएसई',
                'subject_name_en' => 'Mathematics',
                'subject_name_hi' => 'गणित',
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
    }
}
