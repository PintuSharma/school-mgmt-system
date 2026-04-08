import { DashboardSection } from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { router, useForm } from '@inertiajs/react';
import { FileSpreadsheet, Save } from 'lucide-react';
import React from 'react';

type AssessmentOption = {
    id: number;
    session_label: string;
    label_en: string;
    label_hi: string;
};

type ClassOption = {
    id: number;
    label_en: string;
    label_hi: string;
};

type Option = {
    value: string;
    label_en: string;
    label_hi: string;
};

type SubjectColumn = {
    id: number;
    name_en: string;
    name_hi: string | null;
    code_en: string | null;
    code_hi: string | null;
    stream: string | null;
    pattern_name_en: string | null;
    pattern_name_hi: string | null;
    subject_type: string;
    max_marks: string | null;
    pass_marks: string | null;
};

type StudentRow = {
    id: number;
    serial: number;
    student_name: string;
    admission_number: string | null;
    class_roll_no: string | null;
    exam_roll_number: string | null;
    academic_stream: string | null;
    subject_pattern: string | null;
    marks: Record<string, string>;
};

type MarksPageProps = {
    can_manage: boolean;
    filters: {
        session_label: string;
        assessment_id: string | null;
        class_id: string | null;
        stream: string;
        pattern: string | null;
    };
    assessment_options: AssessmentOption[];
    class_options: ClassOption[];
    stream_options: Option[];
    pattern_options: Option[];
    subject_columns: SubjectColumn[];
    student_rows: StudentRow[];
    expected_headers: string[];
    routes: {
        index: string;
        save: string;
        import: string;
        create_assessment: string;
    };
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/85 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400';

function subjectLabel(subject: SubjectColumn, language: 'en' | 'hi') {
    return language === 'hi'
        ? subject.name_hi || subject.name_en
        : subject.name_en || subject.name_hi || '';
}

export default function MarksIndex({
    can_manage,
    filters,
    assessment_options,
    class_options,
    stream_options,
    pattern_options,
    subject_columns,
    student_rows,
    expected_headers,
    routes,
}: MarksPageProps) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const filterForm = useForm({
        session_label: filters.session_label,
        assessment_id: filters.assessment_id ?? '',
        class_id: filters.class_id ?? '',
        stream: filters.stream ?? 'all',
        pattern: filters.pattern ?? '',
    });
    const assessmentForm = useForm({
        session_label: filters.session_label,
        name_en: '',
        name_hi: '',
    });
    const importForm = useForm<{
        assessment_id: string;
        class_id: string;
        stream: string;
        pattern: string;
        mark_file: File | null;
    }>({
        assessment_id: filters.assessment_id ?? '',
        class_id: filters.class_id ?? '',
        stream: filters.stream ?? 'all',
        pattern: filters.pattern ?? '',
        mark_file: null,
    });
    const saveForm = useForm<{
        assessment_id: string;
        class_id: string;
        stream: string;
        pattern: string;
        subject_ids: number[];
        entries: {
            student_id: number;
            marks: Record<string, string>;
        }[];
    }>({
        assessment_id: filters.assessment_id ?? '',
        class_id: filters.class_id ?? '',
        stream: filters.stream ?? 'all',
        pattern: filters.pattern ?? '',
        subject_ids: subject_columns.map((subject) => subject.id),
        entries: student_rows.map((row) => ({
            student_id: row.id,
            marks: row.marks ?? {},
        })),
    });

    React.useEffect(() => {
        saveForm.setData({
            assessment_id: filters.assessment_id ?? '',
            class_id: filters.class_id ?? '',
            stream: filters.stream ?? 'all',
            pattern: filters.pattern ?? '',
            subject_ids: subject_columns.map((subject) => subject.id),
            entries: student_rows.map((row) => ({
                student_id: row.id,
                marks: row.marks ?? {},
            })),
        });
        importForm.setData((data) => ({
            ...data,
            assessment_id: filters.assessment_id ?? '',
            class_id: filters.class_id ?? '',
            stream: filters.stream ?? 'all',
            pattern: filters.pattern ?? '',
        }));
        assessmentForm.setData('session_label', filters.session_label);
    }, [filters, subject_columns, student_rows]);

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Marks Entry System"
                subtitle="Filter by session, class, stream, pattern, and assessment, then enter marks manually or import an Excel sheet using the same subject setup."
            >
                <div className="mb-5 flex items-center gap-3">
                    <div className="inline-flex rounded-full border border-[var(--dashboard-line)] bg-white p-1">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${language === option ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]' : 'text-[var(--dashboard-heading)]'}`}
                                onClick={() => setLanguage(option)}
                            >
                                {option === 'en' ? 'English' : 'Hindi'}
                            </button>
                        ))}
                    </div>
                </div>

                <form
                    className="grid gap-4 lg:grid-cols-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        router.get(routes.index, filterForm.data, {
                            preserveState: true,
                            preserveScroll: true,
                        });
                    }}
                >
                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Session
                        </label>
                        <input
                            className={inputClassName}
                            value={filterForm.data.session_label}
                            onChange={(event) =>
                                filterForm.setData(
                                    'session_label',
                                    event.target.value,
                                )
                            }
                            placeholder="2026-27"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Assessment
                        </label>
                        <select
                            className={inputClassName}
                            value={filterForm.data.assessment_id}
                            onChange={(event) =>
                                filterForm.setData(
                                    'assessment_id',
                                    event.target.value,
                                )
                            }
                        >
                            <option value="">Select assessment</option>
                            {assessment_options
                                .filter(
                                    (option) =>
                                        !filterForm.data.session_label ||
                                        option.session_label ===
                                            filterForm.data.session_label,
                                )
                                .map((option) => (
                                    <option
                                        key={option.id}
                                        value={String(option.id)}
                                    >
                                        {language === 'hi'
                                            ? option.label_hi
                                            : option.label_en}
                                    </option>
                                ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Class
                        </label>
                        <select
                            className={inputClassName}
                            value={filterForm.data.class_id}
                            onChange={(event) =>
                                filterForm.setData(
                                    'class_id',
                                    event.target.value,
                                )
                            }
                        >
                            <option value="">Select class</option>
                            {class_options.map((option) => (
                                <option
                                    key={option.id}
                                    value={String(option.id)}
                                >
                                    {language === 'hi'
                                        ? option.label_hi
                                        : option.label_en}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Stream
                        </label>
                        <select
                            className={inputClassName}
                            value={filterForm.data.stream}
                            onChange={(event) =>
                                filterForm.setData('stream', event.target.value)
                            }
                        >
                            {stream_options.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {language === 'hi'
                                        ? option.label_hi
                                        : option.label_en}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Pattern
                        </label>
                        <select
                            className={inputClassName}
                            value={filterForm.data.pattern}
                            onChange={(event) =>
                                filterForm.setData(
                                    'pattern',
                                    event.target.value,
                                )
                            }
                        >
                            {pattern_options.map((option) => (
                                <option
                                    key={option.value || 'all'}
                                    value={option.value}
                                >
                                    {language === 'hi'
                                        ? option.label_hi
                                        : option.label_en}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-end gap-3">
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                        >
                            Show
                        </button>
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-white px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                            onClick={() => {
                                filterForm.setData({
                                    session_label: filters.session_label,
                                    assessment_id: '',
                                    class_id: '',
                                    stream: 'all',
                                    pattern: '',
                                });
                            }}
                        >
                            Reset
                        </button>
                    </div>
                </form>
            </DashboardSection>

            {can_manage ? (
                <div className="grid gap-6 xl:grid-cols-2">
                    <DashboardSection
                        title="Assessment Setup"
                        subtitle="Create exam or assessment labels such as First Term, Half Yearly, or Pre-Board for the selected session."
                    >
                        <form
                            className="grid gap-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                assessmentForm.post(routes.create_assessment, {
                                    preserveScroll: true,
                                    onSuccess: () =>
                                        assessmentForm.reset(
                                            'name_en',
                                            'name_hi',
                                        ),
                                });
                            }}
                        >
                            <input
                                className={inputClassName}
                                value={assessmentForm.data.session_label}
                                onChange={(event) =>
                                    assessmentForm.setData(
                                        'session_label',
                                        event.target.value,
                                    )
                                }
                                placeholder="Session"
                            />
                            <InputError
                                className="mt-1"
                                message={assessmentForm.errors.session_label}
                            />
                            <input
                                className={inputClassName}
                                value={assessmentForm.data.name_en}
                                onChange={(event) =>
                                    assessmentForm.setData(
                                        'name_en',
                                        event.target.value,
                                    )
                                }
                                placeholder="Assessment name in English"
                            />
                            <InputError
                                className="mt-1"
                                message={assessmentForm.errors.name_en}
                            />
                            <input
                                className={inputClassName}
                                value={assessmentForm.data.name_hi}
                                onChange={(event) =>
                                    assessmentForm.setData(
                                        'name_hi',
                                        event.target.value,
                                    )
                                }
                                placeholder="Assessment name in Hindi"
                            />
                            <button
                                type="submit"
                                className="inline-flex w-fit items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                                disabled={assessmentForm.processing}
                            >
                                Save assessment
                            </button>
                        </form>
                    </DashboardSection>

                    <DashboardSection
                        title="Excel Import"
                        subtitle="Upload CSV or XLSX using one student identifier column and subject columns based on your current subject setup."
                    >
                        <form
                            className="space-y-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                importForm.post(routes.import, {
                                    forceFormData: true,
                                    preserveScroll: true,
                                    onSuccess: () =>
                                        importForm.setData('mark_file', null),
                                });
                            }}
                        >
                            <input
                                className={inputClassName}
                                type="file"
                                accept=".xlsx,.csv,text/csv"
                                onChange={(event) =>
                                    importForm.setData(
                                        'mark_file',
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                            />
                            <InputError
                                className="mt-1"
                                message={importForm.errors.mark_file}
                            />
                            <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-4 text-sm text-[var(--dashboard-muted)]">
                                Expected headers: {expected_headers.join(', ')}
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                                disabled={importForm.processing}
                            >
                                <FileSpreadsheet className="mr-2 size-4" />
                                Import marks
                            </button>
                        </form>
                    </DashboardSection>
                </div>
            ) : null}

            <DashboardSection
                title="Manual Marks Entry"
                subtitle="The table below follows the selected class, stream, pattern, and assessment. Blank values are ignored, and saving again updates existing marks."
            >
                {subject_columns.length === 0 || student_rows.length === 0 ? (
                    <div className="rounded-[20px] border border-dashed border-[var(--dashboard-line)] bg-white/70 px-5 py-8 text-center text-sm text-[var(--dashboard-muted)]">
                        Select a class and configure subjects to begin marks
                        entry.
                    </div>
                ) : (
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            saveForm.post(routes.save, {
                                preserveScroll: true,
                            });
                        }}
                    >
                        <div className="overflow-x-auto rounded-[20px] border border-[var(--dashboard-line)]">
                            <table className="w-full min-w-[1100px] border-collapse text-sm">
                                <thead className="bg-slate-900 text-white">
                                    <tr>
                                        <th className="border border-slate-700 px-3 py-3 text-left">
                                            Sr No.
                                        </th>
                                        <th className="border border-slate-700 px-3 py-3 text-left">
                                            Roll No.
                                        </th>
                                        <th className="border border-slate-700 px-3 py-3 text-left">
                                            Student
                                        </th>
                                        {subject_columns.map((subject) => (
                                            <th
                                                key={subject.id}
                                                className="border border-slate-700 px-3 py-3 text-left"
                                            >
                                                <div>
                                                    {subjectLabel(
                                                        subject,
                                                        language,
                                                    )}
                                                </div>
                                                <div className="mt-1 text-[11px] text-slate-300">
                                                    {subject.code_en ||
                                                        subject.code_hi ||
                                                        subject.subject_type}
                                                    {subject.max_marks
                                                        ? ` • ${subject.max_marks}`
                                                        : ''}
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {student_rows.map((student, rowIndex) => (
                                        <tr
                                            key={student.id}
                                            className={
                                                rowIndex % 2 === 0
                                                    ? 'bg-white'
                                                    : 'bg-[var(--dashboard-chip)]/20'
                                            }
                                        >
                                            <td className="border border-[var(--dashboard-line)] px-3 py-3 align-top">
                                                {student.serial}
                                            </td>
                                            <td className="border border-[var(--dashboard-line)] px-3 py-3 align-top">
                                                {student.exam_roll_number ||
                                                    student.class_roll_no ||
                                                    student.admission_number ||
                                                    '-'}
                                            </td>
                                            <td className="border border-[var(--dashboard-line)] px-3 py-3 align-top">
                                                <div className="font-semibold text-[var(--dashboard-heading)]">
                                                    {student.student_name}
                                                </div>
                                                <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                    {[
                                                        student.academic_stream,
                                                        student.subject_pattern,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' • ') || ' '}
                                                </div>
                                            </td>
                                            {subject_columns.map((subject) => (
                                                <td
                                                    key={`${student.id}-${subject.id}`}
                                                    className="border border-[var(--dashboard-line)] px-2 py-2"
                                                >
                                                    <input
                                                        className="w-full rounded-[12px] border border-[var(--dashboard-line)] bg-white px-3 py-2 text-sm outline-none focus:border-violet-400"
                                                        type="number"
                                                        step="0.01"
                                                        value={
                                                            saveForm.data
                                                                .entries[
                                                                rowIndex
                                                            ]?.marks[
                                                                String(
                                                                    subject.id,
                                                                )
                                                            ] ?? ''
                                                        }
                                                        onChange={(event) =>
                                                            saveForm.setData(
                                                                'entries',
                                                                saveForm.data.entries.map(
                                                                    (
                                                                        entry,
                                                                        entryIndex,
                                                                    ) =>
                                                                        entryIndex ===
                                                                        rowIndex
                                                                            ? {
                                                                                  ...entry,
                                                                                  marks: {
                                                                                      ...entry.marks,
                                                                                      [String(
                                                                                          subject.id,
                                                                                      )]:
                                                                                          event
                                                                                              .target
                                                                                              .value,
                                                                                  },
                                                                              }
                                                                            : entry,
                                                                ),
                                                            )
                                                        }
                                                    />
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-4 flex items-center gap-3">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                                disabled={
                                    saveForm.processing ||
                                    !saveForm.data.assessment_id ||
                                    !saveForm.data.class_id
                                }
                            >
                                <Save className="mr-2 size-4" />
                                Save marks
                            </button>
                            <InputError
                                className="mt-0"
                                message={saveForm.errors.assessment_id}
                            />
                        </div>
                    </form>
                )}
            </DashboardSection>
        </div>
    );
}

MarksIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Marks Entry">{page}</TenantLayout>
);
