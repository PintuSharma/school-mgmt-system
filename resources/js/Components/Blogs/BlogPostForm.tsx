import { Link, useForm } from '@inertiajs/react';
import React from 'react';

type Option = {
    value: string;
    label: string;
};

type BlogPostFormProps = {
    title: string;
    description: string;
    post: {
        title: string;
        slug: string;
        category_id: string;
        tag_ids: string[];
        excerpt: string;
        content: string;
        featured_image_path: string;
        featured_image_alt: string;
        meta_title: string;
        meta_description: string;
        canonical_url: string;
        status: string;
        visibility: string;
        is_featured: boolean;
        allow_comments: boolean;
        published_at: string;
    };
    categories: Option[];
    tags: Option[];
    submitUrl: string;
    indexUrl: string;
    method?: 'post' | 'patch';
};

export default function BlogPostForm({
    title,
    description,
    post,
    categories,
    tags,
    submitUrl,
    indexUrl,
    method = 'post',
}: BlogPostFormProps) {
    const form = useForm(post);

    return (
        <div className="row">
            <div className="col-lg-9">
                <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="px-4 py-4 sm:px-6 sm:py-5">
                        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                            <div className="max-w-2xl">
                                <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dashboard-muted)]">
                                    Blog Editor
                                </div>
                                <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">{title}</h1>
                                <p className="mt-2 mb-0 text-sm leading-6 text-[var(--dashboard-muted)]">{description}</p>
                            </div>
                            <Link href={indexUrl} className="inline-flex w-full items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline sm:w-auto">
                                Back to blogs
                            </Link>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();

                                if (method === 'patch') {
                                    form.patch(submitUrl);
                                    return;
                                }

                                form.post(submitUrl);
                            }}
                        >
                            <div className="row g-3">
                                <div className="col-md-8">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Title</label>
                                    <input
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        value={form.data.title}
                                        onChange={(event) => form.setData('title', event.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Slug</label>
                                    <input
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        value={form.data.slug}
                                        onChange={(event) => form.setData('slug', event.target.value)}
                                        placeholder="auto-generated-if-empty"
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Category</label>
                                    <select
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        value={form.data.category_id}
                                        onChange={(event) => form.setData('category_id', event.target.value)}
                                    >
                                        <option value="">Uncategorized</option>
                                        {categories.map((category) => (
                                            <option key={category.value} value={category.value}>
                                                {category.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Status</label>
                                    <select
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        value={form.data.status}
                                        onChange={(event) => form.setData('status', event.target.value)}
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="review">Review</option>
                                        <option value="published">Published</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Visibility</label>
                                    <select
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        value={form.data.visibility}
                                        onChange={(event) => form.setData('visibility', event.target.value)}
                                    >
                                        <option value="public">Public</option>
                                        <option value="private">Private</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Featured image path</label>
                                    <input
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        value={form.data.featured_image_path}
                                        onChange={(event) =>
                                            form.setData('featured_image_path', event.target.value)
                                        }
                                        placeholder="/storage/blogs/example.jpg"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Featured image alt</label>
                                    <input
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        value={form.data.featured_image_alt}
                                        onChange={(event) =>
                                            form.setData('featured_image_alt', event.target.value)
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Meta title</label>
                                    <input
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        value={form.data.meta_title}
                                        onChange={(event) => form.setData('meta_title', event.target.value)}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Published at</label>
                                    <input
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        type="datetime-local"
                                        value={form.data.published_at}
                                        onChange={(event) => form.setData('published_at', event.target.value)}
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Meta description</label>
                                    <textarea
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        rows={2}
                                        value={form.data.meta_description}
                                        onChange={(event) =>
                                            form.setData('meta_description', event.target.value)
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Canonical URL</label>
                                    <input
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        value={form.data.canonical_url}
                                        onChange={(event) => form.setData('canonical_url', event.target.value)}
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Excerpt</label>
                                    <textarea
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        rows={3}
                                        value={form.data.excerpt}
                                        onChange={(event) => form.setData('excerpt', event.target.value)}
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Content</label>
                                    <textarea
                                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        rows={14}
                                        value={form.data.content}
                                        onChange={(event) => form.setData('content', event.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Tags</label>
                                    <select
                                        className="block min-h-[150px] w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        multiple
                                        value={form.data.tag_ids}
                                        onChange={(event) => {
                                            const values = Array.from(event.target.selectedOptions).map(
                                                (option) => option.value,
                                            );
                                            form.setData('tag_ids', values);
                                        }}
                                    >
                                        {tags.map((tag) => (
                                            <option key={tag.value} value={tag.value}>
                                                {tag.label}
                                            </option>
                                        ))}
                                    </select>
                                    <small className="text-[var(--dashboard-muted)]">
                                        Hold Ctrl or Cmd to select multiple tags.
                                    </small>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-check mt-2 text-[var(--dashboard-heading)]">
                                        <input
                                            id="is_featured"
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={form.data.is_featured}
                                            onChange={(event) =>
                                                form.setData('is_featured', event.target.checked)
                                            }
                                        />
                                        <label htmlFor="is_featured" className="form-check-label">
                                            Feature this post
                                        </label>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-check mt-2 text-[var(--dashboard-heading)]">
                                        <input
                                            id="allow_comments"
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={form.data.allow_comments}
                                            onChange={(event) =>
                                                form.setData('allow_comments', event.target.checked)
                                            }
                                        />
                                        <label htmlFor="allow_comments" className="form-check-label">
                                            Allow comments
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                                <button type="submit" className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60 sm:w-auto" disabled={form.processing}>
                                    {method === 'patch' ? 'Update post' : 'Create post'}
                                </button>
                                <Link href={indexUrl} className="inline-flex w-full items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline sm:w-auto">
                                    Cancel
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
