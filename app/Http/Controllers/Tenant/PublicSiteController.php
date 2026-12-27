<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\PreviousYearPaper;
use App\Models\Tenant\GalleryEvent;
use App\Models\Tenant\GalleryEventComment;
use App\Models\Tenant\GalleryEventLike;
use App\Support\SchoolThemeCatalog;
use App\Support\SchoolWebsiteData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\RedirectResponse;

class PublicSiteController extends Controller
{
    public function __construct(protected SchoolWebsiteData $schoolWebsiteData) {}

    public function home(Request $request): Response
    {
        $page = $this->basePageProps($request, 'Home', 'A complete public website for the active school domain.');
        $previewThemeKey = $this->resolvePreviewThemeKey($request);
        $tenant = tenant();

        $papers = PreviousYearPaper::query()
            ->where('is_published', true)
            ->when(filled($tenant?->board), fn ($query) => $query->where('board', (string) $tenant?->board))
            ->orderByDesc('exam_year')
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->limit(6)
            ->get()
            ->map(fn (PreviousYearPaper $paper): array => [
                'id' => $paper->id,
                'title' => $paper->title,
                'board' => $paper->board,
                'exam_year' => $paper->exam_year,
                'exam_session' => $paper->exam_session,
                'language' => $paper->language,
                'class_name' => $paper->class_name,
                'subject_name' => $paper->subject_name,
                'show_url' => $this->previewAwareUrl(route('tenant.website.previous-year-papers.show', [
                    'previousYearPaper' => $paper->slug,
                ]), $previewThemeKey),
            ])
            ->values()
            ->all();

        return Inertia::render('tenant-website/home', array_merge($page, [
            'previous_year_papers' => [
                'items' => $papers,
                'index_url' => $this->previewAwareUrl(route('tenant.website.previous-year-papers.index'), $previewThemeKey),
            ],
        ]));
    }

    public function about(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/about', 'About Us', 'School story, values, leadership, and identity.');
    }

    public function academics(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/academics', 'Academics', 'Academic programs, structure, and school learning experience.');
    }

    public function admissions(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/admissions', 'Admissions', 'Admissions guidance, process, and required documents.');
    }

    public function facilities(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/facilities', 'Facilities', 'Campus support, infrastructure, and services.');
    }

    public function gallery(Request $request): Response
    {
        $page = $this->basePageProps($request, 'Gallery', 'School photos, videos, celebrations, and recent campus events.');
        $previewThemeKey = $this->resolvePreviewThemeKey($request);

        return Inertia::render('tenant-website/gallery', array_merge($page, [
            'gallery' => [
                'events' => GalleryEvent::query()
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
                    ->get()
                    ->map(fn (GalleryEvent $event): array => $this->galleryEventCardPayload($event, $previewThemeKey))
                    ->all(),
            ],
        ]));
    }

    public function galleryShow(Request $request, GalleryEvent $galleryEvent): Response
    {
        abort_unless($galleryEvent->is_published, 404);

        $viewSessionKey = 'gallery-event-viewed-'.$galleryEvent->id;

        if (! $request->session()->has($viewSessionKey)) {
            $galleryEvent->increment('views_count');
            $request->session()->put($viewSessionKey, true);
        }

        $galleryEvent->load([
            'media',
            'comments' => fn ($query) => $query->approved()->latest()->limit(50),
        ])->loadCount([
            'likes',
            'comments as comments_count' => fn ($query) => $query->approved(),
        ]);

        $page = $this->basePageProps($request, 'Gallery', 'School photos, videos, celebrations, and recent campus events.');
        $previewThemeKey = $this->resolvePreviewThemeKey($request);

        return Inertia::render('tenant-website/gallery-show', array_merge($page, [
            'gallery_event' => [
                ...$this->galleryEventCardPayload($galleryEvent, $previewThemeKey),
                'description' => $galleryEvent->description,
                'media' => $galleryEvent->media->map(fn ($media): array => [
                    'id' => $media->id,
                    'media_type' => $media->media_type,
                    'file_url' => $media->file_url,
                ])->values()->all(),
                'comments' => $galleryEvent->comments->map(fn (GalleryEventComment $comment): array => [
                    'id' => $comment->id,
                    'author_name' => $comment->author_name,
                    'body' => $comment->body,
                    'created_at' => $comment->created_at?->format('d M Y h:i A'),
                ])->values()->all(),
                'interaction_urls' => [
                    'like' => $this->previewAwareUrl(route('tenant.website.gallery.like', $galleryEvent), $previewThemeKey),
                    'comment' => $this->previewAwareUrl(route('tenant.website.gallery.comments.store', $galleryEvent), $previewThemeKey),
                    'share' => $this->previewAwareUrl(route('tenant.website.gallery.share', $galleryEvent), $previewThemeKey),
                ],
            ],
        ]));
    }

    public function blogs(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/blogs', 'Blogs', 'Stories, academic updates, and school communication posts.');
    }

    public function blogShow(Request $request): Response
    {
        $slug = (string) $request->route('slug');

        $post = \App\Models\Tenant\BlogPost::query()
            ->with(['category', 'author', 'tags'])
            ->published()
            ->publiclyVisible()
            ->where('slug', $slug)
            ->firstOrFail();

        $post->increment('views_count');

        $relatedPosts = \App\Models\Tenant\BlogPost::query()
            ->with(['category', 'author', 'tags'])
            ->published()
            ->publiclyVisible()
            ->where('id', '!=', $post->id)
            ->latest('published_at')
            ->limit(3)
            ->get()
            ->map(fn (\App\Models\Tenant\BlogPost $item): array => [
                'title' => $item->title_en ?? $item->title,
                'slug' => $item->slug,
                'category' => $item->category?->name_en ?? $item->category?->name ?? 'General',
                'excerpt' => $item->excerpt_en ?? $item->excerpt ?? \Illuminate\Support\Str::limit(strip_tags($item->content_en ?? $item->content), 160),
                'date' => $item->published_at?->format('d M Y') ?? $item->created_at?->format('d M Y'),
                'author' => $item->author?->name ?? 'School Team',
                'image' => $item->featured_image_path,
                'tags' => $item->tags->map(fn ($tag) => $tag->name_en ?? $tag->name)->all(),
            ])
            ->all();

        $previewThemeKey = $this->requestedPreviewThemeKey($request);
        $website = $this->schoolWebsiteData()->buildWebsite(
            $request->getHost(),
            tenant(),
            $previewThemeKey,
        );

        return Inertia::render('tenant-website/blog-show', array_merge($website, [
            'authenticated' => auth('tenant')->check(),
            'links' => [
                'login' => route('tenant.login'),
                'dashboard' => route('tenant.dashboard'),
            ],
            'page' => [
                'name' => 'Blogs',
                'description' => $post->excerpt_en ?? $post->excerpt ?? ($post->title_en ?? $post->title),
                'nav' => $this->websiteNav($previewThemeKey),
            ],
            'post' => [
                'title' => $post->title_en ?? $post->title,
                'slug' => $post->slug,
                'category' => $post->category?->name_en ?? $post->category?->name ?? 'General',
                'excerpt' => $post->excerpt_en ?? $post->excerpt ?? '',
                'content' => $post->content_en ?? $post->content,
                'image' => $post->featured_image_path,
                'gallery_images' => array_values(array_filter((array) ($post->gallery_images ?? []))),
                'image_alt' => $post->featured_image_alt_en ?? $post->featured_image_alt ?? ($post->title_en ?? $post->title),
                'date' => $post->published_at?->format('d M Y') ?? $post->created_at?->format('d M Y'),
                'author' => $post->author?->name ?? 'School Team',
                'reading_time_minutes' => (int) ($post->reading_time_minutes ?: 3),
                'views_count' => (int) $post->views_count,
                'tags' => $post->tags->map(fn ($tag) => $tag->name_en ?? $tag->name)->all(),
            ],
            'relatedPosts' => $relatedPosts,
        ]));
    }

    public function contact(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/contact', 'Contact', 'Contact details, office hours, and school support information.');
    }

    public function galleryLike(Request $request, GalleryEvent $galleryEvent): RedirectResponse
    {
        abort_unless($galleryEvent->is_published && $galleryEvent->allow_likes, 404);

        $sessionKey = $request->session()->getId();

        GalleryEventLike::query()->firstOrCreate([
            'gallery_event_id' => $galleryEvent->id,
            'session_key' => $sessionKey,
        ], [
            'ip_address' => $request->ip(),
        ]);

        return Redirect::back();
    }

    public function galleryComment(Request $request, GalleryEvent $galleryEvent): RedirectResponse
    {
        abort_unless($galleryEvent->is_published && $galleryEvent->allow_comments, 404);

        $validated = $request->validate([
            'author_name' => ['required', 'string', 'max:120'],
            'author_email' => ['nullable', 'email', 'max:255'],
            'body' => ['required', 'string', 'max:1000'],
        ]);

        GalleryEventComment::query()->create([
            'gallery_event_id' => $galleryEvent->id,
            'author_name' => $validated['author_name'],
            'author_email' => $validated['author_email'] ?? null,
            'body' => $validated['body'],
            'is_approved' => true,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return Redirect::back();
    }

    public function galleryShare(GalleryEvent $galleryEvent): RedirectResponse
    {
        abort_unless($galleryEvent->is_published && $galleryEvent->allow_sharing, 404);

        $galleryEvent->increment('shares_count');

        return Redirect::back();
    }

    protected function renderPage(Request $request, string $component, string $pageName, string $description): Response
    {
        return Inertia::render($component, $this->basePageProps($request, $pageName, $description));
    }

    /**
     * @return array<string, mixed>
     */
    protected function basePageProps(Request $request, string $pageName, string $description): array
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $host = $request->getHost();
        $website = $this->schoolWebsiteData->buildWebsite($host, $tenant);
        $previewThemeKey = $this->resolvePreviewThemeKey($request);

        if ($previewThemeKey !== null) {
            $website['school']['theme'] = SchoolThemeCatalog::resolve($previewThemeKey);
            $website['sections']['recent_gallery_events'] = collect($website['sections']['recent_gallery_events'] ?? [])
                ->map(function (array $event) use ($previewThemeKey): array {
                    if (! isset($event['show_url'])) {
                        return $event;
                    }

                    $event['show_url'] = $this->previewAwareUrl((string) $event['show_url'], $previewThemeKey);

                    return $event;
                })
                ->values()
                ->all();
        }

        $authenticated = Auth::guard('tenant')->check();
        $links = [
            'login' => route('tenant.login'),
            'dashboard' => route('tenant.dashboard'),
        ];

        return [
            'host' => $host,
            'authenticated' => $authenticated,
            'links' => $links,
            'school' => $website['school'],
            'sections' => $website['sections'],
            'page' => [
                'name' => $pageName,
                'description' => $description,
                'nav' => $this->websiteNav($previewThemeKey),
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function galleryEventCardPayload(GalleryEvent $event, ?string $previewThemeKey = null): array
    {
        $event->loadMissing('media');

        return [
            'id' => $event->id,
            'title' => $event->title,
            'slug' => $event->slug,
            'excerpt' => $event->excerpt,
            'description' => $event->description,
            'event_date' => $event->event_date?->format('d M Y') ?? $event->created_at?->format('d M Y'),
            'location' => $event->location,
            'cover_image_url' => $event->cover_image_url,
            'views_count' => $event->views_count,
            'shares_count' => $event->shares_count,
            'likes_count' => $event->likes_count ?? 0,
            'comments_count' => $event->comments_count ?? 0,
            'images_count' => $event->media->where('media_type', 'image')->count(),
            'videos_count' => $event->media->where('media_type', 'video')->count(),
            'media' => $event->media->map(fn ($media): array => [
                'id' => $media->id,
                'media_type' => $media->media_type,
                'file_url' => $media->file_url,
            ])->values()->all(),
            'show_url' => $this->previewAwareUrl(route('tenant.website.gallery.show', $event), $previewThemeKey),
        ];
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function websiteNav(?string $previewThemeKey = null): array
    {
        return [
            ['label' => 'Home', 'href' => $this->previewAwareUrl(route('tenant.website.home'), $previewThemeKey), 'key' => 'Home'],
            ['label' => 'About Us', 'href' => $this->previewAwareUrl(route('tenant.website.about'), $previewThemeKey), 'key' => 'About Us'],
            ['label' => 'Academics', 'href' => $this->previewAwareUrl(route('tenant.website.academics'), $previewThemeKey), 'key' => 'Academics'],
            ['label' => 'Admissions', 'href' => $this->previewAwareUrl(route('tenant.website.admissions'), $previewThemeKey), 'key' => 'Admissions'],
            ['label' => 'Facilities', 'href' => $this->previewAwareUrl(route('tenant.website.facilities'), $previewThemeKey), 'key' => 'Facilities'],
            ['label' => 'Gallery', 'href' => $this->previewAwareUrl(route('tenant.website.gallery'), $previewThemeKey), 'key' => 'Gallery'],
            ['label' => 'Board Results', 'href' => $this->previewAwareUrl(route('tenant.website.board-results'), $previewThemeKey), 'key' => 'Board Results'],
            ['label' => 'Previous Papers', 'href' => $this->previewAwareUrl(route('tenant.website.previous-year-papers.index'), $previewThemeKey), 'key' => 'Previous Papers'],
            ['label' => 'Blogs', 'href' => $this->previewAwareUrl(route('tenant.website.blogs'), $previewThemeKey), 'key' => 'Blogs'],
            ['label' => 'Contact', 'href' => $this->previewAwareUrl(route('tenant.website.contact'), $previewThemeKey), 'key' => 'Contact'],
        ];
    }

    protected function resolvePreviewThemeKey(Request $request): ?string
    {
        $themeKey = trim((string) $request->query('preview_theme', ''));

        if ($themeKey === '') {
            return null;
        }

        $user = Auth::guard('tenant')->user();

        if ($user === null || ! $user->can('tenant.website-settings.manage')) {
            return null;
        }

        return array_key_exists($themeKey, SchoolThemeCatalog::labels())
            ? $themeKey
            : null;
    }

    protected function previewAwareUrl(string $url, ?string $previewThemeKey): string
    {
        if ($previewThemeKey === null) {
            return $url;
        }

        $separator = str_contains($url, '?') ? '&' : '?';

        return $url.$separator.'preview_theme='.urlencode($previewThemeKey);
    }
}
