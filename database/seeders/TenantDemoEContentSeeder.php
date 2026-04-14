<?php

namespace Database\Seeders;

use App\Models\Central\AdminEContent;
use App\Models\Central\Tenant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TenantDemoEContentSeeder extends Seeder
{
    public function run(): void
    {
        $tenantId = (string) (tenant()?->id ?? '');
        $tenant = Tenant::query()->find($tenantId);

        if ($tenantId === '') {
            return;
        }

        foreach ($this->items() as $item) {
            AdminEContent::query()->updateOrCreate(
                [
                    'tenant_id' => $tenantId,
                    'source_type' => 'school',
                    'class_name' => $item['class_name'],
                    'section_name' => $item['section_name'],
                    'title_en' => $item['title_en'],
                ],
                [
                    'status' => $item['status'],
                    'class_name_hi' => $item['class_name'],
                    'section_name_hi' => $item['section_name'],
                    'submitted_by_name' => 'School Admin',
                    'submitted_by_email' => 'admin@'.$tenantId.'.test',
                    'reviewed_at' => $item['status'] === 'pending' ? null : now()->subDays($item['days_ago']),
                    'approved_at' => $item['status'] === 'approved' ? now()->subDays($item['days_ago']) : null,
                    'rejection_reason' => $item['status'] === 'rejected' ? 'Please improve title clarity and add bilingual topic coverage.' : null,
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
                    'is_published' => $item['status'] === 'approved',
                    'published_at' => $item['status'] === 'approved' ? now()->subDays($item['days_ago']) : null,
                    'like_count' => $item['status'] === 'approved' ? 9 : 0,
                    'dislike_count' => 0,
                    'view_count' => $item['status'] === 'approved' ? 57 : 0,
                    'share_count' => $item['status'] === 'approved' ? 11 : 0,
                    'comment_count' => $item['status'] === 'approved' ? 2 : 0,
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
                'section_name' => 'A',
                'title_en' => 'School Science Chapter Notes',
                'title_hi' => 'विद्यालय विज्ञान अध्याय नोट्स',
                'board_name_en' => 'RBSE',
                'board_name_hi' => 'आरबीएसई',
                'subject_name_en' => 'Science',
                'subject_name_hi' => 'विज्ञान',
                'lesson_name_en' => 'Life Processes',
                'lesson_name_hi' => 'जीवन प्रक्रियाएँ',
                'topic_covered_en' => 'Life processes quick revision',
                'topic_covered_hi' => 'जीवन प्रक्रियाएँ त्वरित पुनरावृत्ति',
                'content_type' => 'notes',
                'description_en' => 'School-prepared summary matching the current classroom pace.',
                'description_hi' => 'वर्तमान कक्षा प्रगति के अनुसार विद्यालय द्वारा तैयार सारांश।',
                'external_url' => 'https://example.com/school/science-chapter-notes',
                'status' => 'approved',
                'days_ago' => 1,
            ],
            [
                'class_name' => '10',
                'section_name' => 'A',
                'title_en' => 'English Writing Practice Video',
                'title_hi' => 'अंग्रेजी लेखन अभ्यास वीडियो',
                'board_name_en' => 'RBSE',
                'board_name_hi' => 'आरबीएसई',
                'subject_name_en' => 'English',
                'subject_name_hi' => 'अंग्रेजी',
                'lesson_name_en' => 'Writing Skills',
                'lesson_name_hi' => 'लेखन कौशल',
                'topic_covered_en' => 'Formal letter and unseen passage strategy',
                'topic_covered_hi' => 'औपचारिक पत्र और अपठित गद्यांश रणनीति',
                'content_type' => 'video',
                'description_en' => 'Recently submitted video lesson waiting for super admin review.',
                'description_hi' => 'हाल ही में भेजा गया वीडियो पाठ, जो सुपर एडमिन समीक्षा की प्रतीक्षा में है।',
                'external_url' => 'https://example.com/school/english-writing-practice-video',
                'duration_seconds' => 420,
                'display_order' => 20,
                'status' => 'pending',
                'days_ago' => 0,
            ],
        ];
    }
}
