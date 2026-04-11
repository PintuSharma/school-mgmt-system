import { Link, useForm } from '@inertiajs/react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type ExistingMedia = {
    id: number;
    media_type: 'image' | 'video';
    file_url: string;
};

type GalleryEventFormValues = {
    title: string;
    slug: string;
    excerpt: string;
    description: string;
    event_date: string;
    location: string;
    sort_order: string;
    is_featured: boolean;
    is_published: boolean;
    allow_comments: boolean;
    allow_likes: boolean;
    allow_sharing: boolean;
    existing_media: ExistingMedia[];
    new_media: File[];
};

type Props = {
    title: string;
    description: string;
    event: GalleryEventFormValues;
    submitUrl: string;
    indexUrl: string;
    method?: 'post' | 'patch';
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function GalleryEventForm({
    title,
    description,
    event,
    submitUrl,
    indexUrl,
    method = 'post',
}: Props) {
    const form = useForm(event);
    const [previewUrls, setPreviewUrls] = React.useState<
        { url: string; type: 'image' | 'video' }[]
    >([]);

    React.useEffect(() => {
        return () => {
            previewUrls.forEach((item) => URL.revokeObjectURL(item.url));
        };
    }, [previewUrls]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        School Gallery
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        {title}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                        {description}
                    </p>
                </div>
                <Link
                    href={indexUrl}
                    className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                >
                    Back to gallery
                </Link>
            </div>

            <FormCard
                title="Event details"
                description="Add a school event with photos or videos so it can appear on the public gallery and recent events section."
            >
                <form
                    className="grid gap-4 md:grid-cols-2"
                    onSubmit={(eventObject) => {
                        eventObject.preventDefault();

                        if (method === 'patch') {
                            form.transform((data) => ({
                                ...data,
                                _method: 'patch',
                            }));
                            form.post(submitUrl, { forceFormData: true });

                            return;
                        }

                        form.post(submitUrl, { forceFormData: true });
                    }}
                >
                    <Field
                        label="Event name"
                        value={form.data.title}
                        onChange={(value) => form.setData('title', value)}
                        error={form.errors.title}
                    />
                    <Field
                        label="Slug"
                        value={form.data.slug}
                        onChange={(value) => form.setData('slug', value)}
                        error={form.errors.slug}
                        placeholder="auto-generated-if-empty"
                    />
                    <Field
                        label="Event date"
                        type="date"
                        value={form.data.event_date}
                        onChange={(value) => form.setData('event_date', value)}
                        error={form.errors.event_date}
                    />
                    <Field
                        label="Location"
                        value={form.data.location}
                        onChange={(value) => form.setData('location', value)}
                        error={form.errors.location}
                    />

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Short description
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={3}
                            value={form.data.excerpt}
                            onChange={(eventObject) =>
                                form.setData('excerpt', eventObject.target.value)
                            }
                        />
                        <InputError
                            className="mt-2"
                            message={form.errors.excerpt}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Full description
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={7}
                            value={form.data.description}
                            onChange={(eventObject) =>
                                form.setData(
                                    'description',
                                    eventObject.target.value,
                                )
                            }
                        />
                        <InputError
                            className="mt-2"
                            message={form.errors.description}
                        />
                    </div>

                    <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-4 md:col-span-2">
                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                            Media uploads
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                            Upload school photos and videos together. The first
                            image becomes the gallery cover if one is available.
                        </p>

                        <div className="mt-4">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Upload images or videos
                            </label>
                            <input
                                className={inputClassName}
                                type="file"
                                multiple
                                accept="image/png,image/jpeg,image/jpg,image/webp,video/mp4,video/webm,video/quicktime"
                                onChange={(eventObject) => {
                                    previewUrls.forEach((item) =>
                                        URL.revokeObjectURL(item.url),
                                    );

                                    const files = Array.from(
                                        eventObject.target.files ?? [],
                                    ).slice(0, 12);
                                    const nextPreviews: {
                                        url: string;
                                        type: 'image' | 'video';
                                    }[] = files.map((file) => ({
                                        url: URL.createObjectURL(file),
                                        type: file.type.startsWith('video/')
                                            ? 'video'
                                            : 'image',
                                    }));

                                    setPreviewUrls(nextPreviews);
                                    form.setData('new_media', files);
                                }}
                            />
                            <InputError
                                className="mt-2"
                                message={form.errors.new_media}
                            />
                        </div>

                        {form.data.existing_media.length > 0 && (
                            <div className="mt-5">
                                <div className="mb-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Existing media
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {form.data.existing_media.map(
                                        (media, index) => (
                                            <MediaCard
                                                key={`${media.file_url}-${index}`}
                                                mediaType={media.media_type}
                                                source={media.file_url}
                                                label={
                                                    index === 0
                                                        ? 'Cover media'
                                                        : `Media ${index + 1}`
                                                }
                                                action={
                                                    <button
                                                        type="button"
                                                        className="rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                                        onClick={() => {
                                                            form.setData(
                                                                'existing_media',
                                                                form.data.existing_media.filter(
                                                                    (
                                                                        _item,
                                                                        mediaIndex,
                                                                    ) =>
                                                                        mediaIndex !==
                                                                        index,
                                                                ),
                                                            );
                                                        }}
                                                    >
                                                        Remove
                                                    </button>
                                                }
                                            />
                                        ),
                                    )}
                                </div>
                            </div>
                        )}

                        {previewUrls.length > 0 && (
                            <div className="mt-5">
                                <div className="mb-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    New uploads
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {previewUrls.map((media, index) => (
                                        <MediaCard
                                            key={`${media.url}-${index}`}
                                            mediaType={media.type}
                                            source={media.url}
                                            label={`Upload ${index + 1}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <Field
                        label="Sort order"
                        type="number"
                        value={form.data.sort_order}
                        onChange={(value) => form.setData('sort_order', value)}
                        error={form.errors.sort_order}
                    />

                    <div className="grid gap-3 rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-4">
                        <ToggleRow
                            label="Featured event"
                            checked={form.data.is_featured}
                            onChange={(checked) =>
                                form.setData('is_featured', checked)
                            }
                        />
                        <ToggleRow
                            label="Published on website"
                            checked={form.data.is_published}
                            onChange={(checked) =>
                                form.setData('is_published', checked)
                            }
                        />
                        <ToggleRow
                            label="Allow comments"
                            checked={form.data.allow_comments}
                            onChange={(checked) =>
                                form.setData('allow_comments', checked)
                            }
                        />
                        <ToggleRow
                            label="Allow likes"
                            checked={form.data.allow_likes}
                            onChange={(checked) =>
                                form.setData('allow_likes', checked)
                            }
                        />
                        <ToggleRow
                            label="Allow sharing"
                            checked={form.data.allow_sharing}
                            onChange={(checked) =>
                                form.setData('allow_sharing', checked)
                            }
                        />
                    </div>

                    <div className="flex justify-end gap-3 md:col-span-2">
                        <Link
                            href={indexUrl}
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {form.processing ? 'Saving...' : 'Save gallery event'}
                        </button>
                    </div>
                </form>
            </FormCard>
        </div>
    );
}

function Field({
    label,
    value,
    onChange,
    error,
    type = 'text',
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
    placeholder?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <input
                type={type}
                className={inputClassName}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
            />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function ToggleRow({
    label,
    checked,
    onChange,
}: {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <label className="flex items-center justify-between gap-3 rounded-[16px] border border-[var(--dashboard-line)] bg-white/70 px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] dark:bg-white/5">
            <span>{label}</span>
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
            />
        </label>
    );
}

function MediaCard({
    mediaType,
    source,
    label,
    action,
}: {
    mediaType: 'image' | 'video';
    source: string;
    label: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="overflow-hidden rounded-[22px] border border-[var(--dashboard-line)] bg-white/70 shadow-sm">
            <div className="aspect-[4/3] bg-slate-100">
                {mediaType === 'video' ? (
                    <video
                        src={source}
                        className="h-full w-full object-cover"
                        controls
                    />
                ) : (
                    <img
                        src={source}
                        alt={label}
                        className="h-full w-full object-cover"
                    />
                )}
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-xs font-semibold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                    {label}
                </span>
                {action}
            </div>
        </div>
    );
}

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
