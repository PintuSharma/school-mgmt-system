import { Link } from '@inertiajs/react';
import { ArrowRight, Armchair, Printer } from 'lucide-react';
import React, { useState } from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type ExamRow = {
    id: number;
    name: string;
    date: string;
    max_score: number;
    pass_score: number;
    school_class?: {
        name: string;
    };
    subject?: {
        name: string;
    };
};

type ExamsProps = {
    exams: {
        data: ExamRow[];
    };
    date_sheet: {
        school_name: string;
        title_en: string;
        title_hi: string;
        note_en: string;
        note_hi: string;
        language_mode: 'english' | 'hindi' | 'bilingual';
        classes: {
            id: number;
            name_en: string;
            name_hi: string;
        }[];
        rows: {
            date: string;
            date_label: string;
            day_label_en: string;
            day_label_hi: string;
            is_holiday: boolean;
            holiday_label_en?: string;
            holiday_label_hi?: string;
            shift_rows: {
                shift_key: string;
                shift_label_en: string;
                shift_label_hi: string;
                class_cells: {
                    class_id: number;
                    subjects: {
                        en: string;
                        hi: string;
                    }[];
                }[];
            }[];
        }[];
    };
    routes: {
        seating_arrangement: string | null;
    };
};

type LanguageMode = 'english' | 'hindi' | 'bilingual';

function displayText(
    english: string | null | undefined,
    hindi: string | null | undefined,
    mode: LanguageMode,
) {
    if (mode === 'english') {
        return english || hindi || ' ';
    }

    if (mode === 'hindi') {
        return hindi || english || ' ';
    }

    if (!english && !hindi) {
        return ' ';
    }

    if (english === hindi || !english || !hindi) {
        return english || hindi || ' ';
    }

    return `${hindi}\n${english}`;
}

function DateSheetPrintPreview({
    dateSheet,
    languageMode,
}: {
    dateSheet: ExamsProps['date_sheet'];
    languageMode: LanguageMode;
}) {
    if (dateSheet.rows.length === 0 || dateSheet.classes.length === 0) {
        return (
            <div className="rounded-[20px] border border-dashed border-[var(--dashboard-line)] bg-white/80 px-5 py-8 text-center text-sm text-[var(--dashboard-muted)]">
                Exam datesheet preview will appear here once exam records with
                class, subject, and date are available.
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-[20px] border border-stone-300 bg-white shadow-sm print:overflow-visible print:rounded-none print:border-none print:shadow-none">
            <div className="min-w-[980px] p-3 print:min-w-0 print:p-0">
                <div className="border border-stone-400 print:border-black">
                    <div className="border-b border-stone-400 px-4 py-3 text-center print:px-2 print:py-2">
                        <div className="text-lg font-bold text-black print:text-[20px]">
                            {dateSheet.school_name}
                        </div>
                        <div className="text-xl font-extrabold whitespace-pre-line text-black print:text-[26px]">
                            {displayText(
                                dateSheet.title_en,
                                dateSheet.title_hi,
                                languageMode,
                            )}
                        </div>
                        <div className="mt-1 text-sm font-semibold whitespace-pre-line text-black print:text-[12px]">
                            {displayText(
                                dateSheet.note_en,
                                dateSheet.note_hi,
                                languageMode,
                            )}
                        </div>
                    </div>

                    <table className="w-full border-collapse text-center text-sm text-black print:text-[13px]">
                        <thead>
                            <tr className="bg-yellow-300 print:bg-yellow-300">
                                <th className="border border-stone-400 px-2 py-2 font-bold print:border-black">
                                    {displayText(
                                        'S.No.',
                                        'क्र.सं.',
                                        languageMode,
                                    )}
                                </th>
                                <th className="border border-stone-400 px-2 py-2 font-bold print:border-black">
                                    {displayText(
                                        'Date',
                                        'दिनांक',
                                        languageMode,
                                    )}
                                </th>
                                <th className="border border-stone-400 px-2 py-2 font-bold print:border-black">
                                    {displayText('Shift', 'पारी', languageMode)}
                                </th>
                                {dateSheet.classes.map((schoolClass) => (
                                    <th
                                        key={schoolClass.id}
                                        className="border border-stone-400 px-2 py-2 font-bold whitespace-pre-line print:border-black"
                                    >
                                        {displayText(
                                            schoolClass.name_en,
                                            schoolClass.name_hi,
                                            languageMode,
                                        )}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {dateSheet.rows.map((row, index) =>
                                row.is_holiday ? (
                                    <tr
                                        key={row.date}
                                        className="bg-yellow-200/80 print:bg-yellow-200"
                                    >
                                        <td className="border border-stone-400 px-2 py-2 font-semibold print:border-black">
                                            {index + 1}
                                        </td>
                                        <td
                                            colSpan={
                                                dateSheet.classes.length + 2
                                            }
                                            className="border border-stone-400 px-2 py-2 font-bold whitespace-pre-line text-red-600 print:border-black"
                                        >
                                            {displayText(
                                                row.holiday_label_en,
                                                row.holiday_label_hi,
                                                languageMode,
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    row.shift_rows.map(
                                        (shiftRow, shiftIndex) => (
                                            <tr
                                                key={`${row.date}-${shiftRow.shift_key}`}
                                                className="align-middle"
                                            >
                                                {shiftIndex === 0 ? (
                                                    <>
                                                        <td
                                                            rowSpan={
                                                                row.shift_rows
                                                                    .length
                                                            }
                                                            className="border border-stone-400 px-2 py-3 font-semibold print:border-black"
                                                        >
                                                            {index + 1}
                                                        </td>
                                                        <td
                                                            rowSpan={
                                                                row.shift_rows
                                                                    .length
                                                            }
                                                            className="border border-stone-400 px-2 py-3 leading-5 font-semibold print:border-black"
                                                        >
                                                            <div>
                                                                {row.date_label}
                                                            </div>
                                                            <div className="whitespace-pre-line">
                                                                {displayText(
                                                                    row.day_label_en,
                                                                    row.day_label_hi,
                                                                    languageMode,
                                                                )}
                                                            </div>
                                                        </td>
                                                    </>
                                                ) : null}
                                                <td className="border border-stone-400 px-2 py-3 whitespace-pre-line print:border-black">
                                                    {displayText(
                                                        shiftRow.shift_label_en,
                                                        shiftRow.shift_label_hi,
                                                        languageMode,
                                                    )}
                                                </td>
                                                {dateSheet.classes.map(
                                                    (schoolClass) => {
                                                        const cell =
                                                            shiftRow.class_cells.find(
                                                                (item) =>
                                                                    item.class_id ===
                                                                    schoolClass.id,
                                                            );

                                                        return (
                                                            <td
                                                                key={`${row.date}-${shiftRow.shift_key}-${schoolClass.id}`}
                                                                className="border border-stone-400 px-2 py-3 align-middle leading-5 print:border-black"
                                                            >
                                                                {cell?.subjects
                                                                    .length ? (
                                                                    <div className="font-medium whitespace-pre-line">
                                                                        {cell.subjects
                                                                            .map(
                                                                                (
                                                                                    subject,
                                                                                ) =>
                                                                                    displayText(
                                                                                        subject.en,
                                                                                        subject.hi,
                                                                                        languageMode,
                                                                                    ),
                                                                            )
                                                                            .join(
                                                                                '\n',
                                                                            )}
                                                                    </div>
                                                                ) : (
                                                                    <span>
                                                                        &nbsp;
                                                                    </span>
                                                                )}
                                                            </td>
                                                        );
                                                    },
                                                )}
                                            </tr>
                                        ),
                                    )
                                ),
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default function ExamsIndex({
    exams,
    date_sheet: dateSheet,
    routes,
}: ExamsProps) {
    const [languageMode, setLanguageMode] = useState<LanguageMode>(
        dateSheet.language_mode,
    );

    return (
        <div className="space-y-6">
            {routes.seating_arrangement ? (
                <div className="print:hidden">
                    <DashboardSection
                        title="Seating Arrangement"
                        subtitle="Build room-wise seating arrangements with row, column, single-seat, double-seat, and skipped roll-number handling, then print each room in a clean exam format."
                        action={
                            <Link
                                href={routes.seating_arrangement}
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                            >
                                <Armchair className="mr-2 size-4" />
                                Open seating arrangement
                            </Link>
                        }
                    >
                        <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-5 text-sm leading-6 text-[var(--dashboard-muted)]">
                            Set school name, exam name, room number, rows,
                            columns, and per-column roll ranges. The preview
                            prints each room with a seating table on top and
                            range description below.
                        </div>
                    </DashboardSection>
                </div>
            ) : null}

            <DashboardSection
                title="Exam Datesheet"
                subtitle="A print-ready datesheet styled to match the board-style sample layout, grouped by date and class."
                action={
                    <div className="flex items-center gap-3 print:hidden">
                        <select
                            value={languageMode}
                            onChange={(event) =>
                                setLanguageMode(
                                    event.target.value as LanguageMode,
                                )
                            }
                            className="rounded-[14px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                        >
                            <option value="hindi">Hindi</option>
                            <option value="english">English</option>
                            <option value="bilingual">Hindi + English</option>
                        </select>

                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                        >
                            <Printer className="mr-2 size-4" />
                            Print datesheet
                        </button>
                    </div>
                }
            >
                <div className="print:hidden">
                    <div className="mb-4 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-4 py-3 text-sm leading-6 text-[var(--dashboard-muted)]">
                        Choose Hindi, English, or Hindi + English, then print
                        the same board-style datesheet. Holiday rows are added
                        automatically for dates between the first and last exam
                        that have no exam entries.
                    </div>
                </div>

                <div className="print:m-0 print:p-0">
                    <DateSheetPrintPreview
                        dateSheet={dateSheet}
                        languageMode={languageMode}
                    />
                </div>
            </DashboardSection>

            <div className="print:hidden">
                <DashboardSection
                    title="Exam Schedule"
                    subtitle="Review the exam list currently available for this school tenant."
                >
                    <DataTable
                        ajaxUrl={window.location.pathname}
                        defaultPageLength={25}
                        columns={[
                            { label: 'Name', key: 'name' },
                            {
                                label: 'Class',
                                key: 'school_class',
                                orderable: false,
                                render: (exam: ExamRow) =>
                                    exam.school_class?.name ?? '-',
                            },
                            {
                                label: 'Subject',
                                key: 'subject',
                                orderable: false,
                                render: (exam: ExamRow) =>
                                    exam.subject?.name ?? '-',
                            },
                            { label: 'Date', key: 'date' },
                            { label: 'Max', key: 'max_score' },
                            { label: 'Pass', key: 'pass_score' },
                        ]}
                        rows={exams.data}
                    />

                    {routes.seating_arrangement ? (
                        <div className="mt-4 flex justify-end">
                            <Link
                                href={routes.seating_arrangement}
                                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                            >
                                Open seating arrangement
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    ) : null}
                </DashboardSection>
            </div>
        </div>
    );
}

ExamsIndex.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
