import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Upload } from 'lucide-react';
import React from 'react';
import InputError from '@/components/input-error';
import RichTextEditor from '@/Components/OfficialLetters/RichTextEditor';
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
    title?: string;
    description?: string;
    event: GalleryEventFormValues;
    submitUrl: string;
    indexUrl: string;
    method?: 'post' | 'patch';
};

export default function GalleryEventForm({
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

    const handleSubmit = (eventObject: React.FormEvent) => {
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
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5">
                <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                    Event Details
                </h3>
                <div className="flex items-center gap-2.5">
                    <Link
                        href={indexUrl}
                        style={{ borderRadius: '9999px' }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Gallery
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
                              ? 'Update Event'
                              : 'Save Event'}
                    </button>
                </div>
            </div>

            {/* Event Details */}
            <div className="space-y-4 p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Field
                        label="Event Name"
                        required
                        value={form.data.title}
                        placeholder="e.g. Annual Sports Day"
                        onChange={(value) => form.setData('title', value)}
                        error={form.errors.title}
                    />
                    <Field
                        label="Slug"
                        value={form.data.slug}
                        placeholder="auto-generated-if-empty"
                        onChange={(value) => form.setData('slug', value)}
                        error={form.errors.slug}
                    />
                    <Field
                        label="Event Date"
                        type="date"
                        value={form.data.event_date}
                        onChange={(value) => form.setData('event_date', value)}
                        error={form.errors.event_date}
                    />
                    <Field
                        label="Location"
                        value={form.data.location}
                        placeholder="e.g. Main Auditorium"
                        onChange={(value) => form.setData('location', value)}
                        error={form.errors.location}
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Short Description
                    </label>
                    <textarea
                        rows={2}
                        value={form.data.excerpt}
                        placeholder="Short summary shown on gallery cards..."
                        onChange={(eventObject) =>
                            form.setData('excerpt', eventObject.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 shadow-xs transition outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                    <InputError className="mt-1.5" message={form.errors.excerpt} />
                </div>
            </div>

            {/* Full Description (TinyMCE) */}
            <div className="p-6">
                <RichTextEditor
                    label="Full Description"
                    language="english"
                    height={420}
                    placeholder="Write full event details, highlights, and participants..."
                    value={form.data.description}
                    error={form.errors.description}
                    onChange={(value) => form.setData('description', value)}
                />
            </div>

            {/* Media Uploads */}
            <div className="space-y-4 p-6">
                <div>
                    <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                        Photos &amp; Videos
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                        Upload school photos and videos together (up to 12 files).
                        The first image becomes the gallery cover.
                    </p>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                        <Upload className="h-5 w-5" />
                    </div>
                    <div className="text-xs font-semibold text-slate-700">
                        Click to select images or videos
                    </div>
                    <div className="text-[11px] text-slate-400">
                        PNG, JPG, WEBP, MP4, WEBM, MOV
                    </div>
                    <input
                        className="sr-only"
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
                </label>
                <InputError className="mt-1" message={form.errors.new_media} />

                {form.data.existing_media.length > 0 && (
                    <div>
                        <div className="mb-2.5 text-xs font-semibold text-slate-700">
                            Existing Media
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {form.data.existing_media.map((media, index) => (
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
                                            className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100"
                                            onClick={() => {
                                                form.setData(
                                                    'existing_media',
                                                    form.data.existing_media.filter(
                                                        (_item, mediaIndex) =>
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
                            ))}
                        </div>
                    </div>
                )}

                {previewUrls.length > 0 && (
                    <div>
                        <div className="mb-2.5 text-xs font-semibold text-slate-700">
                            New Uploads ({previewUrls.length})
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

            {/* Settings & Visibility */}
            <div className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-4">
                <div className="lg:col-span-1">
                    <Field
                        label="Sort Order"
                        type="number"
                        value={form.data.sort_order}
                        onChange={(value) => form.setData('sort_order', value)}
                        error={form.errors.sort_order}
                    />
                </div>
                <div className="lg:col-span-3">
                    <label className="mb-2 block text-xs font-bold tracking-wider text-slate-500 uppercase">
                        Visibility &amp; Engagement
                    </label>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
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
                </div>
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
                          ? 'Update Event'
                          : 'Save Event'}
                </button>
            </div>
        </form>
    );
}

function Field({
    label,
    value,
    onChange,
    error,
    required,
    type = 'text',
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    required?: boolean;
    type?: string;
    placeholder?: string;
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
                onChange={(event) => onChange(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 shadow-xs transition outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <InputError className="mt-1" message={error} />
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
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100/70">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>{label}</span>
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
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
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
            <div className="flex items-center justify-between gap-2 px-3 py-2">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">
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
