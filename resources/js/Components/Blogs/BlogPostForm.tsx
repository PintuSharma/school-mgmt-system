import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Trash2, Upload, X } from 'lucide-react';
import type { FormEvent} from 'react';
import { useEffect, useMemo, useState } from 'react';
import RichTextEditor from '@/Components/OfficialLetters/RichTextEditor';

export type BlogOption = {
    value: string;
    label: string;
    id?: number | string;
    name?: string;
};

export type BlogPostFormData = {
    id?: number;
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
    featured_image?: File | null;
    gallery_images?: string[];
    existing_images?: string[];
    images?: File[];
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

type BlogPostFormProps = {
    title?: string;
    description?: string;
    post: BlogPostFormData;
    categories: BlogOption[];
    tags: BlogOption[];
    submitUrl: string;
    indexUrl: string;
    method?: 'post' | 'patch';
};

export default function BlogPostForm({
    post,
    categories,
    tags,
    submitUrl,
    indexUrl,
    method = 'post',
}: BlogPostFormProps) {
    const [contentTab, setContentTab] = useState<'en' | 'hi'>('en');
    const [showSeo, setShowSeo] = useState<boolean>(
        Boolean(
            post.meta_title_en ||
                post.meta_title_hi ||
                post.meta_description_en ||
                post.meta_description_hi ||
                post.canonical_url ||
                post.featured_image_path,
        ),
    );

    const form = useForm<BlogPostFormData>({
        ...post,
        tag_ids: (post.tag_ids ?? []).map(String),
        featured_image: null,
        existing_images: post.gallery_images ?? [],
        images: [],
    });

    const featuredPreviewUrl = useMemo(() => {
        if (form.data.featured_image instanceof File) {
            return URL.createObjectURL(form.data.featured_image);
        }

        return form.data.featured_image_path?.trim() || null;
    }, [form.data.featured_image, form.data.featured_image_path]);

    const newImagePreviews = useMemo(
        () =>
            (form.data.images ?? []).map((file) => ({
                file,
                url: URL.createObjectURL(file),
            })),
        [form.data.images],
    );

    useEffect(() => {
        return () => {
            if (form.data.featured_image instanceof File && featuredPreviewUrl) {
                URL.revokeObjectURL(featuredPreviewUrl);
            }
        };
    }, [featuredPreviewUrl, form.data.featured_image]);

    useEffect(() => {
        return () => {
            newImagePreviews.forEach((item) => URL.revokeObjectURL(item.url));
        };
    }, [newImagePreviews]);

    const errors = form.errors as Record<string, string | undefined>;

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        if (method === 'patch') {
            form.transform((data) => ({
                ...data,
                _method: 'patch',
            }));
            form.post(submitUrl, {
                preserveScroll: true,
                forceFormData: true,
            });

            return;
        }

        form.post(submitUrl, {
            preserveScroll: true,
            forceFormData: true,
        });
    };

    const toggleTag = (tagValue: string) => {
        const current = form.data.tag_ids.map(String);
        const exists = current.includes(tagValue);
        form.setData(
            'tag_ids',
            exists
                ? current.filter((id) => id !== tagValue)
                : [...current, tagValue],
        );
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5">
                <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                    Post Details
                </h3>
                <div className="flex items-center gap-2.5">
                    <Link
                        href={indexUrl}
                        style={{ borderRadius: '9999px' }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Blogs
                    </Link>
                    <button
                        type="submit"
                        disabled={form.processing}
                        style={{ borderRadius: '9999px' }}
                        className="inline-flex items-center rounded-full bg-black px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-60"
                    >
                        {form.processing
                            ? 'Saving...'
                            : method === 'patch'
                              ? 'Update Post'
                              : 'Create Post'}
                    </button>
                </div>
            </div>

            {/* Post Details */}
            <div className="p-6">

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <InputField
                        label="Title (English)"
                        required
                        value={form.data.title_en}
                        error={errors.title_en}
                        placeholder="Enter blog title in English"
                        onChange={(value) => form.setData('title_en', value)}
                    />
                    <InputField
                        label="Title (Hindi)"
                        value={form.data.title_hi}
                        error={errors.title_hi}
                        placeholder="हिंदी में शीर्षक लिखें (optional)"
                        onChange={(value) => form.setData('title_hi', value)}
                    />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <InputField
                        label="Slug"
                        value={form.data.slug}
                        error={errors.slug}
                        placeholder="auto-generated-from-title"
                        onChange={(value) => form.setData('slug', value)}
                    />
                    <SelectField
                        label="Category"
                        value={form.data.category_id}
                        error={errors.category_id}
                        options={[
                            { value: '', label: 'Select category' },
                            ...categories.map((cat) => ({
                                value: String(cat.value ?? cat.id ?? ''),
                                label: cat.label ?? cat.name ?? '',
                            })),
                        ]}
                        onChange={(value) => form.setData('category_id', value)}
                    />
                    <SelectField
                        label="Status"
                        value={form.data.status}
                        error={errors.status}
                        options={[
                            { value: 'draft', label: 'Draft' },
                            { value: 'in_review', label: 'In Review' },
                            { value: 'published', label: 'Published' },
                            { value: 'archived', label: 'Archived' },
                        ]}
                        onChange={(value) => form.setData('status', value)}
                    />
                    <SelectField
                        label="Visibility"
                        value={form.data.visibility}
                        error={errors.visibility}
                        options={[
                            { value: 'public', label: 'Public' },
                            { value: 'authenticated', label: 'Authenticated' },
                            { value: 'private', label: 'Private' },
                        ]}
                        onChange={(value) => form.setData('visibility', value)}
                    />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="md:col-span-1">
                        <InputField
                            label="Published At"
                            type="datetime-local"
                            value={form.data.published_at}
                            error={errors.published_at}
                            onChange={(value) =>
                                form.setData('published_at', value)
                            }
                        />
                    </div>
                    <div className="md:col-span-1">
                        <TextareaField
                            label="Excerpt (English)"
                            rows={2}
                            value={form.data.excerpt_en}
                            error={errors.excerpt_en}
                            placeholder="Short summary for blog cards..."
                            onChange={(value) =>
                                form.setData('excerpt_en', value)
                            }
                        />
                    </div>
                    <div className="md:col-span-1">
                        <TextareaField
                            label="Excerpt (Hindi)"
                            rows={2}
                            value={form.data.excerpt_hi}
                            error={errors.excerpt_hi}
                            placeholder="संक्षिप्त विवरण..."
                            onChange={(value) =>
                                form.setData('excerpt_hi', value)
                            }
                        />
                    </div>
                </div>
            </div>

            {/* Full-Width Content Editor */}
            <div className="p-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                            Post Content
                        </h3>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                            Full-width rich text editor with formatting, tables,
                            links, and Hindi typing/voice support.
                        </p>
                    </div>
                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                        <button
                            type="button"
                            onClick={() => setContentTab('en')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                contentTab === 'en'
                                    ? 'bg-white text-indigo-700 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            English Content
                            {form.data.content_en ? ' •' : ''}
                        </button>
                        <button
                            type="button"
                            onClick={() => setContentTab('hi')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                contentTab === 'hi'
                                    ? 'bg-white text-indigo-700 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Hindi Content
                            {form.data.content_hi ? ' •' : ''}
                        </button>
                    </div>
                </div>

                {contentTab === 'en' ? (
                    <RichTextEditor
                        key="blog-content-en"
                        label="Content (English)"
                        language="english"
                        minHeightClassName="min-h-[500px]"
                        height={520}
                        placeholder="Write your English blog article here..."
                        value={form.data.content_en}
                        error={errors.content_en}
                        onChange={(value) => form.setData('content_en', value)}
                    />
                ) : (
                    <RichTextEditor
                        key="blog-content-hi"
                        label="Content (Hindi)"
                        language="hindi"
                        minHeightClassName="min-h-[500px]"
                        height={520}
                        placeholder="यहाँ हिंदी में ब्लॉग लेख लिखें..."
                        value={form.data.content_hi}
                        error={errors.content_hi}
                        onChange={(value) => form.setData('content_hi', value)}
                    />
                )}
            </div>

            {/* Tags & Publishing Options */}
            <div className="p-6">
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <label className="mb-2 block text-xs font-bold tracking-wider text-slate-500 uppercase">
                            Tags
                        </label>
                        {tags.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {tags.map((tag) => {
                                    const tagValue = String(
                                        tag.value ?? tag.id ?? '',
                                    );
                                    const tagLabel =
                                        tag.label ?? tag.name ?? '';
                                    const active = form.data.tag_ids
                                        .map(String)
                                        .includes(tagValue);

                                    return (
                                        <button
                                            key={tagValue}
                                            type="button"
                                            onClick={() => toggleTag(tagValue)}
                                            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                                                active
                                                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                                                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                                            }`}
                                        >
                                            #{tagLabel}
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400">
                                No tags available yet.
                            </p>
                        )}
                        {errors.tag_ids && (
                            <p className="mt-1.5 text-xs text-rose-600">
                                {errors.tag_ids}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col justify-center gap-3 border-t border-slate-100 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700">
                            <input
                                type="checkbox"
                                checked={form.data.is_featured}
                                onChange={(e) =>
                                    form.setData('is_featured', e.target.checked)
                                }
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            Feature this post on blog homepage
                        </label>
                        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700">
                            <input
                                type="checkbox"
                                checked={form.data.allow_comments}
                                onChange={(e) =>
                                    form.setData(
                                        'allow_comments',
                                        e.target.checked,
                                    )
                                }
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            Allow reader comments
                        </label>
                    </div>
                </div>
            </div>

            {/* Blog Cover & Multiple Gallery Images */}
            <div className="border-b border-slate-100 px-6 py-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                            Blog Images &amp; Gallery
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Upload a cover image and one or more gallery images
                            for this blog post.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
                    {/* Cover Image Upload */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                        <div className="mb-2 text-xs font-semibold text-slate-700">
                            Cover / Featured Image
                        </div>

                        {featuredPreviewUrl ? (
                            <div className="relative mb-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                                <img
                                    src={featuredPreviewUrl}
                                    alt="Featured preview"
                                    className="h-36 w-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        form.setData('featured_image', null);
                                        form.setData('featured_image_path', '');
                                    }}
                                    className="absolute top-2 right-2 inline-flex size-7 items-center justify-center !rounded-full bg-black/70 text-white transition hover:bg-black"
                                    title="Remove cover image"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </div>
                        ) : (
                            <div className="mb-3 flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-slate-400">
                                <ImagePlus className="size-6" />
                                <span className="mt-1 text-[11px]">
                                    No cover image selected
                                </span>
                            </div>
                        )}

                        <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100">
                            <Upload className="size-3.5" />
                            <span>Upload Cover Image</span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/jpg"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    form.setData('featured_image', file);
                                }}
                            />
                        </label>
                        {errors.featured_image ? (
                            <p className="mt-1.5 text-xs text-rose-600">
                                {errors.featured_image}
                            </p>
                        ) : null}
                    </div>

                    {/* Multiple Gallery Images Upload */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <div className="text-xs font-semibold text-slate-700">
                                    Additional Gallery Images (Multiple)
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    JPG, PNG, or WEBP up to 5 MB each (max 20
                                    images).
                                </div>
                            </div>

                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700">
                                <ImagePlus className="size-3.5" />
                                <span>Add Multiple Images</span>
                                <input
                                    type="file"
                                    multiple
                                    accept="image/jpeg,image/png,image/webp,image/jpg"
                                    className="hidden"
                                    onChange={(e) => {
                                        const files = Array.from(
                                            e.target.files ?? [],
                                        );
                                        if (files.length === 0) {
                                            return;
                                        }
                                        form.setData('images', [
                                            ...(form.data.images ?? []),
                                            ...files,
                                        ]);
                                        e.target.value = '';
                                    }}
                                />
                            </label>
                        </div>

                        {(form.data.existing_images?.length ?? 0) === 0 &&
                        newImagePreviews.length === 0 ? (
                            <div className="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-center text-slate-400">
                                <ImagePlus className="size-6" />
                                <span className="mt-1 text-xs">
                                    No gallery images added yet. Click &ldquo;Add
                                    Multiple Images&rdquo; to upload.
                                </span>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                                {(form.data.existing_images ?? []).map(
                                    (url, index) => (
                                        <div
                                            key={`existing-${url}-${index}`}
                                            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white"
                                        >
                                            <img
                                                src={url}
                                                alt={`Gallery ${index + 1}`}
                                                className="h-24 w-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    form.setData(
                                                        'existing_images',
                                                        (
                                                            form.data
                                                                .existing_images ??
                                                            []
                                                        ).filter(
                                                            (_, idx) =>
                                                                idx !== index,
                                                        ),
                                                    )
                                                }
                                                className="absolute top-1.5 right-1.5 inline-flex size-6 items-center justify-center !rounded-full bg-rose-600 text-white shadow-sm transition hover:bg-rose-700"
                                                title="Remove image"
                                            >
                                                <Trash2 className="size-3" />
                                            </button>
                                        </div>
                                    ),
                                )}

                                {newImagePreviews.map((item, index) => (
                                    <div
                                        key={`new-${item.url}-${index}`}
                                        className="group relative overflow-hidden rounded-xl border border-indigo-200 bg-white"
                                    >
                                        <img
                                            src={item.url}
                                            alt={`New upload ${index + 1}`}
                                            className="h-24 w-full object-cover"
                                        />
                                        <span className="absolute bottom-1 left-1 rounded bg-indigo-600/85 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                                            New
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                form.setData(
                                                    'images',
                                                    (
                                                        form.data.images ?? []
                                                    ).filter(
                                                        (_, idx) =>
                                                            idx !== index,
                                                    ),
                                                )
                                            }
                                            className="absolute top-1.5 right-1.5 inline-flex size-6 items-center justify-center !rounded-full bg-rose-600 text-white shadow-sm transition hover:bg-rose-700"
                                            title="Remove upload"
                                        >
                                            <Trash2 className="size-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {errors.images || errors['images.0'] ? (
                            <p className="mt-2 text-xs text-rose-600">
                                {errors.images || errors['images.0']}
                            </p>
                        ) : null}
                    </div>
                </div>
            </div>

            {/* Collapsible SEO & Featured Image */}
            <div>
                <button
                    type="button"
                    onClick={() => setShowSeo((prev) => !prev)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left"
                >
                    <div>
                        <span className="text-xs font-bold tracking-wider text-slate-600 uppercase">
                            Featured Image &amp; SEO Settings
                        </span>
                        <span className="ml-2 text-[11px] text-slate-400">
                            (Optional)
                        </span>
                    </div>
                    <span className="text-xs font-semibold text-indigo-600">
                        {showSeo ? 'Hide' : 'Expand'}
                    </span>
                </button>

                {showSeo && (
                    <div className="space-y-4 border-t border-slate-100 p-6">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <InputField
                                label="Featured Image Path / URL"
                                value={form.data.featured_image_path}
                                error={errors.featured_image_path}
                                placeholder="/storage/blogs/cover.jpg"
                                onChange={(value) =>
                                    form.setData('featured_image_path', value)
                                }
                            />
                            <InputField
                                label="Image Alt (English)"
                                value={form.data.featured_image_alt_en}
                                error={errors.featured_image_alt_en}
                                onChange={(value) =>
                                    form.setData('featured_image_alt_en', value)
                                }
                            />
                            <InputField
                                label="Image Alt (Hindi)"
                                value={form.data.featured_image_alt_hi}
                                error={errors.featured_image_alt_hi}
                                onChange={(value) =>
                                    form.setData('featured_image_alt_hi', value)
                                }
                            />
                            <InputField
                                label="Canonical URL"
                                value={form.data.canonical_url}
                                error={errors.canonical_url}
                                placeholder="https://..."
                                onChange={(value) =>
                                    form.setData('canonical_url', value)
                                }
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <InputField
                                label="Meta Title (English)"
                                value={form.data.meta_title_en}
                                error={errors.meta_title_en}
                                onChange={(value) =>
                                    form.setData('meta_title_en', value)
                                }
                            />
                            <InputField
                                label="Meta Title (Hindi)"
                                value={form.data.meta_title_hi}
                                error={errors.meta_title_hi}
                                onChange={(value) =>
                                    form.setData('meta_title_hi', value)
                                }
                            />
                            <TextareaField
                                label="Meta Description (English)"
                                rows={2}
                                value={form.data.meta_description_en}
                                error={errors.meta_description_en}
                                onChange={(value) =>
                                    form.setData('meta_description_en', value)
                                }
                            />
                            <TextareaField
                                label="Meta Description (Hindi)"
                                rows={2}
                                value={form.data.meta_description_hi}
                                error={errors.meta_description_hi}
                                onChange={(value) =>
                                    form.setData('meta_description_hi', value)
                                }
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Submit Bar */}
            <div className="flex items-center justify-end gap-2.5 rounded-b-2xl bg-slate-50/70 px-6 py-4">
                <Link
                    href={indexUrl}
                    style={{ borderRadius: '9999px' }}
                    className="inline-flex items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900"
                >
                    Cancel
                </Link>
                <button
                    type="submit"
                    disabled={form.processing}
                    style={{ borderRadius: '9999px' }}
                    className="inline-flex items-center rounded-full bg-black px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-60"
                >
                    {form.processing
                        ? 'Saving...'
                        : method === 'patch'
                          ? 'Update Post'
                          : 'Create Post'}
                </button>
            </div>
        </form>
    );
}

function InputField({
    label,
    value,
    onChange,
    required,
    type = 'text',
    placeholder,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    required?: boolean;
    type?: string;
    placeholder?: string;
    error?: string;
}) {
    return (
        <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
                {label}
                {required && <span className="ml-0.5 text-rose-500">*</span>}
            </label>
            <input
                type={type}
                required={required}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 shadow-xs transition outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}

function TextareaField({
    label,
    value,
    onChange,
    rows = 3,
    placeholder,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    rows?: number;
    placeholder?: string;
    error?: string;
}) {
    return (
        <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
                {label}
            </label>
            <textarea
                rows={rows}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 shadow-xs transition outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}

function SelectField({
    label,
    value,
    onChange,
    options,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
    error?: string;
}) {
    return (
        <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
                {label}
            </label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 shadow-xs transition outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}
