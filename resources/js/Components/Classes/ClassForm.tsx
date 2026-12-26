import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type ClassFormValues = {
    name_en: string;
    section_en: string;
};

type Props = {
    title: string;
    description: string;
    schoolClass: ClassFormValues;
    classNameOptions: string[];
    sectionOptions: string[];
    submitUrl: string;
    indexUrl: string;
};

const inputClassName =
    'block w-full rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-[var(--dashboard-accent-start)]';

export default function ClassForm({
    title,
    description,
    schoolClass,
    classNameOptions,
    sectionOptions,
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
                    style={{ borderRadius: '9999px' }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to classes
                </Link>
            </div>

            <FormCard
                title="Class details"
                description="Create one class-section pair at a time using the standard school structure: classes 1 to 12 and sections A or B."
            >
                <form
                    className="grid gap-4 md:grid-cols-2"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(submitUrl);
                    }}
                >
                    <SelectField
                        label="Class"
                        value={form.data.name_en}
                        options={classNameOptions}
                        onChange={(value) => form.setData('name_en', value)}
                        error={form.errors.name_en}
                    />
                    <SelectField
                        label="Section"
                        value={form.data.section_en}
                        options={sectionOptions}
                        onChange={(value) => form.setData('section_en', value)}
                        error={form.errors.section_en}
                    />

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center md:col-span-2">
                        <button
                            type="submit"
                            style={{ borderRadius: '9999px' }}
                            className="inline-flex items-center justify-center rounded-full bg-[var(--dashboard-button)] px-5 py-2.5 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-sm transition hover:opacity-95 disabled:opacity-60"
                            disabled={form.processing}
                        >
                            Create class
                        </button>
                        <Link
                            href={indexUrl}
                            style={{ borderRadius: '9999px' }}
                            className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            </FormCard>
        </div>
    );
}

function SelectField({
    label,
    value,
    onChange,
    error,
    options,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    options: string[];
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <select
                className={inputClassName}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </select>
            <InputError className="mt-2" message={error} />
        </div>
    );
}

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
