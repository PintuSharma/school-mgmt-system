import FormCard from '@/Components/FormCard';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, useForm } from '@inertiajs/react';
import React from 'react';

type ClassFormValues = {
    name_en: string;
    name_hi: string;
    section_en: string;
    section_hi: string;
    grade_en: string;
    grade_hi: string;
};

type Props = {
    title: string;
    description: string;
    schoolClass: ClassFormValues;
    submitUrl: string;
    indexUrl: string;
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function ClassForm({
    title,
    description,
    schoolClass,
    submitUrl,
    indexUrl,
}: Props) {
    const form = useForm(schoolClass);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Class Module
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
                    Back to classes
                </Link>
            </div>

            <FormCard
                title="Class details"
                description="Manage separate English and Hindi labels for class name, section, and grade. Leave section empty to create default A and B sections, or enter multiple sections like A, B, C."
            >
                <form
                    className="grid gap-4 md:grid-cols-2"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(submitUrl);
                    }}
                >
                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-4 md:col-span-2">
                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                            Multilingual content
                        </div>
                        <p className="mt-1 text-xs text-[var(--dashboard-muted)]">
                            Fill English and Hindi labels together. Hindi can
                            stay empty if you want English fallback for now.
                        </p>
                    </div>

                    <Field
                        label="Class Name (English)"
                        value={form.data.name_en}
                        onChange={(value) => form.setData('name_en', value)}
                        error={form.errors.name_en}
                    />
                    <Field
                        label="Class Name (Hindi)"
                        value={form.data.name_hi}
                        onChange={(value) => form.setData('name_hi', value)}
                        error={form.errors.name_hi}
                    />
                    <Field
                        label="Section (English)"
                        value={form.data.section_en}
                        onChange={(value) => form.setData('section_en', value)}
                        error={form.errors.section_en}
                        placeholder="A, B"
                    />
                    <Field
                        label="Section (Hindi)"
                        value={form.data.section_hi}
                        onChange={(value) => form.setData('section_hi', value)}
                        error={form.errors.section_hi}
                        placeholder="अ, ब"
                    />
                    <Field
                        label="Grade Group (English)"
                        value={form.data.grade_en}
                        onChange={(value) => form.setData('grade_en', value)}
                        error={form.errors.grade_en}
                    />
                    <Field
                        label="Grade Group (Hindi)"
                        value={form.data.grade_hi}
                        onChange={(value) => form.setData('grade_hi', value)}
                        error={form.errors.grade_hi}
                    />

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row md:col-span-2">
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            disabled={form.processing}
                        >
                            Create class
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
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    placeholder?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <input
                className={inputClassName}
                type="text"
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
            />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
