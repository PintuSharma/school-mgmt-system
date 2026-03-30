import FormCard from '@/Components/FormCard';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, useForm } from '@inertiajs/react';
import React from 'react';

type StudentFormValues = {
    first_name: string;
    last_name: string;
    email: string;
    date_of_birth: string;
    class_id: string;
    is_active: boolean;
};

type ClassOption = {
    value: number;
    label: string;
};

type Props = {
    title: string;
    description: string;
    student: StudentFormValues;
    classOptions: ClassOption[];
    submitUrl: string;
    indexUrl: string;
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function StudentForm({ title, description, student, classOptions, submitUrl, indexUrl }: Props) {
    const form = useForm(student);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dashboard-muted)]">Student Module</div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">{title}</h1>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">{description}</p>
                </div>
                <Link
                    href={indexUrl}
                    className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                >
                    Back to students
                </Link>
            </div>

            <FormCard
                title="Student details"
                description="Create a student profile and connect it to an existing class when available."
            >
                <form
                    className="grid gap-4 md:grid-cols-2"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(submitUrl);
                    }}
                >
                    <Field label="First Name" value={form.data.first_name} onChange={(value) => form.setData('first_name', value)} error={form.errors.first_name} />
                    <Field label="Last Name" value={form.data.last_name} onChange={(value) => form.setData('last_name', value)} error={form.errors.last_name} />
                    <Field label="Email" type="email" value={form.data.email} onChange={(value) => form.setData('email', value)} error={form.errors.email} />
                    <Field label="Date of Birth" type="date" value={form.data.date_of_birth} onChange={(value) => form.setData('date_of_birth', value)} error={form.errors.date_of_birth} />

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Class</label>
                        <select className={inputClassName} value={form.data.class_id} onChange={(event) => form.setData('class_id', event.target.value)}>
                            <option value="">Select class</option>
                            {classOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <InputError className="mt-2" message={form.errors.class_id} />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Status</label>
                        <select className={inputClassName} value={form.data.is_active ? '1' : '0'} onChange={(event) => form.setData('is_active', event.target.value === '1')}>
                            <option value="1">Active</option>
                            <option value="0">Inactive</option>
                        </select>
                        <InputError className="mt-2" message={form.errors.is_active} />
                    </div>

                    <div className="md:col-span-2 flex flex-col gap-3 pt-2 sm:flex-row">
                        <button type="submit" className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60" disabled={form.processing}>
                            Create student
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
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">{label}</label>
            <input className={inputClassName} type={type} value={value} onChange={(event) => onChange(event.target.value)} />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
