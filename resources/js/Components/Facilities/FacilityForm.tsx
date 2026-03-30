import { Link, useForm } from '@inertiajs/react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type FacilityFormValues = {
    title: string;
    category: string;
    icon: string;
    short_description: string;
    description: string;
    highlights: string;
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

const suggestedIcons = ['library', 'computer', 'science', 'sports', 'music', 'transport', 'security', 'medical', 'hostel', 'dining'];

export default function FacilityForm({
    title,
    description,
    facility,
    submitUrl,
    indexUrl,
    method = 'post',
}: Props) {
    const form = useForm(facility);
    const [imagePreviewUrls, setImagePreviewUrls] = React.useState<string[]>([]);

    React.useEffect(() => {
        return () => {
            imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [imagePreviewUrls]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dashboard-muted)]">
                        Facilities Module
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">{title}</h1>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">{description}</p>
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
                description="Build polished public-facing facility cards with category labels, highlights, ordering, and optional cover imagery."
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
                    <Field label="Title" value={form.data.title} onChange={(value) => form.setData('title', value)} error={form.errors.title} className="md:col-span-2" />
                    <Field label="Category" value={form.data.category} onChange={(value) => form.setData('category', value)} error={form.errors.category} />
                    <Field label="Icon Key" value={form.data.icon} onChange={(value) => form.setData('icon', value)} error={form.errors.icon} />

                    <div className="md:col-span-2 rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 p-4">
                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">Facility gallery</div>
                        <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                            Upload multiple images for this facility. The first kept image becomes the main cover image on the public page.
                        </p>

                        <div className="mt-4">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Upload images</label>
                            <input
                                className={inputClassName}
                                type="file"
                                multiple
                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                onChange={(event) => {
                                    imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));

                                    const files = Array.from(event.target.files ?? []).slice(0, 8);
                                    const previews = files.map((file) => URL.createObjectURL(file));

                                    setImagePreviewUrls(previews);
                                    form.setData('new_images', files);
                                }}
                            />
                            <InputError className="mt-2" message={form.errors.new_images} />
                        </div>

                        {form.data.existing_images.length > 0 && (
                            <div className="mt-5">
                                <div className="mb-3 text-sm font-semibold text-[var(--dashboard-heading)]">Existing images</div>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {form.data.existing_images.map((image, index) => (
                                        <div key={`${image.image_url}-${index}`} className="overflow-hidden rounded-[22px] border border-[var(--dashboard-line)] bg-white/70 shadow-sm">
                                            <div className="aspect-[4/3] bg-slate-100">
                                                <img src={image.image_url} alt={`Facility image ${index + 1}`} className="h-full w-full object-cover" />
                                            </div>
                                            <div className="flex items-center justify-between gap-3 px-4 py-3">
                                                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                                                    {index === 0 ? 'Cover image' : `Image ${index + 1}`}
                                                </span>
                                                <button
                                                    type="button"
                                                    className="rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                                    onClick={() => {
                                                        form.setData(
                                                            'existing_images',
                                                            form.data.existing_images.filter((_, imageIndex) => imageIndex !== index),
                                                        );
                                                    }}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {imagePreviewUrls.length > 0 && (
                            <div className="mt-5">
                                <div className="mb-3 text-sm font-semibold text-[var(--dashboard-heading)]">New uploads</div>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {imagePreviewUrls.map((imageUrl, index) => (
                                        <div key={`${imageUrl}-${index}`} className="overflow-hidden rounded-[22px] border border-[var(--dashboard-line)] bg-white/70 shadow-sm">
                                            <div className="aspect-[4/3] bg-slate-100">
                                                <img src={imageUrl} alt={`New upload ${index + 1}`} className="h-full w-full object-cover" />
                                            </div>
                                            <div className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                                                {index === 0 ? 'Next cover image' : `Upload ${index + 1}`}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Short Description</label>
                        <textarea className={inputClassName} rows={3} value={form.data.short_description} onChange={(event) => form.setData('short_description', event.target.value)} />
                        <InputError className="mt-2" message={form.errors.short_description} />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Detailed Description</label>
                        <textarea className={inputClassName} rows={5} value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} />
                        <InputError className="mt-2" message={form.errors.description} />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Highlights</label>
                        <textarea className={inputClassName} rows={5} value={form.data.highlights} onChange={(event) => form.setData('highlights', event.target.value)} placeholder="One highlight per line" />
                        <p className="mt-2 text-xs text-[var(--dashboard-muted)]">
                            Suggested icon keys: {suggestedIcons.join(', ')}
                        </p>
                        <InputError className="mt-2" message={form.errors.highlights} />
                    </div>

                    <Field label="Sort Order" type="number" value={form.data.sort_order} onChange={(value) => form.setData('sort_order', value)} error={form.errors.sort_order} />

                    <div className="grid gap-4">
                        <ToggleField label="Featured on website" checked={form.data.is_featured} onChange={(checked) => form.setData('is_featured', checked)} error={form.errors.is_featured} />
                        <ToggleField label="Visible on website" checked={form.data.is_active} onChange={(checked) => form.setData('is_active', checked)} error={form.errors.is_active} />
                    </div>

                    <div className="md:col-span-2 flex flex-col gap-3 pt-2 sm:flex-row">
                        <button type="submit" className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60" disabled={form.processing}>
                            {method === 'patch' ? 'Update facility' : 'Create facility'}
                        </button>
                        <Link href={indexUrl} className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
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
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">{label}</label>
            <input className={inputClassName} type={type} value={value} onChange={(event) => onChange(event.target.value)} />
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
            <input type="checkbox" className="mt-1 h-4 w-4 rounded" checked={checked} onChange={(event) => onChange(event.target.checked)} />
            <span>
                <span className="block text-sm font-semibold text-[var(--dashboard-heading)]">{label}</span>
                <InputError className="mt-2" message={error} />
            </span>
        </label>
    );
}

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
