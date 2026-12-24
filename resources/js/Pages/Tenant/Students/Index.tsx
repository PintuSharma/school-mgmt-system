import { Link, router, useForm } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    ChevronsUpDown,
    FileSpreadsheet,
    IdCard,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from 'lucide-react';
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
    filters,
    class_options,
    section_options,
    section_map,
    expected_headers,
}: StudentsProps) {
    const importForm = useForm<{ student_file: File | null }>({
        student_file: null,
    });
    const [search, setSearch] = React.useState(filters.search);
    const [className, setClassName] = React.useState(filters.class_name);
    const [section, setSection] = React.useState(filters.section);

    React.useEffect(() => {
        setSearch(filters.search);
        setClassName(filters.class_name);
        setSection(filters.section);
    }, [filters.class_name, filters.search, filters.section]);

    const availableSectionOptions = React.useMemo(
        () => section_map[className] ?? section_options,
        [className, section_map, section_options],
    );

    const sortedClassOptions = React.useMemo(() => {
        return [...class_options].sort((a, b) => {
            const numA = parseInt(a.value.match(/\d+/)?.[0] || '999', 10);
            const numB = parseInt(b.value.match(/\d+/)?.[0] || '999', 10);

            return numA - numB;
        });
    }, [class_options]);

    const tableRows = React.useMemo(() => {
        const startNumber = students.from ?? 1;

        return students.data.map((student, index) => ({
            ...student,
            serial_number: startNumber + index,
        }));
    }, [students.data, students.from]);

    const applyFilters = () => {
        const payload: Record<string, string> = {};

        if (className.trim()) {
            payload.class_name = className.trim();
        }

        if (section.trim()) {
            payload.section = section.trim();
        }

        if (search.trim()) {
            payload.search = search.trim();
        }

        payload.sort = filters.sort;
        payload.direction = filters.direction;

        router.get(window.location.pathname, payload, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const toggleSort = (key: SortKey) => {
        const direction =
            filters.sort === key && filters.direction === 'asc'
                ? 'desc'
                : 'asc';

        const payload: Record<string, string> = {
            sort: key,
            direction,
        };

        if (className.trim()) {
            payload.class_name = className.trim();
        }

        if (section.trim()) {
            payload.section = section.trim();
        }

        if (search.trim()) {
            payload.search = search.trim();
        }

        router.get(window.location.pathname, payload, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const sortIcon = (key: SortKey) => {
        if (filters.sort !== key) {
            return <ChevronsUpDown className="size-3.5" strokeWidth={2} />;
        }

        return filters.direction === 'asc' ? (
            <ArrowUp className="size-3.5" strokeWidth={2} />
        ) : (
            <ArrowDown className="size-3.5" strokeWidth={2} />
        );
    };

    const sortableHeader = (label: string, key: SortKey) => (
        <button
            type="button"
            onClick={() => toggleSort(key)}
            className="inline-flex items-center gap-1.5 rounded-md text-left text-[11px] font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase transition hover:text-[var(--dashboard-heading)]"
        >
            <span>{label}</span>
            {sortIcon(key)}
        </button>
    );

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
                subtitle={`${students.total} student record${students.total === 1 ? '' : 's'} found${filters.has_active_filters ? ' for the selected filter.' : ''}`}
            >
                <div className="space-y-4">
                    <form
                        className="flex flex-wrap items-end gap-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            applyFilters();
                        }}
                    >
                        <div className="relative min-w-xs flex-1">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[var(--dashboard-muted)]"
                                strokeWidth={2.25}
                            />
                            <input
                                className={`${inputClassName} w-full pr-11 pl-11`}
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search by student name, admission number, email, father name, or mother name"
                            />
                            {search ? (
                                <button
                                    type="button"
                                    className="absolute top-1/2 right-3 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--dashboard-muted)] transition hover:bg-[var(--dashboard-chip)] hover:text-[var(--dashboard-heading)]"
                                    onClick={() => {
                                        setSearch('');
                                    }}
                                >
                                    <X className="size-4" strokeWidth={2.25} />
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    className="absolute top-1/2 right-3 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--dashboard-muted)] transition hover:bg-[var(--dashboard-chip)] hover:text-[var(--dashboard-heading)]"
                                >
                                    <Search
                                        className="size-4"
                                        strokeWidth={2.25}
                                    />
                                </button>
                            )}
                        </div>

                        <div className="relative w-52">
                            <select
                                className={`${inputClassName} appearance-none pr-10`}
                                value={className}
                                onChange={(event) => {
                                    setClassName(event.target.value);
                                    setSection('');
                                }}
                            >
                                <option value="">All classes</option>
                                {sortedClassOptions.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2">
                                <svg
                                    className="size-5 text-[var(--dashboard-muted)]"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                                    />
                                </svg>
                            </div>
                        </div>

                        <div className="relative w-52">
                            <select
                                className={`${inputClassName} appearance-none pr-10`}
                                value={section}
                                onChange={(event) =>
                                    setSection(event.target.value)
                                }
                                disabled={!className}
                            >
                                <option value="">All sections</option>
                                {availableSectionOptions.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2">
                                <svg
                                    className="size-5 text-[var(--dashboard-muted)]"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                                    />
                                </svg>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold whitespace-nowrap text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]/90 active:scale-95 disabled:opacity-40"
                            onClick={() => {
                                setSearch('');
                                setClassName('');
                                setSection('');
                                router.get(
                                    window.location.pathname,
                                    {},
                                    {
                                        preserveState: true,
                                        preserveScroll: true,
                                        replace: true,
                                    },
                                );
                            }}
                            disabled={!search && !className && !section}
                        >
                            Reset
                        </button>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-6 py-3 text-sm font-semibold whitespace-nowrap text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 hover:shadow-xl active:scale-95"
                        >
                            Filter
                        </button>
                    </form>

                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-4 text-sm text-[var(--dashboard-muted)]">
                        Use the search box or class/section filters to refine
                        the list, or clear filters to show all students.
                    </div>

                    <DataTable
                        columns={[
                            {
                                label: 'S.No.',
                                key: 'serial_number',
                                render: (
                                    student: Student & {
                                        serial_number: number;
                                    },
                                ) => student.serial_number,
                            },
                            {
                                label: 'Student',
                                header: sortableHeader('Student', 'name'),
                                key: 'name',
                            },
                            {
                                label: 'Email',
                                header: sortableHeader('Email', 'email'),
                                key: 'email',
                            },
                            {
                                label: 'Class',
                                header: sortableHeader('Class', 'class_name'),
                                key: 'class_name',
                                render: (student: Student) =>
                                    [student.class_name, student.section]
                                        .filter(Boolean)
                                        .join(' - ') || 'Unassigned',
                            },
                            {
                                label: 'Adm No',
                                header: sortableHeader(
                                    'Adm No',
                                    'admission_number',
                                ),
                                key: 'admission_number',
                                render: (student: Student) =>
                                    student.admission_number || 'NA',
                            },
                            {
                                label: 'Gender',
                                header: sortableHeader('Gender', 'gender'),
                                key: 'gender',
                                render: (student: Student) =>
                                    student.gender || 'NA',
                            },
                            {
                                label: 'DOB',
                                header: sortableHeader('DOB', 'date_of_birth'),
                                key: 'date_of_birth',
                            },
                            {
                                label: 'Status',
                                header: sortableHeader('Status', 'is_active'),
                                key: 'is_active',
                                render: (student: Student) =>
                                    student.is_active ? 'Active' : 'Inactive',
                            },
                            {
                                label: 'Action',
                                key: 'edit_url',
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

                    {students.last_page > 1 ? (
                        <div className="flex flex-col gap-3 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-[var(--dashboard-muted)]">
                                Showing {students.from ?? 0} to{' '}
                                {students.to ?? 0} of {students.total} students
                            </p>

                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href={students.prev_page_url || '#'}
                                    preserveScroll
                                    className={`inline-flex items-center justify-center rounded-[12px] px-4 py-2 text-sm font-semibold no-underline ${
                                        students.prev_page_url
                                            ? 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]'
                                            : 'pointer-events-none cursor-not-allowed border border-[var(--dashboard-line)]/60 bg-[var(--dashboard-chip)]/40 text-[var(--dashboard-muted)]'
                                    }`}
                                >
                                    Previous
                                </Link>

                                <div className="rounded-[12px] border border-[var(--dashboard-line)] bg-white/70 px-4 py-2 text-center text-sm font-semibold text-[var(--dashboard-heading)] dark:bg-white/5">
                                    Page {students.current_page} of{' '}
                                    {students.last_page}
                                </div>

                                <Link
                                    href={students.next_page_url || '#'}
                                    preserveScroll
                                    className={`inline-flex items-center justify-center rounded-[12px] px-4 py-2 text-sm font-semibold no-underline ${
                                        students.next_page_url
                                            ? 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]'
                                            : 'pointer-events-none cursor-not-allowed border border-[var(--dashboard-line)]/60 bg-[var(--dashboard-chip)]/40 text-[var(--dashboard-muted)]'
                                    }`}
                                >
                                    Next
                                </Link>
                            </div>
                        </div>
                    ) : null}
                </div>
            </DashboardSection>
        </div>
    );
}

StudentIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Students">{page}</TenantLayout>
);
