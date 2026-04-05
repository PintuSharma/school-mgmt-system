import { Link, useForm } from '@inertiajs/react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type FacilityFormValues = {
    title_en: string;
    title_hi: string;
    category_en: string;
    category_hi: string;
    icon: string;
    short_description_en: string;
    short_description_hi: string;
    description_en: string;
    description_hi: string;
    highlights_en: string;
    highlights_hi: string;
    sort_order: string;
    is_featured: boolean;
    is_active: boolean;
    existing_images: {
        id: number;
        image_url: string;
    }[];
    new_images: File[];
};

type Props = {
    title: string;
    description: string;
    facility: FacilityFormValues;
    submitUrl: string;
    indexUrl: string;
    method?: 'post' | 'patch';
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

const suggestedIcons = [
    'library',
    'computer',
    'science',
    'sports',
    'music',
    'transport',
    'security',
    'medical',
    'hostel',
    'dining',
];

export default function FacilityForm({
    title,
    description,
    facility,
    submitUrl,
    indexUrl,
    method = 'post',
}: Props) {
    const form = useForm(facility);
    const [imagePreviewUrls, setImagePreviewUrls] = React.useState<string[]>(
        [],
    );

    React.useEffect(() => {
        return () => {
            imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [imagePreviewUrls]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Facilities Module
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
                    Back to facilities
                </Link>
            </div>

            <FormCard
                title="Facility details"
                description="Manage separate English and Hindi text for each public facility card."
            >
                <form
                    className="grid gap-4 md:grid-cols-2"
                    onSubmit={(event) => {
                        event.preventDefault();

                        if (method === 'patch') {
                            form.transform((data) => ({
                                ...data,
                                _method: 'patch',
                            }));
                            form.post(submitUrl, {
                                forceFormData: true,
                            });

                            return;
                        }

                        form.transform((data) => data);
                        form.post(submitUrl, {
                            forceFormData: true,
                        });
                    }}
                >
                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-4 md:col-span-2">
                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                            Multilingual content
                        </div>
                        <p className="mt-1 text-xs text-[var(--dashboard-muted)]">
                            English and Hindi fields are both available below.
                            Hindi can be left empty if you want fallback
                            behavior.
                        </p>
                    </div>

                    <Field
                        label="Title (English)"
                        value={form.data.title_en}
                        onChange={(value) => form.setData('title_en', value)}
                        error={form.errors.title_en}
                    />
                    <Field
                        label="Title (Hindi)"
                        value={form.data.title_hi}
                        onChange={(value) => form.setData('title_hi', value)}
                        error={form.errors.title_hi}
                    />
                    <Field
                        label="Category (English)"
                        value={form.data.category_en}
                        onChange={(value) => form.setData('category_en', value)}
                        error={form.errors.category_en}
                    />
                    <Field
                        label="Category (Hindi)"
                        value={form.data.category_hi}
                        onChange={(value) => form.setData('category_hi', value)}
                        error={form.errors.category_hi}
                    />
                    <Field
                        label="Icon Key"
                        value={form.data.icon}
                        onChange={(value) => form.setData('icon', value)}
                        error={form.errors.icon}
                    />

                    <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-4 md:col-span-2">
                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                            Facility gallery
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                            Upload multiple images for this facility. The first
                            kept image becomes the main cover image on the
                            public page.
                        </p>

                        <div className="mt-4">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Upload images
                            </label>
                            <input
                                className={inputClassName}
                                type="file"
                                multiple
                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                onChange={(event) => {
                                    imagePreviewUrls.forEach((url) =>
                                        URL.revokeObjectURL(url),
                                    );

                                    const files = Array.from(
                                        event.target.files ?? [],
                                    ).slice(0, 8);
                                    const previews = files.map((file) =>
                                        URL.createObjectURL(file),
                                    );

                                    setImagePreviewUrls(previews);
                                    form.setData('new_images', files);
                                }}
                            />
                            <InputError
                                className="mt-2"
                                message={form.errors.new_images}
                            />
                        </div>

                        {form.data.existing_images.length > 0 && (
                            <div className="mt-5">
                                <div className="mb-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Existing images
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {form.data.existing_images.map(
                                        (image, index) => (
                                            <div
                                                key={`${image.image_url}-${index}`}
                                                className="overflow-hidden rounded-[22px] border border-[var(--dashboard-line)] bg-white/70 shadow-sm"
                                            >
                                                <div className="aspect-[4/3] bg-slate-100">
                                                    <img
                                                        src={image.image_url}
                                                        alt={`Facility image ${index + 1}`}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex items-center justify-between gap-3 px-4 py-3">
                                                    <span className="text-xs font-semibold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                                        {index === 0
                                                            ? 'Cover image'
                                                            : `Image ${index + 1}`}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        className="rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                                        onClick={() => {
                                                            form.setData(
                                                                'existing_images',
                                                                form.data.existing_images.filter(
                                                                    (
                                                                        _,
                                                                        imageIndex,
                                                                    ) =>
                                                                        imageIndex !==
                                                                        index,
                                                                ),
                                                            );
                                                        }}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>
                        )}

                        {imagePreviewUrls.length > 0 && (
                            <div className="mt-5">
                                <div className="mb-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    New uploads
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {imagePreviewUrls.map((imageUrl, index) => (
                                        <div
                                            key={`${imageUrl}-${index}`}
                                            className="overflow-hidden rounded-[22px] border border-[var(--dashboard-line)] bg-white/70 shadow-sm"
                                        >
                                            <div className="aspect-[4/3] bg-slate-100">
                                                <img
                                                    src={imageUrl}
                                                    alt={`New upload ${index + 1}`}
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div className="px-4 py-3 text-xs font-semibold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                                {index === 0
                                                    ? 'Next cover image'
                                                    : `Upload ${index + 1}`}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Short Description (English)
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={3}
                            value={form.data.short_description_en}
                            onChange={(event) =>
                                form.setData(
                                    'short_description_en',
                                    event.target.value,
                                )
                            }
                        />
                        <InputError
                            className="mt-2"
                            message={form.errors.short_description_en}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Short Description (Hindi)
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={3}
                            value={form.data.short_description_hi}
                            onChange={(event) =>
                                form.setData(
                                    'short_description_hi',
                                    event.target.value,
                                )
                            }
                        />
                        <InputError
                            className="mt-2"
                            message={form.errors.short_description_hi}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Detailed Description (English)
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={5}
                            value={form.data.description_en}
                            onChange={(event) =>
                                form.setData(
                                    'description_en',
                                    event.target.value,
                                )
                            }
                        />
                        <InputError
                            className="mt-2"
                            message={form.errors.description_en}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Detailed Description (Hindi)
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={5}
                            value={form.data.description_hi}
                            onChange={(event) =>
                                form.setData(
                                    'description_hi',
                                    event.target.value,
                                )
                            }
                        />
                        <InputError
                            className="mt-2"
                            message={form.errors.description_hi}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Highlights (English)
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={5}
                            value={form.data.highlights_en}
                            onChange={(event) =>
                                form.setData(
                                    'highlights_en',
                                    event.target.value,
                                )
                            }
                            placeholder="One highlight per line"
                        />
                        <p className="mt-2 text-xs text-[var(--dashboard-muted)]">
                            Suggested icon keys: {suggestedIcons.join(', ')}
                        </p>
                        <InputError
                            className="mt-2"
                            message={form.errors.highlights_en}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Highlights (Hindi)
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={5}
                            value={form.data.highlights_hi}
                            onChange={(event) =>
                                form.setData(
                                    'highlights_hi',
                                    event.target.value,
                                )
                            }
                            placeholder="One highlight per line"
                        />
                        <InputError
                            className="mt-2"
                            message={form.errors.highlights_hi}
                        />
                    </div>

                    <Field
                        label="Sort Order"
                        type="number"
                        value={form.data.sort_order}
                        onChange={(value) => form.setData('sort_order', value)}
                        error={form.errors.sort_order}
                    />

                    <div className="grid gap-4">
                        <ToggleField
                            label="Featured on website"
                            checked={form.data.is_featured}
                            onChange={(checked) =>
                                form.setData('is_featured', checked)
                            }
                            error={form.errors.is_featured}
                        />
                        <ToggleField
                            label="Visible on website"
                            checked={form.data.is_active}
                            onChange={(checked) =>
                                form.setData('is_active', checked)
                            }
                            error={form.errors.is_active}
                        />
                    </div>

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row md:col-span-2">
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            disabled={form.processing}
                        >
                            {method === 'patch'
                                ? 'Update facility'
                                : 'Create facility'}
                        </button>
                        <Link
                            href={indexUrl}
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            Cancel
                        </Link>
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
    className,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
    className?: string;
}) {
    return (
        <div className={className}>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <input
                className={inputClassName}
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function ToggleField({
    label,
    checked,
    onChange,
    error,
}: {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    error?: string;
}) {
    return (
        <label className="flex items-start gap-3 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-4">
            <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
            />
            <span>
                <span className="block text-sm font-semibold text-[var(--dashboard-heading)]">
                    {label}
                </span>
                <InputError className="mt-2" message={error} />
            </span>
        </label>
    );
}

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
