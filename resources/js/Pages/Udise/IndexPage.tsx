import { DashboardSection } from '@/Components/DashboardPrimitives';
import { router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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
    mother_name: string | null;
    date_of_birth: string | null;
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
    const [generatedCode, setGeneratedCode] = React.useState('');
    const [copyState, setCopyState] = React.useState<'idle' | 'copied' | 'error'>('idle');
    const [mobileIndex, setMobileIndex] = React.useState(0);
    const rowTimers = React.useRef<Record<number, number>>({});
    const rowSaveClearTimers = React.useRef<Record<number, number>>({});
    const copyStateTimer = React.useRef<number | null>(null);
    const generatedCodeRef = React.useRef<HTMLTextAreaElement | null>(null);
    const rowsRef = React.useRef<StudentRow[]>(students);
    const touchStartXRef = React.useRef<number | null>(null);

    React.useEffect(() => {
        setSchoolId(filters.school_id ?? '');
        setClassName(filters.class_name);
        setSection(filters.section);
        setRows(students);
        setMobileIndex(0);
        setGeneratedCode('');
        setCopyState('idle');
    }, [filters.class_name, filters.school_id, filters.section, students]);

    React.useEffect(() => {
        rowsRef.current = rows;
    }, [rows]);

    React.useEffect(() => {
        return () => {
            Object.values(rowTimers.current).forEach((timer) => window.clearTimeout(timer));
            Object.values(rowSaveClearTimers.current).forEach((timer) => window.clearTimeout(timer));
            if (copyStateTimer.current) {
                window.clearTimeout(copyStateTimer.current);
            }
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

    const goToPreviousStudent = () => {
        setMobileIndex((current) =>
            rows.length === 0 ? 0 : (current - 1 + rows.length) % rows.length,
        );
    };

    const goToNextStudent = () => {
        setMobileIndex((current) =>
            rows.length === 0 ? 0 : (current + 1) % rows.length,
        );
    };

    const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
        touchStartXRef.current = event.changedTouches[0]?.clientX ?? null;
    };

    const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
        const startX = touchStartXRef.current;
        const endX = event.changedTouches[0]?.clientX ?? null;

        touchStartXRef.current = null;

        if (startX === null || endX === null) {
            return;
        }

        const deltaX = endX - startX;

        if (Math.abs(deltaX) < 48) {
            return;
        }

        if (deltaX > 0) {
            goToPreviousStudent();
            return;
        }

        goToNextStudent();
    };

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
        setCopyState('idle');
    };

    const copyGeneratedCode = async () => {
        if (!generatedCode) {
            return;
        }

        if (copyStateTimer.current) {
            window.clearTimeout(copyStateTimer.current);
        }

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(generatedCode);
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

    const mobileStudent = rows[mobileIndex];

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
                    <div className="space-y-4">
                        {mobileStudent ? (
                            <div className="md:hidden">
                                <div className="mb-3 flex items-center justify-between gap-3">
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-sm font-semibold text-[var(--dashboard-heading)]"
                                        onClick={goToPreviousStudent}
                                    >
                                        <ChevronLeft className="size-4" />
                                        Prev
                                    </button>
                                    <div className="text-center text-sm font-semibold text-[var(--dashboard-muted)]">
                                        {mobileIndex + 1} / {rows.length}
                                    </div>
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-sm font-semibold text-[var(--dashboard-heading)]"
                                        onClick={goToNextStudent}
                                    >
                                        Next
                                        <ChevronRight className="size-4" />
                                    </button>
                                </div>

                                <div
                                    className="relative overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.94),rgba(255,255,255,0.88))] p-5 shadow-[var(--dashboard-shadow)] backdrop-blur dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.94),rgba(19,31,51,0.92))]"
                                    onTouchStart={handleTouchStart}
                                    onTouchEnd={handleTouchEnd}
                                >
                                    <button
                                        type="button"
                                        aria-label="Previous student"
                                        className="absolute top-1/2 left-2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--dashboard-line)] bg-white/90 text-[var(--dashboard-heading)] shadow-sm dark:bg-slate-900/90"
                                        onClick={goToPreviousStudent}
                                    >
                                        <ChevronLeft className="size-5" />
                                    </button>

                                    <button
                                        type="button"
                                        aria-label="Next student"
                                        className="absolute top-1/2 right-2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--dashboard-line)] bg-white/90 text-[var(--dashboard-heading)] shadow-sm dark:bg-slate-900/90"
                                        onClick={goToNextStudent}
                                    >
                                        <ChevronRight className="size-5" />
                                    </button>

                                    <div className="space-y-5 px-2">
                                        <div className="pr-10 pl-10 text-center">
                                            <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                                {mobileStudent.name}
                                            </div>
                                            <div className="mt-2 text-xs leading-6 text-[var(--dashboard-muted)]">
                                                Adm No: {mobileStudent.admission_number || 'NA'}
                                            </div>
                                            <div className="text-xs leading-6 text-[var(--dashboard-muted)]">
                                                Class: {[mobileStudent.class_name, mobileStudent.section].filter(Boolean).join(' - ') || 'Unassigned'}
                                            </div>
                                            <div className="text-xs leading-6 text-[var(--dashboard-muted)]">
                                                Roll No: {mobileStudent.class_roll_no || 'NA'}
                                            </div>
                                            <div className="text-xs leading-6 text-[var(--dashboard-muted)]">
                                                Father: {mobileStudent.father_name || 'NA'}
                                            </div>
                                        </div>

                                        <div
                                            className={`rounded-[16px] border px-4 py-3 text-center text-sm font-semibold ${
                                                saveStates[mobileStudent.id]?.tone === 'error'
                                                    ? 'border-rose-200 bg-rose-50/90 dark:border-rose-500/30 dark:bg-rose-500/10'
                                                    : saveStates[mobileStudent.id]?.tone === 'saved'
                                                      ? 'border-emerald-200 bg-emerald-50/90 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                                                      : saveStates[mobileStudent.id]?.tone === 'saving'
                                                        ? 'border-amber-200 bg-amber-50/90 dark:border-amber-500/30 dark:bg-amber-500/10'
                                                        : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55'
                                            } ${statusClassName(saveStates[mobileStudent.id])}`}
                                        >
                                            {saveStates[mobileStudent.id]?.message || 'Idle'}
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    Progression Status
                                                </label>
                                                <select
                                                    className={`${inputClassName} appearance-none`}
                                                    value={mobileStudent.udise_progression_status ?? ''}
                                                    onChange={(event) => {
                                                        const value = event.target.value === '' ? null : Number(event.target.value);
                                                        updateRow(mobileStudent.id, 'udise_progression_status', value);
                                                        queueSave(mobileStudent.id, 150);
                                                    }}
                                                >
                                                    <option value="">Select</option>
                                                    {options.progression_statuses.map((option) => (
                                                        <option key={option.value} value={option.value}>
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    Marks in Percentage (%)
                                                </label>
                                                <input
                                                    className={inputClassName}
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={3}
                                                    value={mobileStudent.udise_marks_percentage ?? ''}
                                                    onChange={(event) => {
                                                        const sanitized = event.target.value.replace(/\D/g, '').slice(0, 3);
                                                        updateRow(
                                                            mobileStudent.id,
                                                            'udise_marks_percentage',
                                                            sanitized === '' ? null : Number(sanitized),
                                                        );
                                                        queueSave(mobileStudent.id, 650);
                                                    }}
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    No. of Days School attended
                                                </label>
                                                <input
                                                    className={inputClassName}
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={3}
                                                    value={mobileStudent.udise_days_attended ?? ''}
                                                    onChange={(event) => {
                                                        const sanitized = event.target.value.replace(/\D/g, '').slice(0, 3);
                                                        updateRow(
                                                            mobileStudent.id,
                                                            'udise_days_attended',
                                                            sanitized === '' ? null : Number(sanitized),
                                                        );
                                                        queueSave(mobileStudent.id, 650);
                                                    }}
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                                                    Schooling Status (2026-27)
                                                </label>
                                                <select
                                                    className={`${inputClassName} appearance-none`}
                                                    value={mobileStudent.udise_schooling_status ?? ''}
                                                    onChange={(event) => {
                                                        const value = event.target.value === '' ? null : Number(event.target.value);
                                                        updateRow(mobileStudent.id, 'udise_schooling_status', value);
                                                        queueSave(mobileStudent.id, 150);
                                                    }}
                                                >
                                                    <option value="">Select</option>
                                                    {options.schooling_statuses.map((option) => (
                                                        <option key={option.value} value={option.value}>
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="text-center text-xs text-[var(--dashboard-muted)]">
                                            Swipe left or right to move between students.
                                        </div>
                                    </div>
                                </div>
                            </div>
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
                    </div>
                )}
            </DashboardSection>

            <DashboardSection
                title="Generated JS Code"
                subtitle="Build browser script from the currently loaded student records and their latest UDISE values."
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
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-6 py-3 text-sm font-semibold text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]/90 disabled:opacity-50"
                            onClick={() => {
                                void copyGeneratedCode();
                            }}
                            disabled={!generatedCode}
                        >
                            {copyState === 'copied'
                                ? 'Copied'
                                : copyState === 'error'
                                  ? 'Copy failed'
                                  : 'Copy JS Code'}
                        </button>
                    </div>

                    {generatedCode ? (
                        <textarea
                            ref={generatedCodeRef}
                            className="min-h-[28rem] w-full rounded-[18px] border border-[var(--dashboard-line)] bg-white/90 px-4 py-4 font-mono text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                            value={generatedCode}
                            readOnly
                        />
                    ) : (
                        <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-8 text-sm text-[var(--dashboard-muted)]">
                            Click the button to generate updated student JS for the current filtered list.
                        </div>
                    )}
                </div>
            </DashboardSection>
        </div>
    );
}
