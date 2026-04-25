<?php

namespace App\Http\Controllers;

use App\Models\Central\BlogPost;
use App\Models\Central\Domain;
use App\Models\Central\Plan;
use App\Models\Central\SchoolTestimonial;
use App\Models\Central\Tenant;
use Illuminate\Http\Request;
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

    public function about(Request $request): Response
    {
        return Inertia::render('central-site/about', $this->sharedProps($request));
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
            return $plans->map(fn (Plan $plan) => [
                'name' => $plan->name,
                'slug' => $plan->slug,
                'price' => 'INR '.number_format((float) $plan->price, 0),
                'description' => $plan->description ?: 'Multi-school platform plan with domain-ready onboarding.',
                'features' => collect($plan->features ?? [])->take(4)->values()->all(),
                'autoProvision' => $plan->auto_provision_on_payment,
            ])->all();
        }

        return [
            [
                'name' => 'Launch',
                'slug' => 'launch',
                'price' => 'Custom Quote',
                'description' => 'Ideal for schools that want a polished public website and central onboarding support.',
                'features' => ['Public website', 'Domain setup', 'Admin access', 'Launch support'],
                'autoProvision' => true,
            ],
            [
                'name' => 'Growth',
                'slug' => 'growth',
                'price' => 'Custom Quote',
                'description' => 'Adds stronger automation for multiple schools, content operations, and rollout control.',
                'features' => ['Tenant automation', 'Separate databases', 'Blog tools', 'Operational workflows'],
                'autoProvision' => true,
            ],
            [
                'name' => 'Enterprise',
                'slug' => 'enterprise',
                'price' => 'Custom Quote',
                'description' => 'For organizations running multiple campuses with advanced governance and rollout needs.',
                'features' => ['Central oversight', 'Priority support', 'Custom branding', 'Scale-ready architecture'],
                'autoProvision' => true,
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
                'author' => $post->author?->name ?? 'School MS Team',
                'image' => $post->featured_image_path,
            ])
            ->all();

        if ($posts !== []) {
            return $posts;
        }

        return [
            [
                'title' => 'How one superadmin can launch and govern multiple school frontends',
                'slug' => 'superadmin-school-frontends',
                'category' => 'Platform Update',
                'excerpt' => 'The central frontend now gives each school a more premium digital first impression while operations stay organized behind the scenes.',
                'date' => '10 Apr 2026',
                'author' => 'School MS Team',
                'image' => null,
            ],
            [
                'title' => 'Designing a cleaner admissions-first homepage experience',
                'slug' => 'admissions-first-homepage',
                'category' => 'Design',
                'excerpt' => 'A stronger hero, clearer sections, and polished call-to-actions help schools explain their value before a family ever logs in.',
                'date' => '07 Apr 2026',
                'author' => 'Product Design',
                'image' => null,
            ],
            [
                'title' => 'Why separate tenant databases still matter on a modern school platform',
                'slug' => 'tenant-databases-still-matter',
                'category' => 'Engineering',
                'excerpt' => 'Clean tenant separation supports reliability, trust, and easier operations while still letting the central team move fast.',
                'date' => '03 Apr 2026',
                'author' => 'Engineering Desk',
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

        return [
            'testimonials' => SchoolTestimonial::query()
                ->approved()
                ->with(['tenant.domains'])
                ->orderByDesc('approved_at')
                ->orderByDesc('rating')
                ->limit(8)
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
                ->all(),
            'testimonialSummary' => [
                'totalApproved' => (clone $approvedTestimonials)->count(),
                'averageRating' => number_format(
                    (float) ((clone $approvedTestimonials)->avg('rating') ?? 0),
                    1
                ),
            ],
        ];
    }
}
