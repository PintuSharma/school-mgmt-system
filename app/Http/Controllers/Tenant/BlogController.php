<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Concerns\HandlesStoredImages;
use App\Http\Controllers\Controller;
use App\Models\Tenant\BlogCategory;
use App\Models\Tenant\BlogComment;
use App\Models\Tenant\BlogPost;
use App\Models\Tenant\BlogTag;
use App\Support\BlogSupport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    use HandlesStoredImages;
    public function index(): Response
    {
        $posts = BlogPost::query()
            ->with(['category', 'author', 'tags'])
            ->withCount('comments')
            ->latest()
            ->get()
            ->map(fn (BlogPost $post) => $this->postPayload($post));

        $comments = BlogComment::query()
            ->with(['post'])
            ->latest()
            ->limit(25)
            ->get()
            ->map(fn (BlogComment $comment) => [
                'id' => $comment->id,
                'author_name' => $comment->author_name,
                'author_email' => $comment->author_email,
                'body' => $comment->body,
                'status' => $comment->status,
                'post_title' => $comment->post?->title_en ?? $comment->post?->title ?? 'Deleted post',
                'created_at' => $comment->created_at?->format('d M Y h:i A'),
                'approve_url' => route('tenant.blogs.comments.approve', $comment),
                'reject_url' => route('tenant.blogs.comments.reject', $comment),
                'delete_url' => route('tenant.blogs.comments.destroy', $comment),
            ]);

        return Inertia::render('Tenant/Blogs/Index', [
            'posts' => $posts,
            'comments' => $comments,
            'stats' => [
                'total_posts' => $posts->count(),
                'published_posts' => $posts->where('status', 'published')->count(),
                'draft_posts' => $posts->where('status', 'draft')->count(),
                'pending_comments' => $comments->where('status', 'pending')->count(),
            ],
            'routes' => [
                'create' => route('tenant.blogs.create'),
                'categories' => route('tenant.blogs.categories.index'),
                'tags' => route('tenant.blogs.tags.index'),
            ],
        ]);
    }

    public function categoriesIndex(): Response
    {
        return Inertia::render('Tenant/Blogs/Categories', [
            'categories' => BlogCategory::query()
                ->withCount('posts')
                ->orderBy('sort_order')
                ->orderBy('name_en')
                ->get()
                ->map(fn (BlogCategory $category) => [
                    'id' => $category->id,
                    'name' => $category->name_en ?? $category->name,
                    'name_en' => $category->name_en ?? $category->name,
                    'name_hi' => $category->name_hi ?? '',
                    'slug' => $category->slug,
                    'description' => $category->description_en ?? $category->description,
                    'description_en' => $category->description_en ?? $category->description ?? '',
                    'description_hi' => $category->description_hi ?? '',
                    'is_active' => (bool) $category->is_active,
                    'sort_order' => (int) $category->sort_order,
                    'posts_count' => $category->posts_count,
                    'update_url' => route('tenant.blogs.categories.update', $category),
                    'delete_url' => route('tenant.blogs.categories.destroy', $category),
                ]),
            'routes' => [
                'store' => route('tenant.blogs.categories.store'),
                'blogs' => route('tenant.blogs.index'),
                'tags' => route('tenant.blogs.tags.index'),
            ],
        ]);
    }

    public function tagsIndex(): Response
    {
        return Inertia::render('Tenant/Blogs/Tags', [
            'tags' => BlogTag::query()
                ->withCount('posts')
                ->orderBy('name_en')
                ->get()
                ->map(fn (BlogTag $tag) => [
                    'id' => $tag->id,
                    'name' => $tag->name_en ?? $tag->name,
                    'name_en' => $tag->name_en ?? $tag->name,
                    'name_hi' => $tag->name_hi ?? '',
                    'slug' => $tag->slug,
                    'description' => $tag->description_en ?? $tag->description,
                    'description_en' => $tag->description_en ?? $tag->description ?? '',
                    'description_hi' => $tag->description_hi ?? '',
                    'posts_count' => $tag->posts_count,
                    'update_url' => route('tenant.blogs.tags.update', $tag),
                    'delete_url' => route('tenant.blogs.tags.destroy', $tag),
                ]),
            'routes' => [
                'store' => route('tenant.blogs.tags.store'),
                'blogs' => route('tenant.blogs.index'),
                'categories' => route('tenant.blogs.categories.index'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/Blogs/Create', [
            'categories' => $this->categoryOptions(),
            'tags' => $this->tagOptions(),
            'post' => $this->blankPost(),
            'submit_url' => route('tenant.blogs.store'),
            'index_url' => route('tenant.blogs.index'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate(
            BlogSupport::postRules('blog_posts', 'blog_categories', 'blog_tags')
        );

        $validated = $this->handleBlogImages($request, $validated);

        $post = BlogPost::create(BlogSupport::preparePostPayload($validated, (int) auth('tenant')->id()));
        $post->tags()->sync(BlogSupport::normalizeTagIds($validated['tag_ids'] ?? []));

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog post created.');
    }

    public function edit(BlogPost $blogPost): Response
    {
        $blogPost->load(['tags']);

        return Inertia::render('Tenant/Blogs/Edit', [
            'categories' => $this->categoryOptions(),
            'tags' => $this->tagOptions(),
            'post' => [
                'title_en' => $blogPost->title_en ?? $blogPost->title,
                'title_hi' => $blogPost->title_hi ?? '',
                'slug' => $blogPost->slug,
                'category_id' => $blogPost->category_id ? (string) $blogPost->category_id : '',
                'tag_ids' => $blogPost->tags->pluck('id')->map(fn (int $id) => (string) $id)->all(),
                'excerpt_en' => $blogPost->excerpt_en ?? $blogPost->excerpt ?? '',
                'excerpt_hi' => $blogPost->excerpt_hi ?? '',
                'content_en' => $blogPost->content_en ?? $blogPost->content,
                'content_hi' => $blogPost->content_hi ?? '',
                'featured_image_path' => $blogPost->featured_image_path ?? '',
                'gallery_images' => array_values(array_filter((array) ($blogPost->gallery_images ?? []))),
                'featured_image_alt_en' => $blogPost->featured_image_alt_en ?? $blogPost->featured_image_alt ?? '',
                'featured_image_alt_hi' => $blogPost->featured_image_alt_hi ?? '',
                'meta_title_en' => $blogPost->meta_title_en ?? $blogPost->meta_title ?? '',
                'meta_title_hi' => $blogPost->meta_title_hi ?? '',
                'meta_description_en' => $blogPost->meta_description_en ?? $blogPost->meta_description ?? '',
                'meta_description_hi' => $blogPost->meta_description_hi ?? '',
                'canonical_url' => $blogPost->canonical_url ?? '',
                'status' => $blogPost->status,
                'visibility' => $blogPost->visibility,
                'is_featured' => $blogPost->is_featured,
                'allow_comments' => $blogPost->allow_comments,
                'published_at' => $blogPost->published_at?->format('Y-m-d\TH:i'),
            ],
            'submit_url' => route('tenant.blogs.update', $blogPost),
            'index_url' => route('tenant.blogs.index'),
        ]);
    }

    public function update(Request $request, BlogPost $blogPost): RedirectResponse
    {
        $validated = $request->validate(
            BlogSupport::postRules('blog_posts', 'blog_categories', 'blog_tags', $blogPost->id)
        );

        $validated = $this->handleBlogImages($request, $validated, $blogPost);

        $blogPost->update(BlogSupport::preparePostPayload($validated, (int) ($blogPost->author_id ?: auth('tenant')->id())));
        $blogPost->tags()->sync(BlogSupport::normalizeTagIds($validated['tag_ids'] ?? []));

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog post updated.');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    protected function handleBlogImages(Request $request, array $validated, ?BlogPost $existingPost = null): array
    {
        $baseFolder = function_exists('tenant') && tenant('id')
            ? 'tenant-assets/'.trim((string) tenant('id'), '/').'/blogs'
            : 'blogs';

        $featuredFile = $request->file('featured_image');
        if ($featuredFile instanceof UploadedFile) {
            $validated['featured_image_path'] = $this->replaceStoredImage(
                $featuredFile,
                $existingPost?->featured_image_path,
                $baseFolder.'/featured'
            );
        }

        $keptImages = collect($request->input('existing_images', $existingPost?->gallery_images ?? []))
            ->filter(fn (mixed $path) => is_string($path) && trim($path) !== '')
            ->map(fn (string $path) => trim($path))
            ->values();

        if ($existingPost) {
            foreach ((array) ($existingPost->gallery_images ?? []) as $previousImage) {
                if (is_string($previousImage) && ! $keptImages->contains($previousImage)) {
                    $this->deleteStoredImage($previousImage);
                }
            }
        }

        $uploadedGallery = collect($request->file('images', []))
            ->filter(fn (mixed $file) => $file instanceof UploadedFile)
            ->map(fn (UploadedFile $file) => '/storage/'.$this->storeUploadedImage($file, $baseFolder.'/gallery'))
            ->values();

        $validated['gallery_images'] = $keptImages->merge($uploadedGallery)->unique()->values()->all();

        return $validated;
    }

    public function destroy(BlogPost $blogPost): RedirectResponse
    {
        $blogPost->delete();

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog post deleted.');
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate(BlogSupport::categoryRules('blog_categories'));
        BlogCategory::create(BlogSupport::prepareCategoryPayload($validated));

        return Redirect::back()->with('success', 'Blog category created.');
    }

    public function updateCategory(Request $request, BlogCategory $blogCategory): RedirectResponse
    {
        $validated = $request->validate(BlogSupport::categoryRules('blog_categories', $blogCategory->id));
        $blogCategory->update(BlogSupport::prepareCategoryPayload($validated));

        return Redirect::back()->with('success', 'Blog category updated.');
    }

    public function destroyCategory(BlogCategory $blogCategory): RedirectResponse
    {
        $blogCategory->delete();

        return Redirect::back()->with('success', 'Blog category deleted.');
    }

    public function storeTag(Request $request): RedirectResponse
    {
        $validated = $request->validate(BlogSupport::tagRules('blog_tags'));
        BlogTag::create(BlogSupport::prepareTagPayload($validated));

        return Redirect::back()->with('success', 'Blog tag created.');
    }

    public function updateTag(Request $request, BlogTag $blogTag): RedirectResponse
    {
        $validated = $request->validate(BlogSupport::tagRules('blog_tags', $blogTag->id));
        $blogTag->update(BlogSupport::prepareTagPayload($validated));

        return Redirect::back()->with('success', 'Blog tag updated.');
    }

    public function destroyTag(BlogTag $blogTag): RedirectResponse
    {
        $blogTag->delete();

        return Redirect::back()->with('success', 'Blog tag deleted.');
    }

    public function approveComment(BlogComment $blogComment): RedirectResponse
    {
        $blogComment->update([
            'status' => 'approved',
            'approved_at' => now(),
            'approved_by' => auth('tenant')->id(),
        ]);

        return Redirect::route('tenant.blogs.index')->with('success', 'Comment approved.');
    }

    public function rejectComment(BlogComment $blogComment): RedirectResponse
    {
        $blogComment->update([
            'status' => 'rejected',
            'approved_at' => null,
            'approved_by' => auth('tenant')->id(),
        ]);

        return Redirect::route('tenant.blogs.index')->with('success', 'Comment rejected.');
    }

    public function destroyComment(BlogComment $blogComment): RedirectResponse
    {
        $blogComment->delete();

        return Redirect::route('tenant.blogs.index')->with('success', 'Comment deleted.');
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function categoryOptions(): array
    {
        return BlogCategory::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name_en')
            ->get()
            ->map(fn (BlogCategory $category) => [
                'value' => (string) $category->id,
                'label' => $category->name_en ?? $category->name,
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function tagOptions(): array
    {
        return BlogTag::query()
            ->orderBy('name_en')
            ->get()
            ->map(fn (BlogTag $tag) => [
                'value' => (string) $tag->id,
                'label' => $tag->name_en ?? $tag->name,
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    protected function blankPost(): array
    {
        return [
            'title_en' => '',
            'title_hi' => '',
            'slug' => '',
            'category_id' => '',
            'tag_ids' => [],
            'excerpt_en' => '',
            'excerpt_hi' => '',
            'content_en' => '',
            'content_hi' => '',
            'featured_image_path' => '',
            'gallery_images' => [],
            'featured_image_alt_en' => '',
            'featured_image_alt_hi' => '',
            'meta_title_en' => '',
            'meta_title_hi' => '',
            'meta_description_en' => '',
            'meta_description_hi' => '',
            'canonical_url' => '',
            'status' => 'draft',
            'visibility' => 'public',
            'is_featured' => false,
            'allow_comments' => true,
            'published_at' => '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function postPayload(BlogPost $post): array
    {
        return [
            'id' => $post->id,
            'title' => $post->title_en ?? $post->title,
            'title_en' => $post->title_en ?? $post->title,
            'title_hi' => $post->title_hi,
            'slug' => $post->slug,
            'status' => $post->status,
            'visibility' => $post->visibility,
            'category' => $post->category?->name_en ?? $post->category?->name ?? 'Uncategorized',
            'author' => $post->author?->name ?? 'Unknown',
            'is_featured' => $post->is_featured,
            'allow_comments' => $post->allow_comments,
            'published_at' => $post->published_at?->format('d M Y h:i A') ?? 'Not published',
            'reading_time_minutes' => $post->reading_time_minutes,
            'comments_count' => $post->comments_count,
            'tags' => $post->tags->map(fn (BlogTag $tag) => $tag->name_en ?? $tag->name)->all(),
            'view_url' => $post->status === 'published' && $post->visibility === 'public'
                ? url('/blogs/'.$post->slug)
                : null,
            'edit_url' => route('tenant.blogs.edit', $post),
            'delete_url' => route('tenant.blogs.destroy', $post),
        ];
    }
}
