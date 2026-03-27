<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\BlogCategory;
use App\Models\Tenant\BlogComment;
use App\Models\Tenant\BlogPost;
use App\Models\Tenant\BlogTag;
use App\Support\BlogSupport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Tenant/Blogs/Index', [
            'posts' => BlogPost::query()
                ->with(['category', 'author', 'tags'])
                ->withCount('comments')
                ->latest()
                ->get()
                ->map(fn (BlogPost $post) => $this->postPayload($post)),
            'categories' => BlogCategory::query()
                ->withCount('posts')
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get()
                ->map(fn (BlogCategory $category) => [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'description' => $category->description,
                    'is_active' => $category->is_active,
                    'sort_order' => $category->sort_order,
                    'posts_count' => $category->posts_count,
                    'update_url' => route('tenant.blogs.categories.update', $category),
                    'delete_url' => route('tenant.blogs.categories.destroy', $category),
                ]),
            'tags' => BlogTag::query()
                ->withCount('posts')
                ->orderBy('name')
                ->get()
                ->map(fn (BlogTag $tag) => [
                    'id' => $tag->id,
                    'name' => $tag->name,
                    'slug' => $tag->slug,
                    'description' => $tag->description,
                    'posts_count' => $tag->posts_count,
                    'update_url' => route('tenant.blogs.tags.update', $tag),
                    'delete_url' => route('tenant.blogs.tags.destroy', $tag),
                ]),
            'comments' => BlogComment::query()
                ->with(['post'])
                ->latest()
                ->limit(12)
                ->get()
                ->map(fn (BlogComment $comment) => [
                    'id' => $comment->id,
                    'author_name' => $comment->author_name,
                    'author_email' => $comment->author_email,
                    'body' => $comment->body,
                    'status' => $comment->status,
                    'post_title' => $comment->post?->title ?? 'Deleted post',
                    'created_at' => $comment->created_at?->format('d M Y h:i A'),
                    'approve_url' => route('tenant.blogs.comments.approve', $comment),
                    'reject_url' => route('tenant.blogs.comments.reject', $comment),
                    'delete_url' => route('tenant.blogs.comments.destroy', $comment),
                ]),
            'routes' => [
                'create' => route('tenant.blogs.create'),
                'category_store' => route('tenant.blogs.categories.store'),
                'tag_store' => route('tenant.blogs.tags.store'),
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
                'title' => $blogPost->title,
                'slug' => $blogPost->slug,
                'category_id' => $blogPost->category_id ? (string) $blogPost->category_id : '',
                'tag_ids' => $blogPost->tags->pluck('id')->map(fn (int $id) => (string) $id)->all(),
                'excerpt' => $blogPost->excerpt ?? '',
                'content' => $blogPost->content,
                'featured_image_path' => $blogPost->featured_image_path ?? '',
                'featured_image_alt' => $blogPost->featured_image_alt ?? '',
                'meta_title' => $blogPost->meta_title ?? '',
                'meta_description' => $blogPost->meta_description ?? '',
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

        $blogPost->update(BlogSupport::preparePostPayload($validated, (int) ($blogPost->author_id ?: auth('tenant')->id())));
        $blogPost->tags()->sync(BlogSupport::normalizeTagIds($validated['tag_ids'] ?? []));

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog post updated.');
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

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog category created.');
    }

    public function updateCategory(Request $request, BlogCategory $blogCategory): RedirectResponse
    {
        $validated = $request->validate(BlogSupport::categoryRules('blog_categories', $blogCategory->id));
        $blogCategory->update(BlogSupport::prepareCategoryPayload($validated));

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog category updated.');
    }

    public function destroyCategory(BlogCategory $blogCategory): RedirectResponse
    {
        $blogCategory->delete();

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog category deleted.');
    }

    public function storeTag(Request $request): RedirectResponse
    {
        $validated = $request->validate(BlogSupport::tagRules('blog_tags'));
        BlogTag::create(BlogSupport::prepareTagPayload($validated));

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog tag created.');
    }

    public function updateTag(Request $request, BlogTag $blogTag): RedirectResponse
    {
        $validated = $request->validate(BlogSupport::tagRules('blog_tags', $blogTag->id));
        $blogTag->update(BlogSupport::prepareTagPayload($validated));

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog tag updated.');
    }

    public function destroyTag(BlogTag $blogTag): RedirectResponse
    {
        $blogTag->delete();

        return Redirect::route('tenant.blogs.index')->with('success', 'Blog tag deleted.');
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
            ->orderBy('name')
            ->get()
            ->map(fn (BlogCategory $category) => [
                'value' => (string) $category->id,
                'label' => $category->name,
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function tagOptions(): array
    {
        return BlogTag::query()
            ->orderBy('name')
            ->get()
            ->map(fn (BlogTag $tag) => [
                'value' => (string) $tag->id,
                'label' => $tag->name,
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    protected function blankPost(): array
    {
        return [
            'title' => '',
            'slug' => '',
            'category_id' => '',
            'tag_ids' => [],
            'excerpt' => '',
            'content' => '',
            'featured_image_path' => '',
            'featured_image_alt' => '',
            'meta_title' => '',
            'meta_description' => '',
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
            'title' => $post->title,
            'slug' => $post->slug,
            'status' => $post->status,
            'visibility' => $post->visibility,
            'category' => $post->category?->name ?? 'Uncategorized',
            'author' => $post->author?->name ?? 'Unknown',
            'is_featured' => $post->is_featured,
            'allow_comments' => $post->allow_comments,
            'published_at' => $post->published_at?->format('d M Y h:i A') ?? 'Not published',
            'reading_time_minutes' => $post->reading_time_minutes,
            'comments_count' => $post->comments_count,
            'tags' => $post->tags->pluck('name')->all(),
            'edit_url' => route('tenant.blogs.edit', $post),
            'delete_url' => route('tenant.blogs.destroy', $post),
        ];
    }
}
