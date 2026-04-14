import AdminLayout from '@/Layouts/AdminLayout';
import { Link, useForm } from '@inertiajs/react';
import React from 'react';

type Option = {
    value: string;
    label: string;
};

type InteractionOption = {
    id: string;
    label_en: string;
    label_hi: string;
    is_correct: boolean;
    feedback_en: string;
    feedback_hi: string;
};

type InteractionItem = {
    interaction_type: 'quiz' | 'question_answer';
    trigger_at_seconds: string;
    title_en: string;
    title_hi: string;
    prompt_en: string;
    prompt_hi: string;
    answer_en: string;
    answer_hi: string;
    options: InteractionOption[];
};

type EditableContent = {
    id: number;
    class_name: string;
    section_name: string | null;
    language_mode: 'english' | 'hindi' | 'bilingual';
    title_en: string;
    title_hi: string | null;
    board_name_en: string;
    board_name_hi: string | null;
    subject_name_en: string;
    subject_name_hi: string | null;
    lesson_name_en: string | null;
    lesson_name_hi: string | null;
    topic_covered_en: string;
    topic_covered_hi: string | null;
    content_type: 'document' | 'video' | 'link' | 'worksheet' | 'notes';
    description_en: string | null;
    description_hi: string | null;
    external_url: string | null;
    duration_seconds: number | null;
    display_order: number | null;
    is_published: boolean;
    file_name: string | null;
    interactions: InteractionItem[];
};

type Props = {
    mode?: 'create' | 'edit';
    content?: EditableContent | null;
    class_options: Option[];
    section_options: Option[];
    routes: {
        index: string;
        store: string;
        update?: string | null;
    };
};

export default function AdminEContentCreate({
    mode = 'create',
    content = null,
    class_options,
    section_options,
    routes,
}: Props) {
    const isEditMode = mode === 'edit' && content !== null;

    const form = useForm({
        class_name: content?.class_name ?? '',
        section_name: content?.section_name ?? '',
        language_mode: content?.language_mode ?? ('bilingual' as const),
        title_en: content?.title_en ?? '',
        title_hi: content?.title_hi ?? '',
        board_name_en: content?.board_name_en ?? 'RBSE',
        board_name_hi: content?.board_name_hi ?? 'आरबीएसई',
        subject_name_en: content?.subject_name_en ?? '',
        subject_name_hi: content?.subject_name_hi ?? '',
        lesson_name_en: content?.lesson_name_en ?? '',
        lesson_name_hi: content?.lesson_name_hi ?? '',
        topic_covered_en: content?.topic_covered_en ?? '',
        topic_covered_hi: content?.topic_covered_hi ?? '',
        content_type: content?.content_type ?? ('document' as const),
        description_en: content?.description_en ?? '',
        description_hi: content?.description_hi ?? '',
        external_url: content?.external_url ?? '',
        duration_seconds:
            content?.duration_seconds !== null && content?.duration_seconds !== undefined
                ? String(content.duration_seconds)
                : '',
        display_order:
            content?.display_order !== null && content?.display_order !== undefined
                ? String(content.display_order)
                : '0',
        interactions: content?.interactions ?? ([] as InteractionItem[]),
        attachment: null as File | null,
        is_published: content?.is_published ?? true,
    });

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isEditMode && routes.update) {
            form.transform((data) => ({ ...data, _method: 'patch' }));
            form.post(routes.update, { forceFormData: true });

            return;
        }

        form.post(routes.store, { forceFormData: true });
    };

    return (
        <div className="space-y-6 lg:space-y-7">
            <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#1e1b4b_0%,#1d4ed8_48%,#0f766e_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(29,78,216,0.25)] sm:px-6 lg:px-7">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] uppercase text-white/75">
                            {isEditMode ? 'Edit Shared E-Content' : 'Create Shared E-Content'}
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                            {isEditMode
                                ? 'Update central multilingual content'
                                : 'Upload central multilingual content'}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-[15px]">
                            Create or update approved study material with class, board, subject,
                            lesson, topic, and Hindi-English content fields.
                        </p>
                    </div>
                    <Link
                        href={routes.index}
                        className="rounded-[14px] border border-white/20 px-4 py-2 text-sm font-semibold text-white no-underline"
                    >
                        Back to library
                    </Link>
                </div>
            </section>

            <form className="grid gap-4 rounded-[24px] border border-[var(--dashboard-line)] bg-white p-5 md:grid-cols-2" onSubmit={submit}>
                <Field label="Title (English)" value={form.data.title_en} onChange={(value) => form.setData('title_en', value)} error={form.errors.title_en} />
                <Field label="Title (Hindi)" value={form.data.title_hi} onChange={(value) => form.setData('title_hi', value)} error={form.errors.title_hi} />
                <SelectField label="Class" value={form.data.class_name} onChange={(value) => form.setData('class_name', value)} options={class_options} error={form.errors.class_name} placeholder="Select class" />
                <SelectField label="Section" value={form.data.section_name} onChange={(value) => form.setData('section_name', value)} options={section_options} error={form.errors.section_name} placeholder="All sections" />
                <Field label="Board (English)" value={form.data.board_name_en} onChange={(value) => form.setData('board_name_en', value)} error={form.errors.board_name_en} />
                <Field label="Board (Hindi)" value={form.data.board_name_hi} onChange={(value) => form.setData('board_name_hi', value)} error={form.errors.board_name_hi} />
                <Field label="Subject (English)" value={form.data.subject_name_en} onChange={(value) => form.setData('subject_name_en', value)} error={form.errors.subject_name_en} />
                <Field label="Subject (Hindi)" value={form.data.subject_name_hi} onChange={(value) => form.setData('subject_name_hi', value)} error={form.errors.subject_name_hi} />
                <Field label="Lesson (English)" value={form.data.lesson_name_en} onChange={(value) => form.setData('lesson_name_en', value)} error={form.errors.lesson_name_en} />
                <Field label="Lesson (Hindi)" value={form.data.lesson_name_hi} onChange={(value) => form.setData('lesson_name_hi', value)} error={form.errors.lesson_name_hi} />
                <Field label="Topic Covered (English)" value={form.data.topic_covered_en} onChange={(value) => form.setData('topic_covered_en', value)} error={form.errors.topic_covered_en} />
                <Field label="Topic Covered (Hindi)" value={form.data.topic_covered_hi} onChange={(value) => form.setData('topic_covered_hi', value)} error={form.errors.topic_covered_hi} />
                <SelectField
                    label="Content Type"
                    value={form.data.content_type}
                    onChange={(value) => form.setData('content_type', value as typeof form.data.content_type)}
                    options={['document', 'video', 'link', 'worksheet', 'notes'].map((option) => ({ value: option, label: option }))}
                    error={form.errors.content_type}
                />
                <SelectField
                    label="Language Mode"
                    value={form.data.language_mode}
                    onChange={(value) => form.setData('language_mode', value as typeof form.data.language_mode)}
                    options={[
                        { value: 'english', label: 'English' },
                        { value: 'hindi', label: 'Hindi' },
                        { value: 'bilingual', label: 'Hindi + English' },
                    ]}
                    error={form.errors.language_mode}
                />
                <TextAreaField label="Description (English)" value={form.data.description_en} onChange={(value) => form.setData('description_en', value)} error={form.errors.description_en} />
                <TextAreaField label="Description (Hindi)" value={form.data.description_hi} onChange={(value) => form.setData('description_hi', value)} error={form.errors.description_hi} />
                <Field label="External URL" value={form.data.external_url} onChange={(value) => form.setData('external_url', value)} error={form.errors.external_url} />
                <Field label="Video Duration (seconds)" value={form.data.duration_seconds} onChange={(value) => form.setData('duration_seconds', value)} error={form.errors.duration_seconds} />
                <Field label="Display Order" value={form.data.display_order} onChange={(value) => form.setData('display_order', value)} error={form.errors.display_order} />
                <div>
                    <label className={fieldLabelClassName}>{isEditMode ? 'Replace Attachment' : 'Attachment'}</label>
                    <input type="file" className={fieldClassName} onChange={(event) => form.setData('attachment', event.target.files?.[0] ?? null)} />
                    {isEditMode && content?.file_name ? (
                        <p className="mt-2 text-xs text-[var(--dashboard-muted)]">Current file: {content.file_name}</p>
                    ) : null}
                    <ErrorText message={form.errors.attachment} />
                </div>
                <SelectField
                    label="Visibility"
                    value={form.data.is_published ? '1' : '0'}
                    onChange={(value) => form.setData('is_published', value === '1')}
                    options={[
                        { value: '1', label: 'Published now' },
                        { value: '0', label: 'Save as draft' },
                    ]}
                />
                {form.data.content_type === 'video' ? (
                    <div className="md:col-span-2">
                        <TimedInteractionEditor
                            interactions={form.data.interactions}
                            onChange={(interactions) => form.setData('interactions', interactions)}
                        />
                    </div>
                ) : null}
                <div className="md:col-span-2 flex gap-3">
                    <button type="submit" className="rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)]" disabled={form.processing}>
                        {form.processing ? (isEditMode ? 'Updating...' : 'Saving...') : isEditMode ? 'Update content' : 'Upload central content'}
                    </button>
                    <Link href={routes.index} className="rounded-[16px] border border-[var(--dashboard-line)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
}

const fieldClassName =
    'w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none';
const fieldLabelClassName =
    'mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]';

function Field({ label, value, onChange, error }: { label: string; value: string; onChange: (value: string) => void; error?: string }) {
    return (
        <div>
            <label className={fieldLabelClassName}>{label}</label>
            <input className={fieldClassName} value={value} onChange={(event) => onChange(event.target.value)} />
            <ErrorText message={error} />
        </div>
    );
}

function SelectField({ label, value, onChange, options, error, placeholder }: { label: string; value: string; onChange: (value: string) => void; options: Option[]; error?: string; placeholder?: string }) {
    return (
        <div>
            <label className={fieldLabelClassName}>{label}</label>
            <select className={fieldClassName} value={value} onChange={(event) => onChange(event.target.value)}>
                <option value="">{placeholder || 'Select option'}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <ErrorText message={error} />
        </div>
    );
}

function TextAreaField({ label, value, onChange, error }: { label: string; value: string; onChange: (value: string) => void; error?: string }) {
    return (
        <div>
            <label className={fieldLabelClassName}>{label}</label>
            <textarea className={fieldClassName} rows={4} value={value} onChange={(event) => onChange(event.target.value)} />
            <ErrorText message={error} />
        </div>
    );
}

function ErrorText({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <div className="mt-2 text-sm text-rose-600">{message}</div>;
}

function TimedInteractionEditor({
    interactions,
    onChange,
}: {
    interactions: InteractionItem[];
    onChange: (interactions: InteractionItem[]) => void;
}) {
    const addInteraction = () => {
        onChange([
            ...interactions,
            {
                interaction_type: 'question_answer',
                trigger_at_seconds: '',
                title_en: '',
                title_hi: '',
                prompt_en: '',
                prompt_hi: '',
                answer_en: '',
                answer_hi: '',
                options: [
                    {
                        id: 'option-1',
                        label_en: '',
                        label_hi: '',
                        is_correct: false,
                        feedback_en: '',
                        feedback_hi: '',
                    },
                ],
            },
        ]);
    };

    return (
        <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(248,250,252,0.96),rgba(241,245,249,0.9))] p-5">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-semibold text-[var(--dashboard-heading)]">
                        Video Quiz and Q&A Timeline
                    </h3>
                    <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                        Add timed moments so students get quick checks while watching.
                    </p>
                </div>
                <button type="button" className="rounded-[14px] bg-slate-900 px-4 py-2 text-sm font-semibold text-white" onClick={addInteraction}>
                    Add interaction
                </button>
            </div>

            <div className="mt-4 space-y-4">
                {interactions.map((interaction, index) => (
                    <div key={`interaction-${index}`} className="rounded-[20px] border border-[var(--dashboard-line)] bg-white p-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <SelectField
                                label="Interaction Type"
                                value={interaction.interaction_type}
                                onChange={(value) =>
                                    onChange(
                                        interactions.map((item, itemIndex) =>
                                            itemIndex === index ? { ...item, interaction_type: value as 'quiz' | 'question_answer' } : item,
                                        ),
                                    )
                                }
                                options={[
                                    { value: 'question_answer', label: 'Question Answer' },
                                    { value: 'quiz', label: 'Quiz' },
                                ]}
                            />
                            <Field
                                label="Trigger At (seconds)"
                                value={interaction.trigger_at_seconds}
                                onChange={(value) =>
                                    onChange(
                                        interactions.map((item, itemIndex) =>
                                            itemIndex === index ? { ...item, trigger_at_seconds: value } : item,
                                        ),
                                    )
                                }
                            />
                            <Field label="Title (English)" value={interaction.title_en} onChange={(value) => updateInteraction(interactions, index, { title_en: value }, onChange)} />
                            <Field label="Title (Hindi)" value={interaction.title_hi} onChange={(value) => updateInteraction(interactions, index, { title_hi: value }, onChange)} />
                            <TextAreaField label="Prompt (English)" value={interaction.prompt_en} onChange={(value) => updateInteraction(interactions, index, { prompt_en: value }, onChange)} />
                            <TextAreaField label="Prompt (Hindi)" value={interaction.prompt_hi} onChange={(value) => updateInteraction(interactions, index, { prompt_hi: value }, onChange)} />
                            <TextAreaField label="Answer (English)" value={interaction.answer_en} onChange={(value) => updateInteraction(interactions, index, { answer_en: value }, onChange)} />
                            <TextAreaField label="Answer (Hindi)" value={interaction.answer_hi} onChange={(value) => updateInteraction(interactions, index, { answer_hi: value }, onChange)} />
                        </div>

                        {interaction.interaction_type === 'quiz' ? (
                            <div className="mt-4 space-y-3">
                                {interaction.options.map((option, optionIndex) => (
                                    <div key={`option-${index}-${optionIndex}`} className="grid gap-3 rounded-[18px] border border-[var(--dashboard-line)] bg-slate-50 p-4 md:grid-cols-2">
                                        <Field label="Option (English)" value={option.label_en} onChange={(value) => updateOption(interactions, index, optionIndex, { label_en: value }, onChange)} />
                                        <Field label="Option (Hindi)" value={option.label_hi} onChange={(value) => updateOption(interactions, index, optionIndex, { label_hi: value }, onChange)} />
                                        <Field label="Feedback (English)" value={option.feedback_en} onChange={(value) => updateOption(interactions, index, optionIndex, { feedback_en: value }, onChange)} />
                                        <Field label="Feedback (Hindi)" value={option.feedback_hi} onChange={(value) => updateOption(interactions, index, optionIndex, { feedback_hi: value }, onChange)} />
                                        <label className="flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                            <input
                                                type="checkbox"
                                                checked={option.is_correct}
                                                onChange={(event) => updateOption(interactions, index, optionIndex, { is_correct: event.target.checked }, onChange)}
                                            />
                                            Correct answer
                                        </label>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    className="rounded-[14px] border border-[var(--dashboard-line)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)]"
                                    onClick={() =>
                                        updateInteraction(
                                            interactions,
                                            index,
                                            {
                                                options: [
                                                    ...interaction.options,
                                                    {
                                                        id: `option-${interaction.options.length + 1}`,
                                                        label_en: '',
                                                        label_hi: '',
                                                        is_correct: false,
                                                        feedback_en: '',
                                                        feedback_hi: '',
                                                    },
                                                ],
                                            },
                                            onChange,
                                        )
                                    }
                                >
                                    Add quiz option
                                </button>
                            </div>
                        ) : null}

                        <button
                            type="button"
                            className="mt-4 rounded-[14px] border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600"
                            onClick={() => onChange(interactions.filter((_, itemIndex) => itemIndex !== index))}
                        >
                            Remove interaction
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function updateInteraction<T extends object>(
    interactions: T[],
    index: number,
    patch: Partial<T>,
    onChange: (value: T[]) => void,
) {
    onChange(interactions.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
}

function updateOption(
    interactions: InteractionItem[],
    index: number,
    optionIndex: number,
    patch: Partial<InteractionOption>,
    onChange: (interactions: InteractionItem[]) => void,
) {
    onChange(
        interactions.map((interaction, interactionIndex) =>
            interactionIndex === index
                ? {
                      ...interaction,
                      options: interaction.options.map((option, currentOptionIndex) =>
                          currentOptionIndex === optionIndex ? { ...option, ...patch } : option,
                      ),
                  }
                : interaction,
        ),
    );
}

AdminEContentCreate.layout = (page: React.ReactNode) => (
    <AdminLayout title="Create E-Content">{page}</AdminLayout>
);
