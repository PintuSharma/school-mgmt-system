import DataTable from '@/Components/DataTable';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, useForm } from '@inertiajs/react';
import { FileSpreadsheet, Plus } from 'lucide-react';
import React from 'react';

type Student = {
    id: number;
    name: string;
    email: string;
    date_of_birth: string | null;
    is_active: boolean;
    class_name: string | null;
    section: string | null;
};

type StudentsProps = {
    students: {
        data: Student[];
        total: number;
    };
    routes: {
        import: string | null;
        create: string | null;
    };
    can_manage: boolean;
    expected_headers: string[];
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function StudentIndex({ students, routes, can_manage, expected_headers }: StudentsProps) {
    const importForm = useForm<{ student_file: File | null }>({
        student_file: null,
    });

    return (
        <div className="space-y-6">
            {can_manage && routes.create ? (
                <div className="flex justify-end">
                    <Link
                        href={routes.create}
                        className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                    >
                        <Plus className="mr-2 size-4" />
                        Create student
                    </Link>
                </div>
            ) : null}

            {can_manage && routes.import ? (
                <DashboardSection
                    title="Student Directory"
                    subtitle="Import student Excel sheets, map class and section automatically, and review the student list stored for this school tenant."
                >
                    <form
                        className="space-y-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            importForm.post(routes.import!, {
                                forceFormData: true,
                                onSuccess: () => importForm.reset(),
                            });
                        }}
                    >
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">Student spreadsheet</label>
                            <input className={inputClassName} type="file" accept=".xlsx,.csv,text/csv" onChange={(event) => importForm.setData('student_file', event.target.files?.[0] ?? null)} />
                            <InputError className="mt-2" message={importForm.errors.student_file} />
                        </div>

                        <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-4 text-sm text-[var(--dashboard-muted)]">
                            <div className="flex items-center gap-2 font-semibold text-[var(--dashboard-heading)]">
                                <FileSpreadsheet className="size-4" />
                                Expected headers
                            </div>
                            <p className="mt-2 leading-6">{expected_headers.join(', ')}</p>
                        </div>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            disabled={importForm.processing}
                        >
                            Import spreadsheet
                        </button>
                    </form>
                </DashboardSection>
            ) : null}

            <DashboardSection
                title="Student Records"
                subtitle={`${students.total} student record${students.total === 1 ? '' : 's'} currently available for this school.`}
            >
                <DataTable
                    columns={[
                        { label: 'Student', key: 'name' },
                        { label: 'Email', key: 'email' },
                        {
                            label: 'Class',
                            key: 'class_name',
                            render: (student: Student) => [student.class_name, student.section].filter(Boolean).join(' - ') || 'Unassigned',
                        },
                        { label: 'DOB', key: 'date_of_birth' },
                        {
                            label: 'Status',
                            key: 'is_active',
                            render: (student: Student) => (student.is_active ? 'Active' : 'Inactive'),
                        },
                    ]}
                    rows={students.data}
                />
            </DashboardSection>
        </div>
    );
}

StudentIndex.layout = (page: React.ReactNode) => <TenantLayout title="Students">{page}</TenantLayout>;
