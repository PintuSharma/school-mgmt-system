import { Link, router, useForm } from '@inertiajs/react';
import DataTable from '@/Components/DataTable';
import React, { useState } from 'react';

type PostRow = {
    id: number;
    title: string;
    slug: string;
    status: string;
    visibility: string;
    category: string;
    author: string;
    is_featured: boolean;
    allow_comments: boolean;
    published_at: string;
    reading_time_minutes: number;
    comments_count: number;
    tags: string[];
    edit_url: string;
    delete_url: string;
};

type CategoryRow = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    is_active: boolean;
    sort_order: number;
    posts_count: number;
    update_url: string;
    delete_url: string;
};

type TagRow = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    posts_count: number;
    update_url: string;
    delete_url: string;
};

type CommentRow = {
    id: number;
    author_name: string;
    author_email: string;
    body: string;
    status: string;
    post_title: string;
    created_at: string;
    approve_url: string;
    reject_url: string;
    delete_url: string;
};

type BlogDashboardProps = {
    heading: string;
    description: string;
    posts: PostRow[];
    categories: CategoryRow[];
    tags: TagRow[];
    comments: CommentRow[];
    routes: {
        create: string;
        category_store: string;
        tag_store: string;
    };
};

export default function BlogDashboard({
    heading,
    description,
    posts,
    categories,
    tags,
    comments,
    routes,
}: BlogDashboardProps) {
    const categoryForm = useForm({
        name: '',
        slug: '',
        description: '',
        is_active: true,
        sort_order: 0,
    });
    const tagForm = useForm({
        name: '',
        slug: '',
        description: '',
    });

    const [categoryDrafts, setCategoryDrafts] = useState<Record<number, CategoryRow>>(
        Object.fromEntries(categories.map((category) => [category.id, category])),
    );
    const [tagDrafts, setTagDrafts] = useState<Record<number, TagRow>>(
        Object.fromEntries(tags.map((tag) => [tag.id, tag])),
    );

    return (
        <div className="row g-4">
            <div className="col-12">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="d-flex justify-content-between gap-3 flex-wrap mb-4">
                            <div>
                                <h1 className="h3 mb-1">{heading}</h1>
                                <p className="mb-0 text-muted">{description}</p>
                            </div>
                            <Link href={routes.create} className="btn btn-primary">
                                Create blog post
                            </Link>
                        </div>

                        <DataTable
                            columns={[
                                { label: 'Title', key: 'title' },
                                { label: 'Category', key: 'category' },
                                { label: 'Author', key: 'author' },
                                { label: 'Status', key: 'status' },
                                { label: 'Visibility', key: 'visibility' },
                                {
                                    label: 'Tags',
                                    key: 'tags',
                                    render: (post: PostRow) => post.tags.join(', ') || 'No tags',
                                },
                                { label: 'Published', key: 'published_at' },
                                {
                                    label: 'Comments',
                                    key: 'comments_count',
                                    render: (post: PostRow) => `${post.comments_count} comments`,
                                },
                                {
                                    label: 'Actions',
                                    key: 'actions',
                                    render: (post: PostRow) => (
                                        <div className="d-flex gap-2">
                                            <Link href={post.edit_url} className="btn btn-sm btn-outline-primary">
                                                Edit
                                            </Link>
                                            <Link
                                                href={post.delete_url}
                                                method="delete"
                                                as="button"
                                                className="btn btn-sm btn-outline-danger"
                                                type="button"
                                                onClick={(event) => {
                                                    if (!confirm(`Delete post "${post.title}"?`)) {
                                                        event.preventDefault();
                                                    }
                                                }}
                                            >
                                                Delete
                                            </Link>
                                        </div>
                                    ),
                                },
                            ]}
                            rows={posts}
                        />
                    </div>
                </div>
            </div>

            <div className="col-lg-6">
                <div className="card shadow-sm h-100">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Categories</h2>
                        <form
                            className="row g-2 mb-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                categoryForm.post(routes.category_store, {
                                    onSuccess: () =>
                                        categoryForm.reset('name', 'slug', 'description', 'sort_order'),
                                });
                            }}
                        >
                            <div className="col-md-6">
                                <input
                                    className="form-control"
                                    placeholder="Category name"
                                    value={categoryForm.data.name}
                                    onChange={(event) => categoryForm.setData('name', event.target.value)}
                                />
                            </div>
                            <div className="col-md-6">
                                <input
                                    className="form-control"
                                    placeholder="Slug"
                                    value={categoryForm.data.slug}
                                    onChange={(event) => categoryForm.setData('slug', event.target.value)}
                                />
                            </div>
                            <div className="col-md-8">
                                <input
                                    className="form-control"
                                    placeholder="Description"
                                    value={categoryForm.data.description}
                                    onChange={(event) => categoryForm.setData('description', event.target.value)}
                                />
                            </div>
                            <div className="col-md-4">
                                <input
                                    className="form-control"
                                    type="number"
                                    placeholder="Sort order"
                                    value={categoryForm.data.sort_order}
                                    onChange={(event) =>
                                        categoryForm.setData('sort_order', Number(event.target.value))
                                    }
                                />
                            </div>
                            <div className="col-12">
                                <div className="form-check">
                                    <input
                                        id="new_category_active"
                                        className="form-check-input"
                                        type="checkbox"
                                        checked={categoryForm.data.is_active}
                                        onChange={(event) =>
                                            categoryForm.setData('is_active', event.target.checked)
                                        }
                                    />
                                    <label htmlFor="new_category_active" className="form-check-label">
                                        Active category
                                    </label>
                                </div>
                            </div>
                            <div className="col-12">
                                <button type="submit" className="btn btn-primary btn-sm">
                                    Add category
                                </button>
                            </div>
                        </form>

                        <div className="vstack gap-3">
                            {categories.map((category) => {
                                const draft = categoryDrafts[category.id] ?? category;

                                return (
                                    <div key={category.id} className="border rounded p-3">
                                        <div className="row g-2">
                                            <div className="col-md-6">
                                                <input
                                                    className="form-control form-control-sm"
                                                    value={draft.name}
                                                    onChange={(event) =>
                                                        setCategoryDrafts((current) => ({
                                                            ...current,
                                                            [category.id]: {
                                                                ...draft,
                                                                name: event.target.value,
                                                            },
                                                        }))
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <input
                                                    className="form-control form-control-sm"
                                                    value={draft.slug}
                                                    onChange={(event) =>
                                                        setCategoryDrafts((current) => ({
                                                            ...current,
                                                            [category.id]: {
                                                                ...draft,
                                                                slug: event.target.value,
                                                            },
                                                        }))
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-8">
                                                <input
                                                    className="form-control form-control-sm"
                                                    value={draft.description ?? ''}
                                                    onChange={(event) =>
                                                        setCategoryDrafts((current) => ({
                                                            ...current,
                                                            [category.id]: {
                                                                ...draft,
                                                                description: event.target.value,
                                                            },
                                                        }))
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-4">
                                                <input
                                                    className="form-control form-control-sm"
                                                    type="number"
                                                    value={draft.sort_order}
                                                    onChange={(event) =>
                                                        setCategoryDrafts((current) => ({
                                                            ...current,
                                                            [category.id]: {
                                                                ...draft,
                                                                sort_order: Number(event.target.value),
                                                            },
                                                        }))
                                                    }
                                                />
                                            </div>
                                            <div className="col-12 d-flex justify-content-between align-items-center">
                                                <div className="form-check">
                                                    <input
                                                        id={`category-active-${category.id}`}
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        checked={draft.is_active}
                                                        onChange={(event) =>
                                                            setCategoryDrafts((current) => ({
                                                                ...current,
                                                                [category.id]: {
                                                                    ...draft,
                                                                    is_active: event.target.checked,
                                                                },
                                                            }))
                                                        }
                                                    />
                                                    <label
                                                        htmlFor={`category-active-${category.id}`}
                                                        className="form-check-label"
                                                    >
                                                        {category.posts_count} posts
                                                    </label>
                                                </div>
                                                <div className="d-flex gap-2">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() =>
                                                            router.patch(category.update_url, {
                                                                name: draft.name,
                                                                slug: draft.slug,
                                                                description: draft.description,
                                                                is_active: draft.is_active,
                                                                sort_order: draft.sort_order,
                                                            })
                                                        }
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => {
                                                            if (confirm(`Delete category "${category.name}"?`)) {
                                                                router.delete(category.delete_url);
                                                            }
                                                        }}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-lg-6">
                <div className="card shadow-sm h-100">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Tags</h2>
                        <form
                            className="row g-2 mb-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                tagForm.post(routes.tag_store, {
                                    onSuccess: () => tagForm.reset(),
                                });
                            }}
                        >
                            <div className="col-md-6">
                                <input
                                    className="form-control"
                                    placeholder="Tag name"
                                    value={tagForm.data.name}
                                    onChange={(event) => tagForm.setData('name', event.target.value)}
                                />
                            </div>
                            <div className="col-md-6">
                                <input
                                    className="form-control"
                                    placeholder="Slug"
                                    value={tagForm.data.slug}
                                    onChange={(event) => tagForm.setData('slug', event.target.value)}
                                />
                            </div>
                            <div className="col-12">
                                <input
                                    className="form-control"
                                    placeholder="Description"
                                    value={tagForm.data.description}
                                    onChange={(event) => tagForm.setData('description', event.target.value)}
                                />
                            </div>
                            <div className="col-12">
                                <button type="submit" className="btn btn-primary btn-sm">
                                    Add tag
                                </button>
                            </div>
                        </form>

                        <div className="vstack gap-3">
                            {tags.map((tag) => {
                                const draft = tagDrafts[tag.id] ?? tag;

                                return (
                                    <div key={tag.id} className="border rounded p-3">
                                        <div className="row g-2">
                                            <div className="col-md-6">
                                                <input
                                                    className="form-control form-control-sm"
                                                    value={draft.name}
                                                    onChange={(event) =>
                                                        setTagDrafts((current) => ({
                                                            ...current,
                                                            [tag.id]: {
                                                                ...draft,
                                                                name: event.target.value,
                                                            },
                                                        }))
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <input
                                                    className="form-control form-control-sm"
                                                    value={draft.slug}
                                                    onChange={(event) =>
                                                        setTagDrafts((current) => ({
                                                            ...current,
                                                            [tag.id]: {
                                                                ...draft,
                                                                slug: event.target.value,
                                                            },
                                                        }))
                                                    }
                                                />
                                            </div>
                                            <div className="col-12">
                                                <input
                                                    className="form-control form-control-sm"
                                                    value={draft.description ?? ''}
                                                    onChange={(event) =>
                                                        setTagDrafts((current) => ({
                                                            ...current,
                                                            [tag.id]: {
                                                                ...draft,
                                                                description: event.target.value,
                                                            },
                                                        }))
                                                    }
                                                />
                                            </div>
                                            <div className="col-12 d-flex justify-content-between align-items-center">
                                                <small className="text-muted">{tag.posts_count} posts</small>
                                                <div className="d-flex gap-2">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() =>
                                                            router.patch(tag.update_url, {
                                                                name: draft.name,
                                                                slug: draft.slug,
                                                                description: draft.description,
                                                            })
                                                        }
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => {
                                                            if (confirm(`Delete tag "${tag.name}"?`)) {
                                                                router.delete(tag.delete_url);
                                                            }
                                                        }}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-12">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Recent comments</h2>
                        <DataTable
                            columns={[
                                { label: 'Author', key: 'author_name' },
                                { label: 'Email', key: 'author_email' },
                                { label: 'Post', key: 'post_title' },
                                {
                                    label: 'Comment',
                                    key: 'body',
                                    render: (comment: CommentRow) =>
                                        comment.body.length > 90
                                            ? `${comment.body.slice(0, 90)}...`
                                            : comment.body,
                                },
                                { label: 'Status', key: 'status' },
                                { label: 'Created', key: 'created_at' },
                                {
                                    label: 'Actions',
                                    key: 'actions',
                                    render: (comment: CommentRow) => (
                                        <div className="d-flex gap-2">
                                            <Link
                                                href={comment.approve_url}
                                                method="post"
                                                as="button"
                                                className="btn btn-sm btn-outline-success"
                                                type="button"
                                            >
                                                Approve
                                            </Link>
                                            <Link
                                                href={comment.reject_url}
                                                method="post"
                                                as="button"
                                                className="btn btn-sm btn-outline-warning"
                                                type="button"
                                            >
                                                Reject
                                            </Link>
                                            <Link
                                                href={comment.delete_url}
                                                method="delete"
                                                as="button"
                                                className="btn btn-sm btn-outline-danger"
                                                type="button"
                                                onClick={(event) => {
                                                    if (!confirm('Delete this comment?')) {
                                                        event.preventDefault();
                                                    }
                                                }}
                                            >
                                                Delete
                                            </Link>
                                        </div>
                                    ),
                                },
                            ]}
                            rows={comments}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
