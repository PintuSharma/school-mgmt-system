import FormCard from '@/Components/FormCard';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, useForm } from '@inertiajs/react';
import React from 'react';

type ClassFormValues = {
    name: string;
    section: string;
    grade: string;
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

export default function ClassForm({ title, description, schoolClass, submitUrl, indexUrl }: Props) {
    const form = useForm(schoolClass);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dashboard-muted)]">Class Module</div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">{title}</h1>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">{description}</p>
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
                description="Sections are fully flexible, so each school can add only the class-section combinations it actually uses."
            >
                <form
                    className="grid gap-4 md:grid-cols-2"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(submitUrl);
                    }}
                >
                    <Field label="Class Name" value={form.data.name} onChange={(value) => form.setData('name', value)} error={form.errors.name} />
                    <Field label="Section" value={form.data.section} onChange={(value) => form.setData('section', value)} error={form.errors.section} />
                    <Field label="Grade Group" value={form.data.grade} onChange={(value) => form.setData('grade', value)} error={form.errors.grade} />

                    <div className="md:col-span-2 flex flex-col gap-3 pt-2 sm:flex-row">
                        <button type="submit" className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60" disabled={form.processing}>
                            Create class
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
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">{label}</label>
            <input className={inputClassName} type="text" value={value} onChange={(event) => onChange(event.target.value)} />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
