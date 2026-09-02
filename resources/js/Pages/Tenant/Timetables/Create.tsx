import { Link, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import Select2MultiSelect from '@/Components/Select2MultiSelect';
import TenantLayout from '@/Layouts/TenantLayout';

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

type IntervalDraft = {
    after_period: string;
    label_en: string;
    label_hi: string;
    start_time: string;
    end_time: string;
};

type EntryDraft = {
    class_id: string;
    class_name: string;
    section: string;
    day_keys: string[];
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
    timetable_id?: string;
    title_en: string;
    title_hi: string;
    school_name_en: string;
    school_name_hi: string;
    language_mode: string;
    academic_session: string;
    effective_date: string;
    days: DayDraft[];
    periods: PeriodDraft[];
    intervals: IntervalDraft[];
    entries: EntryDraft[];
};

type Props = {
    form: TimetableForm;
    class_options: Option[];
    subject_options: Option[];
    teacher_options: Option[];
    submit_url: string;
    submit_method?: 'post' | 'patch';
    index_url: string;
    is_editing?: boolean;
    show_entries?: boolean;
    classwise_mode?: boolean;
    timetable_options?: {
        id: number;
        title: string;
        academic_session: string | null;
        days: DayDraft[];
        periods: PeriodDraft[];
        intervals?: IntervalDraft[];
    }[];
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

function blankEntry(
    classId = '',
    periodNumber = '1',
    dayKeys: string[] = [],
): EntryDraft {
    return {
        class_id: classId,
        class_name: '',
        section: '',
        day_keys: dayKeys,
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
    submit_method = 'post',
    index_url,
    is_editing = false,
    show_entries = is_editing,
    classwise_mode = false,
    timetable_options = [],
}: Props) {
    const gridEntries = React.useMemo(() => {
        if (initialForm.entries.length > 0) {
            return initialForm.entries;
        }

        if (!show_entries) return [];
        return class_options.flatMap((classOption) =>
            initialForm.periods.map((period) => ({
                ...blankEntry(
                    String(classOption.id),
                    period.number,
                    initialForm.days.map((day) => day.key),
                ),
                class_name: classOption.name ?? '',
                section: classOption.section ?? '',
            })),
        );
    }, [
        class_options,
        initialForm.days,
        initialForm.entries,
        initialForm.periods,
        show_entries,
    ]);
    const form = useForm<TimetableForm>({
        ...initialForm,
        entries: gridEntries,
    });

    const selectTimetable = (id: string) => {
        const selected = timetable_options.find((item) => String(item.id) === id);
        form.setData((data) => ({
            ...data,
            timetable_id: id,
            days: selected?.days ?? data.days,
            periods: selected?.periods ?? data.periods,
            intervals: selected?.intervals ?? data.intervals,
            entries: [],
        }));
    };

    React.useEffect(() => {
        if (!show_entries) return;
        const nextEntries = class_options.flatMap((classOption) =>
            form.data.periods.flatMap((period) => {
                const cellEntries = form.data.entries.filter(
                    (entry) =>
                        entry.class_id === String(classOption.id) &&
                        entry.period_number === period.number,
                );

                return cellEntries.length > 0
                    ? cellEntries
                    : [
                          {
                              ...blankEntry(
                                  String(classOption.id),
                                  period.number,
                                  form.data.days.map((day) => day.key),
                              ),
                              class_name: classOption.name ?? '',
                              section: classOption.section ?? '',
                          },
                      ];
            }),
        );

        if (nextEntries.length !== form.data.entries.length) {
            form.setData('entries', nextEntries);
        }
    }, [class_options, form, form.data.days, form.data.periods, show_entries]);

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

    const updateInterval = (
        intervalIndex: number,
        updater: (interval: IntervalDraft) => IntervalDraft,
    ) => {
        form.setData(
            'intervals',
            form.data.intervals.map((interval, index) =>
                index === intervalIndex ? updater(interval) : interval,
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
                title={
                    classwise_mode
                        ? 'Class-wise timetable entries'
                        : is_editing
                        ? 'Edit school timetable'
                        : 'Generate school timetable'
                }
                description={classwise_mode ? 'Use the saved timetable grid. Classes are rows and periods are columns; assign weekdays, subjects, and teachers in each cell.' : 'Enter timetable details and period setup, then fill the class-by-period grid. After saving, the timetable is stored and ready to print.'}
            >
                <form
                    className="space-y-6"
                    onSubmit={(event) => {
                        event.preventDefault();

                        form.transform((data) => ({
                            ...data,
                            ...(classwise_mode
                                ? {
                                      class_entries: data.entries.filter(
                                          (entry) =>
                                              entry.day_keys.length > 0 &&
                                              !!entry.subject_id &&
                                                  !!entry.teacher_id,
                                      ),
                                  }
                                : {}),
                            entries: data.entries.flatMap((entry) =>
                                !entry.day_keys.length ||
                                (!entry.subject_id && !entry.teacher_id)
                                    ? []
                                    : entry.day_keys.map((day_key) => {
                                          const entryData = Object.fromEntries(
                                              Object.entries(entry).filter(
                                                  ([key]) => key !== 'day_keys',
                                              ),
                                          );

                                          return { ...entryData, day_key };
                                      }),
                            ),
                        }));

                        if (submit_method === 'patch') {
                            form.patch(submit_url);
                        } else {
                            form.post(submit_url);
                        }
                    }}
                >
                    {classwise_mode ? (
                        <Field label="Select timetable" error={form.errors.timetable_id}>
                            <select className={inputClassName} value={form.data.timetable_id ?? ''} onChange={(event) => selectTimetable(event.target.value)}>
                                <option value="">Select the timetable to update</option>
                                {timetable_options.map((option) => <option key={option.id} value={option.id}>{option.title}{option.academic_session ? ` (${option.academic_session})` : ''}</option>)}
                            </select>
                        </Field>
                    ) : null}

                    {!classwise_mode ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <Field
                            label="School name (English)"
                            error={form.errors.school_name_en}
                        >
                            <input className={inputClassName} value={form.data.school_name_en} onChange={(event) => form.setData('school_name_en', event.target.value)} />
                        </Field>
                        <Field
                            label="School name (Hindi)"
                            error={form.errors.school_name_hi}
                        >
                            <input className={inputClassName} value={form.data.school_name_hi} onChange={(event) => form.setData('school_name_hi', event.target.value)} />
                        </Field>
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
                        <Field label="Effective Date / प्रभावित तिथि" error={form.errors.effective_date}>
                            <input
                                type="date"
                                className={inputClassName}
                                value={form.data.effective_date}
                                onChange={(event) => form.setData('effective_date', event.target.value)}
                            />
                        </Field>
                    </div> : null}

                    {!classwise_mode ? <section className="space-y-4 rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-5">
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
                    </section> : null}

                    {!classwise_mode ? <section className="space-y-4 rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-5">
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
                    </section> : null}

                    {!classwise_mode ? <section className="space-y-4 rounded-[24px] border border-amber-200 bg-amber-50/60 p-5 dark:bg-amber-950/20">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                    Lunch break
                                </div>
                                <div className="text-sm text-[var(--dashboard-muted)]">
                                    The lunch break is shown between period 4 and period 5 by default.
                                </div>
                            </div>
                            <button
                                type="button"
                                className="inline-flex items-center rounded-[14px] border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-800"
                                onClick={() =>
                                    form.setData('intervals', [
                                        ...form.data.intervals,
                                        {
                                            after_period: '4',
                                            label_en: 'Lunch Break',
                                            label_hi: 'दोपहर का भोजन',
                                            start_time: '',
                                            end_time: '',
                                        },
                                    ])
                                }
                            >
                                <Plus className="mr-2 size-4" />
                                Add lunch break
                            </button>
                        </div>
                        <div className="grid gap-4 xl:grid-cols-2">
                            {form.data.intervals.map((interval, intervalIndex) => (
                                <div key={`interval-${intervalIndex}`} className="rounded-[18px] border border-amber-200 bg-white/80 p-4 dark:bg-white/5">
                                    <div className="mb-3 flex items-center justify-between">
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">Interval {intervalIndex + 1}</div>
                                        <button type="button" className="inline-flex items-center text-xs font-semibold text-rose-600" onClick={() => form.setData('intervals', form.data.intervals.filter((_, index) => index !== intervalIndex))}>
                                            <Trash2 className="mr-1 size-3.5" /> Remove
                                        </button>
                                    </div>
                                    <div className="grid gap-3 md:grid-cols-2">
                                        <Field label="After period">
                                            <select className={inputClassName} value={interval.after_period} onChange={(event) => updateInterval(intervalIndex, (item) => ({ ...item, after_period: event.target.value }))}>
                                                {form.data.periods.map((period) => <option key={period.number} value={period.number}>{period.label_en || `Period ${period.number}`}</option>)}
                                            </select>
                                        </Field>
                                        <Field label="English label"><input className={inputClassName} value={interval.label_en} onChange={(event) => updateInterval(intervalIndex, (item) => ({ ...item, label_en: event.target.value }))} /></Field>
                                        <Field label="Hindi label"><input className={inputClassName} value={interval.label_hi} onChange={(event) => updateInterval(intervalIndex, (item) => ({ ...item, label_hi: event.target.value }))} /></Field>
                                        <Field label="Start time"><input className={inputClassName} type="time" value={interval.start_time} onChange={(event) => updateInterval(intervalIndex, (item) => ({ ...item, start_time: event.target.value }))} /></Field>
                                        <Field label="End time"><input className={inputClassName} type="time" value={interval.end_time} onChange={(event) => updateInterval(intervalIndex, (item) => ({ ...item, end_time: event.target.value }))} /></Field>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section> : null}

                    {show_entries && (!classwise_mode || form.data.timetable_id) ? <section className="space-y-4 rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                    Timetable entries
                                </div>
                                <div className="text-sm text-[var(--dashboard-muted)]">
                                    Classes are shown as rows and periods as
                                    columns. Add one or more teacher/subject
                                    assignments in each period and split them
                                    across different days.
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto rounded-[18px] border border-[var(--dashboard-line)] bg-white/85 dark:bg-white/5">
                            <table className="w-full min-w-[1100px] border-collapse text-left">
                                <thead>
                                    <tr className="bg-[var(--dashboard-chip)]/70">
                                        <th className="sticky left-0 z-10 min-w-[190px] border-r border-b border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-xs font-bold tracking-wide text-[var(--dashboard-muted)] uppercase">
                                            Class
                                        </th>
                                        {form.data.periods.map((period) => (
                                            <th
                                                key={period.number}
                                                className="min-w-[240px] border-b border-[var(--dashboard-line)] px-3 py-3 text-xs font-bold tracking-wide text-[var(--dashboard-muted)] uppercase"
                                            >
                                                {period.label_en ||
                                                    `Period ${period.number}`}
                                                {(period.start_time ||
                                                    period.end_time) && (
                                                    <div className="mt-1 text-[10px] font-normal normal-case">
                                                        {period.start_time} -{' '}
                                                        {period.end_time}
                                                    </div>
                                                )}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {class_options.map((classOption) => (
                                        <tr
                                            key={classOption.id}
                                            className="align-top"
                                        >
                                            <th className="sticky left-0 z-10 border-r border-b border-[var(--dashboard-line)] bg-white px-4 py-4 text-sm font-semibold text-[var(--dashboard-heading)] dark:bg-[#17151f]">
                                                {classOption.label_en}
                                                {classOption.label_hi && (
                                                    <div className="mt-1 text-xs font-normal text-[var(--dashboard-muted)]">
                                                        {classOption.label_hi}
                                                    </div>
                                                )}
                                            </th>
                                            {form.data.periods.map((period) => {
                                                const cellEntries =
                                                    form.data.entries
                                                        .map(
                                                            (
                                                                entry,
                                                                entryIndex,
                                                            ) => ({
                                                                entry,
                                                                entryIndex,
                                                            }),
                                                        )
                                                        .filter(
                                                            ({ entry }) =>
                                                                entry.class_id ===
                                                                    String(
                                                                        classOption.id,
                                                                    ) &&
                                                                entry.period_number ===
                                                                    period.number,
                                                        );
                                                const filteredSubjects =
                                                    subject_options.filter(
                                                        (subject) =>
                                                            !subject.class_id ||
                                                            subject.class_id ===
                                                                Number(
                                                                    classOption.id,
                                                                ),
                                                    );
                                                // Keep an already-saved subject visible even when its
                                                // class association has since changed (or the entry was
                                                // saved with a manual label such as SUPW).
                                                cellEntries.forEach(({ entry }) => {
                                                    if (
                                                        entry.subject_id &&
                                                        !filteredSubjects.some(
                                                            (subject) =>
                                                                String(subject.id) ===
                                                                entry.subject_id,
                                                        )
                                                    ) {
                                                        const savedSubject =
                                                            subject_options.find(
                                                                (subject) =>
                                                                    String(subject.id) ===
                                                                    entry.subject_id,
                                                            );
                                                        if (savedSubject) {
                                                            filteredSubjects.push(savedSubject);
                                                        }
                                                    }
                                                });

                                                return (
                                                    <td
                                                        key={`${classOption.id}-${period.number}`}
                                                        className="border-b border-[var(--dashboard-line)] p-3"
                                                    >
                                                        <div className="space-y-3">
                                                            {cellEntries.map(
                                                                (
                                                                    {
                                                                        entry,
                                                                        entryIndex,
                                                                    },
                                                                    assignmentIndex,
                                                                ) => (
                                                                    <div
                                                                        key={`assignment-${entryIndex}`}
                                                                        className="space-y-2 rounded-[14px] border border-[var(--dashboard-line)] p-2"
                                                                    >
                                                                        <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--dashboard-muted)]">
                                                                            <span>
                                                                                Assignment{' '}
                                                                                {assignmentIndex +
                                                                                    1}
                                                                            </span>
                                                                            {cellEntries.length >
                                                                            1 ? (
                                                                                <button
                                                                                    type="button"
                                                                                    className="text-rose-600"
                                                                                    onClick={() =>
                                                                                        form.setData(
                                                                                            'entries',
                                                                                            form.data.entries.filter(
                                                                                                (
                                                                                                    _,
                                                                                                    index,
                                                                                                ) =>
                                                                                                    index !==
                                                                                                    entryIndex,
                                                                                            ),
                                                                                        )
                                                                                    }
                                                                                >
                                                                                    Remove
                                                                                </button>
                                                                            ) : null}
                                                                        </div>
                                                                        <Select2MultiSelect
                                                                            id={`timetable-days-${classOption.id}-${period.number}-${entryIndex}`}
                                                                            className="block min-h-[72px] w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm text-[var(--dashboard-heading)] dark:bg-white/5"
                                                                            options={form.data.days.map(
                                                                                (
                                                                                    day,
                                                                                ) => ({
                                                                                    label: day.label_en,
                                                                                    value: day.key,
                                                                                }),
                                                                            )}
                                                                            placeholder="Search and select days"
                                                                            value={
                                                                                entry.day_keys
                                                                            }
                                                                            onChange={(
                                                                                day_keys,
                                                                            ) =>
                                                                                updateEntry(
                                                                                    entryIndex,
                                                                                    (
                                                                                        item,
                                                                                    ) => ({
                                                                                        ...item,
                                                                                        day_keys,
                                                                                    }),
                                                                                )
                                                                            }
                                                                        />
                                                                        <select
                                                                            className={
                                                                                inputClassName
                                                                            }
                                                                            value={
                                                                                entry.subject_id
                                                                            }
                                                                            aria-label={`Subject for ${classOption.label_en}, ${period.label_en}, assignment ${assignmentIndex + 1}`}
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                updateEntry(
                                                                                    entryIndex,
                                                                                    (
                                                                                        item,
                                                                                    ) => ({
                                                                                        ...item,
                                                                                        subject_id:
                                                                                            event
                                                                                                .target
                                                                                                .value,
                                                                                    }),
                                                                                )
                                                                            }
                                                                        >
                                                                            <option value="">
                                                                                Select
                                                                                subject
                                                                            </option>
                                                                            {filteredSubjects.map(
                                                                                (
                                                                                    option,
                                                                                ) => (
                                                                                    <option
                                                                                        key={
                                                                                            option.id
                                                                                        }
                                                                                        value={
                                                                                            option.id
                                                                                        }
                                                                                    >
                                                                                        {option.label_en}
                                                                                        {option.label_hi &&
                                                                                            ` (${option.label_hi})`}
                                                                                    </option>
                                                                                ),
                                                                            )}
                                                                        </select>
                                                                        <select
                                                                            className={
                                                                                inputClassName
                                                                            }
                                                                            value={
                                                                                entry.teacher_id
                                                                            }
                                                                            aria-label={`Teacher for ${classOption.label_en}, ${period.label_en}, assignment ${assignmentIndex + 1}`}
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                updateEntry(
                                                                                    entryIndex,
                                                                                    (
                                                                                        item,
                                                                                    ) => ({
                                                                                        ...item,
                                                                                        teacher_id:
                                                                                            event
                                                                                                .target
                                                                                                .value,
                                                                                    }),
                                                                                )
                                                                            }
                                                                        >
                                                                            <option value="">
                                                                                Select
                                                                                teacher
                                                                            </option>
                                                                            {teacher_options.map(
                                                                                (
                                                                                    option,
                                                                                ) => (
                                                                                    <option
                                                                                        key={
                                                                                            option.id
                                                                                        }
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
                                                                        <InputError
                                                                            message={
                                                                                form
                                                                                    .errors[
                                                                                    `entries.${entryIndex}.subject_id`
                                                                                ] ||
                                                                                form
                                                                                    .errors[
                                                                                    `entries.${entryIndex}.subject_label_en`
                                                                                ] ||
                                                                                form
                                                                                    .errors[
                                                                                    `entries.${entryIndex}.teacher_id`
                                                                                ] ||
                                                                                form
                                                                                    .errors[
                                                                                    `entries.${entryIndex}.teacher_label_en`
                                                                                ] ||
                                                                                form
                                                                                    .errors[
                                                                                    `entries.${entryIndex}.day_key`
                                                                                ] ||
                                                                                form
                                                                                    .errors[
                                                                                    `entries.${entryIndex}.period_number`
                                                                                ]
                                                                            }
                                                                        />
                                                                    </div>
                                                                ),
                                                            )}
                                                            <button
                                                                type="button"
                                                                className="w-full rounded-[12px] border border-dashed border-violet-300 px-3 py-2 text-xs font-semibold text-violet-700"
                                                                onClick={() =>
                                                                    form.setData(
                                                                        'entries',
                                                                        [
                                                                            ...form
                                                                                .data
                                                                                .entries,
                                                                            {
                                                                                ...blankEntry(
                                                                                    String(
                                                                                        classOption.id,
                                                                                    ),
                                                                                    period.number,
                                                                                ),
                                                                                class_name:
                                                                                    classOption.name ??
                                                                                    '',
                                                                                section:
                                                                                    classOption.section ??
                                                                                    '',
                                                                            },
                                                                        ],
                                                                    )
                                                                }
                                                            >
                                                                + Add another
                                                                teacher/subject
                                                            </button>
                                                        </div>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {!class_options.length && (
                                <div className="p-6 text-sm text-[var(--dashboard-muted)]">
                                    No classes are available for timetable entry
                                    creation.
                                </div>
                            )}
                        </div>
                    </section> : null}

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {classwise_mode
                                ? 'Save classwise entries'
                                : is_editing
                                ? 'Update timetable card'
                                : 'Generate school timetable card'}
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
    <TenantLayout title="Generate School Timetable Card">{page}</TenantLayout>
);
