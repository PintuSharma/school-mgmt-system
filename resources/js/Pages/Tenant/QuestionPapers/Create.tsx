import FormCard from '@/Components/FormCard';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import React from 'react';

type ClassOption = {
    id: number;
    name: string;
    section: string;
    label: string;
};

type SubjectOption = {
    id: number;
    class_id: number | null;
    label: string;
};

type ExamOption = {
    id: number;
    label: string;
};

type QuestionDraft = {
    question_type: string;
    difficulty_level: string;
    marks: string;
    answer_lines: string;
    text_en: string;
    text_hi: string;
    options_en: string[];
    options_hi: string[];
};

type SectionDraft = {
    title_en: string;
    title_hi: string;
    instructions_en: string;
    instructions_hi: string;
    question_type: string;
    marks_per_question: string;
    answer_word_limit: string;
    questions: QuestionDraft[];
};

type PaperForm = {
    title: string;
    exam_type: string;
    language_mode: string;
    status: string;
    paper_code: string;
    series: string;
    set_number: string;
    academic_session: string;
    class_id: string;
    subject_id: string;
    exam_id: string;
    scheduled_on: string;
    duration_minutes: string;
    max_marks: string;
    pass_marks: string;
    instructions_en: string;
    instructions_hi: string;
    header_notes_en: string;
    header_notes_hi: string;
    footer_notes_en: string;
    footer_notes_hi: string;
    pdf_settings: {
        show_qr_note: boolean;
        show_roll_boxes: boolean;
        show_watermark: boolean;
    };
    sections: SectionDraft[];
};

type Props = {
    paper: PaperForm;
    class_options: ClassOption[];
    subject_options: SubjectOption[];
    exam_options: ExamOption[];
    submit_url: string;
    index_url: string;
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

const textareaClassName = `${inputClassName} min-h-[110px]`;

function createBlankQuestion(): QuestionDraft {
    return {
        question_type: 'objective',
        difficulty_level: 'easy',
        marks: '1',
        answer_lines: '0',
        text_en: '',
        text_hi: '',
        options_en: ['Option A', 'Option B', 'Option C', 'Option D'],
        options_hi: ['विकल्प A', 'विकल्प B', 'विकल्प C', 'विकल्प D'],
    };
}

export default function QuestionPaperCreate({
    paper,
    class_options,
    subject_options,
    exam_options,
    submit_url,
    index_url,
}: Props) {
    const form = useForm<PaperForm>(paper);
    const selectedClassOption = React.useMemo(
        () =>
            class_options.find(
                (option) => option.id === Number(form.data.class_id),
            ) ?? null,
        [class_options, form.data.class_id],
    );
    const [selectedClassName, setSelectedClassName] = React.useState(
        selectedClassOption?.name ?? '',
    );
    const [selectedSection, setSelectedSection] = React.useState(
        selectedClassOption?.section ?? '',
    );
    const selectedClassId = form.data.class_id
        ? Number(form.data.class_id)
        : null;
    const classNames = React.useMemo(
        () =>
            Array.from(new Set(class_options.map((option) => option.name))).filter(
                Boolean,
            ),
        [class_options],
    );
    const availableSections = React.useMemo(
        () =>
            class_options.filter(
                (option) => option.name === selectedClassName,
            ),
        [class_options, selectedClassName],
    );
    const filteredSubjects = subject_options.filter(
        (subject) => !selectedClassId || subject.class_id === selectedClassId,
    );

    React.useEffect(() => {
        setSelectedClassName(selectedClassOption?.name ?? '');
        setSelectedSection(selectedClassOption?.section ?? '');
    }, [selectedClassOption]);

    const updateSection = (
        sectionIndex: number,
        updater: (section: SectionDraft) => SectionDraft,
    ) => {
        form.setData(
            'sections',
            form.data.sections.map((section, index) =>
                index === sectionIndex ? updater(section) : section,
            ),
        );
    };

    const updateQuestion = (
        sectionIndex: number,
        questionIndex: number,
        updater: (question: QuestionDraft) => QuestionDraft,
    ) => {
        updateSection(sectionIndex, (section) => ({
            ...section,
            questions: section.questions.map((question, index) =>
                index === questionIndex ? updater(question) : question,
            ),
        }));
    };

    return (
        <div className="space-y-6">
            <FormCard
                title="Question paper setup"
                description="Create school-side test, ardhvarshik, and varshik papers with bilingual instructions and section-wise questions. The saved preview is print-ready for browser PDF export."
            >
                <form
                    className="space-y-6"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(submit_url);
                    }}
                >
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <Field label="Title" error={form.errors.title}>
                            <input
                                className={inputClassName}
                                value={form.data.title}
                                onChange={(event) =>
                                    form.setData('title', event.target.value)
                                }
                            />
                        </Field>
                        <Field label="Exam type" error={form.errors.exam_type}>
                            <select
                                className={inputClassName}
                                value={form.data.exam_type}
                                onChange={(event) =>
                                    form.setData(
                                        'exam_type',
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="test">Test</option>
                                <option value="ardhvarshik">Ardhvarshik</option>
                                <option value="varshik">Varshik</option>
                            </select>
                        </Field>
                        <Field
                            label="Language mode"
                            error={form.errors.language_mode}
                        >
                            <select
                                className={inputClassName}
                                value={form.data.language_mode}
                                onChange={(event) =>
                                    form.setData(
                                        'language_mode',
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="english">English</option>
                                <option value="hindi">Hindi</option>
                                <option value="bilingual">
                                    Hindi + English
                                </option>
                            </select>
                        </Field>
                        <Field label="Status" error={form.errors.status}>
                            <select
                                className={inputClassName}
                                value={form.data.status}
                                onChange={(event) =>
                                    form.setData('status', event.target.value)
                                }
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                        </Field>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <Field label="Class" error={form.errors.class_id}>
                            <select
                                className={inputClassName}
                                value={selectedClassName}
                                onChange={(event) => {
                                    setSelectedClassName(event.target.value);
                                    setSelectedSection('');
                                    form.setData('class_id', '');
                                    form.setData('subject_id', '');
                                }}
                            >
                                <option value="">Select class</option>
                                {classNames.map((name) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Section" error={form.errors.class_id}>
                            <select
                                className={inputClassName}
                                value={selectedSection}
                                onChange={(event) => {
                                    const nextSection = event.target.value;
                                    setSelectedSection(nextSection);
                                    const matchedClass = class_options.find(
                                        (option) =>
                                            option.name ===
                                                selectedClassName &&
                                            option.section === nextSection,
                                    );
                                    form.setData(
                                        'class_id',
                                        matchedClass
                                            ? String(matchedClass.id)
                                            : '',
                                    );
                                    form.setData('subject_id', '');
                                }}
                                disabled={!selectedClassName}
                            >
                                <option value="">Select section</option>
                                {availableSections.map((option) => (
                                    <option
                                        key={`${option.name}-${option.section}-${option.id}`}
                                        value={option.section}
                                    >
                                        {option.section}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Subject" error={form.errors.subject_id}>
                            <select
                                className={inputClassName}
                                value={form.data.subject_id}
                                onChange={(event) =>
                                    form.setData(
                                        'subject_id',
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="">Select subject</option>
                                {filteredSubjects.map((option) => (
                                    <option key={option.id} value={option.id}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field
                            label="Exam schedule"
                            error={form.errors.exam_id}
                        >
                            <select
                                className={inputClassName}
                                value={form.data.exam_id}
                                onChange={(event) =>
                                    form.setData('exam_id', event.target.value)
                                }
                            >
                                <option value="">Optional exam link</option>
                                {exam_options.map((option) => (
                                    <option key={option.id} value={option.id}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field
                            label="Exam date"
                            error={form.errors.scheduled_on}
                        >
                            <input
                                className={inputClassName}
                                type="date"
                                value={form.data.scheduled_on}
                                onChange={(event) =>
                                    form.setData(
                                        'scheduled_on',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
                        <Field label="Series">
                            <input
                                className={inputClassName}
                                value={form.data.series}
                                onChange={(event) =>
                                    form.setData('series', event.target.value)
                                }
                            />
                        </Field>
                        <Field label="Set number">
                            <input
                                className={inputClassName}
                                value={form.data.set_number}
                                onChange={(event) =>
                                    form.setData(
                                        'set_number',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field label="Paper code">
                            <input
                                className={inputClassName}
                                value={form.data.paper_code}
                                onChange={(event) =>
                                    form.setData(
                                        'paper_code',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field label="Academic session">
                            <input
                                className={inputClassName}
                                value={form.data.academic_session}
                                onChange={(event) =>
                                    form.setData(
                                        'academic_session',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field
                            label="Minutes"
                            error={form.errors.duration_minutes}
                        >
                            <input
                                className={inputClassName}
                                type="number"
                                min="1"
                                value={form.data.duration_minutes}
                                onChange={(event) =>
                                    form.setData(
                                        'duration_minutes',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field label="Max / Pass marks">
                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    className={inputClassName}
                                    type="number"
                                    min="1"
                                    value={form.data.max_marks}
                                    onChange={(event) =>
                                        form.setData(
                                            'max_marks',
                                            event.target.value,
                                        )
                                    }
                                />
                                <input
                                    className={inputClassName}
                                    type="number"
                                    min="0"
                                    value={form.data.pass_marks}
                                    onChange={(event) =>
                                        form.setData(
                                            'pass_marks',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                        </Field>
                    </div>

                    <div className="grid gap-4 xl:grid-cols-2">
                        <Field
                            label="Instructions (English)"
                            error={form.errors.instructions_en}
                        >
                            <textarea
                                className={textareaClassName}
                                value={form.data.instructions_en}
                                onChange={(event) =>
                                    form.setData(
                                        'instructions_en',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field
                            label="Instructions (Hindi)"
                            error={form.errors.instructions_hi}
                        >
                            <textarea
                                className={textareaClassName}
                                value={form.data.instructions_hi}
                                onChange={(event) =>
                                    form.setData(
                                        'instructions_hi',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field label="Header note (English)">
                            <textarea
                                className={textareaClassName}
                                value={form.data.header_notes_en}
                                onChange={(event) =>
                                    form.setData(
                                        'header_notes_en',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field label="Header note (Hindi)">
                            <textarea
                                className={textareaClassName}
                                value={form.data.header_notes_hi}
                                onChange={(event) =>
                                    form.setData(
                                        'header_notes_hi',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field label="Footer note (English)">
                            <textarea
                                className={textareaClassName}
                                value={form.data.footer_notes_en}
                                onChange={(event) =>
                                    form.setData(
                                        'footer_notes_en',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field label="Footer note (Hindi)">
                            <textarea
                                className={textareaClassName}
                                value={form.data.footer_notes_hi}
                                onChange={(event) =>
                                    form.setData(
                                        'footer_notes_hi',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                    </div>

                    <div className="grid gap-4 rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-5 md:grid-cols-3">
                        <ToggleField
                            label="Show QR note"
                            checked={form.data.pdf_settings.show_qr_note}
                            onChange={(checked) =>
                                form.setData('pdf_settings', {
                                    ...form.data.pdf_settings,
                                    show_qr_note: checked,
                                })
                            }
                        />
                        <ToggleField
                            label="Show roll boxes"
                            checked={form.data.pdf_settings.show_roll_boxes}
                            onChange={(checked) =>
                                form.setData('pdf_settings', {
                                    ...form.data.pdf_settings,
                                    show_roll_boxes: checked,
                                })
                            }
                        />
                        <ToggleField
                            label="Show watermark"
                            checked={form.data.pdf_settings.show_watermark}
                            onChange={(checked) =>
                                form.setData('pdf_settings', {
                                    ...form.data.pdf_settings,
                                    show_watermark: checked,
                                })
                            }
                        />
                    </div>

                    <div className="space-y-5">
                        {form.data.sections.map((section, sectionIndex) => (
                            <div
                                key={`section-${sectionIndex}`}
                                className="rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,244,255,0.92))] p-5 dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.96),rgba(19,31,51,0.92))]"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <div className="text-xs font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                            Section {sectionIndex + 1}
                                        </div>
                                        <div className="mt-1 text-lg font-semibold text-[var(--dashboard-heading)]">
                                            Question block
                                        </div>
                                    </div>
                                    {form.data.sections.length > 1 ? (
                                        <button
                                            type="button"
                                            className="inline-flex items-center justify-center rounded-[14px] border border-rose-300/70 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                            onClick={() =>
                                                form.setData(
                                                    'sections',
                                                    form.data.sections.filter(
                                                        (_, index) =>
                                                            index !==
                                                            sectionIndex,
                                                    ),
                                                )
                                            }
                                        >
                                            <Trash2 className="mr-2 size-4" />
                                            Remove section
                                        </button>
                                    ) : null}
                                </div>

                                <div className="mt-5 grid gap-4 xl:grid-cols-2">
                                    <Field
                                        label="Section title (English)"
                                        error={
                                            form.errors[
                                                `sections.${sectionIndex}.title_en`
                                            ]
                                        }
                                    >
                                        <input
                                            className={inputClassName}
                                            value={section.title_en}
                                            onChange={(event) =>
                                                updateSection(
                                                    sectionIndex,
                                                    (item) => ({
                                                        ...item,
                                                        title_en:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Section title (Hindi)"
                                        error={
                                            form.errors[
                                                `sections.${sectionIndex}.title_hi`
                                            ]
                                        }
                                    >
                                        <input
                                            className={inputClassName}
                                            value={section.title_hi}
                                            onChange={(event) =>
                                                updateSection(
                                                    sectionIndex,
                                                    (item) => ({
                                                        ...item,
                                                        title_hi:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Section note (English)"
                                        error={
                                            form.errors[
                                                `sections.${sectionIndex}.instructions_en`
                                            ]
                                        }
                                    >
                                        <textarea
                                            className={textareaClassName}
                                            value={section.instructions_en}
                                            onChange={(event) =>
                                                updateSection(
                                                    sectionIndex,
                                                    (item) => ({
                                                        ...item,
                                                        instructions_en:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Section note (Hindi)"
                                        error={
                                            form.errors[
                                                `sections.${sectionIndex}.instructions_hi`
                                            ]
                                        }
                                    >
                                        <textarea
                                            className={textareaClassName}
                                            value={section.instructions_hi}
                                            onChange={(event) =>
                                                updateSection(
                                                    sectionIndex,
                                                    (item) => ({
                                                        ...item,
                                                        instructions_hi:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        />
                                    </Field>
                                </div>

                                <div className="mt-4 grid gap-4 md:grid-cols-3">
                                    <Field label="Section type">
                                        <select
                                            className={inputClassName}
                                            value={section.question_type}
                                            onChange={(event) =>
                                                updateSection(
                                                    sectionIndex,
                                                    (item) => ({
                                                        ...item,
                                                        question_type:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        >
                                            <option value="objective">
                                                Objective
                                            </option>
                                            <option value="short">
                                                Short answer
                                            </option>
                                            <option value="long">
                                                Long answer
                                            </option>
                                            <option value="mixed">Mixed</option>
                                        </select>
                                    </Field>
                                    <Field label="Marks per question">
                                        <input
                                            className={inputClassName}
                                            type="number"
                                            min="0"
                                            value={section.marks_per_question}
                                            onChange={(event) =>
                                                updateSection(
                                                    sectionIndex,
                                                    (item) => ({
                                                        ...item,
                                                        marks_per_question:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field label="Word limit">
                                        <input
                                            className={inputClassName}
                                            type="number"
                                            min="0"
                                            value={section.answer_word_limit}
                                            onChange={(event) =>
                                                updateSection(
                                                    sectionIndex,
                                                    (item) => ({
                                                        ...item,
                                                        answer_word_limit:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        />
                                    </Field>
                                </div>

                                <div className="mt-6 space-y-4">
                                    {section.questions.map(
                                        (question, questionIndex) => (
                                            <div
                                                key={`question-${questionIndex}`}
                                                className="rounded-[20px] border border-[var(--dashboard-line)] bg-white/80 p-4 dark:bg-white/5"
                                            >
                                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                        Question{' '}
                                                        {questionIndex + 1}
                                                    </div>
                                                    {section.questions.length >
                                                    1 ? (
                                                        <button
                                                            type="button"
                                                            className="inline-flex items-center rounded-[12px] border border-rose-300/70 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                                            onClick={() =>
                                                                updateSection(
                                                                    sectionIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        questions:
                                                                            item.questions.filter(
                                                                                (
                                                                                    _,
                                                                                    index,
                                                                                ) =>
                                                                                    index !==
                                                                                    questionIndex,
                                                                            ),
                                                                    }),
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="mr-2 size-3.5" />
                                                            Remove
                                                        </button>
                                                    ) : null}
                                                </div>

                                                <div className="mt-4 grid gap-4 md:grid-cols-4">
                                                    <Field
                                                        label="Type"
                                                        error={
                                                            form.errors[
                                                                `sections.${sectionIndex}.questions.${questionIndex}.question_type`
                                                            ]
                                                        }
                                                    >
                                                        <select
                                                            className={
                                                                inputClassName
                                                            }
                                                            value={
                                                                question.question_type
                                                            }
                                                            onChange={(event) =>
                                                                updateQuestion(
                                                                    sectionIndex,
                                                                    questionIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        question_type:
                                                                            event
                                                                                .target
                                                                                .value,
                                                                    }),
                                                                )
                                                            }
                                                        >
                                                            <option value="objective">
                                                                Objective
                                                            </option>
                                                            <option value="short">
                                                                Short answer
                                                            </option>
                                                            <option value="long">
                                                                Long answer
                                                            </option>
                                                        </select>
                                                    </Field>
                                                    <Field label="Difficulty">
                                                        <select
                                                            className={
                                                                inputClassName
                                                            }
                                                            value={
                                                                question.difficulty_level
                                                            }
                                                            onChange={(event) =>
                                                                updateQuestion(
                                                                    sectionIndex,
                                                                    questionIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        difficulty_level:
                                                                            event
                                                                                .target
                                                                                .value,
                                                                    }),
                                                                )
                                                            }
                                                        >
                                                            <option value="easy">
                                                                Easy
                                                            </option>
                                                            <option value="medium">
                                                                Medium
                                                            </option>
                                                            <option value="hard">
                                                                Hard
                                                            </option>
                                                        </select>
                                                    </Field>
                                                    <Field
                                                        label="Marks"
                                                        error={
                                                            form.errors[
                                                                `sections.${sectionIndex}.questions.${questionIndex}.marks`
                                                            ]
                                                        }
                                                    >
                                                        <input
                                                            className={
                                                                inputClassName
                                                            }
                                                            type="number"
                                                            min="1"
                                                            value={
                                                                question.marks
                                                            }
                                                            onChange={(event) =>
                                                                updateQuestion(
                                                                    sectionIndex,
                                                                    questionIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        marks: event
                                                                            .target
                                                                            .value,
                                                                    }),
                                                                )
                                                            }
                                                        />
                                                    </Field>
                                                    <Field label="Answer lines">
                                                        <input
                                                            className={
                                                                inputClassName
                                                            }
                                                            type="number"
                                                            min="0"
                                                            value={
                                                                question.answer_lines
                                                            }
                                                            onChange={(event) =>
                                                                updateQuestion(
                                                                    sectionIndex,
                                                                    questionIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        answer_lines:
                                                                            event
                                                                                .target
                                                                                .value,
                                                                    }),
                                                                )
                                                            }
                                                        />
                                                    </Field>
                                                </div>

                                                <div className="mt-4 grid gap-4 xl:grid-cols-2">
                                                    <Field
                                                        label="Question (English)"
                                                        error={
                                                            form.errors[
                                                                `sections.${sectionIndex}.questions.${questionIndex}.text_en`
                                                            ]
                                                        }
                                                    >
                                                        <textarea
                                                            className={
                                                                textareaClassName
                                                            }
                                                            value={
                                                                question.text_en
                                                            }
                                                            onChange={(event) =>
                                                                updateQuestion(
                                                                    sectionIndex,
                                                                    questionIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        text_en:
                                                                            event
                                                                                .target
                                                                                .value,
                                                                    }),
                                                                )
                                                            }
                                                        />
                                                    </Field>
                                                    <Field
                                                        label="Question (Hindi)"
                                                        error={
                                                            form.errors[
                                                                `sections.${sectionIndex}.questions.${questionIndex}.text_hi`
                                                            ]
                                                        }
                                                    >
                                                        <textarea
                                                            className={
                                                                textareaClassName
                                                            }
                                                            value={
                                                                question.text_hi
                                                            }
                                                            onChange={(event) =>
                                                                updateQuestion(
                                                                    sectionIndex,
                                                                    questionIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        text_hi:
                                                                            event
                                                                                .target
                                                                                .value,
                                                                    }),
                                                                )
                                                            }
                                                        />
                                                    </Field>
                                                </div>

                                                {question.question_type ===
                                                'objective' ? (
                                                    <div className="mt-4 grid gap-4 xl:grid-cols-2">
                                                        <OptionsEditor
                                                            label="Options (English)"
                                                            values={
                                                                question.options_en
                                                            }
                                                            onChange={(
                                                                values,
                                                            ) =>
                                                                updateQuestion(
                                                                    sectionIndex,
                                                                    questionIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        options_en:
                                                                            values,
                                                                    }),
                                                                )
                                                            }
                                                        />
                                                        <OptionsEditor
                                                            label="Options (Hindi)"
                                                            values={
                                                                question.options_hi
                                                            }
                                                            onChange={(
                                                                values,
                                                            ) =>
                                                                updateQuestion(
                                                                    sectionIndex,
                                                                    questionIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        options_hi:
                                                                            values,
                                                                    }),
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                ) : null}
                                            </div>
                                        ),
                                    )}
                                </div>

                                <div className="mt-4">
                                    <button
                                        type="button"
                                        className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                                        onClick={() =>
                                            updateSection(
                                                sectionIndex,
                                                (item) => ({
                                                    ...item,
                                                    questions: [
                                                        ...item.questions,
                                                        createBlankQuestion(),
                                                    ],
                                                }),
                                            )
                                        }
                                    >
                                        <Plus className="mr-2 size-4" />
                                        Add question
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                            onClick={() =>
                                form.setData('sections', [
                                    ...form.data.sections,
                                    {
                                        title_en: `Section ${String.fromCharCode(65 + form.data.sections.length)}`,
                                        title_hi: `खंड ${form.data.sections.length + 1}`,
                                        instructions_en: '',
                                        instructions_hi: '',
                                        question_type: 'mixed',
                                        marks_per_question: '',
                                        answer_word_limit: '',
                                        questions: [createBlankQuestion()],
                                    },
                                ])
                            }
                        >
                            <Plus className="mr-2 size-4" />
                            Add section
                        </button>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Link
                                href={index_url}
                                className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                            >
                                Save question paper
                            </button>
                        </div>
                    </div>
                </form>
            </FormCard>
        </div>
    );
}

function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            {children}
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function ToggleField({
    label,
    checked,
    onChange,
}: {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <label className="flex items-center gap-3 rounded-[18px] border border-[var(--dashboard-line)] bg-white/70 px-4 py-4 text-sm font-semibold text-[var(--dashboard-heading)] dark:bg-white/5">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
            />
            {label}
        </label>
    );
}

function OptionsEditor({
    label,
    values,
    onChange,
}: {
    label: string;
    values: string[];
    onChange: (values: string[]) => void;
}) {
    return (
        <div>
            <div className="mb-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </div>
            <div className="space-y-3">
                {values.map((value, index) => (
                    <input
                        key={`${label}-${index}`}
                        className={inputClassName}
                        value={value}
                        onChange={(event) =>
                            onChange(
                                values.map((item, itemIndex) =>
                                    itemIndex === index
                                        ? event.target.value
                                        : item,
                                ),
                            )
                        }
                    />
                ))}
            </div>
        </div>
    );
}

QuestionPaperCreate.layout = (page: React.ReactNode) => (
    <TenantLayout title="Generate Question Paper">{page}</TenantLayout>
);
