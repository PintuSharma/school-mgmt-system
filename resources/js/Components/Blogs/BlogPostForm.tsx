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
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
                            <div>
                                <h1 className="h3 mb-1">{title}</h1>
                                <p className="mb-0 text-muted">{description}</p>
                            </div>
                            <Link href={indexUrl} className="btn btn-outline-secondary">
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
                                    <label className="form-label">Title</label>
                                    <input
                                        className="form-control"
                                        value={form.data.title}
                                        onChange={(event) => form.setData('title', event.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Slug</label>
                                    <input
                                        className="form-control"
                                        value={form.data.slug}
                                        onChange={(event) => form.setData('slug', event.target.value)}
                                        placeholder="auto-generated-if-empty"
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Category</label>
                                    <select
                                        className="form-select"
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
                                    <label className="form-label">Status</label>
                                    <select
                                        className="form-select"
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
                                    <label className="form-label">Visibility</label>
                                    <select
                                        className="form-select"
                                        value={form.data.visibility}
                                        onChange={(event) => form.setData('visibility', event.target.value)}
                                    >
                                        <option value="public">Public</option>
                                        <option value="private">Private</option>
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Featured image path</label>
                                    <input
                                        className="form-control"
                                        value={form.data.featured_image_path}
                                        onChange={(event) =>
                                            form.setData('featured_image_path', event.target.value)
                                        }
                                        placeholder="/storage/blogs/example.jpg"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Featured image alt</label>
                                    <input
                                        className="form-control"
                                        value={form.data.featured_image_alt}
                                        onChange={(event) =>
                                            form.setData('featured_image_alt', event.target.value)
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Meta title</label>
                                    <input
                                        className="form-control"
                                        value={form.data.meta_title}
                                        onChange={(event) => form.setData('meta_title', event.target.value)}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Published at</label>
                                    <input
                                        className="form-control"
                                        type="datetime-local"
                                        value={form.data.published_at}
                                        onChange={(event) => form.setData('published_at', event.target.value)}
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Meta description</label>
                                    <textarea
                                        className="form-control"
                                        rows={2}
                                        value={form.data.meta_description}
                                        onChange={(event) =>
                                            form.setData('meta_description', event.target.value)
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Canonical URL</label>
                                    <input
                                        className="form-control"
                                        value={form.data.canonical_url}
                                        onChange={(event) => form.setData('canonical_url', event.target.value)}
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Excerpt</label>
                                    <textarea
                                        className="form-control"
                                        rows={3}
                                        value={form.data.excerpt}
                                        onChange={(event) => form.setData('excerpt', event.target.value)}
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Content</label>
                                    <textarea
                                        className="form-control"
                                        rows={14}
                                        value={form.data.content}
                                        onChange={(event) => form.setData('content', event.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Tags</label>
                                    <select
                                        className="form-select"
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
                                    <small className="text-muted">
                                        Hold Ctrl or Cmd to select multiple tags.
                                    </small>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-check mt-2">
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
                                    <div className="form-check mt-2">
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

                            <div className="d-flex gap-2 mt-4">
                                <button type="submit" className="btn btn-primary" disabled={form.processing}>
                                    {method === 'patch' ? 'Update post' : 'Create post'}
                                </button>
                                <Link href={indexUrl} className="btn btn-outline-secondary">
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
