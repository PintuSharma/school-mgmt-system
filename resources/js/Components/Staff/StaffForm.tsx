import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type StaffFormValues = {
    name: string;
    existing_photo_url: string | null;
    photo: File | null;
    employee_id: string;
    father_name: string;
    gender: string;
    dob: string;
    post: string;
    subject: string;
    date_of_joining: string;
    address: string;
    aadhar_no: string;
    pan_no: string;
    mobile_no: string;
    blood_group: string;
    email: string;
    password: string;
    password_confirmation: string;
};

type Props = {
    title: string;
    description: string;
    staff: StaffFormValues;
    submitUrl: string;
    indexUrl: string;
    method?: 'post' | 'patch';
    posts: string[];
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function StaffForm({
    title,
    description,
    staff,
    submitUrl,
    indexUrl,
    method = 'post',
    posts,
}: Props) {
    const form = useForm(staff);
    const photoInputRef = React.useRef<HTMLInputElement | null>(null);
    const [photoPreviewUrl, setPhotoPreviewUrl] = React.useState<string | null>(
        staff.existing_photo_url,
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

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Staff Module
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
                    Back to staff
                </Link>
            </div>

            <FormCard
                title="Staff details"
                description="Maintain profile details and, when needed, create a tenant login account using the same users table that powers school authentication."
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
                        label="Name"
                        value={form.data.name}
                        onChange={(value) => form.setData('name', value)}
                        error={form.errors.name}
                        className="md:col-span-2"
                    />

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Staff Photo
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
                                        alt="Staff"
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
                    <Field
                        label="Employee ID"
                        value={form.data.employee_id}
                        onChange={(value) => form.setData('employee_id', value)}
                        error={form.errors.employee_id}
                    />
                    <Field
                        label="Father Name"
                        value={form.data.father_name}
                        onChange={(value) => form.setData('father_name', value)}
                        error={form.errors.father_name}
                    />

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Gender
                        </label>
                        <select
                            className={inputClassName}
                            value={form.data.gender}
                            onChange={(event) =>
                                form.setData('gender', event.target.value)
                            }
                        >
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                        <InputError
                            className="mt-2"
                            message={form.errors.gender}
                        />
                    </div>

                    <Field
                        label="Date of Birth"
                        type="date"
                        value={form.data.dob}
                        onChange={(value) => form.setData('dob', value)}
                        error={form.errors.dob}
                    />
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Post
                        </label>
                        <select
                            className={inputClassName}
                            value={form.data.post}
                            onChange={(event) => form.setData('post', event.target.value)}
                        >
                            <option value="">Select post</option>
                            {posts.map((post) => (
                                <option key={post} value={post}>{post}</option>
                            ))}
                        </select>
                        <InputError className="mt-2" message={form.errors.post} />
                    </div>
                    <Field
                        label="Subject"
                        value={form.data.subject}
                        onChange={(value) => form.setData('subject', value)}
                        error={form.errors.subject}
                    />
                    <Field
                        label="Date of Joining"
                        type="date"
                        value={form.data.date_of_joining}
                        onChange={(value) =>
                            form.setData('date_of_joining', value)
                        }
                        error={form.errors.date_of_joining}
                    />
                    <Field
                        label="Mobile No"
                        value={form.data.mobile_no}
                        onChange={(value) => form.setData('mobile_no', value)}
                        error={form.errors.mobile_no}
                    />
                    <Field
                        label="Blood Group"
                        value={form.data.blood_group}
                        onChange={(value) => form.setData('blood_group', value)}
                        error={form.errors.blood_group}
                    />
                    <Field
                        label="Aadhar No"
                        value={form.data.aadhar_no}
                        onChange={(value) => form.setData('aadhar_no', value)}
                        error={form.errors.aadhar_no}
                    />
                    <Field
                        label="PAN No"
                        value={form.data.pan_no}
                        onChange={(value) => form.setData('pan_no', value)}
                        error={form.errors.pan_no}
                    />

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Address
                        </label>
                        <textarea
                            className={inputClassName}
                            rows={3}
                            value={form.data.address}
                            onChange={(event) =>
                                form.setData('address', event.target.value)
                            }
                        />
                        <InputError
                            className="mt-2"
                            message={form.errors.address}
                        />
                    </div>

                    <div className="mt-2 rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 p-4 md:col-span-2">
                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                            Login credentials
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                            If you enter an email and password, a linked tenant
                            user account will be created for this staff member.
                            On edit, leave the password blank to keep the
                            current password.
                        </p>
                    </div>

                    <Field
                        label="Login Email"
                        type="email"
                        value={form.data.email}
                        onChange={(value) => form.setData('email', value)}
                        error={form.errors.email}
                    />
                    <Field
                        label="Password"
                        type="password"
                        value={form.data.password}
                        onChange={(value) => form.setData('password', value)}
                        error={form.errors.password}
                    />
                    <Field
                        label="Confirm Password"
                        type="password"
                        value={form.data.password_confirmation}
                        onChange={(value) =>
                            form.setData('password_confirmation', value)
                        }
                        error={form.errors.password_confirmation}
                    />

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center md:col-span-2">
                        <button
                            type="submit"
                            style={{ borderRadius: '9999px' }}
                            className="inline-flex items-center justify-center rounded-full bg-[var(--dashboard-button)] px-5 py-2.5 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-sm transition hover:opacity-95 disabled:opacity-60"
                            disabled={form.processing}
                        >
                            {method === 'patch'
                                ? 'Update staff'
                                : 'Create staff'}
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

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
