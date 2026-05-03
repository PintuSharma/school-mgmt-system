<?php

namespace Database\Seeders;

use App\Models\Tenant\GalleryEvent;
use Illuminate\Database\Seeder;

class TenantDemoGallerySeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->events() as $index => $eventData) {
            $event = GalleryEvent::query()->updateOrCreate(
                ['slug' => $eventData['slug']],
                [
                    'title' => $eventData['title'],
                    'excerpt' => $eventData['excerpt'],
                    'description' => $eventData['description'],
                    'event_date' => $eventData['event_date'],
                    'location' => $eventData['location'],
                    'cover_image_url' => $eventData['media'][0]['file_url'] ?? null,
                    'views_count' => $eventData['views_count'],
                    'shares_count' => $eventData['shares_count'],
                    'sort_order' => $index + 1,
                    'is_featured' => $eventData['is_featured'],
                    'is_published' => true,
                    'allow_comments' => true,
                    'allow_likes' => true,
                    'allow_sharing' => true,
                ],
            );

            $event->media()->delete();
            $event->comments()->delete();
            $event->likes()->delete();

            foreach ($eventData['media'] as $mediaIndex => $media) {
                $event->media()->create([
                    'media_type' => $media['media_type'],
                    'file_url' => $media['file_url'],
                    'sort_order' => $mediaIndex + 1,
                ]);
            }

            foreach ($eventData['comments'] as $comment) {
                $event->comments()->create([
                    'author_name' => $comment['author_name'],
                    'author_email' => $comment['author_email'] ?? null,
                    'body' => $comment['body'],
                    'is_approved' => true,
                    'ip_address' => '127.0.0.1',
                    'user_agent' => 'TenantDemoGallerySeeder',
                ]);
            }

            foreach (range(1, $eventData['likes_count']) as $likeIndex) {
                $event->likes()->create([
                    'session_key' => sprintf('demo-gallery-%s-%02d', $event->slug, $likeIndex),
                    'ip_address' => '127.0.0.1',
                ]);
            }
        }
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function events(): array
    {
        return [
            [
                'slug' => 'annual-function-2026',
                'title' => 'Annual Function 2026',
                'excerpt' => 'A joyful evening of performances, prizes, and house presentations from the students of GGSSS Mandar.',
                'description' => 'The annual function brought together students, teachers, and families for a celebration of cultural performances, academic recognitions, and school pride. The programme included welcome songs, folk dance, drama, speeches, and a prize ceremony for outstanding student achievements.',
                'event_date' => '2026-01-28',
                'location' => 'Main Assembly Courtyard, GGSSS Mandar',
                'views_count' => 248,
                'shares_count' => 36,
                'likes_count' => 54,
                'is_featured' => true,
                'media' => [
                    [
                        'media_type' => 'image',
                        'file_url' => 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=80',
                    ],
                    [
                        'media_type' => 'image',
                        'file_url' => 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=80',
                    ],
                    [
                        'media_type' => 'image',
                        'file_url' => 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1400&q=80',
                    ],
                    [
                        'media_type' => 'video',
                        'file_url' => 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
                    ],
                ],
                'comments' => [
                    [
                        'author_name' => 'Parent Committee',
                        'author_email' => 'parents@ggsssmandar.online',
                        'body' => 'Beautiful programme and very well managed by the school team.',
                    ],
                    [
                        'author_name' => 'Alumni Desk',
                        'author_email' => 'alumni@ggsssmandar.online',
                        'body' => 'Wonderful to see students performing with such confidence.',
                    ],
                ],
            ],
            [
                'slug' => 'sports-day-2026',
                'title' => 'Sports Day Highlights',
                'excerpt' => 'Track races, march past, team games, and medal moments captured from the school sports ground.',
                'description' => 'Sports Day at GGSSS Mandar showcased team spirit, physical fitness, and student discipline. From the opening march past to relay races and prize distribution, the event reflected the energy and enthusiasm of the whole campus community.',
                'event_date' => '2026-02-14',
                'location' => 'Sports Ground, GGSSS Mandar',
                'views_count' => 189,
                'shares_count' => 24,
                'likes_count' => 41,
                'is_featured' => true,
                'media' => [
                    [
                        'media_type' => 'image',
                        'file_url' => 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1400&q=80',
                    ],
                    [
                        'media_type' => 'image',
                        'file_url' => 'https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=1400&q=80',
                    ],
                    [
                        'media_type' => 'image',
                        'file_url' => 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1400&q=80',
                    ],
                ],
                'comments' => [
                    [
                        'author_name' => 'School Staff',
                        'author_email' => 'staff@ggsssmandar.online',
                        'body' => 'Students showed excellent sportsmanship throughout the event.',
                    ],
                ],
            ],
            [
                'slug' => 'science-exhibition-2026',
                'title' => 'Science Exhibition and Model Display',
                'excerpt' => 'Students presented classroom projects, working models, and science concepts with confident explanations.',
                'description' => 'The science exhibition featured student-made models, charts, and practical demonstrations prepared by middle and senior classes. Visitors explored environmental projects, basic robotics concepts, and creative classroom applications of science lessons.',
                'event_date' => '2026-03-05',
                'location' => 'Science Lab Block, GGSSS Mandar',
                'views_count' => 132,
                'shares_count' => 17,
                'likes_count' => 29,
                'is_featured' => false,
                'media' => [
                    [
                        'media_type' => 'image',
                        'file_url' => 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1400&q=80',
                    ],
                    [
                        'media_type' => 'image',
                        'file_url' => 'https://images.unsplash.com/photo-1581093588401-22d04b0c0b1f?auto=format&fit=crop&w=1400&q=80',
                    ],
                    [
                        'media_type' => 'video',
                        'file_url' => 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4',
                    ],
                ],
                'comments' => [
                    [
                        'author_name' => 'Science Club',
                        'author_email' => 'scienceclub@ggsssmandar.online',
                        'body' => 'The working models and student explanations received great feedback from visitors.',
                    ],
                ],
            ],
        ];
    }
}
