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

type SessionOption = {
    value: string;
    label_en: string;
    label_hi: string;
};

type ClassOption = {
    value: string;
    label_en: string;
    label_hi: string;
};

type SectionOption = {
    value: string;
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
        class_name: string | null;
        section: string | null;
        stream: string;
        pattern: string | null;
    };
    session_options: SessionOption[];
    assessment_options: AssessmentOption[];
    class_options: ClassOption[];
    section_options: SectionOption[];
    class_section_map: Record<string, string>;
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

const legacySelectClassName =
    'h-11 w-full rounded-sm border border-[#2e5ea7] bg-white px-4 text-sm text-[#1c2f4d] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] outline-none transition focus:border-[#4d90fe] focus:ring-2 focus:ring-[#93c5fd]';

const legacyLabelClassName = 'text-[15px] font-medium text-[#111827]';

function subjectLabel(subject: SubjectColumn, language: 'en' | 'hi') {
    return language === 'hi'
        ? subject.name_hi || subject.name_en
        : subject.name_en || subject.name_hi || '';
}

export default function MarksIndex({
    can_manage,
    filters,
    session_options,
    assessment_options,
    class_options,
    section_options,
    class_section_map,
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
        class_name: filters.class_name ?? '',
        section: filters.section ?? '',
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

    React.useEffect(() => {
        const classId =
            filterForm.data.class_name && filterForm.data.section
                ? class_section_map[
                      `${filterForm.data.class_name}::${filterForm.data.section}`
                  ] ?? ''
                : '';

        if (classId !== filterForm.data.class_id) {
            filterForm.setData('class_id', classId);
        }
    }, [
        class_section_map,
        filterForm,
        filterForm.data.class_id,
        filterForm.data.class_name,
        filterForm.data.section,
    ]);

    const selectedClassIsSeniorSecondary = ['11', '12'].includes(
        filterForm.data.class_name,
    );

    React.useEffect(() => {
        if (
            !selectedClassIsSeniorSecondary &&
            filterForm.data.stream === 'agriculture'
        ) {
            filterForm.setData('stream', 'all');
        }
    }, [filterForm, filterForm.data.stream, selectedClassIsSeniorSecondary]);

    const availableSectionOptions = Object.keys(class_section_map)
        .filter((key) => key.startsWith(`${filterForm.data.class_name}::`))
        .map((key) => key.split('::')[1])
        .filter(Boolean)
        .map((value) => {
            const matchedOption = section_options.find(
                (option) => option.value === value,
            );

            return (
                matchedOption ?? {
                    value,
                    label_en: value,
                    label_hi: value,
                }
            );
        });

    const availableStreamOptions: Option[] = [
        { value: 'all', label_en: 'All', label_hi: 'सभी' },
        { value: 'arts', label_en: 'Arts', label_hi: 'कला' },
        { value: 'commerce', label_en: 'Commerce', label_hi: 'वाणिज्य' },
        { value: 'science', label_en: 'Science', label_hi: 'विज्ञान' },
        ...(selectedClassIsSeniorSecondary
            ? [
                  {
                      value: 'agriculture',
                      label_en: 'Agriculture',
                      label_hi: 'कृषि',
                  },
              ]
            : []),
    ];

    React.useEffect(() => {
        if (
            filterForm.data.pattern &&
            !pattern_options.some(
                (option) => option.value === filterForm.data.pattern,
            )
        ) {
            filterForm.setData('pattern', '');
        }
    }, [filterForm, filterForm.data.pattern, pattern_options]);

    const hasSelectedBaseFilters = Boolean(filterForm.data.class_id);

    const renderSelectOptions = (
        options: Option[] | SessionOption[] | ClassOption[] | SectionOption[],
    ) =>
        options.map((option) => (
            <option key={option.value || 'all'} value={option.value}>
                {language === 'hi' ? option.label_hi : option.label_en}
            </option>
        ));

    const submitFilters = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const resolvedClassId =
            filterForm.data.class_name && filterForm.data.section
                ? class_section_map[
                      `${filterForm.data.class_name}::${filterForm.data.section}`
                  ] ?? ''
                : '';

        router.get(
            routes.index,
            {
                ...filterForm.data,
                class_id: resolvedClassId,
                stream: selectedClassIsSeniorSecondary
                    ? filterForm.data.stream
                    : 'all',
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Marks Entry System"
                subtitle="Filter by session, exam, class, section, stream, and subject, then click Show to load students for marks entry."
            >
                <div className="mb-5 flex items-center justify-between gap-3">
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

                <div className="overflow-hidden rounded-[6px] border border-[#b7d7f4] bg-[#f7f8fb]">
                    <div className="grid gap-4 bg-[#0f86d5] px-5 py-4 text-sm text-white lg:grid-cols-[1.6fr_1fr]">
                        <div className="font-medium">
                            Note:- विद्यार्थियों का परीक्षा परिणाम भरने के लिये यदि
                            विद्यार्थी Absent तो <span className="font-bold text-[#ffef3a]">1</span>{' '}
                            और Medical तो <span className="font-bold text-[#ffef3a]">2</span>{' '}
                            प्रवेश करें।
                        </div>
                        <div className="text-left font-medium text-[#ffef3a] lg:text-right">
                            1. Result Entry Instructions ({filterForm.data.session_label})
                        </div>
                    </div>

                    <div className="border-y border-[#cfe3f7] bg-white px-5 py-8">
                        <div className="overflow-hidden rounded-[4px] border border-[#c7d9ea]">
                            <div className="bg-[#051f2e] px-5 py-3 text-base font-semibold text-white">
                                Select the appropriate option
                            </div>

                            <form
                                className="space-y-4 bg-white px-4 py-5 sm:px-6"
                                onSubmit={submitFilters}
                            >
                                <div className="grid gap-4 lg:grid-cols-2">
                                    <div className="grid items-center gap-3 md:grid-cols-[140px_minmax(0,1fr)]">
                                        <label className={legacyLabelClassName}>
                                            Session
                                        </label>
                                        <select
                                            className={legacySelectClassName}
                                            value={filterForm.data.session_label}
                                            onChange={(event) =>
                                                filterForm.setData(
                                                    'session_label',
                                                    event.target.value,
                                                )
                                            }
                                        >
                                            {renderSelectOptions(session_options)}
                                        </select>
                                    </div>

                                    <div className="grid items-center gap-3 md:grid-cols-[140px_minmax(0,1fr)]">
                                        <label className={legacyLabelClassName}>
                                            Class
                                        </label>
                                        <select
                                            className={legacySelectClassName}
                                            value={filterForm.data.class_name}
                                            onChange={(event) =>
                                                filterForm.setData({
                                                    ...filterForm.data,
                                                    class_name:
                                                        event.target.value,
                                                    section: '',
                                                    class_id: '',
                                                    pattern: '',
                                                    stream:
                                                        ['11', '12'].includes(
                                                            event.target.value,
                                                        ) ||
                                                        filterForm.data
                                                            .stream !==
                                                            'agriculture'
                                                            ? filterForm.data
                                                                  .stream
                                                            : 'all',
                                                })
                                            }
                                        >
                                            <option value="">-Select Class-</option>
                                            {renderSelectOptions(class_options)}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid gap-4 lg:grid-cols-2">
                                    <div className="grid items-center gap-3 md:grid-cols-[140px_minmax(0,1fr)]">
                                        <label className={legacyLabelClassName}>
                                            Section
                                        </label>
                                        <select
                                            className={legacySelectClassName}
                                            value={filterForm.data.section}
                                            onChange={(event) =>
                                                filterForm.setData(
                                                    'section',
                                                    event.target.value,
                                                )
                                            }
                                            disabled={!filterForm.data.class_name}
                                        >
                                            <option value="">Select Section</option>
                                            {renderSelectOptions(
                                                availableSectionOptions,
                                            )}
                                        </select>
                                    </div>

                                    <div className="grid items-center gap-3 md:grid-cols-[140px_minmax(0,1fr)]">
                                        <label className={legacyLabelClassName}>
                                            Pattern
                                        </label>
                                        <select
                                            className={legacySelectClassName}
                                            value={filterForm.data.pattern}
                                            onChange={(event) =>
                                                filterForm.setData(
                                                    'pattern',
                                                    event.target.value,
                                                )
                                            }
                                            disabled={!filterForm.data.class_id}
                                        >
                                            {renderSelectOptions(
                                                pattern_options,
                                            )}
                                        </select>
                                    </div>
                                </div>

                                {selectedClassIsSeniorSecondary ? (
                                    <div className="grid gap-4 lg:grid-cols-2">
                                        <div className="grid items-center gap-3 md:grid-cols-[140px_minmax(0,1fr)]">
                                            <label className={legacyLabelClassName}>
                                                Stream
                                            </label>
                                            <select
                                                className={legacySelectClassName}
                                                value={filterForm.data.stream}
                                                onChange={(event) =>
                                                    filterForm.setData(
                                                        'stream',
                                                        event.target.value,
                                                    )
                                                }
                                            >
                                                <option value="all">
                                                    --Select Stream --
                                                </option>
                                                {renderSelectOptions(
                                                    availableStreamOptions.filter(
                                                        (option) =>
                                                            option.value !==
                                                            'all',
                                                    ),
                                                )}
                                            </select>
                                        </div>

                                        <div />
                                    </div>
                                ) : null}

                                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
                                    <div className="grid items-center gap-3 md:grid-cols-[140px_minmax(0,1fr)]">
                                        <label className={legacyLabelClassName}>
                                            Exam Accessment
                                        </label>
                                        <div>
                                            <select
                                                className={legacySelectClassName}
                                                value={filterForm.data.assessment_id}
                                                onChange={(event) =>
                                                    filterForm.setData(
                                                        'assessment_id',
                                                        event.target.value,
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    -Select Exam -
                                                </option>
                                                {assessment_options.map(
                                                    (option) => (
                                                        <option
                                                            key={option.id}
                                                            value={String(
                                                                option.id,
                                                            )}
                                                        >
                                                            {language === 'hi'
                                                                ? option.label_hi
                                                                : option.label_en}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-start gap-3 lg:justify-center">
                                        <button
                                            type="submit"
                                            className="inline-flex h-10 items-center justify-center rounded-[4px] bg-[#4d8fd8] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3b7cc4]"
                                        >
                                            Show
                                        </button>
                                        <button
                                            type="button"
                                            className="inline-flex h-10 items-center justify-center rounded-[4px] bg-[#58b64d] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#44963a]"
                                            onClick={() => {
                                                filterForm.setData({
                                                    session_label:
                                                        filters.session_label,
                                                    assessment_id: '',
                                                    class_name: '',
                                                    section: '',
                                                    class_id: '',
                                                    stream: 'all',
                                                    pattern: '',
                                                });
                                            }}
                                        >
                                            Reset
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>

                    <div className="bg-[#ff120d] px-5 py-4 text-sm font-semibold text-white">
                        आवश्यक सूचना ! विद्यार्थियों का परीक्षा परिणाम भरने के लिये
                        रोल नं. का भरना आवश्यक है |
                    </div>

                    <div className="grid gap-4 bg-[#0f86d5] px-5 py-5 text-sm text-white lg:grid-cols-[1.4fr_1fr]">
                        <div className="space-y-2">
                            <div>
                                Note:- रोल नंबर प्रविष्ट विद्यार्थियों की संख्या :
                            </div>
                            <div>
                                कृपया विद्यार्थी का परीक्षा परिणाम भरने से पहले रोल
                                नंबर की प्रविष्टि सुनिश्चित करे
                            </div>
                        </div>
                        <div className="self-center text-left font-semibold text-[#ffef3a] lg:text-center">
                            1. ENTRY OF STUDENTS ROLL NO. FOR CURRENT SESSION
                        </div>
                    </div>
                </div>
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
                                    onSuccess: () => assessmentForm.reset('name_en'),
                                });
                            }}
                        >
                            <select
                                className={inputClassName}
                                value={assessmentForm.data.session_label}
                                onChange={(event) =>
                                    assessmentForm.setData(
                                        'session_label',
                                        event.target.value,
                                    )
                                }
                            >
                                {session_options.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label_en}
                                    </option>
                                ))}
                            </select>
                            <InputError
                                className="mt-1"
                                message={assessmentForm.errors.session_label}
                            />
                            <select
                                className={inputClassName}
                                value={assessmentForm.data.name_en}
                                onChange={(event) =>
                                    assessmentForm.setData(
                                        'name_en',
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="">Select exam</option>
                                <option value="First Term Exam">
                                    First Term Exam
                                </option>
                                <option value="Second Term Exam">
                                    Second Term Exam
                                </option>
                                <option value="Half Yearly Exam">
                                    Half Yearly Exam
                                </option>
                                <option value="Annual Exam">Annual Exam</option>
                                <option value="Third Term Exam">
                                    Third Term Exam
                                </option>
                            </select>
                            <InputError
                                className="mt-1"
                                message={assessmentForm.errors.name_en}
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
                subtitle="The table below follows the selected class, section, stream, pattern, subject, and exam. Blank values are ignored, and saving again updates existing marks."
            >
                {!hasSelectedBaseFilters ? (
                    <div className="rounded-[20px] border border-dashed border-[var(--dashboard-line)] bg-white/70 px-5 py-8 text-center text-sm text-[var(--dashboard-muted)]">
                        Select session, exam, class, section, and other filters,
                        then click Show to load students.
                    </div>
                ) : subject_columns.length === 0 || student_rows.length === 0 ? (
                    <div className="rounded-[20px] border border-dashed border-[var(--dashboard-line)] bg-white/70 px-5 py-8 text-center text-sm text-[var(--dashboard-muted)]">
                        No students or subjects matched this class-section and
                        subject filter.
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
