import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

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
    contact_number: string;
    student_nic_code: string;
    apaar_id: string;
    existing_photo_url: string | null;
    photo: File | null;
    late_status: string;
    class_roll_no: string;
    exam_roll_number: string;
    academic_stream: string;
    subject_pattern: string;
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
    portal_access_enabled: boolean;
    portal_password: string;
    portal_password_confirmation: string;
    portal_email: string;
};

type ClassOption = {
    value: number;
    label: string;
    name: string;
    section: string;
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
    const photoInputRef = React.useRef<HTMLInputElement | null>(null);
    const selectedClassOption = React.useMemo(
        () =>
            classOptions.find(
                (option) => String(option.value) === form.data.class_id,
            ) ?? null,
        [classOptions, form.data.class_id],
    );
    const [selectedClassName, setSelectedClassName] = React.useState(
        selectedClassOption?.name ?? '',
    );
    const [selectedSection, setSelectedSection] = React.useState(
        selectedClassOption?.section ?? '',
    );
    const [photoPreviewUrl, setPhotoPreviewUrl] = React.useState<string | null>(
        student.existing_photo_url,
    );
    const availableSections = React.useMemo(
        () =>
            classOptions.filter(
                (option) => option.name === selectedClassName,
            ),
        [classOptions, selectedClassName],
    );
    const classNames = React.useMemo(
        () =>
            Array.from(new Set(classOptions.map((option) => option.name))).filter(
                Boolean,
            ),
        [classOptions],
    );

    React.useEffect(() => {
        if (!form.data.photo) {
            setPhotoPreviewUrl(form.data.existing_photo_url);

            return;
        }

        const objectUrl = URL.createObjectURL(form.data.photo);
        setPhotoPreviewUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [form.data.photo, form.data.existing_photo_url]);

    React.useEffect(() => {
        setSelectedClassName(selectedClassOption?.name ?? '');
        setSelectedSection(selectedClassOption?.section ?? '');
    }, [selectedClassOption]);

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
                    style={{ borderRadius: '9999px' }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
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
                            form.transform((data) => ({
                                ...data,
                                _method: 'patch',
                            }));
                            form.post(submitUrl, {
                                forceFormData: true,
                            });

                            return;
                        }

                        form.post(submitUrl, {
                            forceFormData: true,
                        });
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
                        label="Portal Login Email"
                        type="email"
                        value={form.data.portal_email}
                        onChange={(value) => form.setData('portal_email', value)}
                        error={form.errors.portal_email}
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
                        label="Contact Number"
                        value={form.data.contact_number}
                        onChange={(value) =>
                            form.setData('contact_number', value)
                        }
                        error={form.errors.contact_number}
                    />
                    <Field
                        label="Student NIC Code"
                        value={form.data.student_nic_code}
                        onChange={(value) =>
                            form.setData('student_nic_code', value)
                        }
                        error={form.errors.student_nic_code}
                    />
                    <Field
                        label="APAAR ID"
                        value={form.data.apaar_id}
                        onChange={(value) => form.setData('apaar_id', value)}
                        error={form.errors.apaar_id}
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
                    <SelectField
                        label="Academic Stream"
                        value={form.data.academic_stream}
                        onChange={(value) =>
                            form.setData('academic_stream', value)
                        }
                        error={form.errors.academic_stream}
                        options={['all', 'arts', 'commerce', 'science']}
                        placeholder="Select stream"
                    />
                    <Field
                        label="Subject Pattern"
                        value={form.data.subject_pattern}
                        onChange={(value) =>
                            form.setData('subject_pattern', value)
                        }
                        error={form.errors.subject_pattern}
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
                            value={selectedClassName}
                            onChange={(event) => {
                                setSelectedClassName(event.target.value);
                                setSelectedSection('');
                                form.setData('class_id', '');
                            }}
                        >
                            <option value="">Select class</option>
                            {classNames.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Section
                        </label>
                        <select
                            className={inputClassName}
                            value={selectedSection}
                            onChange={(event) => {
                                const nextSection = event.target.value;
                                setSelectedSection(nextSection);
                                const matchedClass = classOptions.find(
                                    (option) =>
                                        option.name === selectedClassName &&
                                        option.section === nextSection,
                                );
                                form.setData(
                                    'class_id',
                                    matchedClass
                                        ? String(matchedClass.value)
                                        : '',
                                );
                            }}
                            disabled={!selectedClassName}
                        >
                            <option value="">Select section</option>
                            {availableSections.map((option) => (
                                <option
                                    key={`${option.name}-${option.section}-${option.value}`}
                                    value={option.section}
                                >
                                    {option.section}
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

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Student Portal Access
                        </label>
                        <select
                            className={inputClassName}
                            value={form.data.portal_access_enabled ? '1' : '0'}
                            onChange={(event) =>
                                form.setData(
                                    'portal_access_enabled',
                                    event.target.value === '1',
                                )
                            }
                        >
                            <option value="1">Enabled</option>
                            <option value="0">Disabled</option>
                        </select>
                        <InputError
                            className="mt-2"
                            message={form.errors.portal_access_enabled}
                        />
                    </div>

                    <Field
                        label={
                            method === 'patch'
                                ? 'New Portal Password'
                                : 'Portal Password'
                        }
                        type="password"
                        value={form.data.portal_password}
                        onChange={(value) =>
                            form.setData('portal_password', value)
                        }
                        error={form.errors.portal_password}
                    />
                    <Field
                        label="Confirm Portal Password"
                        type="password"
                        value={form.data.portal_password_confirmation}
                        onChange={(value) =>
                            form.setData('portal_password_confirmation', value)
                        }
                        error={form.errors.portal_password_confirmation}
                    />

                    <div className="md:col-span-2">
                        <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-3 text-sm text-[var(--dashboard-muted)]">
                            Students use the normal tenant login page with the
                            portal email and password from this form.
                        </div>
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Student Photo
                        </label>
                        <input
                            ref={photoInputRef}
                            className="hidden"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            onChange={(event) =>
                                form.setData(
                                    'photo',
                                    event.target.files?.[0] ?? null,
                                )
                            }
                        />
                        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <button
                                type="button"
                                className="flex h-28 w-24 items-center justify-center overflow-hidden rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 text-xs font-semibold text-[var(--dashboard-muted)]"
                                onClick={() => photoInputRef.current?.click()}
                            >
                                {photoPreviewUrl ? (
                                    <img
                                        src={photoPreviewUrl}
                                        alt="Student"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <span className="px-3 text-center">
                                        Click to upload photo
                                    </span>
                                )}
                            </button>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                                    onClick={() =>
                                        photoInputRef.current?.click()
                                    }
                                >
                                    {photoPreviewUrl
                                        ? 'Change photo'
                                        : 'Upload photo'}
                                </button>
                                {photoPreviewUrl ? (
                                    <button
                                        type="button"
                                        className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)]"
                                        onClick={() => {
                                            form.setData(
                                                'existing_photo_url',
                                                null,
                                            );
                                            form.setData('photo', null);
                                            setPhotoPreviewUrl(null);

                                            if (photoInputRef.current) {
                                                photoInputRef.current.value =
                                                    '';
                                            }
                                        }}
                                    >
                                        Remove photo
                                    </button>
                                ) : null}
                            </div>
                        </div>
                        <InputError
                            className="mt-2"
                            message={form.errors.photo}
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

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center md:col-span-2">
                        <button
                            type="submit"
                            style={{ borderRadius: '9999px' }}
                            className="inline-flex items-center justify-center rounded-full bg-[var(--dashboard-button)] px-5 py-2.5 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-sm transition hover:opacity-95 disabled:opacity-60"
                            disabled={form.processing}
                        >
                            {method === 'patch'
                                ? 'Update student'
                                : 'Create student'}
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
