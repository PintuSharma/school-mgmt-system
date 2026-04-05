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
    name_en: string;
    name_hi: string | null;
    slug: string;
    description: string | null;
    description_en: string | null;
    description_hi: string | null;
    is_active: boolean;
    sort_order: number;
    posts_count: number;
    update_url: string;
    delete_url: string;
};

type TagRow = {
    id: number;
    name: string;
    name_en: string;
    name_hi: string | null;
    slug: string;
    description: string | null;
    description_en: string | null;
    description_hi: string | null;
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
        name_en: '',
        name_hi: '',
        slug: '',
        description_en: '',
        description_hi: '',
        is_active: true,
        sort_order: 0,
    });
    const tagForm = useForm({
        name_en: '',
        name_hi: '',
        slug: '',
        description_en: '',
        description_hi: '',
    });

    const [categoryDrafts, setCategoryDrafts] = useState<
        Record<number, CategoryRow>
    >(
        Object.fromEntries(
            categories.map((category) => [category.id, category]),
        ),
    );
    const [tagDrafts, setTagDrafts] = useState<Record<number, TagRow>>(
        Object.fromEntries(tags.map((tag) => [tag.id, tag])),
    );

    return (
        <div className="row g-4">
            <div className="col-12">
                <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="px-4 py-4 sm:px-6 sm:py-5">
                        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                            <div className="max-w-2xl">
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Content Studio
                                </div>
                                <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                                    {heading}
                                </h1>
                                <p className="mt-2 mb-0 text-sm leading-6 text-[var(--dashboard-muted)]">
                                    {description}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href={routes.create}
                                    className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg transition hover:opacity-95 sm:w-auto"
                                >
                                    Create blog post
                                </Link>
                            </div>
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
                                    render: (post: PostRow) =>
                                        post.tags.join(', ') || 'No tags',
                                },
                                { label: 'Published', key: 'published_at' },
                                {
                                    label: 'Comments',
                                    key: 'comments_count',
                                    render: (post: PostRow) =>
                                        `${post.comments_count} comments`,
                                },
                                {
                                    label: 'Actions',
                                    key: 'actions',
                                    render: (post: PostRow) => (
                                        <div className="flex flex-wrap gap-2">
                                            <Link
                                                href={post.edit_url}
                                                className="inline-flex rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                            >
                                                Edit
                                            </Link>
                                            <Link
                                                href={post.delete_url}
                                                method="delete"
                                                as="button"
                                                className="inline-flex rounded-[12px] border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 no-underline dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                                type="button"
                                                onClick={(event) => {
                                                    if (
                                                        !confirm(
                                                            `Delete post "${post.title}"?`,
                                                        )
                                                    ) {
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
                <div className="h-100 overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="px-4 py-4 sm:px-6 sm:py-5">
                        <h2 className="mb-3 text-lg font-semibold text-[var(--dashboard-heading)]">
                            Categories
                        </h2>
                        <form
                            className="row g-2 mb-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                categoryForm.post(routes.category_store, {
                                    onSuccess: () =>
                                        categoryForm.reset(
                                            'name_en',
                                            'name_hi',
                                            'slug',
                                            'description_en',
                                            'description_hi',
                                            'sort_order',
                                        ),
                                });
                            }}
                        >
                            <div className="col-md-6">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Category name (English)"
                                    value={categoryForm.data.name_en}
                                    onChange={(event) =>
                                        categoryForm.setData(
                                            'name_en',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Category name (Hindi)"
                                    value={categoryForm.data.name_hi}
                                    onChange={(event) =>
                                        categoryForm.setData(
                                            'name_hi',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Slug"
                                    value={categoryForm.data.slug}
                                    onChange={(event) =>
                                        categoryForm.setData(
                                            'slug',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Description (English)"
                                    value={categoryForm.data.description_en}
                                    onChange={(event) =>
                                        categoryForm.setData(
                                            'description_en',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Description (Hindi)"
                                    value={categoryForm.data.description_hi}
                                    onChange={(event) =>
                                        categoryForm.setData(
                                            'description_hi',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-4">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    type="number"
                                    placeholder="Sort order"
                                    value={categoryForm.data.sort_order}
                                    onChange={(event) =>
                                        categoryForm.setData(
                                            'sort_order',
                                            Number(event.target.value),
                                        )
                                    }
                                />
                            </div>
                            <div className="col-12">
                                <div className="form-check text-[var(--dashboard-heading)]">
                                    <input
                                        id="new_category_active"
                                        className="form-check-input"
                                        type="checkbox"
                                        checked={categoryForm.data.is_active}
                                        onChange={(event) =>
                                            categoryForm.setData(
                                                'is_active',
                                                event.target.checked,
                                            )
                                        }
                                    />
                                    <label
                                        htmlFor="new_category_active"
                                        className="form-check-label"
                                    >
                                        Active category
                                    </label>
                                </div>
                            </div>
                            <div className="col-12">
                                <button
                                    type="submit"
                                    className="inline-flex rounded-[12px] bg-[var(--dashboard-button)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                                >
                                    Add category
                                </button>
                            </div>
                        </form>

                        <div className="vstack gap-3">
                            {categories.map((category) => {
                                const draft =
                                    categoryDrafts[category.id] ?? category;

                                return (
                                    <div
                                        key={category.id}
                                        className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-3"
                                    >
                                        <div className="row g-2">
                                            <div className="col-md-6">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={draft.name_en ?? ''}
                                                    onChange={(event) =>
                                                        setCategoryDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [category.id]: {
                                                                    ...draft,
                                                                    name_en:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={draft.name_hi ?? ''}
                                                    onChange={(event) =>
                                                        setCategoryDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [category.id]: {
                                                                    ...draft,
                                                                    name_hi:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={draft.slug}
                                                    onChange={(event) =>
                                                        setCategoryDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [category.id]: {
                                                                    ...draft,
                                                                    slug: event
                                                                        .target
                                                                        .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={
                                                        draft.description_en ??
                                                        ''
                                                    }
                                                    onChange={(event) =>
                                                        setCategoryDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [category.id]: {
                                                                    ...draft,
                                                                    description_en:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={
                                                        draft.description_hi ??
                                                        ''
                                                    }
                                                    onChange={(event) =>
                                                        setCategoryDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [category.id]: {
                                                                    ...draft,
                                                                    description_hi:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-4">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    type="number"
                                                    value={draft.sort_order}
                                                    onChange={(event) =>
                                                        setCategoryDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [category.id]: {
                                                                    ...draft,
                                                                    sort_order:
                                                                        Number(
                                                                            event
                                                                                .target
                                                                                .value,
                                                                        ),
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="d-flex justify-content-between align-items-center col-12">
                                                <div className="form-check text-[var(--dashboard-heading)]">
                                                    <input
                                                        id={`category-active-${category.id}`}
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        checked={
                                                            draft.is_active
                                                        }
                                                        onChange={(event) =>
                                                            setCategoryDrafts(
                                                                (current) => ({
                                                                    ...current,
                                                                    [category.id]:
                                                                        {
                                                                            ...draft,
                                                                            is_active:
                                                                                event
                                                                                    .target
                                                                                    .checked,
                                                                        },
                                                                }),
                                                            )
                                                        }
                                                    />
                                                    <label
                                                        htmlFor={`category-active-${category.id}`}
                                                        className="form-check-label"
                                                    >
                                                        {category.posts_count}{' '}
                                                        posts
                                                    </label>
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    <button
                                                        type="button"
                                                        className="inline-flex rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] dark:bg-white/5"
                                                        onClick={() =>
                                                            router.patch(
                                                                category.update_url,
                                                                {
                                                                    name_en:
                                                                        draft.name_en,
                                                                    name_hi:
                                                                        draft.name_hi,
                                                                    slug: draft.slug,
                                                                    description_en:
                                                                        draft.description_en,
                                                                    description_hi:
                                                                        draft.description_hi,
                                                                    is_active:
                                                                        draft.is_active,
                                                                    sort_order:
                                                                        draft.sort_order,
                                                                },
                                                            )
                                                        }
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="inline-flex rounded-[12px] border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                                        onClick={() => {
                                                            if (
                                                                confirm(
                                                                    `Delete category "${category.name_en}"?`,
                                                                )
                                                            ) {
                                                                router.delete(
                                                                    category.delete_url,
                                                                );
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
                <div className="h-100 overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="px-4 py-4 sm:px-6 sm:py-5">
                        <h2 className="mb-3 text-lg font-semibold text-[var(--dashboard-heading)]">
                            Tags
                        </h2>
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
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Tag name (English)"
                                    value={tagForm.data.name_en}
                                    onChange={(event) =>
                                        tagForm.setData(
                                            'name_en',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Tag name (Hindi)"
                                    value={tagForm.data.name_hi}
                                    onChange={(event) =>
                                        tagForm.setData(
                                            'name_hi',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-md-6">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Slug"
                                    value={tagForm.data.slug}
                                    onChange={(event) =>
                                        tagForm.setData(
                                            'slug',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-12">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Description (English)"
                                    value={tagForm.data.description_en}
                                    onChange={(event) =>
                                        tagForm.setData(
                                            'description_en',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-12">
                                <input
                                    className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                    placeholder="Description (Hindi)"
                                    value={tagForm.data.description_hi}
                                    onChange={(event) =>
                                        tagForm.setData(
                                            'description_hi',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="col-12">
                                <button
                                    type="submit"
                                    className="inline-flex rounded-[12px] bg-[var(--dashboard-button)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                                >
                                    Add tag
                                </button>
                            </div>
                        </form>

                        <div className="vstack gap-3">
                            {tags.map((tag) => {
                                const draft = tagDrafts[tag.id] ?? tag;

                                return (
                                    <div
                                        key={tag.id}
                                        className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-3"
                                    >
                                        <div className="row g-2">
                                            <div className="col-md-6">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={draft.name_en ?? ''}
                                                    onChange={(event) =>
                                                        setTagDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [tag.id]: {
                                                                    ...draft,
                                                                    name_en:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={draft.name_hi ?? ''}
                                                    onChange={(event) =>
                                                        setTagDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [tag.id]: {
                                                                    ...draft,
                                                                    name_hi:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={draft.slug}
                                                    onChange={(event) =>
                                                        setTagDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [tag.id]: {
                                                                    ...draft,
                                                                    slug: event
                                                                        .target
                                                                        .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="col-12">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={
                                                        draft.description_en ??
                                                        ''
                                                    }
                                                    onChange={(event) =>
                                                        setTagDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [tag.id]: {
                                                                    ...draft,
                                                                    description_en:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="col-12">
                                                <input
                                                    className="block w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                                    value={
                                                        draft.description_hi ??
                                                        ''
                                                    }
                                                    onChange={(event) =>
                                                        setTagDrafts(
                                                            (current) => ({
                                                                ...current,
                                                                [tag.id]: {
                                                                    ...draft,
                                                                    description_hi:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            }),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="d-flex justify-content-between align-items-center col-12">
                                                <small className="text-[var(--dashboard-muted)]">
                                                    {tag.posts_count} posts
                                                </small>
                                                <div className="flex flex-wrap gap-2">
                                                    <button
                                                        type="button"
                                                        className="inline-flex rounded-[12px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] dark:bg-white/5"
                                                        onClick={() =>
                                                            router.patch(
                                                                tag.update_url,
                                                                {
                                                                    name_en:
                                                                        draft.name_en,
                                                                    name_hi:
                                                                        draft.name_hi,
                                                                    slug: draft.slug,
                                                                    description_en:
                                                                        draft.description_en,
                                                                    description_hi:
                                                                        draft.description_hi,
                                                                },
                                                            )
                                                        }
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="inline-flex rounded-[12px] border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                                        onClick={() => {
                                                            if (
                                                                confirm(
                                                                    `Delete tag "${tag.name_en}"?`,
                                                                )
                                                            ) {
                                                                router.delete(
                                                                    tag.delete_url,
                                                                );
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
                <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
                    <div className="px-4 py-4 sm:px-6 sm:py-5">
                        <h2 className="mb-3 text-lg font-semibold text-[var(--dashboard-heading)]">
                            Recent comments
                        </h2>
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
                                        <div className="flex flex-wrap gap-2">
                                            <Link
                                                href={comment.approve_url}
                                                method="post"
                                                as="button"
                                                className="inline-flex rounded-[12px] border border-emerald-300/70 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 no-underline dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
                                                type="button"
                                            >
                                                Approve
                                            </Link>
                                            <Link
                                                href={comment.reject_url}
                                                method="post"
                                                as="button"
                                                className="inline-flex rounded-[12px] border border-amber-300/70 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 no-underline dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
                                                type="button"
                                            >
                                                Reject
                                            </Link>
                                            <Link
                                                href={comment.delete_url}
                                                method="delete"
                                                as="button"
                                                className="inline-flex rounded-[12px] border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 no-underline dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                                type="button"
                                                onClick={(event) => {
                                                    if (
                                                        !confirm(
                                                            'Delete this comment?',
                                                        )
                                                    ) {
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
