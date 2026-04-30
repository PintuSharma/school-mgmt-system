import { DashboardSection } from '@/Components/DashboardPrimitives';
import { router } from '@inertiajs/react';
import React from 'react';

type FilterOption = {
    value: string;
    label: string;
};

type StatusOption = {
    value: number;
    label: string;
};

type StudentRow = {
    id: number;
    name: string;
    admission_number: string | null;
    class_name: string | null;
    section: string | null;
    class_roll_no: string | null;
    father_name: string | null;
    udise_progression_status: number | null;
    udise_marks_percentage: number | null;
    udise_days_attended: number | null;
    udise_schooling_status: number | null;
    update_url: string;
};

type SaveState = {
    tone: 'idle' | 'saving' | 'saved' | 'error';
    message: string;
};

type Props = {
    mode: 'tenant' | 'admin';
    title: string;
    subtitle: string;
    filters: {
        school_id?: string;
        class_name: string;
        section: string;
        has_active_filters: boolean;
    };
    school_options: FilterOption[];
    class_options: FilterOption[];
    section_options: FilterOption[];
    section_map: Record<string, FilterOption[]>;
    students: StudentRow[];
    options: {
        progression_statuses: StatusOption[];
        schooling_statuses: StatusOption[];
    };
    index_url: string;
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

export default function UdiseIndexPage({
    mode,
    title,
    subtitle,
    filters,
    school_options,
    class_options,
    section_options,
    section_map,
    students,
    options,
    index_url,
}: Props) {
    const [schoolId, setSchoolId] = React.useState(filters.school_id ?? '');
    const [className, setClassName] = React.useState(filters.class_name);
    const [section, setSection] = React.useState(filters.section);
    const [rows, setRows] = React.useState<StudentRow[]>(students);
    const [saveStates, setSaveStates] = React.useState<Record<number, SaveState>>({});
    const rowTimers = React.useRef<Record<number, number>>({});
    const rowSaveClearTimers = React.useRef<Record<number, number>>({});
    const rowsRef = React.useRef<StudentRow[]>(students);

    React.useEffect(() => {
        setSchoolId(filters.school_id ?? '');
        setClassName(filters.class_name);
        setSection(filters.section);
        setRows(students);
    }, [filters.class_name, filters.school_id, filters.section, students]);

    React.useEffect(() => {
        rowsRef.current = rows;
    }, [rows]);

    React.useEffect(() => {
        return () => {
            Object.values(rowTimers.current).forEach((timer) => window.clearTimeout(timer));
            Object.values(rowSaveClearTimers.current).forEach((timer) => window.clearTimeout(timer));
        };
    }, []);

    const availableSectionOptions = className ? (section_map[className] ?? []) : section_options;
    const schoolSelected = mode === 'tenant' || schoolId !== '';

    const applyFilters = () => {
        const query: Record<string, string> = {};

        if (mode === 'admin' && schoolId) {
            query.school_id = schoolId;
        }

        if (className.trim()) {
            query.class_name = className.trim();
        }

        if (section.trim()) {
            query.section = section.trim();
        }

        router.get(index_url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        setSchoolId('');
        setClassName('');
        setSection('');

        router.get(index_url, {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const updateRow = (studentId: number, field: keyof StudentRow, value: number | null) => {
        setRows((currentRows) =>
            currentRows.map((row) =>
                row.id === studentId
                    ? {
                          ...row,
                          [field]: value,
                      }
                    : row,
            ),
        );
    };

    const queueSave = (studentId: number, delay: number) => {
        if (rowTimers.current[studentId]) {
            window.clearTimeout(rowTimers.current[studentId]);
        }

        rowTimers.current[studentId] = window.setTimeout(() => {
            void saveStudent(studentId);
        }, delay);
    };

    const saveStudent = async (studentId: number) => {
        const row = rowsRef.current.find((candidate) => candidate.id === studentId);

        if (!row) {
            return;
        }

        if (rowSaveClearTimers.current[studentId]) {
            window.clearTimeout(rowSaveClearTimers.current[studentId]);
        }

        setSaveStates((current) => ({
            ...current,
            [studentId]: {
                tone: 'saving',
                message: 'Saving...',
            },
        }));

        try {
            const csrf =
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content') ?? '';

            const formData = new FormData();
            formData.append('_token', csrf);
            formData.append('_method', 'PATCH');

            if (row.udise_progression_status !== null) {
                formData.append(
                    'udise_progression_status',
                    String(row.udise_progression_status),
                );
            }

            if (row.udise_marks_percentage !== null) {
                formData.append(
                    'udise_marks_percentage',
                    String(row.udise_marks_percentage),
                );
            }

            if (row.udise_days_attended !== null) {
                formData.append(
                    'udise_days_attended',
                    String(row.udise_days_attended),
                );
            }

            if (row.udise_schooling_status !== null) {
                formData.append(
                    'udise_schooling_status',
                    String(row.udise_schooling_status),
                );
            }

            const response = await fetch(row.update_url, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrf,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: formData,
            });

            if (!response.ok) {
                const payload = (await response.json().catch(() => null)) as
                    | { message?: string }
                    | null;

                throw new Error(payload?.message || 'Unable to save this student row.');
            }

            setSaveStates((current) => ({
                ...current,
                [studentId]: {
                    tone: 'saved',
                    message: 'Saved',
                },
            }));

            rowSaveClearTimers.current[studentId] = window.setTimeout(() => {
                setSaveStates((current) => ({
                    ...current,
                    [studentId]: {
                        tone: 'idle',
                        message: '',
                    },
                }));
            }, 1800);
        } catch (error) {
            setSaveStates((current) => ({
                ...current,
                [studentId]: {
                    tone: 'error',
                    message:
                        error instanceof Error
                            ? error.message
                            : 'Unable to save this student row.',
                },
            }));
        }
    };

    const statusClassName = (state?: SaveState) => {
        if (!state || state.tone === 'idle') {
            return 'text-[var(--dashboard-muted)]';
        }

        if (state.tone === 'saving') {
            return 'text-amber-600';
        }

        if (state.tone === 'saved') {
            return 'text-emerald-600';
        }

        return 'text-rose-600';
    };

    return (
        <div className="space-y-6">
            <DashboardSection title={title} subtitle={subtitle}>
                <div className="space-y-4">
                    <form
                        className="flex flex-wrap items-end gap-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            applyFilters();
                        }}
                    >
                        {mode === 'admin' ? (
                            <div className="min-w-[16rem] flex-1">
                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                    School
                                </label>
                                <select
                                    className={`${inputClassName} appearance-none`}
                                    value={schoolId}
                                    onChange={(event) => {
                                        const nextSchoolId = event.target.value;
                                        setSchoolId(nextSchoolId);
                                        setClassName('');
                                        setSection('');
                                        router.get(
                                            index_url,
                                            nextSchoolId ? { school_id: nextSchoolId } : {},
                                            {
                                                preserveState: true,
                                                preserveScroll: true,
                                                replace: true,
                                            },
                                        );
                                    }}
                                >
                                    <option value="">Select school</option>
                                    {school_options.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ) : null}

                        <div className="w-52">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Class
                            </label>
                            <select
                                className={`${inputClassName} appearance-none`}
                                value={className}
                                onChange={(event) => {
                                    setClassName(event.target.value);
                                    setSection('');
                                }}
                                disabled={!schoolSelected}
                            >
                                <option value="">All classes</option>
                                {class_options.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="w-52">
                            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Section
                            </label>
                            <select
                                className={`${inputClassName} appearance-none`}
                                value={section}
                                onChange={(event) => setSection(event.target.value)}
                                disabled={!schoolSelected || !className}
                            >
                                <option value="">All sections</option>
                                {availableSectionOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-6 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95"
                        >
                            Filter
                        </button>

                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]/90"
                            onClick={resetFilters}
                            disabled={!filters.has_active_filters && (mode === 'tenant' || !filters.school_id)}
                        >
                            Reset
                        </button>
                    </form>

                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-4 text-sm text-[var(--dashboard-muted)]">
                        Every change saves automatically. Keep the selected filters in the URL so refreshing the page shows the same student list again.
                    </div>
                </div>
            </DashboardSection>

            <DashboardSection
                title="Student UDISE Entries"
                subtitle={`${rows.length} student record${rows.length === 1 ? '' : 's'} in the current list.`}
            >
                {!schoolSelected && mode === 'admin' ? (
                    <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-10 text-center text-sm text-[var(--dashboard-muted)]">
                        Select a school to load its class, section, and student list.
                    </div>
                ) : rows.length === 0 ? (
                    <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-10 text-center text-sm text-[var(--dashboard-muted)]">
                        No students were found for the selected filters.
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-[20px] border border-[var(--dashboard-line)]">
                        <table className="min-w-full divide-y divide-[var(--dashboard-line)] bg-white/90 text-sm dark:bg-white/5">
                            <thead className="bg-[var(--dashboard-chip)]/70">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold text-[var(--dashboard-heading)]">
                                        Student
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-[var(--dashboard-heading)]">
                                        Progression Status
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-[var(--dashboard-heading)]">
                                        Marks in Percentage (%)
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-[var(--dashboard-heading)]">
                                        No. of Days School attended
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-[var(--dashboard-heading)]">
                                        Schooling Status (2026-27)
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-[var(--dashboard-heading)]">
                                        Auto Save
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--dashboard-line)]">
                                {rows.map((student) => (
                                    <tr key={student.id}>
                                        <td className="px-4 py-4 align-top">
                                            <div className="font-semibold text-[var(--dashboard-heading)]">
                                                {student.name}
                                            </div>
                                            <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                Adm No: {student.admission_number || 'NA'}
                                            </div>
                                            <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                Class: {[student.class_name, student.section].filter(Boolean).join(' - ') || 'Unassigned'}
                                            </div>
                                            <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                Roll No: {student.class_roll_no || 'NA'}
                                            </div>
                                            <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                Father: {student.father_name || 'NA'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 align-top">
                                            <select
                                                className={`${inputClassName} min-w-[16rem]`}
                                                value={student.udise_progression_status ?? ''}
                                                onChange={(event) => {
                                                    const value = event.target.value === '' ? null : Number(event.target.value);
                                                    updateRow(student.id, 'udise_progression_status', value);
                                                    queueSave(student.id, 150);
                                                }}
                                            >
                                                <option value="">Select</option>
                                                {options.progression_statuses.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-4 py-4 align-top">
                                            <input
                                                className={`${inputClassName} w-28`}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={3}
                                                value={student.udise_marks_percentage ?? ''}
                                                onChange={(event) => {
                                                    const sanitized = event.target.value.replace(/\D/g, '').slice(0, 3);
                                                    updateRow(
                                                        student.id,
                                                        'udise_marks_percentage',
                                                        sanitized === '' ? null : Number(sanitized),
                                                    );
                                                    queueSave(student.id, 650);
                                                }}
                                            />
                                        </td>
                                        <td className="px-4 py-4 align-top">
                                            <input
                                                className={`${inputClassName} w-28`}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={3}
                                                value={student.udise_days_attended ?? ''}
                                                onChange={(event) => {
                                                    const sanitized = event.target.value.replace(/\D/g, '').slice(0, 3);
                                                    updateRow(
                                                        student.id,
                                                        'udise_days_attended',
                                                        sanitized === '' ? null : Number(sanitized),
                                                    );
                                                    queueSave(student.id, 650);
                                                }}
                                            />
                                        </td>
                                        <td className="px-4 py-4 align-top">
                                            <select
                                                className={`${inputClassName} min-w-[16rem]`}
                                                value={student.udise_schooling_status ?? ''}
                                                onChange={(event) => {
                                                    const value = event.target.value === '' ? null : Number(event.target.value);
                                                    updateRow(student.id, 'udise_schooling_status', value);
                                                    queueSave(student.id, 150);
                                                }}
                                            >
                                                <option value="">Select</option>
                                                {options.schooling_statuses.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-4 py-4 align-top">
                                            <div className={`text-sm font-medium ${statusClassName(saveStates[student.id])}`}>
                                                {saveStates[student.id]?.message || 'Idle'}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </DashboardSection>
        </div>
    );
}
