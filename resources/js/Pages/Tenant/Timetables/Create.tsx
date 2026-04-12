import FormCard from '@/Components/FormCard';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { Link, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import React from 'react';

type Option = {
    id: number;
    name?: string;
    section?: string;
    label_en: string;
    label_hi: string | null;
    class_id?: number | null;
};

type DayDraft = {
    key: string;
    label_en: string;
    label_hi: string;
};

type PeriodDraft = {
    number: string;
    label_en: string;
    label_hi: string;
    start_time: string;
    end_time: string;
};

type EntryDraft = {
    class_id: string;
    class_name: string;
    section: string;
    day_key: string;
    period_number: string;
    subject_id: string;
    teacher_id: string;
    subject_label_en: string;
    subject_label_hi: string;
    teacher_label_en: string;
    teacher_label_hi: string;
    notes_en: string;
    notes_hi: string;
};

type TimetableForm = {
    title_en: string;
    title_hi: string;
    language_mode: string;
    academic_session: string;
    days: DayDraft[];
    periods: PeriodDraft[];
    entries: EntryDraft[];
};

type Props = {
    form: TimetableForm;
    class_options: Option[];
    subject_options: Option[];
    teacher_options: Option[];
    submit_url: string;
    index_url: string;
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

const textareaClassName = `${inputClassName} min-h-[90px]`;

function blankEntry(dayKey = 'monday', periodNumber = '1'): EntryDraft {
    return {
        class_id: '',
        class_name: '',
        section: '',
        day_key: dayKey,
        period_number: periodNumber,
        subject_id: '',
        teacher_id: '',
        subject_label_en: '',
        subject_label_hi: '',
        teacher_label_en: '',
        teacher_label_hi: '',
        notes_en: '',
        notes_hi: '',
    };
}

export default function TimetableCreate({
    form: initialForm,
    class_options,
    subject_options,
    teacher_options,
    submit_url,
    index_url,
}: Props) {
    const form = useForm<TimetableForm>(initialForm);

    const updateDay = (
        dayIndex: number,
        updater: (day: DayDraft) => DayDraft,
    ) => {
        form.setData(
            'days',
            form.data.days.map((day, index) =>
                index === dayIndex ? updater(day) : day,
            ),
        );
    };

    const updatePeriod = (
        periodIndex: number,
        updater: (period: PeriodDraft) => PeriodDraft,
    ) => {
        form.setData(
            'periods',
            form.data.periods.map((period, index) =>
                index === periodIndex ? updater(period) : period,
            ),
        );
    };

    const updateEntry = (
        entryIndex: number,
        updater: (entry: EntryDraft) => EntryDraft,
    ) => {
        form.setData(
            'entries',
            form.data.entries.map((entry, index) =>
                index === entryIndex ? updater(entry) : entry,
            ),
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                <Link
                    href={index_url}
                    className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                >
                    Back to timetables
                </Link>
            </div>

            <FormCard
                title="Generate school timetable"
                description="Enter timetable title, session, weekdays, periods, then add rows for class, day, period, subject, and teacher. After saving, the timetable is stored and ready to print."
            >
                <form
                    className="space-y-6"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(submit_url);
                    }}
                >
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <Field
                            label="Title (English)"
                            error={form.errors.title_en}
                        >
                            <input
                                className={inputClassName}
                                value={form.data.title_en}
                                onChange={(event) =>
                                    form.setData('title_en', event.target.value)
                                }
                            />
                        </Field>
                        <Field
                            label="Title (Hindi)"
                            error={form.errors.title_hi}
                        >
                            <input
                                className={inputClassName}
                                value={form.data.title_hi}
                                onChange={(event) =>
                                    form.setData('title_hi', event.target.value)
                                }
                            />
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
                        <Field
                            label="Academic session"
                            error={form.errors.academic_session}
                        >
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
                    </div>

                    <section className="space-y-4 rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                    Weekdays
                                </div>
                                <div className="text-sm text-[var(--dashboard-muted)]">
                                    Define the day labels shown in the
                                    timetable.
                                </div>
                            </div>
                            <button
                                type="button"
                                className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)]"
                                onClick={() =>
                                    form.setData('days', [
                                        ...form.data.days,
                                        {
                                            key: `day-${form.data.days.length + 1}`,
                                            label_en: '',
                                            label_hi: '',
                                        },
                                    ])
                                }
                            >
                                <Plus className="mr-2 size-4" />
                                Add day
                            </button>
                        </div>

                        <div className="grid gap-4 xl:grid-cols-3">
                            {form.data.days.map((day, dayIndex) => (
                                <div
                                    key={`day-${dayIndex}`}
                                    className="rounded-[18px] border border-[var(--dashboard-line)] bg-white/80 p-4 dark:bg-white/5"
                                >
                                    <div className="mb-3 flex items-center justify-between">
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            Day {dayIndex + 1}
                                        </div>
                                        {form.data.days.length > 1 ? (
                                            <button
                                                type="button"
                                                className="inline-flex items-center text-xs font-semibold text-rose-600"
                                                onClick={() =>
                                                    form.setData(
                                                        'days',
                                                        form.data.days.filter(
                                                            (_, index) =>
                                                                index !==
                                                                dayIndex,
                                                        ),
                                                    )
                                                }
                                            >
                                                <Trash2 className="mr-1 size-3.5" />
                                                Remove
                                            </button>
                                        ) : null}
                                    </div>
                                    <div className="space-y-3">
                                        <Field
                                            label="Key"
                                            error={
                                                form.errors[
                                                    `days.${dayIndex}.key`
                                                ]
                                            }
                                        >
                                            <input
                                                className={inputClassName}
                                                value={day.key}
                                                onChange={(event) =>
                                                    updateDay(
                                                        dayIndex,
                                                        (item) => ({
                                                            ...item,
                                                            key: event.target
                                                                .value,
                                                        }),
                                                    )
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="English label"
                                            error={
                                                form.errors[
                                                    `days.${dayIndex}.label_en`
                                                ]
                                            }
                                        >
                                            <input
                                                className={inputClassName}
                                                value={day.label_en}
                                                onChange={(event) =>
                                                    updateDay(
                                                        dayIndex,
                                                        (item) => ({
                                                            ...item,
                                                            label_en:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Hindi label"
                                            error={
                                                form.errors[
                                                    `days.${dayIndex}.label_hi`
                                                ]
                                            }
                                        >
                                            <input
                                                className={inputClassName}
                                                value={day.label_hi}
                                                onChange={(event) =>
                                                    updateDay(
                                                        dayIndex,
                                                        (item) => ({
                                                            ...item,
                                                            label_hi:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                            />
                                        </Field>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4 rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                    Periods
                                </div>
                                <div className="text-sm text-[var(--dashboard-muted)]">
                                    Set period numbers, labels, and optional
                                    times.
                                </div>
                            </div>
                            <button
                                type="button"
                                className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)]"
                                onClick={() =>
                                    form.setData('periods', [
                                        ...form.data.periods,
                                        {
                                            number: String(
                                                form.data.periods.length + 1,
                                            ),
                                            label_en: '',
                                            label_hi: '',
                                            start_time: '',
                                            end_time: '',
                                        },
                                    ])
                                }
                            >
                                <Plus className="mr-2 size-4" />
                                Add period
                            </button>
                        </div>

                        <div className="grid gap-4 xl:grid-cols-2">
                            {form.data.periods.map((period, periodIndex) => (
                                <div
                                    key={`period-${periodIndex}`}
                                    className="rounded-[18px] border border-[var(--dashboard-line)] bg-white/80 p-4 dark:bg-white/5"
                                >
                                    <div className="mb-3 flex items-center justify-between">
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            Period setup
                                        </div>
                                        {form.data.periods.length > 1 ? (
                                            <button
                                                type="button"
                                                className="inline-flex items-center text-xs font-semibold text-rose-600"
                                                onClick={() =>
                                                    form.setData(
                                                        'periods',
                                                        form.data.periods.filter(
                                                            (_, index) =>
                                                                index !==
                                                                periodIndex,
                                                        ),
                                                    )
                                                }
                                            >
                                                <Trash2 className="mr-1 size-3.5" />
                                                Remove
                                            </button>
                                        ) : null}
                                    </div>
                                    <div className="grid gap-3 md:grid-cols-2">
                                        <Field
                                            label="Period number"
                                            error={
                                                form.errors[
                                                    `periods.${periodIndex}.number`
                                                ]
                                            }
                                        >
                                            <input
                                                className={inputClassName}
                                                type="number"
                                                min="1"
                                                value={period.number}
                                                onChange={(event) =>
                                                    updatePeriod(
                                                        periodIndex,
                                                        (item) => ({
                                                            ...item,
                                                            number: event.target
                                                                .value,
                                                        }),
                                                    )
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="English label"
                                            error={
                                                form.errors[
                                                    `periods.${periodIndex}.label_en`
                                                ]
                                            }
                                        >
                                            <input
                                                className={inputClassName}
                                                value={period.label_en}
                                                onChange={(event) =>
                                                    updatePeriod(
                                                        periodIndex,
                                                        (item) => ({
                                                            ...item,
                                                            label_en:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Hindi label"
                                            error={
                                                form.errors[
                                                    `periods.${periodIndex}.label_hi`
                                                ]
                                            }
                                        >
                                            <input
                                                className={inputClassName}
                                                value={period.label_hi}
                                                onChange={(event) =>
                                                    updatePeriod(
                                                        periodIndex,
                                                        (item) => ({
                                                            ...item,
                                                            label_hi:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Start time"
                                            error={
                                                form.errors[
                                                    `periods.${periodIndex}.start_time`
                                                ]
                                            }
                                        >
                                            <input
                                                className={inputClassName}
                                                type="time"
                                                value={period.start_time}
                                                onChange={(event) =>
                                                    updatePeriod(
                                                        periodIndex,
                                                        (item) => ({
                                                            ...item,
                                                            start_time:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="End time"
                                            error={
                                                form.errors[
                                                    `periods.${periodIndex}.end_time`
                                                ]
                                            }
                                        >
                                            <input
                                                className={inputClassName}
                                                type="time"
                                                value={period.end_time}
                                                onChange={(event) =>
                                                    updatePeriod(
                                                        periodIndex,
                                                        (item) => ({
                                                            ...item,
                                                            end_time:
                                                                event.target
                                                                    .value,
                                                        }),
                                                    )
                                                }
                                            />
                                        </Field>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4 rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                    Timetable entries
                                </div>
                                <div className="text-sm text-[var(--dashboard-muted)]">
                                    Each row defines one class-period slot.
                                </div>
                            </div>
                            <button
                                type="button"
                                className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--dashboard-heading)]"
                                onClick={() =>
                                    form.setData('entries', [
                                        ...form.data.entries,
                                        blankEntry(
                                            form.data.days[0]?.key || 'monday',
                                            form.data.periods[0]?.number || '1',
                                        ),
                                    ])
                                }
                            >
                                <Plus className="mr-2 size-4" />
                                Add row
                            </button>
                        </div>

                        <div className="space-y-4">
                            {form.data.entries.map((entry, entryIndex) => {
                                const selectedClassId = entry.class_id
                                    ? Number(entry.class_id)
                                    : null;
                                const filteredSubjects = subject_options.filter(
                                    (subject) =>
                                        !selectedClassId ||
                                        subject.class_id === selectedClassId,
                                );

                                return (
                                    <div
                                        key={`entry-${entryIndex}`}
                                        className="rounded-[18px] border border-[var(--dashboard-line)] bg-white/85 p-4 dark:bg-white/5"
                                    >
                                        <div className="mb-4 flex items-center justify-between">
                                            <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                Entry {entryIndex + 1}
                                            </div>
                                            {form.data.entries.length > 1 ? (
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center text-xs font-semibold text-rose-600"
                                                    onClick={() =>
                                                        form.setData(
                                                            'entries',
                                                            form.data.entries.filter(
                                                                (_, index) =>
                                                                    index !==
                                                                    entryIndex,
                                                            ),
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="mr-1 size-3.5" />
                                                    Remove
                                                </button>
                                            ) : null}
                                        </div>

                                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
                                            <Field
                                                label="Class"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.class_id`
                                                    ]
                                                }
                                            >
                                                <select
                                                    className={inputClassName}
                                                    value={entry.class_name}
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                class_id: '',
                                                                class_name:
                                                                    event.target
                                                                        .value,
                                                                section: '',
                                                                subject_id: '',
                                                            }),
                                                        )
                                                    }
                                                >
                                                    <option value="">
                                                        Select class
                                                    </option>
                                                    {Array.from(
                                                        new Set(
                                                            class_options.map(
                                                                (option) =>
                                                                    option.name,
                                                            ),
                                                        ),
                                                    )
                                                        .filter(Boolean)
                                                        .map((name) => (
                                                            <option
                                                                key={name}
                                                                value={name}
                                                            >
                                                                {name}
                                                            </option>
                                                        ))}
                                                </select>
                                            </Field>
                                            <Field
                                                label="Section"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.class_id`
                                                    ]
                                                }
                                            >
                                                <select
                                                    className={inputClassName}
                                                    value={entry.section}
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => {
                                                                const matchedClass =
                                                                    class_options.find(
                                                                        (
                                                                            option,
                                                                        ) =>
                                                                            option.name ===
                                                                                item.class_name &&
                                                                            option.section ===
                                                                                event
                                                                                    .target
                                                                                    .value,
                                                                    );

                                                                return {
                                                                    ...item,
                                                                    section:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    class_id:
                                                                        matchedClass
                                                                            ? String(
                                                                                  matchedClass.id,
                                                                              )
                                                                            : '',
                                                                    subject_id:
                                                                        '',
                                                                };
                                                            },
                                                        )
                                                    }
                                                    disabled={!entry.class_name}
                                                >
                                                    <option value="">
                                                        Select section
                                                    </option>
                                                    {class_options
                                                        .filter(
                                                            (option) =>
                                                                option.name ===
                                                                entry.class_name,
                                                        )
                                                        .map((option) => (
                                                            <option
                                                                key={`${option.name}-${option.section}-${option.id}`}
                                                                value={
                                                                    option.section
                                                                }
                                                            >
                                                                {
                                                                    option.section
                                                                }
                                                            </option>
                                                        ))}
                                                </select>
                                            </Field>
                                            <Field
                                                label="Day"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.day_key`
                                                    ]
                                                }
                                            >
                                                <select
                                                    className={inputClassName}
                                                    value={entry.day_key}
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                day_key:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                >
                                                    {form.data.days.map(
                                                        (day) => (
                                                            <option
                                                                key={day.key}
                                                                value={day.key}
                                                            >
                                                                {day.label_en}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </Field>
                                            <Field
                                                label="Period"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.period_number`
                                                    ]
                                                }
                                            >
                                                <select
                                                    className={inputClassName}
                                                    value={entry.period_number}
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                period_number:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                >
                                                    {form.data.periods.map(
                                                        (period) => (
                                                            <option
                                                                key={
                                                                    period.number
                                                                }
                                                                value={
                                                                    period.number
                                                                }
                                                            >
                                                                {period.label_en ||
                                                                    `Period ${period.number}`}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </Field>
                                            <Field
                                                label="Subject"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.subject_id`
                                                    ]
                                                }
                                            >
                                                <select
                                                    className={inputClassName}
                                                    value={entry.subject_id}
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                subject_id:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                >
                                                    <option value="">
                                                        Select subject
                                                    </option>
                                                    {filteredSubjects.map(
                                                        (option) => (
                                                            <option
                                                                key={option.id}
                                                                value={
                                                                    option.id
                                                                }
                                                            >
                                                                {
                                                                    option.label_en
                                                                }
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </Field>
                                            <Field
                                                label="Teacher"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.teacher_id`
                                                    ]
                                                }
                                            >
                                                <select
                                                    className={inputClassName}
                                                    value={entry.teacher_id}
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                teacher_id:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                >
                                                    <option value="">
                                                        Select teacher
                                                    </option>
                                                    {teacher_options.map(
                                                        (option) => (
                                                            <option
                                                                key={option.id}
                                                                value={
                                                                    option.id
                                                                }
                                                            >
                                                                {
                                                                    option.label_en
                                                                }
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </Field>
                                        </div>

                                        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                            <Field
                                                label="Subject label (English)"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.subject_label_en`
                                                    ]
                                                }
                                            >
                                                <input
                                                    className={inputClassName}
                                                    value={
                                                        entry.subject_label_en
                                                    }
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                subject_label_en:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                />
                                            </Field>
                                            <Field
                                                label="Subject label (Hindi)"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.subject_label_hi`
                                                    ]
                                                }
                                            >
                                                <input
                                                    className={inputClassName}
                                                    value={
                                                        entry.subject_label_hi
                                                    }
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                subject_label_hi:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                />
                                            </Field>
                                            <Field
                                                label="Teacher label (English)"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.teacher_label_en`
                                                    ]
                                                }
                                            >
                                                <input
                                                    className={inputClassName}
                                                    value={
                                                        entry.teacher_label_en
                                                    }
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                teacher_label_en:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                />
                                            </Field>
                                            <Field
                                                label="Teacher label (Hindi)"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.teacher_label_hi`
                                                    ]
                                                }
                                            >
                                                <input
                                                    className={inputClassName}
                                                    value={
                                                        entry.teacher_label_hi
                                                    }
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                teacher_label_hi:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                />
                                            </Field>
                                        </div>

                                        <div className="mt-4 grid gap-4 xl:grid-cols-2">
                                            <Field
                                                label="Notes (English)"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.notes_en`
                                                    ]
                                                }
                                            >
                                                <textarea
                                                    className={
                                                        textareaClassName
                                                    }
                                                    value={entry.notes_en}
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                notes_en:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                />
                                            </Field>
                                            <Field
                                                label="Notes (Hindi)"
                                                error={
                                                    form.errors[
                                                        `entries.${entryIndex}.notes_hi`
                                                    ]
                                                }
                                            >
                                                <textarea
                                                    className={
                                                        textareaClassName
                                                    }
                                                    value={entry.notes_hi}
                                                    onChange={(event) =>
                                                        updateEntry(
                                                            entryIndex,
                                                            (item) => ({
                                                                ...item,
                                                                notes_hi:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                />
                                            </Field>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Generate timetable
                        </button>
                        <Link
                            href={index_url}
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            Cancel
                        </Link>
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
        <label className="block space-y-2">
            <span className="text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </span>
            {children}
            <InputError message={error} />
        </label>
    );
}

TimetableCreate.layout = (page: React.ReactNode) => (
    <TenantLayout title="Generate Timetable">{page}</TenantLayout>
);
