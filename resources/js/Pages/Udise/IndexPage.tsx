import { router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Download, FileUp } from 'lucide-react';
import React from 'react';

import { DashboardSection } from '@/Components/DashboardPrimitives';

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
    mother_name: string | null;
    date_of_birth: string | null;
    category: string | null;
    contact_number: string | null;
    udise_progression_status: number | null;
    udise_marks_percentage: number | null;
    udise_days_attended: number | null;
    udise_schooling_status: number | null;
    update_url: string;
};

type UdiseField =
    | 'udise_progression_status'
    | 'udise_marks_percentage'
    | 'udise_days_attended'
    | 'udise_schooling_status';

type SaveState = {
    tone: 'idle' | 'saving' | 'saved' | 'error';
    message: string;
};

type ImportState = {
    tone: 'idle' | 'uploading' | 'success' | 'error';
    message: string;
};

type ImportedMatch = {
    student_id: number;
    student_name: string;
    udise_progression_status: number | null;
    udise_marks_percentage: number | null;
    udise_days_attended: number | null;
    udise_schooling_status: number | null;
    match_source: string;
};

type ImportResponse = {
    message?: string;
    matches?: ImportedMatch[];
    matched_count?: number;
    warnings?: string[];
    ocr_used?: boolean;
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
    pdf_export_url?: string | null;
    pdf_import_url?: string | null;
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';
const mobileInputClassName =
    'block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/92 px-3.5 py-2.5 text-sm text-[var(--dashboard-heading)] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] outline-none transition focus:border-violet-400 focus:bg-white dark:bg-white/8';
const emptyValidationErrors: Partial<Record<UdiseField, string>> = {};

type StudentFieldChange = (
    studentId: number,
    field: UdiseField,
    value: number | null,
    delay: number,
) => void;

type DesktopStudentRowProps = {
    student: StudentRow;
    saveState?: SaveState;
    options: Props['options'];
    onFieldChange: StudentFieldChange;
    statusClassName: (state?: SaveState) => string;
};

const DesktopStudentRow = React.memo(function DesktopStudentRow({
    student,
    saveState,
    options,
    onFieldChange,
    statusClassName,
}: DesktopStudentRowProps) {
    return (
        <tr>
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
                        onFieldChange(student.id, 'udise_progression_status', value, 150);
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
                        onFieldChange(
                            student.id,
                            'udise_marks_percentage',
                            sanitized === '' ? null : Number(sanitized),
                            650,
                        );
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
                        onFieldChange(
                            student.id,
                            'udise_days_attended',
                            sanitized === '' ? null : Number(sanitized),
                            650,
                        );
                    }}
                />
            </td>
            <td className="px-4 py-4 align-top">
                <select
                    className={`${inputClassName} min-w-[16rem]`}
                    value={student.udise_schooling_status ?? ''}
                    onChange={(event) => {
                        const value = event.target.value === '' ? null : Number(event.target.value);
                        onFieldChange(student.id, 'udise_schooling_status', value, 150);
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
                <div className={`text-sm font-medium ${statusClassName(saveState)}`}>
                    {saveState?.message || 'Idle'}
                </div>
            </td>
        </tr>
    );
}, (previousProps, nextProps) =>
    previousProps.student === nextProps.student &&
    previousProps.saveState === nextProps.saveState &&
    previousProps.options === nextProps.options &&
    previousProps.onFieldChange === nextProps.onFieldChange &&
    previousProps.statusClassName === nextProps.statusClassName,
);

type MobileStudentCardProps = {
    student: StudentRow;
    studentIndex: number;
    totalStudents: number;
    saveState?: SaveState;
    errors: Partial<Record<UdiseField, string>>;
    options: Props['options'];
    onPrevious: () => void;
    onNext: () => void;
    onFieldChange: StudentFieldChange;
    statusClassName: (state?: SaveState) => string;
};

const MobileStudentCard = React.memo(function MobileStudentCard({
    student,
    studentIndex,
    totalStudents,
    saveState,
    errors,
    options,
    onPrevious,
    onNext,
    onFieldChange,
    statusClassName,
}: MobileStudentCardProps) {
    return (
        <div className="md:hidden">
            <div className="relative overflow-hidden rounded-[20px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(247,244,255,0.94))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.96),rgba(19,31,51,0.94))]">
                <div className="space-y-4 p-3">
                    <button
                        type="button"
                        aria-label="Previous student"
                        className="absolute top-[6.5rem] left-2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--dashboard-line)] bg-white/95 text-[var(--dashboard-heading)] shadow-sm backdrop-blur dark:bg-slate-900/95"
                        onClick={onPrevious}
                    >
                        <ChevronLeft className="size-[18px]" />
                    </button>

                    <button
                        type="button"
                        aria-label="Next student"
                        className="absolute top-[6.5rem] right-2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--dashboard-line)] bg-white/95 text-[var(--dashboard-heading)] shadow-sm backdrop-blur dark:bg-slate-900/95"
                        onClick={onNext}
                    >
                        <ChevronRight className="size-[18px]" />
                    </button>

                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-white/70 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:bg-white/5">
                        <div className="flex items-start justify-between gap-3 pr-8">
                            <div className="min-w-0 flex-1">
                                <div className="truncate text-lg font-semibold tracking-[-0.02em] text-[var(--dashboard-heading)]">
                                    {student.name}
                                </div>
                                <div className="mt-1 text-[11px] font-semibold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                    {studentIndex} / {totalStudents}
                                </div>
                            </div>
                            <div
                                className={`shrink-0 rounded-full border px-3 py-1.5 text-center text-[10px] font-semibold tracking-[0.14em] uppercase ${
                                    saveState?.tone === 'error'
                                        ? 'border-rose-200 bg-rose-50/90 dark:border-rose-500/30 dark:bg-rose-500/10'
                                        : saveState?.tone === 'saved'
                                          ? 'border-emerald-200 bg-emerald-50/90 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                                          : saveState?.tone === 'saving'
                                            ? 'border-amber-200 bg-amber-50/90 dark:border-amber-500/30 dark:bg-amber-500/10'
                                            : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]'
                                } ${statusClassName(saveState)}`}
                            >
                                {saveState?.message || 'Idle'}
                            </div>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-[var(--dashboard-muted)]">
                            <div className="min-h-[2.75rem] rounded-[14px] bg-[var(--dashboard-chip)]/50 px-3 py-2">
                                <div className="text-[10px] font-semibold tracking-[0.12em] uppercase">
                                    Adm No
                                </div>
                                <div className="mt-1 truncate text-[13px] font-medium text-[var(--dashboard-heading)]">
                                    {student.admission_number || 'NA'}
                                </div>
                            </div>
                            <div className="min-h-[2.75rem] rounded-[14px] bg-[var(--dashboard-chip)]/50 px-3 py-2">
                                <div className="text-[10px] font-semibold tracking-[0.12em] uppercase">
                                    Roll No
                                </div>
                                <div className="mt-1 truncate text-[13px] font-medium text-[var(--dashboard-heading)]">
                                    {student.class_roll_no || 'NA'}
                                </div>
                            </div>
                            <div className="min-h-[2.75rem] rounded-[14px] bg-[var(--dashboard-chip)]/50 px-3 py-2">
                                <div className="text-[10px] font-semibold tracking-[0.12em] uppercase">
                                    Class
                                </div>
                                <div className="mt-1 truncate text-[13px] font-medium text-[var(--dashboard-heading)]">
                                    {[student.class_name, student.section].filter(Boolean).join(' - ') || 'Unassigned'}
                                </div>
                            </div>
                            <div className="min-h-[2.75rem] rounded-[14px] bg-[var(--dashboard-chip)]/50 px-3 py-2">
                                <div className="text-[10px] font-semibold tracking-[0.12em] uppercase">
                                    Father
                                </div>
                                <div className="mt-1 truncate text-[13px] font-medium text-[var(--dashboard-heading)]">
                                    {student.father_name || 'NA'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="w-full">
                            <label className="mb-1.5 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Progression Status
                            </label>
                            <select
                                className={`${mobileInputClassName} w-full appearance-none ${
                                    errors.udise_progression_status ? '!border-rose-400 focus:!border-rose-500' : ''
                                }`}
                                value={student.udise_progression_status ?? ''}
                                onChange={(event) => {
                                    const value = event.target.value === '' ? null : Number(event.target.value);
                                    onFieldChange(student.id, 'udise_progression_status', value, 150);
                                }}
                            >
                                <option value="">Select</option>
                                {options.progression_statuses.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            {errors.udise_progression_status ? (
                                <p className="mt-1 text-xs font-medium text-rose-600">
                                    {errors.udise_progression_status}
                                </p>
                            ) : null}
                        </div>

                        <div className="w-full">
                            <label className="mb-1.5 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Marks in Percentage (%)
                            </label>
                            <input
                                className={`${mobileInputClassName} w-full ${
                                    errors.udise_marks_percentage ? '!border-rose-400 focus:!border-rose-500' : ''
                                }`}
                                type="text"
                                inputMode="numeric"
                                maxLength={3}
                                value={student.udise_marks_percentage ?? ''}
                                onChange={(event) => {
                                    const sanitized = event.target.value.replace(/\D/g, '').slice(0, 3);
                                    onFieldChange(
                                        student.id,
                                        'udise_marks_percentage',
                                        sanitized === '' ? null : Number(sanitized),
                                        650,
                                    );
                                }}
                            />
                            {errors.udise_marks_percentage ? (
                                <p className="mt-1 text-xs font-medium text-rose-600">
                                    {errors.udise_marks_percentage}
                                </p>
                            ) : null}
                        </div>

                        <div className="w-full">
                            <label className="mb-1.5 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                No. of Days School attended
                            </label>
                            <input
                                className={`${mobileInputClassName} w-full ${
                                    errors.udise_days_attended ? '!border-rose-400 focus:!border-rose-500' : ''
                                }`}
                                type="text"
                                inputMode="numeric"
                                maxLength={3}
                                value={student.udise_days_attended ?? ''}
                                onChange={(event) => {
                                    const sanitized = event.target.value.replace(/\D/g, '').slice(0, 3);
                                    onFieldChange(
                                        student.id,
                                        'udise_days_attended',
                                        sanitized === '' ? null : Number(sanitized),
                                        650,
                                    );
                                }}
                            />
                            {errors.udise_days_attended ? (
                                <p className="mt-1 text-xs font-medium text-rose-600">
                                    {errors.udise_days_attended}
                                </p>
                            ) : null}
                        </div>

                        <div className="w-full">
                            <label className="mb-1.5 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                Schooling Status (2026-27)
                            </label>
                            <select
                                className={`${mobileInputClassName} w-full appearance-none ${
                                    errors.udise_schooling_status ? '!border-rose-400 focus:!border-rose-500' : ''
                                }`}
                                value={student.udise_schooling_status ?? ''}
                                onChange={(event) => {
                                    const value = event.target.value === '' ? null : Number(event.target.value);
                                    onFieldChange(student.id, 'udise_schooling_status', value, 150);
                                }}
                            >
                                <option value="">Select</option>
                                {options.schooling_statuses.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            {errors.udise_schooling_status ? (
                                <p className="mt-1 text-xs font-medium text-rose-600">
                                    {errors.udise_schooling_status}
                                </p>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}, (previousProps, nextProps) =>
    previousProps.student === nextProps.student &&
    previousProps.studentIndex === nextProps.studentIndex &&
    previousProps.totalStudents === nextProps.totalStudents &&
    previousProps.saveState === nextProps.saveState &&
    previousProps.errors === nextProps.errors &&
    previousProps.options === nextProps.options &&
    previousProps.onPrevious === nextProps.onPrevious &&
    previousProps.onNext === nextProps.onNext &&
    previousProps.onFieldChange === nextProps.onFieldChange &&
    previousProps.statusClassName === nextProps.statusClassName,
);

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
    pdf_export_url,
    pdf_import_url,
}: Props) {
    const [schoolId, setSchoolId] = React.useState(filters.school_id ?? '');
    const [className, setClassName] = React.useState(filters.class_name);
    const [section, setSection] = React.useState(filters.section);
    const [rows, setRows] = React.useState<StudentRow[]>(students);
    const [saveStates, setSaveStates] = React.useState<Record<number, SaveState>>({});
    const [validationErrors, setValidationErrors] = React.useState<
        Record<number, Partial<Record<UdiseField, string>>>
    >({});
    const [generatedCode, setGeneratedCode] = React.useState('');
    const [generatedCheckCode, setGeneratedCheckCode] = React.useState('');
    const [copyState, setCopyState] = React.useState<'idle' | 'copied' | 'error'>('idle');
    const [importFile, setImportFile] = React.useState<File | null>(null);
    const [importState, setImportState] = React.useState<ImportState>({
        tone: 'idle',
        message: '',
    });
    const [importWarnings, setImportWarnings] = React.useState<string[]>([]);
    const [ocrReviewStudentIds, setOcrReviewStudentIds] = React.useState<number[]>([]);
    const [mobileIndex, setMobileIndex] = React.useState(0);
    const rowTimers = React.useRef<Record<number, number>>({});
    const rowSaveClearTimers = React.useRef<Record<number, number>>({});
    const copyStateTimer = React.useRef<number | null>(null);
    const generatedCodeRef = React.useRef<HTMLTextAreaElement | null>(null);
    const rowsRef = React.useRef<StudentRow[]>(students);

    React.useEffect(() => {
        setSchoolId(filters.school_id ?? '');
        setClassName(filters.class_name);
        setSection(filters.section);
        setRows(students);
        setValidationErrors({});
        setMobileIndex(0);
        setGeneratedCode('');
        setGeneratedCheckCode('');
        setCopyState('idle');
        setImportFile(null);
        setImportState({
            tone: 'idle',
            message: '',
        });
        setImportWarnings([]);
        setOcrReviewStudentIds([]);
    }, [filters.class_name, filters.school_id, filters.section, students]);

    React.useEffect(() => {
        rowsRef.current = rows;
    }, [rows]);

    React.useEffect(() => {
        const currentRowTimers = rowTimers.current;
        const currentRowSaveClearTimers = rowSaveClearTimers.current;
        const currentCopyStateTimer = copyStateTimer.current;

        return () => {
            Object.values(currentRowTimers).forEach((timer) => window.clearTimeout(timer));
            Object.values(currentRowSaveClearTimers).forEach((timer) => window.clearTimeout(timer));

            if (currentCopyStateTimer) {
                window.clearTimeout(currentCopyStateTimer);
            }
        };
    }, []);

    const availableSectionOptions = className ? (section_map[className] ?? []) : section_options;
    const schoolSelected = mode === 'tenant' || schoolId !== '';
    const hideMobileFilterCard = schoolId.trim() !== '' || className.trim() !== '';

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

    const updateRow = React.useCallback((studentId: number, field: keyof StudentRow, value: number | null) => {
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
    }, []);

    const getFieldError = (field: UdiseField, value: number | null) => {
        if (value === null) {
            if (field === 'udise_progression_status') {
                return 'Please select progression status.';
            }

            if (field === 'udise_marks_percentage') {
                return 'Please enter marks percentage.';
            }

            if (field === 'udise_days_attended') {
                return 'Please enter days attended.';
            }

            return 'Please select schooling status.';
        }

        if (field === 'udise_marks_percentage' && (value < 0 || value > 100)) {
            return 'Marks percentage must be between 0 and 100.';
        }

        if (field === 'udise_days_attended' && (value < 1 || value > 250)) {
            return 'Days attended must be between 1 and 250.';
        }

        return null;
    };

    const updateFieldValidation = React.useCallback((
        studentId: number,
        field: UdiseField,
        value: number | null,
    ) => {
        const nextError = getFieldError(field, value);

        setValidationErrors((current) => {
            const nextStudentErrors = { ...(current[studentId] ?? {}) };

            if (nextError) {
                nextStudentErrors[field] = nextError;
            } else {
                delete nextStudentErrors[field];
            }

            if (Object.keys(nextStudentErrors).length === 0) {
                const nextValidationErrors = { ...current };

                delete nextValidationErrors[studentId];

                return nextValidationErrors;
            }

            return {
                ...current,
                [studentId]: nextStudentErrors,
            };
        });
    }, []);

    const validateStudentRow = React.useCallback((row: StudentRow) => {
        const nextErrors: Partial<Record<UdiseField, string>> = {};

        ([
            'udise_progression_status',
            'udise_marks_percentage',
            'udise_days_attended',
            'udise_schooling_status',
        ] as UdiseField[]).forEach((field) => {
            const error = getFieldError(field, row[field]);

            if (error) {
                nextErrors[field] = error;
            }
        });

        setValidationErrors((current) => {
            if (Object.keys(nextErrors).length === 0) {
                const nextValidationErrors = { ...current };

                delete nextValidationErrors[row.id];

                return nextValidationErrors;
            }

            return {
                ...current,
                [row.id]: nextErrors,
            };
        });

        return Object.keys(nextErrors).length === 0;
    }, []);

    const saveStudent = React.useCallback(async (studentId: number) => {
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
    }, []);

    const queueSave = React.useCallback((studentId: number, delay: number) => {
        if (rowTimers.current[studentId]) {
            window.clearTimeout(rowTimers.current[studentId]);
        }

        rowTimers.current[studentId] = window.setTimeout(() => {
            void saveStudent(studentId);
        }, delay);
    }, [saveStudent]);

    const handleFieldChange = React.useCallback<StudentFieldChange>((studentId, field, value, delay) => {
        updateRow(studentId, field, value);
        updateFieldValidation(studentId, field, value);
        queueSave(studentId, delay);
    }, [queueSave, updateFieldValidation, updateRow]);

    const statusClassName = React.useCallback((state?: SaveState) => {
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
    }, []);

    const goToPreviousStudent = React.useCallback(() => {
        setMobileIndex((current) =>
            rows.length === 0 ? 0 : (current - 1 + rows.length) % rows.length,
        );
    }, [rows.length]);

    const goToNextStudent = React.useCallback(() => {
        const currentStudent = rows[mobileIndex];

        if (!currentStudent) {
            return;
        }

        if (!validateStudentRow(currentStudent)) {
            return;
        }

        void saveStudent(currentStudent.id);

        setMobileIndex((current) =>
            rows.length === 0 ? 0 : (current + 1) % rows.length,
        );
    }, [mobileIndex, rows, saveStudent, validateStudentRow]);

    const escapeJsString = (value: string | null) =>
        JSON.stringify(value ?? '').slice(1, -1);

    const buildGeneratedCode = () => {
        const studentData = rows.map((student) => `    {
        student_name: "${escapeJsString(student.name)}",
        father_name: "${escapeJsString(student.father_name)}",
        mother_name: "${escapeJsString(student.mother_name)}",
        dob: "${escapeJsString(student.date_of_birth)}",
        marks: "${student.udise_marks_percentage ?? ''}",
        attendance: "${student.udise_days_attended ?? ''}",
        progression_status: "${student.udise_progression_status ?? ''}",
        schooling_status: "${student.udise_schooling_status ?? ''}"
    }`);

        const code = `// =======================
// FULL STUDENT DATA
// =======================
const studentData = [
${studentData.join(',\n')}
];


// =======================
// HELPERS
// =======================
function getFirst3(str) {
    return (str || "").toUpperCase().trim().slice(0, 3);
}

function isValidRecord(r) {
    return (
        r &&
        ["1", "3", "4"].includes(r.progression_status) &&
        ["1", "2"].includes(r.schooling_status) &&
        r.marks !== "" &&
        r.attendance !== "" &&
        !isNaN(r.marks) &&
        !isNaN(r.attendance)
    );
}


// =======================
// MAIN FUNCTION
// =======================
function updateStudents() {

    let updated = 0;
    let skipped = 0;
    let notFound = 0;

    const rows = document.querySelectorAll("table tbody tr");

    rows.forEach(row => {

        const text = row.innerText.toUpperCase();

        const studentName = text.match(/STUDENT NAME:\\s*(.*)/)?.[1]?.split("\\n")[0] || "";
        const fatherName = text.match(/FATHER'S NAME:\\s*(.*)/)?.[1]?.split("\\n")[0] || "";
        const motherName = text.match(/MOTHER'S NAME:\\s*(.*)/)?.[1]?.split("\\n")[0] || "";
        const dob = text.match(/DOB:\\s*(.*)/)?.[1]?.split("\\n")[0] || "";

        const match = studentData.find(r =>
            getFirst3(r.student_name) === getFirst3(studentName) &&
            getFirst3(r.father_name) === getFirst3(fatherName) &&
            getFirst3(r.mother_name) === getFirst3(motherName) &&
            r.dob === dob
        );

        if (!match) {
            console.warn("❌ No match:", studentName);
            notFound++;
            return;
        }

        if (!isValidRecord(match)) {
            console.warn("⚠️ Invalid:", match.student_name);
            skipped++;
            return;
        }

        console.log("✅ Updating:", match.student_name);

        const selects = row.querySelectorAll("select");
        const inputs = row.querySelectorAll("input");

        // =======================
        // BASIC FIELDS
        // =======================

        // Progression Status
        if (selects[0]) {
            selects[0].value = match.progression_status;
            selects[0].dispatchEvent(new Event("change", { bubbles: true }));
        }

        // Schooling Status
        if (selects[1]) {
            selects[1].value = match.schooling_status;
            selects[1].dispatchEvent(new Event("change", { bubbles: true }));
        }

        // Marks
        if (inputs[0]) {
            inputs[0].value = match.marks;
            inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
        }

        // Attendance
        if (inputs[1]) {
            inputs[1].value = match.attendance;
            inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
        }

        // =======================
        // SECTION (DYNAMIC)
        // =======================
        setTimeout(() => {

            const updatedSelects = row.querySelectorAll("select");
            const sectionSelect = updatedSelects[2];

            if (match.schooling_status === "1" && sectionSelect) {

                if (sectionSelect.options.length > 1) {
                    sectionSelect.selectedIndex = 1; // first valid option
                    sectionSelect.dispatchEvent(new Event("change", { bubbles: true }));
                    console.log("📌 Section selected");
                } else {
                    console.warn("⚠️ Section not loaded yet");
                }
            }

            // =======================
            // CLICK UPDATE
            // =======================
            setTimeout(() => {
                const btn = row.querySelector("button.btn-primary");
                if (btn) {
                    btn.click();
                    updated++;
                    console.log("🚀 Updated:", match.student_name);
                }
            }, 300);

        }, 500);

    });

    // =======================
    // SUMMARY
    // =======================
    setTimeout(() => {
        console.log("🎯 DONE");
        console.log("Updated:", updated);
        console.log("Skipped:", skipped);
        console.log("Not Found:", notFound);
    }, 4000);
}


// =======================
// RUN
// =======================
setTimeout(updateStudents, 3000);
`;

        setGeneratedCode(code);
        setGeneratedCheckCode('');
        setCopyState('idle');
    };

    const buildGeneratedCheckCode = () => {
        const studentData = rows.map(
            (student) =>
                `{class:"${escapeJsString(student.class_name)}",section:"${escapeJsString(student.section)}",srno:"${escapeJsString(student.admission_number || student.class_roll_no)}",name:"${escapeJsString(student.name)}",father:"${escapeJsString(student.father_name)}",mother:"${escapeJsString(student.mother_name)}",dob:"${escapeJsString(student.date_of_birth)}",category:"${escapeJsString(student.category)}",mobile:"${escapeJsString(student.contact_number)}"}`,
        );

        const code = `const studentData = [
${studentData.join(',\n')}
];

// =======================================
// MATCH SCRIPT
// HIDE SUCCESS ROWS
// =======================================

setTimeout(() => {

    const rows = document.querySelectorAll("table tbody tr");

    console.clear();

    console.log("TOTAL ROWS FOUND =", rows.length);

    // =========================
    // NORMALIZE FUNCTION
    // =========================

    function normalize(txt) {

        return (txt || "")
            .toUpperCase()
            .replace(/\\s+/g, " ")
            .trim();
    }

    // =========================
    // LOOP TABLE ROWS
    // =========================

    rows.forEach((row, index) => {

        const text = row.innerText;

        const tableData = {

            name: normalize(
                row.querySelector(".anchorClass")?.innerText
            ),

            father: normalize(
                text.match(/Father's Name -\\s*([^\\n]+)/i)?.[1]
            ),

            mother: normalize(
                text.match(/Mother's Name -\\s*([^\\n]+)/i)?.[1]
            ),

            dob: normalize(
                text.match(/DOB -\\s*([0-9/]+)/)?.[1]
            ),

            category: normalize(
                text.match(/Social Category -\\s*([^\\n]+)/i)?.[1]
                    ?.replace(/^\\d+-/, "")
            ),

            mobile: normalize(
                text.match(/\\b\\d{10}\\b/)?.[0]
            )
        };

        // REMOVE OLD RESULT
        row.querySelectorAll(".matchResultDiv")
            .forEach(e => e.remove());

        // =========================
        // FIND MATCH
        // =========================

        const matched = studentData.find(s =>

            normalize(s.name) === tableData.name &&
            normalize(s.father) === tableData.father &&
            normalize(s.dob) === tableData.dob
        );

        // =========================
        // RESULT DIV
        // =========================

        const resultDiv = document.createElement("div");

        resultDiv.className = "matchResultDiv";
        resultDiv.style.padding = "10px";
        resultDiv.style.marginTop = "8px";
        resultDiv.style.borderRadius = "6px";
        resultDiv.style.fontWeight = "bold";
        resultDiv.style.whiteSpace = "pre-line";
        resultDiv.style.fontSize = "13px";

        // =========================
        // NOT FOUND
        // =========================

        if (!matched) {

            row.style.background = "#ffcccc";

            resultDiv.style.background = "red";
            resultDiv.style.color = "white";

            resultDiv.innerHTML =
\`❌ STUDENT NOT FOUND

Reason:
Name + Father Name + DOB combination not found\`;

            row.cells[1]?.appendChild(resultDiv);

            console.log("❌ NOT FOUND:", tableData.name);

            return;
        }

        // =========================
        // CHECK MISMATCH
        // =========================

        let errors = [];

        // MOTHER
        if (normalize(matched.mother) !== tableData.mother) {

            errors.push(
\`Mother Name Mismatch

Data  : \${matched.mother}
Table : \${tableData.mother}\`
            );
        }

        // CATEGORY
        const dataCategory = normalize(matched.category)
            .replace("SBC", "OBC");

        const tableCategory = normalize(tableData.category)
            .replace("SBC", "OBC");

        if (!tableCategory.includes(dataCategory)) {

            errors.push(
\`Category Mismatch

Data  : \${matched.category}
Table : \${tableData.category}\`
            );
        }

        // MOBILE
        if (
            matched.mobile &&
            tableData.mobile &&
            normalize(matched.mobile) !== tableData.mobile
        ) {

            errors.push(
\`Mobile Mismatch

Data  : \${matched.mobile}
Table : \${tableData.mobile}\`
            );
        }

        // =========================
        // ALL MATCHED
        // =========================

        if (errors.length === 0) {

            console.log("✅ MATCHED:", tableData.name);

            // HIDE MATCHED ROW
            row.style.display = "none";

            return;
        }

        // =========================
        // SHOW ONLY ERROR ROWS
        // =========================

        row.style.background = "#ffe0e0";

        resultDiv.style.background = "red";
        resultDiv.style.color = "white";

        resultDiv.innerHTML =
\`❌ UNMATCHED DATA

\${errors.join("\\n\\n")}\`;

        row.cells[1]?.appendChild(resultDiv);

        console.log("❌ MISMATCH:", tableData.name);
    });

    console.log("DONE");

}, 3000);
`;

        setGeneratedCheckCode(code);
        setGeneratedCode('');
        setCopyState('idle');
    };

    const copyGeneratedCode = async () => {
        const codeToCopy = generatedCheckCode || generatedCode;

        if (!codeToCopy) {
            return;
        }

        if (copyStateTimer.current) {
            window.clearTimeout(copyStateTimer.current);
        }

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(codeToCopy);
            } else {
                const textarea = generatedCodeRef.current;

                if (!textarea) {
                    throw new Error('Textarea not available');
                }

                textarea.focus();
                textarea.select();
                textarea.setSelectionRange(0, textarea.value.length);

                const copied = document.execCommand('copy');

                if (!copied) {
                    throw new Error('Copy command failed');
                }
            }

            setCopyState('copied');
        } catch {
            setCopyState('error');
        }

        copyStateTimer.current = window.setTimeout(() => {
            setCopyState('idle');
        }, 1800);
    };

    const applyImportedMatches = React.useCallback((matches: ImportedMatch[], autoSave = true) => {
        if (matches.length === 0) {
            setOcrReviewStudentIds([]);

            return;
        }

        const matchesByStudentId = new Map(matches.map((match) => [match.student_id, match]));
        const matchedIds = matches.map((match) => match.student_id);

        setRows((currentRows) => {
            const nextRows = currentRows.map((row) => {
                const match = matchesByStudentId.get(row.id);

                if (!match) {
                    return row;
                }

                return {
                    ...row,
                    udise_progression_status: match.udise_progression_status ?? row.udise_progression_status,
                    udise_marks_percentage: match.udise_marks_percentage ?? row.udise_marks_percentage,
                    udise_days_attended: match.udise_days_attended ?? row.udise_days_attended,
                    udise_schooling_status: match.udise_schooling_status ?? row.udise_schooling_status,
                };
            });

            rowsRef.current = nextRows;

            return nextRows;
        });

        setValidationErrors((current) => {
            const nextValidationErrors = { ...current };

            matchedIds.forEach((studentId) => {
                delete nextValidationErrors[studentId];
            });

            return nextValidationErrors;
        });

        if (autoSave) {
            setOcrReviewStudentIds([]);
            matchedIds.forEach((studentId, index) => {
                window.setTimeout(() => {
                    void saveStudent(studentId);
                }, index * 120);
            });
        } else {
            setOcrReviewStudentIds(matchedIds);
        }
    }, [saveStudent]);

    const saveOcrImportedValues = React.useCallback(() => {
        if (ocrReviewStudentIds.length === 0) {
            return;
        }

        ocrReviewStudentIds.forEach((studentId, index) => {
            window.setTimeout(() => {
                void saveStudent(studentId);
            }, index * 120);
        });

        setImportState({
            tone: 'success',
            message: `Saved ${ocrReviewStudentIds.length} OCR-reviewed student record(s).`,
        });
        setOcrReviewStudentIds([]);
    }, [ocrReviewStudentIds, saveStudent]);

    const handleImportPdf = async () => {
        if (!importFile || !pdf_import_url) {
            return;
        }

        setImportState({
            tone: 'uploading',
            message: 'Reading PDF and applying student values...',
        });
        setImportWarnings([]);

        try {
            const csrf =
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content') ?? '';

            const formData = new FormData();
            formData.append('_token', csrf);
            formData.append('pdf', importFile);

            const response = await fetch(pdf_import_url, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrf,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: formData,
            });

            const payload = (await response.json().catch(() => null)) as ImportResponse | null;

            if (!response.ok) {
                throw new Error(payload?.message || 'Unable to import this PDF.');
            }

            const matches = payload?.matches ?? [];
            const usedOcr = payload?.ocr_used ?? false;
            applyImportedMatches(matches, !usedOcr);
            setImportWarnings(payload?.warnings ?? []);
            setImportState({
                tone: 'success',
                message:
                    matches.length > 0
                        ? usedOcr
                            ? `OCR filled ${payload?.matched_count ?? matches.length} student record(s). Please review before manual save changes.`
                            : `Imported ${payload?.matched_count ?? matches.length} student record(s).`
                        : 'PDF was read, but no student values were matched.',
            });
        } catch (error) {
            setImportState({
                tone: 'error',
                message:
                    error instanceof Error
                        ? error.message
                        : 'Unable to import this PDF.',
            });
        }
    };

    const mobileStudent = rows[mobileIndex];
    const mobileStudentErrors = mobileStudent
        ? (validationErrors[mobileStudent.id] ?? emptyValidationErrors)
        : emptyValidationErrors;

    return (
        <div className="space-y-6">
            <DashboardSection
                title={title}
                subtitle={subtitle}
                className={`${hideMobileFilterCard ? 'hidden md:block' : 'block'} !p-2 sm:!p-5 xl:!p-6`}
            >
                <div className="space-y-4">
                    <form
                        className="flex flex-wrap items-end gap-2 sm:gap-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            applyFilters();
                        }}
                    >
                        {mode === 'admin' ? (
                            <div className="w-full min-w-0 sm:min-w-[16rem] sm:flex-1">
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

                        <div className="w-full sm:w-52">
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

                        <div className="w-full sm:w-52">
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

                        <div className="flex w-full gap-2 sm:w-auto">
                            <button
                                type="submit"
                                className="inline-flex flex-1 items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 sm:flex-none sm:px-6"
                            >
                                Filter
                            </button>

                            <button
                                type="button"
                                className="inline-flex flex-1 items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]/90 sm:flex-none"
                                onClick={resetFilters}
                                disabled={!filters.has_active_filters && (mode === 'tenant' || !filters.school_id)}
                            >
                                Reset
                            </button>
                        </div>
                    </form>

                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-3 py-3 text-sm text-[var(--dashboard-muted)] sm:px-4 sm:py-4">
                        Every change saves automatically. Keep the selected filters in the URL so refreshing the page shows the same student list again.
                    </div>
                </div>
            </DashboardSection>

            <DashboardSection
                title="PDF Import / Export"
                subtitle="Download the current filtered list as PDF, or upload a text-based PDF to autofill the UDISE fields."
            >
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-[16px] bg-[var(--dashboard-button)] px-6 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:pointer-events-none disabled:opacity-50"
                            onClick={() => {
                                if (pdf_export_url) {
                                    window.location.assign(pdf_export_url);
                                }
                            }}
                            disabled={!pdf_export_url || rows.length === 0}
                        >
                            <Download className="size-4" />
                            Download PDF
                        </button>

                        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]/90">
                            <FileUp className="size-4" />
                            {importFile ? importFile.name : 'Choose PDF'}
                            <input
                                type="file"
                                accept="application/pdf"
                                className="hidden"
                                onChange={(event) => {
                                    setImportFile(event.target.files?.[0] ?? null);
                                    setImportWarnings([]);
                                    setImportState({
                                        tone: 'idle',
                                        message: '',
                                    });
                                    setOcrReviewStudentIds([]);
                                }}
                                disabled={!pdf_import_url || rows.length === 0}
                            />
                        </label>

                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-white/90 px-6 py-3 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]/70 disabled:opacity-50 dark:bg-white/5"
                            onClick={() => {
                                void handleImportPdf();
                            }}
                            disabled={!importFile || !pdf_import_url || rows.length === 0 || importState.tone === 'uploading'}
                        >
                            {importState.tone === 'uploading' ? 'Importing...' : 'Import PDF'}
                        </button>

                        {ocrReviewStudentIds.length > 0 ? (
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-[16px] border border-emerald-300 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                                onClick={saveOcrImportedValues}
                            >
                                Save OCR Values
                            </button>
                        ) : null}
                    </div>

                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-4 py-4 text-sm">
                        <p className="text-[var(--dashboard-heading)]">
                            Best results come from text-based PDFs. PDFs exported from this page are the most reliable to re-import.
                        </p>
                        <p className="mt-2 text-[var(--dashboard-muted)]">
                            Scanned image-only PDFs may not fill data correctly on this server because a full OCR engine is not installed yet.
                        </p>
                    </div>

                    {importState.message ? (
                        <div
                            className={`rounded-[18px] px-4 py-3 text-sm ${
                                importState.tone === 'error'
                                    ? 'border border-rose-200 bg-rose-50 text-rose-700'
                                    : importState.tone === 'success'
                                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                                      : 'border border-amber-200 bg-amber-50 text-amber-700'
                            }`}
                        >
                            {importState.message}
                        </div>
                    ) : null}

                    {importWarnings.length > 0 ? (
                        <div className="rounded-[18px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            {importWarnings.join(' ')}
                        </div>
                    ) : null}
                </div>
            </DashboardSection>

            <DashboardSection
                className="!p-2 sm:!p-5 xl:!p-6"
                title="Students"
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
                    <div className="space-y-4">
                        {mobileStudent ? (
                            <MobileStudentCard
                                student={mobileStudent}
                                studentIndex={mobileIndex + 1}
                                totalStudents={rows.length}
                                saveState={saveStates[mobileStudent.id]}
                                errors={mobileStudentErrors}
                                options={options}
                                onPrevious={goToPreviousStudent}
                                onNext={goToNextStudent}
                                onFieldChange={handleFieldChange}
                                statusClassName={statusClassName}
                            />
                        ) : null}

                        <div className="hidden overflow-x-auto rounded-[20px] border border-[var(--dashboard-line)] md:block">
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
                                        <DesktopStudentRow
                                            key={student.id}
                                            student={student}
                                            saveState={saveStates[student.id]}
                                            options={options}
                                            onFieldChange={handleFieldChange}
                                            statusClassName={statusClassName}
                                        />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </DashboardSection>

            <DashboardSection
                title="Generated JS Code"
                subtitle="Build browser script from the currently loaded student records, including a UDISE check script."
            >
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-6 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-50"
                            onClick={buildGeneratedCode}
                            disabled={rows.length === 0}
                        >
                            Generate JS Code
                        </button>

                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-white/90 px-6 py-3 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]/70 disabled:opacity-50 dark:bg-white/5"
                            onClick={buildGeneratedCheckCode}
                            disabled={rows.length === 0}
                        >
                            Generate Check
                        </button>

                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-6 py-3 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]/90 disabled:opacity-50"
                            onClick={() => {
                                void copyGeneratedCode();
                            }}
                            disabled={!generatedCode && !generatedCheckCode}
                        >
                            {copyState === 'copied'
                                ? 'Copied'
                                : copyState === 'error'
                                  ? 'Copy failed'
                                  : 'Copy JS Code'}
                        </button>
                    </div>

                    {generatedCode || generatedCheckCode ? (
                        <textarea
                            ref={generatedCodeRef}
                            className="min-h-[28rem] w-full rounded-[18px] border border-[var(--dashboard-line)] bg-white/90 px-4 py-4 font-mono text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                            value={generatedCheckCode || generatedCode}
                            readOnly
                        />
                    ) : (
                        <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-8 text-sm text-[var(--dashboard-muted)]">
                            Click a button to generate updated student JS or the check script for the current filtered list.
                        </div>
                    )}
                </div>
            </DashboardSection>
        </div>
    );
}
