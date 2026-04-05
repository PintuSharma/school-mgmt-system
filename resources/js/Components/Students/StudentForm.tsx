import FormCard from '@/Components/FormCard';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, useForm } from '@inertiajs/react';
import React from 'react';

type StudentFormValues = {
    first_name: string;
    last_name: string;
    email: string;
    admission_number: string;
    date_of_admission: string;
    date_of_birth: string;
    gender: string;
    father_name: string;
    mother_name: string;
    late_status: string;
    class_roll_no: string;
    exam_roll_number: string;
    total_working_days: string;
    total_attendance: string;
    category: string;
    religion: string;
    previous_school_name: string;
    school_udise_code: string;
    student_aadhaar_no: string;
    permanent_address: string;
    annual_parent_income: string;
    cwsn_status: string;
    bpl_status: string;
    minority_status: string;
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
    method?: 'post' | 'patch';
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function StudentForm({
    title,
    description,
    student,
    classOptions,
    submitUrl,
    indexUrl,
    method = 'post',
}: Props) {
    const form = useForm(student);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Student Module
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
                    Back to students
                </Link>
            </div>

            <FormCard
                title="Student details"
                description="Create or update a student profile using the same fields supported by the Excel import sheet."
            >
                <form
                    className="grid gap-4 md:grid-cols-2"
                    onSubmit={(event) => {
                        event.preventDefault();

                        if (method === 'patch') {
                            form.patch(submitUrl);
                            return;
                        }

                        form.post(submitUrl);
                    }}
                >
                    <Field
                        label="First Name"
                        value={form.data.first_name}
                        onChange={(value) => form.setData('first_name', value)}
                        error={form.errors.first_name}
                    />
                    <Field
                        label="Last Name"
                        value={form.data.last_name}
                        onChange={(value) => form.setData('last_name', value)}
                        error={form.errors.last_name}
                    />
                    <Field
                        label="Admission No"
                        value={form.data.admission_number}
                        onChange={(value) =>
                            form.setData('admission_number', value)
                        }
                        error={form.errors.admission_number}
                    />
                    <Field
                        label="Email"
                        type="email"
                        value={form.data.email}
                        onChange={(value) => form.setData('email', value)}
                        error={form.errors.email}
                    />
                    <Field
                        label="Date of Admission"
                        type="date"
                        value={form.data.date_of_admission}
                        onChange={(value) =>
                            form.setData('date_of_admission', value)
                        }
                        error={form.errors.date_of_admission}
                    />
                    <Field
                        label="Date of Birth"
                        type="date"
                        value={form.data.date_of_birth}
                        onChange={(value) =>
                            form.setData('date_of_birth', value)
                        }
                        error={form.errors.date_of_birth}
                    />

                    <SelectField
                        label="Gender"
                        value={form.data.gender}
                        onChange={(value) => form.setData('gender', value)}
                        error={form.errors.gender}
                        options={['Male', 'Female', 'Other']}
                        placeholder="Select gender"
                    />
                    <Field
                        label="Late Status"
                        value={form.data.late_status}
                        onChange={(value) => form.setData('late_status', value)}
                        error={form.errors.late_status}
                    />
                    <Field
                        label="Father Name"
                        value={form.data.father_name}
                        onChange={(value) => form.setData('father_name', value)}
                        error={form.errors.father_name}
                    />
                    <Field
                        label="Mother Name"
                        value={form.data.mother_name}
                        onChange={(value) => form.setData('mother_name', value)}
                        error={form.errors.mother_name}
                    />
                    <Field
                        label="Class Roll No"
                        value={form.data.class_roll_no}
                        onChange={(value) =>
                            form.setData('class_roll_no', value)
                        }
                        error={form.errors.class_roll_no}
                    />
                    <Field
                        label="Exam Roll No"
                        value={form.data.exam_roll_number}
                        onChange={(value) =>
                            form.setData('exam_roll_number', value)
                        }
                        error={form.errors.exam_roll_number}
                    />
                    <Field
                        label="Total Working Days"
                        type="number"
                        value={form.data.total_working_days}
                        onChange={(value) =>
                            form.setData('total_working_days', value)
                        }
                        error={form.errors.total_working_days}
                    />
                    <Field
                        label="Total Attendance"
                        type="number"
                        value={form.data.total_attendance}
                        onChange={(value) =>
                            form.setData('total_attendance', value)
                        }
                        error={form.errors.total_attendance}
                    />
                    <Field
                        label="Category"
                        value={form.data.category}
                        onChange={(value) => form.setData('category', value)}
                        error={form.errors.category}
                    />
                    <Field
                        label="Religion"
                        value={form.data.religion}
                        onChange={(value) => form.setData('religion', value)}
                        error={form.errors.religion}
                    />
                    <Field
                        label="Previous School"
                        value={form.data.previous_school_name}
                        onChange={(value) =>
                            form.setData('previous_school_name', value)
                        }
                        error={form.errors.previous_school_name}
                    />
                    <Field
                        label="UDISE Code"
                        value={form.data.school_udise_code}
                        onChange={(value) =>
                            form.setData('school_udise_code', value)
                        }
                        error={form.errors.school_udise_code}
                    />
                    <Field
                        label="Student Aadhaar No"
                        value={form.data.student_aadhaar_no}
                        onChange={(value) =>
                            form.setData('student_aadhaar_no', value)
                        }
                        error={form.errors.student_aadhaar_no}
                    />
                    <Field
                        label="Annual Parent Income"
                        value={form.data.annual_parent_income}
                        onChange={(value) =>
                            form.setData('annual_parent_income', value)
                        }
                        error={form.errors.annual_parent_income}
                    />
                    <Field
                        label="CWSN Status"
                        value={form.data.cwsn_status}
                        onChange={(value) => form.setData('cwsn_status', value)}
                        error={form.errors.cwsn_status}
                    />
                    <Field
                        label="BPL Status"
                        value={form.data.bpl_status}
                        onChange={(value) => form.setData('bpl_status', value)}
                        error={form.errors.bpl_status}
                    />
                    <Field
                        label="Minority Status"
                        value={form.data.minority_status}
                        onChange={(value) =>
                            form.setData('minority_status', value)
                        }
                        error={form.errors.minority_status}
                    />

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Class
                        </label>
                        <select
                            className={inputClassName}
                            value={form.data.class_id}
                            onChange={(event) =>
                                form.setData('class_id', event.target.value)
                            }
                        >
                            <option value="">Select class</option>
                            {classOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <InputError
                            className="mt-2"
                            message={form.errors.class_id}
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Status
                        </label>
                        <select
                            className={inputClassName}
                            value={form.data.is_active ? '1' : '0'}
                            onChange={(event) =>
                                form.setData(
                                    'is_active',
                                    event.target.value === '1',
                                )
                            }
                        >
                            <option value="1">Active</option>
                            <option value="0">Inactive</option>
                        </select>
                        <InputError
                            className="mt-2"
                            message={form.errors.is_active}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Permanent Address
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={3}
                            value={form.data.permanent_address}
                            onChange={(event) =>
                                form.setData(
                                    'permanent_address',
                                    event.target.value,
                                )
                            }
                        />
                        <InputError
                            className="mt-2"
                            message={form.errors.permanent_address}
                        />
                    </div>

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row md:col-span-2">
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            disabled={form.processing}
                        >
                            {method === 'patch'
                                ? 'Update student'
                                : 'Create student'}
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
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
}) {
    return (
        <div>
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

function SelectField({
    label,
    value,
    onChange,
    error,
    options,
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    options: string[];
    placeholder: string;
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
                <option value="">{placeholder}</option>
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
