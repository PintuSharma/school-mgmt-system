<?php

namespace App\Support;

use App\Models\Central\Tenant;
use App\Models\Tenant\BlogPost;
use App\Models\Tenant\Facility;
use App\Models\Tenant\GalleryEvent;
use App\Models\Tenant\Staff;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

class SchoolWebsiteData
{
    public function __construct(protected HomeSliderRepository $homeSliderRepository) {}

    /**
     * @return array<string, mixed>
     */
    public function buildProfile(string $host, Tenant $tenant): array
    {
        $key = $this->normalizeHostKey($host);
        $tenantData = $tenant->data ?? [];
        $tenantThemeKey = $tenant->theme_key ?? ($tenantData['theme_key'] ?? null);
        $tenantName = $tenant->name ?? ($tenantData['name'] ?? $this->humanizeSchoolKey($key));
        $profiles = $this->domainProfiles();

        $profile = $profiles[$key] ?? [
            'name' => $tenantName,
            'short_name' => Str::upper(Str::of($tenantName)->replace('Government ', '')->replace('School', '')->squish()),
            'slogan' => 'Learning with discipline, confidence, and community pride.',
            'board' => 'State Board Curriculum',
            'location' => Str::title(str_replace('.', ' ', $host)),
            'established' => '2008',
            'principal' => 'Principal Office',
            'phone' => '+91 98765 43210',
            'email' => 'office@'.$host,
            'overview' => $tenantName.' is a modern campus website built on a multi-domain school management platform. Families can explore academics, admissions, campus life, and connect with the school office from one place.',
            'theme' => SchoolThemeCatalog::resolve($tenantThemeKey),
            'hero_title' => $tenantName,
            'hero_description' => 'A complete school website for academics, campus life, admissions, and parent communication.',
            'admission_note' => 'Admissions are open for Nursery to Class XII. Visit the school office with previous records and identity documents.',
            'logo_url' => null,
        ];

        $overrides = array_filter([
            'name' => $tenant->name ?? ($tenantData['name'] ?? null),
            'slogan' => $tenant->slogan ?? ($tenantData['slogan'] ?? null),
            'board' => $tenant->board ?? ($tenantData['board'] ?? null),
            'location' => $tenant->address
                ?? ($tenantData['address'] ?? null)
                ?? $tenant->location
                ?? ($tenantData['location'] ?? null),
            'established' => $tenant->established ?? ($tenantData['established'] ?? null),
            'principal' => $tenant->principal ?? ($tenantData['principal'] ?? null),
            'phone' => $tenant->phone ?? ($tenantData['phone'] ?? null),
            'email' => $tenant->email ?? ($tenantData['email'] ?? null),
            'overview' => $tenant->overview ?? ($tenantData['overview'] ?? null),
            'hero_title' => $tenant->hero_title ?? ($tenantData['hero_title'] ?? null),
            'hero_description' => $tenant->hero_description ?? ($tenantData['hero_description'] ?? null),
            'admission_note' => $tenant->admission_note ?? ($tenantData['admission_note'] ?? null),
            'logo_url' => $tenant->logo_url ?? ($tenantData['logo_url'] ?? null),
        ], fn ($value) => filled($value));

        $profile = array_replace_recursive($profile, $overrides);
        $profile['theme'] = SchoolThemeCatalog::resolve($tenantThemeKey ?? $profiles[$key]['theme_key'] ?? null);
        $profile['name'] = $profile['name'] ?? $tenantName;
        $profile['short_name'] = $profile['short_name'] ?? Str::upper($this->normalizeSchoolShortName($profile['name']));
        $profile['email'] = $profile['email'] ?? 'office@'.$host;
        $profile['domain'] = $host;
        $plan = $tenant->plan ?? ($tenantData['plan'] ?? null);
        $profile['plan'] = $plan;
        $profile['plan_label'] = $plan ? Str::of($plan)->replace('-', ' ')->title()->value() : null;

        $profile['stats'] = $this->resolveStats($profile, $tenantData);
        $profile['highlights'] = $this->resolveHighlights($profile, $tenantData);
        $profile['programs'] = $this->resolvePrograms($profile, $tenantData);
        $profile['facilities'] = $this->resolveFacilities($profile, $tenantData);
        $profile['staff_testimonials'] = $this->resolveStaffTestimonials($profile, $tenantData);
        $profile['announcements'] = $this->resolveAnnouncements($profile, $tenantData);
        $profile['hero_slides'] = $this->resolveHeroSlides($profile, $tenantData);
        $profile['admission_steps'] = $this->resolveAdmissionSteps($profile);
        $profile['documents_required'] = $this->resolveDocumentsRequired($profile);
        $profile['blog_posts'] = $this->resolveBlogPosts($profile);
        $profile['recent_gallery_events'] = $this->resolveRecentGalleryEvents($profile);
        $profile['contact_hours'] = [
            'School Office' => 'Monday to Saturday, 9:00 AM to 3:00 PM',
            'Admissions Desk' => 'Monday to Friday, 10:00 AM to 1:00 PM',
            'Parent Support' => 'During working hours on the school portal',
        ];

        return $profile;
    }

    /**
     * @return array<string, mixed>
     */
    public function buildWebsite(string $host, Tenant $tenant): array
    {
        $profile = $this->buildProfile($host, $tenant);

        return [
            'school' => $profile,
            'sections' => [
                'stats' => $profile['stats'],
                'highlights' => $profile['highlights'],
                'programs' => $profile['programs'],
                'facilities' => $profile['facilities'],
                'staff_testimonials' => $profile['staff_testimonials'],
                'announcements' => $profile['announcements'],
                'admission_steps' => $profile['admission_steps'],
                'documents_required' => $profile['documents_required'],
                'blog_posts' => $profile['blog_posts'],
                'recent_gallery_events' => $profile['recent_gallery_events'],
                'contact_hours' => $profile['contact_hours'],
            ],
        ];
    }

    protected function normalizeHostKey(string $host): string
    {
        $hostWithoutPort = Str::before($host, ':');
        $parts = explode('.', $hostWithoutPort);

        return Str::lower($parts[0] ?? $hostWithoutPort);
    }

    protected function humanizeSchoolKey(string $key): string
    {
        return Str::of($key)
            ->replaceMatches('/^ggsss/', 'GGSSS ')
            ->replaceMatches('/^ggss/', 'GGSS ')
            ->replace('-', ' ')
            ->title()
            ->value();
    }

    protected function normalizeSchoolShortName(string $name): string
    {
        return Str::of($name)
            ->replace('Government Girls Senior Secondary School', 'GGSSS')
            ->replace('Government Girls Secondary School', 'GGSS')
            ->replace('Senior Secondary School', 'SSS')
            ->replace('Secondary School', 'SS')
            ->squish()
            ->value();
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, string>>
     */
    protected function resolveStats(array $profile, array $tenantData): array
    {
        return Arr::get($tenantData, 'stats', [
            ['label' => 'Students', 'value' => '1,250+'],
            ['label' => 'Faculty', 'value' => '62'],
            ['label' => 'Board Results', 'value' => '96%'],
            ['label' => 'Clubs', 'value' => '12'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, string>
     */
    protected function resolveHighlights(array $profile, array $tenantData): array
    {
        return Arr::get($tenantData, 'highlights', [
            'Distinct school branding for the active tenant domain.',
            'Admissions, notices, and public communication aligned with the school package.',
            'Portal login, attendance, exams, fees, and academics connected to the same school identity.',
        ]);
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, string>>
     */
    protected function resolvePrograms(array $profile, array $tenantData): array
    {
        return Arr::get($tenantData, 'programs', [
            ['title' => 'Primary Wing', 'description' => 'Foundational literacy, numeracy, activity-based learning, and regular parent interaction.'],
            ['title' => 'Middle School', 'description' => 'Subject enrichment, science exposure, guided assessments, and steady student mentoring.'],
            ['title' => 'Senior Secondary', 'description' => 'Focused academic streams, exam preparation, counseling, and career guidance.'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, string>>
     */
    protected function resolveStaffTestimonials(array $profile, array $tenantData): array
    {
        if ($this->tenantStaffAvailable()) {
            $staff = Staff::query()
                ->orderByRaw("case when coalesce(post, '') = '' then 1 else 0 end")
                ->orderBy('post')
                ->orderByRaw("case when coalesce(subject, '') = '' then 1 else 0 end")
                ->orderBy('subject')
                ->orderBy('name')
                ->limit(3)
                ->get()
                ->map(function (Staff $member): array {
                    $role = $this->staffRoleLabel($member);

                    return [
                        'name' => $member->name,
                        'role' => $role,
                        'quote' => $this->staffQuote($member, $role),
                        'photo_url' => $this->browserImageUrl($member->photo_url),
                    ];
                })
                ->filter(fn (array $testimonial): bool => filled($testimonial['name']))
                ->values()
                ->all();

            if ($staff !== []) {
                return $staff;
            }
        }

        return collect(Arr::get($tenantData, 'staff_testimonials', [
            [
                'name' => (string) ($profile['principal'] ?? 'Principal Office'),
                'role' => 'Principal',
                'quote' => 'We focus on disciplined learning, visible progress, and a campus culture where every family feels informed and supported.',
                'photo_url' => null,
            ],
            [
                'name' => 'Meera Sharma',
                'role' => 'Academic Coordinator',
                'quote' => 'Our teaching teams work closely across classes so students experience clarity, consistency, and stronger confidence each term.',
                'photo_url' => null,
            ],
            [
                'name' => 'Arjun Verma',
                'role' => 'Senior Faculty Mentor',
                'quote' => 'Beyond results, we help learners build communication, responsibility, and the curiosity to keep growing beyond the classroom.',
                'photo_url' => null,
            ],
        ]))
            ->map(function ($testimonial): array {
                if (! is_array($testimonial)) {
                    return [
                        'name' => 'School Staff',
                        'role' => 'Faculty',
                        'quote' => (string) $testimonial,
                        'photo_url' => null,
                    ];
                }

                return [
                    'name' => (string) ($testimonial['name'] ?? 'School Staff'),
                    'role' => (string) ($testimonial['role'] ?? 'Faculty'),
                    'quote' => (string) ($testimonial['quote'] ?? 'Our team is committed to student growth and a welcoming school experience.'),
                    'photo_url' => $this->browserImageUrl($testimonial['photo_url'] ?? null),
                ];
            })
            ->filter(fn (array $testimonial): bool => filled($testimonial['quote']))
            ->values()
            ->all();
    }

    protected function staffRoleLabel(Staff $member): string
    {
        $parts = collect([
            $member->post,
            $member->subject,
        ])
            ->filter(fn ($value) => filled($value))
            ->map(fn ($value) => trim((string) $value))
            ->unique()
            ->values();

        return $parts->isNotEmpty()
            ? $parts->implode(' • ')
            : 'Faculty';
    }

    protected function staffQuote(Staff $member, string $role): string
    {
        $subject = filled($member->subject) ? trim((string) $member->subject) : null;
        $post = filled($member->post) ? trim((string) $member->post) : 'our students';

        if ($subject) {
            return sprintf(
                'Through %s, we help students build clarity, confidence, and steady progress every term.',
                $subject
            );
        }

        return sprintf(
            'As %s, we focus on discipline, encouragement, and a supportive learning environment for %s.',
            Str::lower($role),
            Str::lower($post)
        );
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, mixed>>
     */
    protected function resolveFacilities(array $profile, array $tenantData): array
    {
        if ($this->tenantFacilitiesAvailable()) {
            $facilities = Facility::query()
                ->with('images')
                ->where('is_active', true)
                ->orderByDesc('is_featured')
                ->orderBy('sort_order')
                ->orderBy('title')
                ->get();

            if ($facilities->isNotEmpty()) {
                return $facilities->map(fn (Facility $facility): array => [
                    'title_en' => $facility->title_en ?? $facility->title,
                    'title_hi' => $facility->title_hi,
                    'category_en' => $facility->category_en ?? $facility->category,
                    'category_hi' => $facility->category_hi,
                    'icon' => $facility->icon,
                    'image_url' => $facility->image_url,
                    'images' => $facility->images->map(fn ($image): array => [
                        'image_url' => $image->image_url,
                    ])->values()->all(),
                    'short_description_en' => $facility->short_description_en ?? $facility->short_description,
                    'short_description_hi' => $facility->short_description_hi,
                    'description_en' => $facility->description_en ?? $facility->description,
                    'description_hi' => $facility->description_hi,
                    'highlights_en' => collect($facility->highlights_en ?? $facility->highlights ?? [])->filter()->values()->all(),
                    'highlights_hi' => collect($facility->highlights_hi ?? [])->filter()->values()->all(),
                    'is_featured' => $facility->is_featured,
                    'sort_order' => $facility->sort_order,
                ])->all();
            }
        }

        return collect(Arr::get($tenantData, 'facilities', [
            'Library and reading room',
            'Computer and science laboratories',
            'Playground and morning assembly courtyard',
            'Safe campus communication for parents and staff',
            'Admission help desk with portal support',
            'Exam, fee, and attendance visibility in one platform',
        ]))
            ->map(function ($facility, int $index): array {
                $titleEn = is_array($facility) ? (string) ($facility['title_en'] ?? $facility['title'] ?? 'Campus Facility') : (string) $facility;
                $titleHi = is_array($facility) ? ($facility['title_hi'] ?? null) : null;
                $shortDescriptionEn = is_array($facility)
                    ? (string) ($facility['short_description_en'] ?? $facility['short_description'] ?? $facility['description_en'] ?? $facility['description'] ?? $titleEn)
                    : $titleEn;
                $shortDescriptionHi = is_array($facility)
                    ? ($facility['short_description_hi'] ?? null)
                    : null;

                return [
                    'title_en' => $titleEn,
                    'title_hi' => is_string($titleHi) ? $titleHi : null,
                    'category_en' => is_array($facility) ? ($facility['category_en'] ?? $facility['category'] ?? 'Campus Support') : 'Campus Support',
                    'category_hi' => is_array($facility) ? ($facility['category_hi'] ?? null) : null,
                    'icon' => is_array($facility) ? ($facility['icon'] ?? null) : null,
                    'image_url' => is_array($facility) ? ($facility['image_url'] ?? null) : null,
                    'images' => $this->normalizeFacilityImages(is_array($facility) ? ($facility['images'] ?? []) : []),
                    'short_description_en' => $shortDescriptionEn,
                    'short_description_hi' => is_string($shortDescriptionHi) ? $shortDescriptionHi : null,
                    'description_en' => is_array($facility) ? ($facility['description_en'] ?? $facility['description'] ?? null) : null,
                    'description_hi' => is_array($facility) ? ($facility['description_hi'] ?? null) : null,
                    'highlights_en' => $this->normalizeFacilityHighlights(is_array($facility) ? ($facility['highlights_en'] ?? $facility['highlights'] ?? []) : []),
                    'highlights_hi' => $this->normalizeFacilityHighlights(is_array($facility) ? ($facility['highlights_hi'] ?? []) : []),
                    'is_featured' => $index < 2,
                    'sort_order' => $index,
                ];
            })
            ->all();
    }

    /**
     * @return array<int, string>
     */
    protected function normalizeFacilityHighlights(mixed $highlights): array
    {
        return collect(is_array($highlights) ? $highlights : [])
            ->map(fn ($highlight) => is_string($highlight) ? trim($highlight) : '')
            ->filter()
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function normalizeFacilityImages(mixed $images): array
    {
        return collect(is_array($images) ? $images : [])
            ->map(function ($image): ?array {
                if (is_string($image) && trim($image) !== '') {
                    return ['image_url' => trim($image)];
                }

                if (is_array($image) && filled($image['image_url'] ?? null)) {
                    return ['image_url' => (string) $image['image_url']];
                }

                return null;
            })
            ->filter()
            ->values()
            ->all();
    }

    protected function tenantFacilitiesAvailable(): bool
    {
        try {
            return Facility::query()->getModel()->getConnection()->getSchemaBuilder()->hasTable('facilities');
        } catch (\Throwable) {
            return false;
        }
    }

    protected function tenantStaffAvailable(): bool
    {
        try {
            return Staff::query()->getModel()->getConnection()->getSchemaBuilder()->hasTable('staff');
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, string>
     */
    protected function resolveAnnouncements(array $profile, array $tenantData): array
    {
        return Arr::get($tenantData, 'announcements', [
            'Admissions are open for the upcoming session.',
            'Quarterly assessment schedule will be shared through the portal.',
            'Uniform and transport help desk is available every working Saturday.',
        ]);
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, mixed>>
     */
    protected function resolveHeroSlides(array $profile, array $tenantData): array
    {
        $tenant = tenant();

        if ($tenant instanceof Tenant) {
            return $this->normalizeHeroSlideImageUrls($this->homeSliderRepository->currentTenantSlides([
                'name' => $profile['name'] ?? null,
                'hero_title' => $profile['hero_title'] ?? null,
                'hero_description' => $profile['hero_description'] ?? null,
                'admission_note' => $profile['admission_note'] ?? null,
                'announcements' => $profile['announcements'] ?? [],
            ]));
        }

        return $this->normalizeHeroSlideImageUrls(HomeSliderData::sanitize(Arr::get($tenantData, 'hero_slides'), [
            'name' => $profile['name'] ?? null,
            'hero_title' => $profile['hero_title'] ?? null,
            'hero_description' => $profile['hero_description'] ?? null,
            'admission_note' => $profile['admission_note'] ?? null,
            'announcements' => $profile['announcements'] ?? [],
        ]));
    }

    /**
     * @param  array<int, array<string, mixed>>  $slides
     * @return array<int, array<string, mixed>>
     */
    protected function normalizeHeroSlideImageUrls(array $slides): array
    {
        return collect($slides)
            ->map(function (array $slide): array {
                $slide['image_url'] = $this->browserImageUrl($slide['image_url'] ?? null);
                $slide['images'] = collect($slide['images'] ?? [])
                    ->map(function ($image): ?array {
                        if (! is_array($image)) {
                            return null;
                        }

                        $image['image_url'] = $this->browserImageUrl($image['image_url'] ?? null);

                        return filled($image['image_url']) ? $image : null;
                    })
                    ->filter()
                    ->values()
                    ->all();

                if (! filled($slide['image_url'] ?? null)) {
                    $slide['image_url'] = $slide['images'][0]['image_url'] ?? null;
                }

                return $slide;
            })
            ->values()
            ->all();
    }

    protected function browserImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = is_string($imageUrl) ? trim($imageUrl) : null;

        if (! filled($imageUrl)) {
            return null;
        }

        if (Str::startsWith($imageUrl, ['http://', 'https://', '//', 'data:'])) {
            return $imageUrl;
        }

        if (Str::startsWith($imageUrl, '/storage/')) {
            return tenant_asset(Str::after($imageUrl, '/storage/'));
        }

        return asset(ltrim($imageUrl, '/'));
    }

    /**
     * @param  array<string, mixed>  $profile
     * @return array<int, array<string, string>>
     */
    protected function resolveAdmissionSteps(array $profile): array
    {
        return [
            ['title' => 'Enquiry', 'description' => 'Visit the office or contact the school portal to understand available classes and seats.'],
            ['title' => 'Document Check', 'description' => 'Submit prior academic records, identity proof, and recent passport-size photographs.'],
            ['title' => 'Interaction', 'description' => 'Meet the admissions desk for class guidance, fee structure, and package-enabled services.'],
            ['title' => 'Confirmation', 'description' => 'Complete admission formalities and receive portal credentials for the school domain.'],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function resolveRecentGalleryEvents(array $profile): array
    {
        if ($this->tenantGalleryAvailable()) {
            $events = GalleryEvent::query()
                ->published()
                ->with('media')
                ->withCount([
                    'likes',
                    'comments as comments_count' => fn ($query) => $query->approved(),
                ])
                ->orderByDesc('event_date')
                ->orderByDesc('is_featured')
                ->orderBy('sort_order')
                ->orderByDesc('id')
                ->limit(3)
                ->get()
                ->map(fn (GalleryEvent $event): array => [
                    'title' => $event->title,
                    'slug' => $event->slug,
                    'excerpt' => $event->excerpt ?? Str::limit(strip_tags($event->description), 150),
                    'event_date' => $event->event_date?->format('d M Y') ?? $event->created_at?->format('d M Y'),
                    'location' => $event->location,
                    'cover_image_url' => $event->cover_image_url,
                    'views_count' => $event->views_count,
                    'shares_count' => $event->shares_count,
                    'likes_count' => $event->likes_count,
                    'comments_count' => $event->comments_count,
                    'images_count' => $event->media->where('media_type', 'image')->count(),
                    'videos_count' => $event->media->where('media_type', 'video')->count(),
                    'show_url' => route('tenant.website.gallery.show', $event),
                ])
                ->all();

            if ($events !== []) {
                return $events;
            }
        }

        return [
            [
                'title' => 'Annual function memories',
                'slug' => 'annual-function-memories',
                'excerpt' => 'Highlights from the latest school celebration, performances, and award moments.',
                'event_date' => 'Recent Event',
                'location' => $profile['location'] ?? null,
                'cover_image_url' => null,
                'views_count' => 0,
                'shares_count' => 0,
                'likes_count' => 0,
                'comments_count' => 0,
                'images_count' => 12,
                'videos_count' => 2,
                'show_url' => route('tenant.website.gallery'),
            ],
            [
                'title' => 'Sports day showcase',
                'slug' => 'sports-day-showcase',
                'excerpt' => 'Track events, team spirit, and student achievements from the campus ground.',
                'event_date' => 'Recent Event',
                'location' => $profile['location'] ?? null,
                'cover_image_url' => null,
                'views_count' => 0,
                'shares_count' => 0,
                'likes_count' => 0,
                'comments_count' => 0,
                'images_count' => 8,
                'videos_count' => 1,
                'show_url' => route('tenant.website.gallery'),
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $profile
     * @return array<int, string>
     */
    protected function resolveDocumentsRequired(array $profile): array
    {
        return [
            'Student birth certificate or age proof',
            'Previous class marksheet or transfer certificate',
            'Parent or guardian identity proof',
            'Address proof and recent passport-size photographs',
        ];
    }

    /**
     * @param  array<string, mixed>  $profile
     * @return array<int, array<string, string>>
     */
    protected function resolveBlogPosts(array $profile): array
    {
        $livePosts = BlogPost::query()
            ->with(['category', 'author', 'tags'])
            ->published()
            ->publiclyVisible()
            ->latest('published_at')
            ->limit(6)
            ->get()
            ->map(fn (BlogPost $post) => [
                'title' => $post->title_en ?? $post->title,
                'slug' => $post->slug,
                'category' => $post->category?->name_en ?? $post->category?->name ?? 'General',
                'excerpt' => $post->excerpt_en ?? $post->excerpt ?? Str::limit(strip_tags($post->content_en ?? $post->content), 180),
                'date' => $post->published_at?->format('d M Y') ?? $post->created_at?->format('d M Y'),
                'author' => $post->author?->name ?? 'School Team',
                'image' => $post->featured_image_path,
                'tags' => $post->tags->map(fn ($tag) => $tag->name_en ?? $tag->name)->all(),
            ])
            ->all();

        if ($livePosts !== []) {
            return $livePosts;
        }

        $shortName = $profile['short_name'];
        $location = $profile['location'];

        return [
            [
                'title' => 'How '.$shortName.' uses one domain for school communication',
                'slug' => 'school-communication-domain',
                'category' => 'Campus Update',
                'excerpt' => 'Parents, staff, and students can find notices, admissions information, and portal access without switching systems.',
                'date' => 'March 2026',
                'author' => 'School Team',
                'image' => null,
                'tags' => ['Campus Update'],
            ],
            [
                'title' => 'Academic planning and digital visibility for families in '.$location,
                'slug' => 'academic-planning-visibility',
                'category' => 'Academics',
                'excerpt' => 'Timetables, assessments, and school highlights are now presented through a cleaner multi-domain website experience.',
                'date' => 'February 2026',
                'author' => 'Academic Team',
                'image' => null,
                'tags' => ['Academics'],
            ],
            [
                'title' => 'Why package-based school websites matter for growing campuses',
                'slug' => 'package-based-school-websites',
                'category' => 'School Operations',
                'excerpt' => 'Each plan can support a branded public website while the tenant database stays separated for the school.',
                'date' => 'January 2026',
                'author' => 'Platform Desk',
                'image' => null,
                'tags' => ['Operations'],
            ],
        ];
    }

    protected function tenantGalleryAvailable(): bool
    {
        try {
            return GalleryEvent::query()->getModel()->getConnection()->getSchemaBuilder()->hasTable('gallery_events');
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    protected function domainProfiles(): array
    {
        return [
            'ggsssmandar' => [
                'name' => 'Government Girls Senior Secondary School, Mandar',
                'short_name' => 'GGSSS Mandar',
                'slogan' => 'Rooted in values, rising through learning.',
                'board' => 'Rajasthan State Board',
                'location' => 'Mandar',
                'established' => '1998',
                'principal' => 'Mrs. Kavita Sharma',
                'phone' => '+91 94140 22118',
                'email' => 'ggsssmandar@school.local',
                'overview' => 'GGSSS Mandar combines board-focused academics, student leadership, and school-wide communication through one trusted domain experience.',
                'theme_key' => 'sunrise',
                'hero_title' => 'GGSSS Mandar',
                'hero_description' => 'An inviting school website for Mandar with academics, culture, campus information, blogs, and admissions at one trusted address.',
                'admission_note' => 'Admissions for Classes VI to XII are open. Science, arts, and commerce guidance is available from the counseling desk.',
            ],
            'ggssmagriward' => [
                'name' => 'Government Girls Secondary School, Magri Ward',
                'short_name' => 'GGSS Magri Ward',
                'slogan' => 'Community learning with confidence and care.',
                'board' => 'Rajasthan State Board',
                'location' => 'Magri Ward',
                'established' => '2004',
                'principal' => 'Mrs. Neelam Joshi',
                'phone' => '+91 94143 50862',
                'email' => 'ggssmagriward@school.local',
                'overview' => 'GGSS Magri Ward uses its school domain to showcase academics, announcements, facilities, and parent communication in one place.',
                'theme_key' => 'forest',
                'hero_title' => 'GGSS Magri Ward',
                'hero_description' => 'A school-first website for Magri Ward that brings together learning, announcements, facilities, blogs, and parent access.',
                'admission_note' => 'Admissions are open for Classes I to X. Families can visit the school help desk on working days for document verification.',
            ],
        ];
    }
}
