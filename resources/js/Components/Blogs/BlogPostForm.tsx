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
        title_en: string;
        title_hi: string;
        slug: string;
        category_id: string;
        tag_ids: string[];
        excerpt_en: string;
        excerpt_hi: string;
        content_en: string;
        content_hi: string;
        featured_image_path: string;
        featured_image_alt_en: string;
        featured_image_alt_hi: string;
        meta_title_en: string;
        meta_title_hi: string;
        meta_description_en: string;
        meta_description_hi: string;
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
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Blog Editor
                                </div>
                                <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                                    {title}
                                </h1>
                                <p className="mt-2 mb-0 text-sm leading-6 text-[var(--dashboard-muted)]">
                                    {description}
                                </p>
                            </div>
                            <Link
                                href={indexUrl}
                                className="inline-flex w-full items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline sm:w-auto"
                            >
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
                                <div className="col-12">
                                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-4">
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            Multilingual content
                                        </div>
                                        <p className="mt-1 mb-0 text-xs text-[var(--dashboard-muted)]">
                                            English and Hindi input fields are
                                            both shown below. Hindi can stay
                                            empty if needed.
                                        </p>
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <Field
                                        label="Title (English)"
                                        value={form.data.title_en}
                                        onChange={(value) =>
                                            form.setData('title_en', value)
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <Field
                                        label="Title (Hindi)"
                                        value={form.data.title_hi}
                                        onChange={(value) =>
                                            form.setData('title_hi', value)
                                        }
                                    />
                                </div>
                                <div className="col-md-4">
                                    <Field
                                        label="Slug"
                                        value={form.data.slug}
                                        onChange={(value) =>
                                            form.setData('slug', value)
                                        }
                                        placeholder="auto-generated-if-empty"
                                    />
                                </div>
                                <div className="col-md-4">
                                    <SelectField
                                        label="Category"
                                        value={form.data.category_id}
                                        onChange={(value) =>
                                            form.setData('category_id', value)
                                        }
                                        options={[
                                            {
                                                value: '',
                                                label: 'Uncategorized',
                                            },
                                            ...categories,
                                        ]}
                                    />
                                </div>
                                <div className="col-md-4">
                                    <SelectField
                                        label="Status"
                                        value={form.data.status}
                                        onChange={(value) =>
                                            form.setData('status', value)
                                        }
                                        options={[
                                            { value: 'draft', label: 'Draft' },
                                            {
                                                value: 'review',
                                                label: 'Review',
                                            },
                                            {
                                                value: 'published',
                                                label: 'Published',
                                            },
                                            {
                                                value: 'archived',
                                                label: 'Archived',
                                            },
                                        ]}
                                    />
                                </div>
                                <div className="col-md-4">
                                    <SelectField
                                        label="Visibility"
                                        value={form.data.visibility}
                                        onChange={(value) =>
                                            form.setData('visibility', value)
                                        }
                                        options={[
                                            {
                                                value: 'public',
                                                label: 'Public',
                                            },
                                            {
                                                value: 'private',
                                                label: 'Private',
                                            },
                                        ]}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <Field
                                        label="Featured image path"
                                        value={form.data.featured_image_path}
                                        onChange={(value) =>
                                            form.setData(
                                                'featured_image_path',
                                                value,
                                            )
                                        }
                                        placeholder="/storage/blogs/example.jpg"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <Field
                                        label="Featured image alt (English)"
                                        value={form.data.featured_image_alt_en}
                                        onChange={(value) =>
                                            form.setData(
                                                'featured_image_alt_en',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <Field
                                        label="Featured image alt (Hindi)"
                                        value={form.data.featured_image_alt_hi}
                                        onChange={(value) =>
                                            form.setData(
                                                'featured_image_alt_hi',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <Field
                                        label="Meta title (English)"
                                        value={form.data.meta_title_en}
                                        onChange={(value) =>
                                            form.setData('meta_title_en', value)
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <Field
                                        label="Meta title (Hindi)"
                                        value={form.data.meta_title_hi}
                                        onChange={(value) =>
                                            form.setData('meta_title_hi', value)
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <Field
                                        label="Published at"
                                        type="datetime-local"
                                        value={form.data.published_at}
                                        onChange={(value) =>
                                            form.setData('published_at', value)
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <TextareaField
                                        label="Meta description (English)"
                                        rows={2}
                                        value={form.data.meta_description_en}
                                        onChange={(value) =>
                                            form.setData(
                                                'meta_description_en',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <TextareaField
                                        label="Meta description (Hindi)"
                                        rows={2}
                                        value={form.data.meta_description_hi}
                                        onChange={(value) =>
                                            form.setData(
                                                'meta_description_hi',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <Field
                                        label="Canonical URL"
                                        value={form.data.canonical_url}
                                        onChange={(value) =>
                                            form.setData('canonical_url', value)
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <TextareaField
                                        label="Excerpt (English)"
                                        rows={3}
                                        value={form.data.excerpt_en}
                                        onChange={(value) =>
                                            form.setData('excerpt_en', value)
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <TextareaField
                                        label="Excerpt (Hindi)"
                                        rows={3}
                                        value={form.data.excerpt_hi}
                                        onChange={(value) =>
                                            form.setData('excerpt_hi', value)
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <TextareaField
                                        label="Content (English)"
                                        rows={14}
                                        value={form.data.content_en}
                                        onChange={(value) =>
                                            form.setData('content_en', value)
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <TextareaField
                                        label="Content (Hindi)"
                                        rows={14}
                                        value={form.data.content_hi}
                                        onChange={(value) =>
                                            form.setData('content_hi', value)
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                        Tags
                                    </label>
                                    <select
                                        className="block min-h-[150px] w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                                        multiple
                                        value={form.data.tag_ids}
                                        onChange={(event) => {
                                            const values = Array.from(
                                                event.target.selectedOptions,
                                            ).map((option) => option.value);
                                            form.setData('tag_ids', values);
                                        }}
                                    >
                                        {tags.map((tag) => (
                                            <option
                                                key={tag.value}
                                                value={tag.value}
                                            >
                                                {tag.label}
                                            </option>
                                        ))}
                                    </select>
                                    <small className="text-[var(--dashboard-muted)]">
                                        Hold Ctrl or Cmd to select multiple
                                        tags.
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
                                                form.setData(
                                                    'is_featured',
                                                    event.target.checked,
                                                )
                                            }
                                        />
                                        <label
                                            htmlFor="is_featured"
                                            className="form-check-label"
                                        >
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
                                                form.setData(
                                                    'allow_comments',
                                                    event.target.checked,
                                                )
                                            }
                                        />
                                        <label
                                            htmlFor="allow_comments"
                                            className="form-check-label"
                                        >
                                            Allow comments
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                                <button
                                    type="submit"
                                    className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60 sm:w-auto"
                                    disabled={form.processing}
                                >
                                    {method === 'patch'
                                        ? 'Update post'
                                        : 'Create post'}
                                </button>
                                <Link
                                    href={indexUrl}
                                    className="inline-flex w-full items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline sm:w-auto"
                                >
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

function Field({
    label,
    value,
    onChange,
    placeholder,
    type = 'text',
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: string;
}) {
    return (
        <>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <input
                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
            />
        </>
    );
}

function TextareaField({
    label,
    value,
    onChange,
    rows,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    rows: number;
}) {
    return (
        <>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <textarea
                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                rows={rows}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
        </>
    );
}

function SelectField({
    label,
    value,
    onChange,
    options,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: Option[];
}) {
    return (
        <>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <select
                className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </>
    );
}
