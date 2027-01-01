<?php

namespace Database\Seeders\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

trait SeedsBlogContent
{
    /**
     * @param  class-string<Model>  $categoryModel
     * @param  class-string<Model>  $tagModel
     * @param  class-string<Model>  $postModel
     * @param  class-string<Model>  $commentModel
     */
    protected function seedBlogContent(
        string $categoryModel,
        string $tagModel,
        string $postModel,
        string $commentModel,
        int $authorId
    ): void {
        $categories = collect([
            [
                'name' => 'School Leadership',
                'slug' => 'school-leadership',
                'description' => 'Updates for principals, coordinators, and academic leaders.',
                'sort_order' => 1,
            ],
            [
                'name' => 'Classroom Stories',
                'slug' => 'classroom-stories',
                'description' => 'Highlights from classrooms, projects, and student progress.',
                'sort_order' => 2,
            ],
            [
                'name' => 'Parent Corner',
                'slug' => 'parent-corner',
                'description' => 'Practical school communication and family engagement ideas.',
                'sort_order' => 3,
            ],
        ])->mapWithKeys(fn (array $category) => [
            $category['slug'] => $categoryModel::updateOrCreate(
                ['slug' => $category['slug']],
                [
                    'name' => $category['name'],
                    'name_en' => $category['name'],
                    'name_hi' => null,
                    'description' => $category['description'],
                    'description_en' => $category['description'],
                    'description_hi' => null,
                    'is_active' => true,
                    'sort_order' => $category['sort_order'],
                ]
            ),
        ]);

        $tags = collect([
            [
                'name' => 'Admissions',
                'slug' => 'admissions',
                'description' => 'Enrollment, orientation, and new-family updates.',
            ],
            [
                'name' => 'Curriculum',
                'slug' => 'curriculum',
                'description' => 'Academic planning and learning framework updates.',
            ],
            [
                'name' => 'Events',
                'slug' => 'events',
                'description' => 'Assemblies, competitions, and school calendar highlights.',
            ],
            [
                'name' => 'Parent Engagement',
                'slug' => 'parent-engagement',
                'description' => 'Stories and tips to keep families connected.',
            ],
            [
                'name' => 'Technology',
                'slug' => 'technology',
                'description' => 'Digital tools used by the school community.',
            ],
        ])->mapWithKeys(fn (array $tag) => [
            $tag['slug'] => $tagModel::updateOrCreate(
                ['slug' => $tag['slug']],
                [
                    'name' => $tag['name'],
                    'name_en' => $tag['name'],
                    'name_hi' => null,
                    'description' => $tag['description'],
                    'description_en' => $tag['description'],
                    'description_hi' => null,
                ]
            ),
        ]);

        $posts = [
            [
                'title' => 'How We Use Weekly Planning to Keep Classes on Track',
                'slug' => 'weekly-planning-to-keep-classes-on-track',
                'category_slug' => 'school-leadership',
                'tag_slugs' => ['curriculum', 'technology'],
                'excerpt' => 'A simple planning rhythm has helped teachers stay aligned, reduce duplication, and improve classroom consistency.',
                'content' => <<<'HTML'
<p>Strong schools rarely run on guesswork. Our weekly planning cycle gives subject teams time to review learning goals, align classroom activities, and identify students who may need support before small issues become bigger ones.</p>
<p>Each week begins with a short coordination meeting. Teachers review the previous week, compare assessment signals, and adjust pacing where necessary. Because the process is lightweight, it supports consistency without creating extra paperwork.</p>
<p>We also use the planning meeting to coordinate homework load, event schedules, and cross-subject projects. That has made the student experience more balanced and helped parents understand what matters most in each learning cycle.</p>
HTML,
                'featured_image_path' => '/images/central-home/campus-leadership.jpg',
                'featured_image_alt' => 'Teachers reviewing a weekly academic plan together.',
                'meta_title' => 'Weekly Planning for Better School Execution',
                'meta_description' => 'See how a weekly planning rhythm improves class coordination, visibility, and student support.',
                'canonical_url' => null,
                'status' => 'published',
                'visibility' => 'public',
                'is_featured' => true,
                'allow_comments' => true,
                'published_at' => now()->subDays(12),
                'reading_time_minutes' => 3,
                'views_count' => 184,
                'comments' => [
                    [
                        'author_name' => 'Ritika Sharma',
                        'author_email' => 'ritika@example.com',
                        'body' => 'The coordination piece is what stands out to me. It really helps when homework load is reviewed across subjects.',
                        'status' => 'approved',
                    ],
                ],
            ],
            [
                'title' => 'Student Exhibition Day Turned into a Powerful Parent Touchpoint',
                'slug' => 'student-exhibition-day-parent-touchpoint',
                'category_slug' => 'classroom-stories',
                'tag_slugs' => ['events', 'parent-engagement'],
                'excerpt' => 'A project showcase became one of the most effective ways to involve families in student learning.',
                'content' => <<<'HTML'
<p>What started as a simple exhibition day became a meaningful family engagement moment. Students presented projects in their own words, teachers highlighted growth over perfection, and parents saw classroom learning in a much more concrete way.</p>
<p>The strongest reactions came from parents who said they finally understood how classroom activities connect to confidence, collaboration, and communication skills. That clarity builds trust in the school’s day-to-day work.</p>
<p>We now treat exhibitions as more than events. They are part of our communication strategy because they show progress in a form that families can immediately see and celebrate.</p>
HTML,
                'featured_image_path' => '/images/central-home/campus-smart-class.jpg',
                'featured_image_alt' => 'Students presenting projects during exhibition day.',
                'meta_title' => 'Why Exhibition Day Matters for Parent Communication',
                'meta_description' => 'Project showcases can strengthen family engagement and make student learning more visible.',
                'canonical_url' => null,
                'status' => 'published',
                'visibility' => 'public',
                'is_featured' => false,
                'allow_comments' => true,
                'published_at' => now()->subDays(8),
                'reading_time_minutes' => 4,
                'views_count' => 126,
                'comments' => [
                    [
                        'author_name' => 'Vikram Patel',
                        'author_email' => 'vikram@example.com',
                        'body' => 'We saw the same thing in our school. Parents connect faster when they can hear students explain the work.',
                        'status' => 'approved',
                    ],
                    [
                        'author_name' => 'School Office',
                        'author_email' => 'office@example.com',
                        'body' => 'Thanks for sharing. We are planning another exhibition next term with more grade-level participation.',
                        'status' => 'approved',
                    ],
                ],
            ],
            [
                'title' => 'Five Admission FAQs Families Ask Before the New Session',
                'slug' => 'admission-faqs-before-new-session',
                'category_slug' => 'parent-corner',
                'tag_slugs' => ['admissions', 'parent-engagement'],
                'excerpt' => 'The most common pre-admission questions families ask and how we answer them clearly.',
                'content' => <<<'HTML'
<p>Admissions teams often answer the same questions repeatedly in the weeks leading up to a new session. Rather than treating that as noise, we documented the most frequent concerns and turned them into a clear communication checklist.</p>
<p>Families usually ask about academic expectations, transport, fee timelines, school timings, and how the school supports first-time joiners. When those answers are available early, the admission conversation becomes calmer and more productive.</p>
<p>We also learned that transparency matters more than volume. A short, direct FAQ is more useful than a long brochure that hides practical details families need to make decisions.</p>
HTML,
                'featured_image_path' => '/images/central-home/story-desk.jpg',
                'featured_image_alt' => 'Parents speaking with school admissions staff.',
                'meta_title' => 'Admission FAQs Families Ask Most Often',
                'meta_description' => 'A concise guide to the most common admission questions before the school session begins.',
                'canonical_url' => null,
                'status' => 'published',
                'visibility' => 'public',
                'is_featured' => false,
                'allow_comments' => true,
                'published_at' => now()->subDays(4),
                'reading_time_minutes' => 3,
                'views_count' => 92,
                'comments' => [],
            ],
        ];

        foreach ($posts as $postData) {
            $post = $postModel::updateOrCreate(
                ['slug' => $postData['slug']],
                [
                    'category_id' => $categories[$postData['category_slug']]->getKey(),
                    'author_id' => $authorId,
                    'title' => $postData['title'],
                    'title_en' => $postData['title'],
                    'title_hi' => null,
                    'excerpt' => $postData['excerpt'],
                    'excerpt_en' => $postData['excerpt'],
                    'excerpt_hi' => null,
                    'content' => $postData['content'],
                    'content_en' => $postData['content'],
                    'content_hi' => null,
                    'featured_image_path' => $postData['featured_image_path'],
                    'featured_image_alt' => $postData['featured_image_alt'],
                    'featured_image_alt_en' => $postData['featured_image_alt'],
                    'featured_image_alt_hi' => null,
                    'meta_title' => $postData['meta_title'],
                    'meta_title_en' => $postData['meta_title'],
                    'meta_title_hi' => null,
                    'meta_description' => $postData['meta_description'],
                    'meta_description_en' => $postData['meta_description'],
                    'meta_description_hi' => null,
                    'canonical_url' => $postData['canonical_url'],
                    'status' => $postData['status'],
                    'visibility' => $postData['visibility'],
                    'is_featured' => $postData['is_featured'],
                    'allow_comments' => $postData['allow_comments'],
                    'published_at' => $postData['published_at'],
                    'reading_time_minutes' => $postData['reading_time_minutes'],
                    'views_count' => $postData['views_count'],
                ]
            );

            $post->tags()->sync(
                collect($postData['tag_slugs'])
                    ->map(fn (string $slug) => $tags[$slug]->getKey())
                    ->all()
            );

            foreach ($postData['comments'] as $index => $commentData) {
                $commentModel::updateOrCreate(
                    [
                        'post_id' => $post->getKey(),
                        'author_email' => $commentData['author_email'],
                    ],
                    [
                        'parent_id' => null,
                        'author_name' => $commentData['author_name'],
                        'author_website' => null,
                        'body' => $commentData['body'],
                        'status' => $commentData['status'],
                        'approved_at' => $commentData['status'] === 'approved'
                            ? now()->subDays(max(1, $index + 1))
                            : null,
                        'approved_by' => $commentData['status'] === 'approved' ? $authorId : null,
                        'ip_address' => '127.0.0.1',
                        'user_agent' => 'DatabaseSeeder',
                    ]
                );
            }
        }
    }
}
