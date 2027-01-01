<?php

namespace App\Http\Controllers;

use App\Enums\PlanFeature;
use App\Models\Central\BlogPost;
use App\Models\Central\Domain;
use App\Models\Central\Feature;
use App\Models\Central\Plan;
use App\Models\Central\SchoolTestimonial;
use App\Models\Central\Tenant;
use App\Support\BlogSupport;
use App\Support\SchoolThemeCatalog;
use App\Support\SchoolWebsiteData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CentralSiteController extends Controller
{
    public function home(Request $request): Response
    {
        return Inertia::render('central-site/home', array_merge(
            $this->sharedProps($request),
            $this->testimonialPayload()
        ));
    }

    public function themes(Request $request): Response
    {
        return Inertia::render('central-site/themes', array_merge(
            $this->sharedProps($request),
            [
                'themes' => array_values(SchoolThemeCatalog::all()),
            ]
        ));
    }

    public function adminManual(Request $request): Response
    {
        return Inertia::render('central-site/admin-manual', $this->sharedProps($request));
    }

    public function help(Request $request): Response
    {
        return Inertia::render('central-site/help', array_merge(
            $this->sharedProps($request),
            [
                'contactSubmitted' => (bool) $request->session()->get('contact_submitted', false),
            ],
        ));
    }

    public function submitHelpContact(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'school_name' => ['nullable', 'string', 'max:180'],
            'email' => ['required', 'email', 'max:180'],
            'phone' => ['nullable', 'string', 'max:32'],
            'topic' => ['required', 'string', 'max:80'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        Log::info('Central help contact inquiry submitted', [
            'name' => $validated['name'],
            'school_name' => $validated['school_name'] ?? null,
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'topic' => $validated['topic'],
            'message' => $validated['message'],
            'ip' => $request->ip(),
        ]);

        return back()->with('contact_submitted', true);
    }

    public function themePreview(Request $request): Response
    {
        $themeKey = (string) $request->route('themeKey');
        abort_unless(in_array($themeKey, SchoolThemeCatalog::keys(), true), 404);

        $demoTenant = new Tenant([
            'name' => 'Sunrise Public School',
            'theme_key' => $themeKey,
            'board' => 'CBSE Affiliated',
            'location' => 'Jaipur, Rajasthan',
            'established' => '2004',
            'principal' => 'Dr. Ananya Sharma',
            'phone' => '+91 98290 12345',
            'email' => 'admissions@sunriseacademy.edu.in',
        ]);

        $website = app(SchoolWebsiteData::class)->buildWebsite(
            'sunriseacademy.edu.in',
            $demoTenant,
        );
        $website['school']['theme'] = SchoolThemeCatalog::resolve($themeKey);

        return Inertia::render('tenant-website/home', [
            'host' => 'sunriseacademy.edu.in',
            'authenticated' => false,
            'links' => [
                'login' => '#preview-login',
                'dashboard' => '#preview-dashboard',
            ],
            'school' => $website['school'],
            'sections' => $website['sections'],
            'page' => [
                'name' => 'Home',
                'description' => 'Live tenant theme preview.',
                'nav' => [
                    ['label' => 'Home', 'href' => '#home', 'key' => 'Home'],
                    ['label' => 'About Us', 'href' => '#about', 'key' => 'About Us'],
                    ['label' => 'Academics', 'href' => '#academics', 'key' => 'Academics'],
                    ['label' => 'Admissions', 'href' => '#admissions', 'key' => 'Admissions'],
                    ['label' => 'Facilities', 'href' => '#facilities', 'key' => 'Facilities'],
                    ['label' => 'Gallery', 'href' => '#gallery', 'key' => 'Gallery'],
                    ['label' => 'Contact', 'href' => '#contact', 'key' => 'Contact'],
                ],
            ],
            'previous_year_papers' => [
                'items' => [],
                'index_url' => '#papers',
            ],
        ]);
    }

    public function about(Request $request): Response
    {
        return Inertia::render('central-site/about', array_merge(
            $this->sharedProps($request),
            [
                'activeSchools' => $this->activeSchoolsForMap(),
            ],
        ));
    }

    public function pricing(Request $request): Response
    {
        return Inertia::render('central-site/pricing', $this->sharedProps($request));
    }

    public function modules(Request $request): Response
    {
        return Inertia::render('central-site/modules', $this->sharedProps($request));
    }

    public function facilities(Request $request): Response
    {
        return Inertia::render('central-site/facilities', $this->sharedProps($request));
    }

    public function blog(Request $request): Response
    {
        return Inertia::render('central-site/blog', $this->sharedProps($request));
    }

    public function blogShow(Request $request): Response
    {
        $slug = (string) $request->route('slug');

        $post = BlogPost::query()
            ->with(['category', 'author', 'tags'])
            ->published()
            ->publiclyVisible()
            ->where('slug', $slug)
            ->first();

        if ($post) {
            $post->increment('views_count');

            $relatedPosts = BlogPost::query()
                ->with(['category', 'author'])
                ->published()
                ->publiclyVisible()
                ->where('id', '!=', $post->id)
                ->latest('published_at')
                ->limit(3)
                ->get()
                ->map(fn (BlogPost $item) => [
                    'title' => $item->title_en ?? $item->title,
                    'slug' => $item->slug,
                    'category' => $item->category?->name_en ?? $item->category?->name ?? 'Platform Update',
                    'excerpt' => $item->excerpt_en ?? $item->excerpt ?? Str::limit(strip_tags($item->content_en ?? $item->content), 160),
                    'date' => $item->published_at?->format('d M Y') ?? $item->created_at?->format('d M Y'),
                    'author' => $item->author?->name ?? 'SchoolMS Team',
                    'image' => BlogSupport::resolveImageUrl($item->featured_image_path),
                ])
                ->all();

            return Inertia::render('central-site/blog-show', array_merge(
                $this->sharedProps($request),
                [
                    'post' => [
                        'title' => $post->title_en ?? $post->title,
                        'slug' => $post->slug,
                        'category' => $post->category?->name_en ?? $post->category?->name ?? 'Platform Update',
                        'excerpt' => $post->excerpt_en ?? $post->excerpt ?? Str::limit(strip_tags($post->content_en ?? $post->content), 190),
                        'content' => $post->content_en ?? $post->content,
                        'image' => BlogSupport::resolveImageUrl($post->featured_image_path),
                        'gallery_images' => array_values(array_filter((array) ($post->gallery_images ?? []))),
                        'image_alt' => $post->featured_image_alt_en ?? $post->featured_image_alt ?? ($post->title_en ?? $post->title),
                        'date' => $post->published_at?->format('d M Y') ?? $post->created_at?->format('d M Y'),
                        'author' => $post->author?->name ?? 'SchoolMS Team',
                        'reading_time_minutes' => (int) ($post->reading_time_minutes ?: 3),
                        'views_count' => (int) $post->views_count,
                        'tags' => $post->tags->map(fn ($tag) => $tag->name_en ?? $tag->name)->all(),
                        'meta_title' => $post->meta_title_en ?? $post->meta_title ?? ($post->title_en ?? $post->title),
                        'meta_description' => $post->meta_description_en ?? $post->meta_description ?? ($post->excerpt_en ?? $post->excerpt),
                    ],
                    'relatedPosts' => $relatedPosts,
                ]
            ));
        }

        $fallbackPosts = collect($this->recentBlogs());
        $fallback = $fallbackPosts->firstWhere('slug', $slug);
        abort_unless($fallback !== null, 404);

        return Inertia::render('central-site/blog-show', array_merge(
            $this->sharedProps($request),
            [
                'post' => [
                    'title' => $fallback['title'],
                    'slug' => $fallback['slug'],
                    'category' => $fallback['category'],
                    'excerpt' => $fallback['excerpt'],
                    'content' => '<p>'.$fallback['excerpt'].'</p><p>Launch a dedicated school website with isolated tenant databases, custom domain SSL, digital admissions, and parent communication tools—all managed from one intuitive SchoolMS portal.</p>',
                    'image' => $fallback['image'],
                    'image_alt' => $fallback['title'],
                    'date' => $fallback['date'],
                    'author' => $fallback['author'],
                    'reading_time_minutes' => 3,
                    'views_count' => 0,
                    'tags' => [$fallback['category']],
                    'meta_title' => $fallback['title'],
                    'meta_description' => $fallback['excerpt'],
                ],
                'relatedPosts' => $fallbackPosts->where('slug', '!=', $slug)->take(3)->values()->all(),
            ]
        ));
    }

    public function contact(Request $request): Response
    {
        return Inertia::render('central-site/contact', $this->sharedProps($request));
    }

    /**
     * @return array<string, mixed>
     */
    protected function sharedProps(Request $request): array
    {
        $path = trim($request->path(), '/');

        return [
            'currentPath' => $path === '' ? '/' : '/'.$path,
            'stats' => $this->platformStats(),
            'plans' => $this->activePlans(),
            'recentBlogs' => $this->recentBlogs(),
        ];
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function platformStats(): array
    {
        return [
            [
                'label' => 'Active school workspaces',
                'value' => (string) Tenant::query()->count(),
            ],
            [
                'label' => 'Connected domains',
                'value' => (string) Domain::query()->count(),
            ],
            [
                'label' => 'Published platform posts',
                'value' => (string) BlogPost::query()->published()->publiclyVisible()->count(),
            ],
            [
                'label' => 'Plan templates',
                'value' => (string) Plan::query()->where('is_active', true)->count(),
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function activePlans(): array
    {
        $plans = Plan::query()
            ->where('is_active', true)
            ->orderBy('price')
            ->limit(3)
            ->get(['name', 'slug', 'price', 'description', 'features', 'auto_provision_on_payment']);

        if ($plans->isNotEmpty()) {
            $customFeatureLabels = Feature::query()
                ->pluck('name', 'slug')
                ->all();

            return $plans->map(fn (Plan $plan) => [
                'name' => $plan->name,
                'slug' => $plan->slug,
                'price' => 'INR '.number_format((float) $plan->price, 0),
                'description' => $plan->description ?: 'Multi-school platform plan with domain-ready onboarding.',
                'features' => PlanFeature::resolveLabels(
                    $plan->features ?? [],
                    $customFeatureLabels,
                ),
                'autoProvision' => $plan->auto_provision_on_payment,
            ])->all();
        }

        return [
            [
                'name' => 'Starter Campus',
                'slug' => 'starter',
                'price' => 'Custom Quote',
                'description' => 'Everything a single school needs to launch a fast public website with online admission inquiries.',
                'features' => ['Custom domain & SSL', 'Admissions inquiry form', 'Live notice board', 'Admin dashboard'],
                'autoProvision' => true,
            ],
            [
                'name' => 'Growth Campus',
                'slug' => 'growth',
                'price' => 'Custom Quote',
                'description' => 'Full school website and campus workspace with an isolated database, board results, and role portals.',
                'features' => ['Isolated tenant database', 'Student & staff portals', 'PDF circulars & gallery', 'Priority onboarding'],
                'autoProvision' => true,
            ],
            [
                'name' => 'Trust & Group',
                'slug' => 'trust-group',
                'price' => 'Custom Quote',
                'description' => 'Built for education trusts managing multiple branches, domains, and reporting from one superadmin console.',
                'features' => ['Multi-campus oversight', 'Dedicated rollout lead', 'Custom branding themes', 'Unified billing & SLA'],
                'autoProvision' => false,
            ],
        ];
    }

    /**
     * @return array<int, array<string, string|null>>
     */
    protected function recentBlogs(): array
    {
        $posts = BlogPost::query()
            ->with(['category', 'author'])
            ->published()
            ->publiclyVisible()
            ->latest('published_at')
            ->limit(6)
            ->get()
            ->map(fn (BlogPost $post) => [
                'title' => $post->title_en ?? $post->title,
                'slug' => $post->slug,
                'category' => $post->category?->name_en ?? $post->category?->name ?? 'Platform Update',
                'excerpt' => $post->excerpt_en ?? $post->excerpt ?? Str::limit(strip_tags($post->content_en ?? $post->content), 190),
                'date' => $post->published_at?->format('d M Y') ?? $post->created_at?->format('d M Y'),
                'author' => $post->author?->name ?? 'SchoolMS Team',
                'image' => BlogSupport::resolveImageUrl($post->featured_image_path),
            ])
            ->all();

        if ($posts !== []) {
            return $posts;
        }

        return [
            [
                'title' => 'Checklist for moving your school admissions online before the new session',
                'slug' => 'online-admissions-checklist',
                'category' => 'Admissions',
                'excerpt' => 'Practical steps principals use to replace paper inquiry registers with mobile-friendly forms, fee sheets, and document checklists.',
                'date' => '18 Dec 2026',
                'author' => 'SchoolMS Desk',
                'image' => null,
            ],
            [
                'title' => 'Why every school deserves its own isolated database and custom domain',
                'slug' => 'isolated-tenant-databases',
                'category' => 'Security',
                'excerpt' => 'Keeping student records, attendance, and fee ledgers strictly separated protects family privacy and simplifies annual audits.',
                'date' => '11 Dec 2026',
                'author' => 'Engineering Team',
                'image' => null,
            ],
            [
                'title' => 'How to organize exam circulars, results, and galleries so parents actually read them',
                'slug' => 'parent-ready-notice-boards',
                'category' => 'Campus Guide',
                'excerpt' => 'Structure your notice board and campus pages so parents find dates, PDFs, and contact details in seconds from their phone.',
                'date' => '04 Dec 2026',
                'author' => 'Product Team',
                'image' => null,
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function testimonialPayload(): array
    {
        $approvedTestimonials = SchoolTestimonial::query()->approved();
        $testimonials = SchoolTestimonial::query()
            ->approved()
            ->with(['tenant.domains'])
            ->orderByDesc('approved_at')
            ->orderByDesc('rating')
            ->limit(10)
            ->get()
            ->map(function (SchoolTestimonial $testimonial): array {
                $tenant = $testimonial->tenant;
                $primaryDomain = $tenant?->domains->firstWhere('is_primary', true)?->domain
                    ?? $tenant?->domains->first()?->domain;

                return [
                    'id' => $testimonial->id,
                    'schoolName' => $tenant?->displayName() ?? $testimonial->tenant_id,
                    'schoolLogoUrl' => $tenant?->logo_url,
                    'schoolDomain' => $primaryDomain,
                    'board' => $tenant?->board,
                    'reviewerName' => $testimonial->reviewer_name,
                    'reviewerRole' => $testimonial->reviewer_role,
                    'title' => $testimonial->title,
                    'review' => $testimonial->review,
                    'rating' => $testimonial->rating,
                ];
            })
            ->values()
            ->all();

        $usingFallback = false;

        if ($testimonials === []) {
            $testimonials = $this->fallbackTestimonials();
            $usingFallback = true;
        }

        return [
            'testimonials' => $testimonials,
            'testimonialSummary' => [
                'totalApproved' => $usingFallback
                    ? count($testimonials)
                    : (clone $approvedTestimonials)->count(),
                'averageRating' => $usingFallback
                    ? number_format(collect($testimonials)->avg('rating') ?? 0, 1)
                    : number_format((float) ((clone $approvedTestimonials)->avg('rating') ?? 0), 1),
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function fallbackTestimonials(): array
    {
        $demoImage = '/demo/testimonials/schoolms-review-demo.svg';

        return [
            [
                'id' => 1001,
                'schoolName' => 'Government Girls Senior Secondary School, Mandar',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'ggsssmandar.online',
                'board' => 'Rajasthan State Board',
                'reviewerName' => 'Mrs. Kavita Sharma',
                'reviewerRole' => 'Principal',
                'title' => 'One place for our website, updates, and school operations',
                'review' => 'School MS helped our team manage the school website, announcements, admissions messaging, and daily admin work from one clear system.',
                'rating' => 5,
            ],
            [
                'id' => 1002,
                'schoolName' => 'Sunrise Public School',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'sunrisepublic.test',
                'board' => 'CBSE',
                'reviewerName' => 'Mr. Ravi Saini',
                'reviewerRole' => 'Director',
                'title' => 'Our admissions communication became much clearer',
                'review' => 'The public homepage and inquiry flow now feel more polished, and families understand our school faster.',
                'rating' => 5,
            ],
            [
                'id' => 1003,
                'schoolName' => 'Riverdale Academy',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'riverdaleacademy.test',
                'board' => 'ICSE',
                'reviewerName' => 'Ms. Meera Joseph',
                'reviewerRole' => 'Principal',
                'title' => 'A better first impression for parents',
                'review' => 'Our school profile, facilities, and contact flow now look intentional and much more trustworthy during admissions season.',
                'rating' => 5,
            ],
            [
                'id' => 1004,
                'schoolName' => 'Lotus International School',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'lotusinternational.test',
                'board' => 'CBSE',
                'reviewerName' => 'Mrs. Nidhi Jain',
                'reviewerRole' => 'School Admin',
                'title' => 'The platform feels premium without becoming hard to use',
                'review' => 'Our staff adapted quickly because the dashboards are simple, but the public site still looks premium.',
                'rating' => 4,
            ],
            [
                'id' => 1005,
                'schoolName' => 'Green Valley Senior Secondary School',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'greenvalleyschool.test',
                'board' => 'RBSE',
                'reviewerName' => 'Mr. Mahesh Patel',
                'reviewerRole' => 'Principal',
                'title' => 'Website updates no longer depend on outside help',
                'review' => 'Now our team updates important notices, admissions details, and school highlights from one place on its own.',
                'rating' => 5,
            ],
            [
                'id' => 1006,
                'schoolName' => 'Bright Future Academy',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'brightfutureacademy.test',
                'board' => 'CBSE',
                'reviewerName' => 'Ms. Shreya Mathur',
                'reviewerRole' => 'Vice Principal',
                'title' => 'Parents get answers faster from the website itself',
                'review' => 'The school pages now answer common parent questions before they even call the office.',
                'rating' => 4,
            ],
            [
                'id' => 1007,
                'schoolName' => 'Shantiniketan Public School',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'shantiniketanps.test',
                'board' => 'CBSE',
                'reviewerName' => 'Dr. Pooja Verma',
                'reviewerRole' => 'Principal',
                'title' => 'The school brand looks more confident online',
                'review' => 'School MS gave us a cleaner and more modern online presence without a complicated setup.',
                'rating' => 5,
            ],
            [
                'id' => 1008,
                'schoolName' => 'Royal Heritage School',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'royalheritageschool.test',
                'board' => 'RBSE',
                'reviewerName' => 'Mr. Deepak Chauhan',
                'reviewerRole' => 'Administrator',
                'title' => 'Central review and approval keeps the homepage trustworthy',
                'review' => 'We like that testimonials can be reviewed before they appear publicly, which keeps the central site professional.',
                'rating' => 5,
            ],
            [
                'id' => 1009,
                'schoolName' => 'Mount Horizon Academy',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'mounthorizonacademy.test',
                'board' => 'CBSE',
                'reviewerName' => 'Mrs. Asha Kulkarni',
                'reviewerRole' => 'Principal',
                'title' => 'We finally have one consistent school system',
                'review' => 'The website, dashboard, and communication workflow now feel like one connected platform instead of separate tools.',
                'rating' => 4,
            ],
            [
                'id' => 1010,
                'schoolName' => 'Crestview Girls School',
                'schoolLogoUrl' => $demoImage,
                'schoolDomain' => 'crestviewgirls.test',
                'board' => 'ICSE',
                'reviewerName' => 'Ms. Neha Desai',
                'reviewerRole' => 'Principal',
                'title' => 'A clean admin flow for a busy school office',
                'review' => 'This setup keeps the website presentation polished while the day-to-day admin flow remains fast and easy to manage.',
                'rating' => 5,
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function activeSchoolsForMap(): array
    {
        return Tenant::query()
            ->whereHas('subscriptions', function ($query) {
                $query->where('status', 'active')
                    ->where('is_active', true);
            })
            ->with('domains')
            ->orderBy('name')
            ->get()
            ->map(function (Tenant $tenant): array {
                $primaryDomain = $tenant->domains->firstWhere('is_primary', true)?->domain
                    ?? $tenant->domains->first()?->domain;

                $lat = $tenant->latitude ?? data_get($tenant->data, 'latitude');
                $lng = $tenant->longitude ?? data_get($tenant->data, 'longitude');

                $websiteUrl = null;
                if (filled($primaryDomain)) {
                    $scheme = app()->environment(['local', 'testing'])
                        || str_ends_with($primaryDomain, '.test')
                        || str_ends_with($primaryDomain, '.local')
                        ? 'http'
                        : 'https';
                    $websiteUrl = $scheme.'://'.$primaryDomain;
                }

                return [
                    'id' => $tenant->id,
                    'name' => $tenant->name ?? data_get($tenant->data, 'name') ?? $tenant->id,
                    'domain' => $primaryDomain,
                    'location' => $tenant->address
                        ?? data_get($tenant->data, 'address')
                        ?? $tenant->location
                        ?? data_get($tenant->data, 'location'),
                    'lat' => is_numeric($lat) ? (float) $lat : null,
                    'lng' => is_numeric($lng) ? (float) $lng : null,
                    'logo_url' => $tenant->logo_url,
                    'website_url' => $websiteUrl,
                    'created_at' => $tenant->created_at?->toDateString(),
                ];
            })
            ->values()
            ->all();
    }
}
