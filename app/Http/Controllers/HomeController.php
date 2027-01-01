<?php

namespace App\Http\Controllers;

use App\Models\Central\BlogPost as CentralBlogPost;
use App\Support\BlogSupport;
use App\Support\SchoolWebsiteData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Laravel\Fortify\Features;

class HomeController
{
    public function __construct(protected SchoolWebsiteData $schoolWebsiteData)
    {
    }

    public function __invoke(Request $request)
    {
        $host = $request->getHost();
        $tenant = tenant();
        $isTenant = $tenant !== null;
        $loginUrl = $isTenant ? url('/login') : url('/admin/login');
        $dashboardUrl = $isTenant ? url('/dashboard') : url('/admin');

        $isAuthenticated = $isTenant
            ? Auth::guard('tenant')->check()
            : Auth::check();

        $links = $isTenant
            ? [
                'login' => $loginUrl,
                'dashboard' => $dashboardUrl,
            ]
            : [
                'login' => $loginUrl,
                'register' => Features::enabled(Features::registration()) ? route('register') : null,
                'dashboard' => $dashboardUrl,
            ];

        return Inertia::render('home', [
            'host' => $host,
            'context' => $isTenant ? 'tenant' : 'central',
            'school' => $isTenant ? [
                'id' => $tenant->id,
                'name' => $tenant->displayName(),
                'plan' => $tenant->plan ?? null,
                'domain' => $host,
                'profile' => $this->schoolWebsiteData->buildProfile($host, $tenant),
            ] : null,
            'recentBlogs' => $isTenant ? [] : $this->recentCentralBlogs(),
            'canRegister' => ! $isTenant && Features::enabled(Features::registration()),
            'authenticated' => $isAuthenticated,
            'links' => array_filter($links, fn ($value) => $value !== null),
        ]);
    }

    /**
     * @return array<int, array<string, string|null>>
     */
    protected function recentCentralBlogs(): array
    {
        $posts = CentralBlogPost::query()
            ->with(['category', 'author'])
            ->published()
            ->publiclyVisible()
            ->latest('published_at')
            ->limit(3)
            ->get()
            ->map(fn (CentralBlogPost $post) => [
                'title' => $post->title_en ?? $post->title,
                'slug' => $post->slug,
                'category' => $post->category?->name_en ?? $post->category?->name ?? 'Platform Update',
                'excerpt' => $post->excerpt_en ?? $post->excerpt ?? Str::limit(strip_tags($post->content_en ?? $post->content), 180),
                'date' => $post->published_at?->format('d M Y') ?? $post->created_at?->format('d M Y'),
                'author' => $post->author?->name ?? 'School MS Team',
                'image' => BlogSupport::resolveImageUrl($post->featured_image_path),
            ])
            ->all();

        if ($posts !== []) {
            return $posts;
        }

        return [
            [
                'title' => 'How School MS helps one superadmin manage many school websites',
                'slug' => 'multi-school-superadmin-platform',
                'category' => 'Platform Update',
                'excerpt' => 'Each school gets its own public identity, login path, and database while the central team still manages everything from one dashboard.',
                'date' => '10 Apr 2026',
                'author' => 'School MS Team',
                'image' => null,
            ],
            [
                'title' => 'Launching cleaner school homepages for every connected domain',
                'slug' => 'cleaner-school-homepages',
                'category' => 'Product',
                'excerpt' => 'The main platform now supports richer public-facing sections for academics, facilities, notices, and admissions across school domains.',
                'date' => '06 Apr 2026',
                'author' => 'Platform Desk',
                'image' => null,
            ],
            [
                'title' => 'Separate tenant databases, simpler operations, better visibility',
                'slug' => 'tenant-databases-visibility',
                'category' => 'Operations',
                'excerpt' => 'School onboarding stays organized by keeping each campus separated at the data layer while presenting a polished public frontend.',
                'date' => '01 Apr 2026',
                'author' => 'Operations Team',
                'image' => null,
            ],
        ];
    }
}
