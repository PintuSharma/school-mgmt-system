import { Link, router, useForm } from '@inertiajs/react';
import { FileSpreadsheet, IdCard, Pencil, Plus, Trash2 } from 'lucide-react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import InputError from '@/components/input-error';
import { Spinner as CircleLoader } from '@/components/ui/spinner';
import TenantLayout from '@/Layouts/TenantLayout';

type Student = {
    id: number;
    name: string;
    admission_number: string | null;
    email: string;
    gender: string | null;
    date_of_birth: string | null;
    is_active: boolean;
    class_name: string | null;
    section: string | null;
    edit_url: string;
    delete_url: string;
};

type FilterOption = {
    value: string;
    label: string;
};

type SortKey =
    | 'name'
    | 'email'
    | 'class_name'
    | 'admission_number'
    | 'gender'
    | 'date_of_birth'
    | 'is_active';

type SortDirection = 'asc' | 'desc';

type StudentsProps = {
    students: {
        data: Student[];
        total: number;
        from: number | null;
        to: number | null;
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    routes: {
        import: string | null;
        create: string | null;
        id_cards?: string | null;
    };
    can_manage: boolean;
    filters: {
        search: string;
        class_name: string;
        section: string;
        sort: SortKey;
        direction: SortDirection;
        has_active_filters: boolean;
    };
    class_options: FilterOption[];
    section_options: FilterOption[];
    section_map: Record<string, FilterOption[]>;
    expected_headers: string[];
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function StudentIndex({
    students,
    routes,
    can_manage,
    expected_headers,
}: StudentsProps) {
    const importForm = useForm<{ student_file: File | null }>({
        student_file: null,
    });

    const tableRows = React.useMemo(() => {
        const startNumber = students.from ?? 1;

        return students.data.map((student, index) => ({
            ...student,
            serial_number: startNumber + index,
        }));
    }, [students.data, students.from]);

    return (
        <div className="space-y-6">
            {can_manage && routes.create ? (
                <div className="flex justify-end">
                    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                        {routes.id_cards ? (
                            <Link
                                href={routes.id_cards}
                                className="inline-flex w-full items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline sm:w-auto"
                            >
                                <IdCard className="mr-2 size-4" />
                                Generate ID cards
                            </Link>
                        ) : null}
                        <Link
                            href={routes.create}
                            className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg sm:w-auto"
                        >
                            <Plus className="mr-2 size-4" />
                            Create student
                        </Link>
                    </div>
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
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Student spreadsheet
                            </label>
                            <input
                                className={inputClassName}
                                type="file"
                                accept=".xlsx,.csv,text/csv"
                                disabled={importForm.processing}
                                onChange={(event) =>
                                    importForm.setData(
                                        'student_file',
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                            />
                            <InputError
                                className="mt-2"
                                message={importForm.errors.student_file}
                            />
                        </div>

                        <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-4 text-sm text-[var(--dashboard-muted)]">
                            <div className="flex items-center gap-2 font-semibold text-[var(--dashboard-heading)]">
                                <FileSpreadsheet className="size-4" />
                                Expected headers
                            </div>
                            <p className="mt-2 leading-6">
                                {expected_headers.join(', ')}
                            </p>
                        </div>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-2 rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            disabled={importForm.processing}
                        >
                            {importForm.processing ? (
                                <CircleLoader className="size-4" />
                            ) : null}
                            {importForm.processing
                                ? 'Importing spreadsheet...'
                                : 'Import spreadsheet'}
                        </button>
                    </form>
                </DashboardSection>
            ) : null}

            <DashboardSection
                title="Student Records"
                subtitle={`${students.total} student record${students.total === 1 ? '' : 's'} currently available for this school.`}
            >
                <div className="space-y-4">
                    <DataTable
                        ajaxUrl={window.location.pathname}
                        defaultPageLength={25}
                        columns={[
                            {
                                label: 'S.No.',
                                key: 'serial_number',
                                orderable: false,
                                searchable: false,
                                render: (
                                    student: Student & {
                                        serial_number: number;
                                    },
                                ) => student.serial_number,
                            },
                            {
                                label: 'Student',
                                key: 'name',
                            },
                            {
                                label: 'Email',
                                key: 'email',
                                name: 'students.email',
                            },
                            {
                                label: 'Class',
                                key: 'class_name',
                                render: (student: Student) =>
                                    [student.class_name, student.section]
                                        .filter(Boolean)
                                        .join(' - ') || 'Unassigned',
                            },
                            {
                                label: 'Adm No',
                                key: 'admission_number',
                                name: 'students.admission_number',
                                render: (student: Student) =>
                                    student.admission_number || 'NA',
                            },
                            {
                                label: 'Gender',
                                key: 'gender',
                                name: 'students.gender',
                                filterType: 'select',
                                filterOptions: ['Male', 'Female', 'Other'],
                                render: (student: Student) =>
                                    student.gender || 'NA',
                            },
                            {
                                label: 'DOB',
                                key: 'date_of_birth',
                                name: 'students.date_of_birth',
                            },
                            {
                                label: 'Status',
                                key: 'is_active',
                                filterType: 'select',
                                filterOptions: ['Active', 'Inactive'],
                                render: (student: Student) =>
                                    student.is_active ? 'Active' : 'Inactive',
                            },
                            {
                                label: 'Action',
                                key: 'edit_url',
                                orderable: false,
                                searchable: false,
                                render: (student: Student) => (
                                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                                        <Link
                                            href={student.edit_url}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2.5 py-1.5 text-xs font-semibold text-[var(--dashboard-heading)] no-underline transition hover:bg-[var(--dashboard-card)]"
                                        >
                                            <Pencil className="size-3.5" />
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400"
                                            onClick={() => {
                                                if (
                                                    window.confirm(
                                                        `Delete ${student.name}? This will soft delete the student and disable their portal login.`,
                                                    )
                                                ) {
                                                    router.delete(
                                                        student.delete_url,
                                                        {
                                                            preserveScroll: true,
                                                        },
                                                    );
                                                }
                                            }}
                                        >
                                            <Trash2 className="size-3.5" />
                                            Delete
                                        </button>
                                    </div>
                                ),
                            },
                        ]}
                        rows={tableRows}
                    />
                </div>
            </DashboardSection>
        </div>
    );
}

StudentIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Students">{page}</TenantLayout>
);
