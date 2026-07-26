import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import Select2MultiSelect from '@/Components/Select2MultiSelect';
import TenantLayout from '@/Layouts/TenantLayout';

type Option = {
    id: number;
    label_en: string;
    label_hi: string | null;
    name?: string;
    section?: string;
    class_id?: number | null;
};
type Day = { key: string; label_en: string; label_hi: string | null };
type Period = {
    number: string;
    label_en: string;
    label_hi: string | null;
    start_time: string;
    end_time: string;
};
type Interval = {
    after_period: number;
    label_en: string;
    label_hi: string | null;
    start_time: string;
    end_time: string;
};
type Entry = {
    class_id: string;
    class_name: string;
    section: string;
    period_number: string;
    day_keys: string[];
    subject_id: string;
    teacher_id: string;
};
type TimetableOption = {
    id: number;
    title: string;
    academic_session: string | null;
    days: Day[];
    periods: Period[];
    intervals: Interval[];
    entries: Entry[];
};
type Form = {
    timetable_id: string;
    title_en: string;
    title_hi: string;
    school_name_en: string;
    school_name_hi: string;
    language_mode: string;
    academic_session: string;
    days: Day[];
    periods: Period[];
    intervals: Interval[];
    entries: Entry[];
};
type Props = {
    form: Form;
    timetable_options: TimetableOption[];
    class_options: Option[];
    subject_options: Option[];
    teacher_options: Option[];
    submit_url: string;
    index_url: string;
};

const inputClass =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-3 text-sm text-[var(--dashboard-heading)] outline-none focus:border-violet-400 dark:bg-white/5';
const blankEntry = (classId: string, period: string, days: Day[]): Entry => ({
    class_id: classId,
    class_name: '',
    section: '',
    period_number: period,
    day_keys: days.map((day) => day.key),
    subject_id: '',
    teacher_id: '',
});

export default function ClasswiseCreate({
    form: initialForm,
    timetable_options,
    class_options,
    subject_options,
    teacher_options,
    submit_url,
    index_url,
}: Props) {
    const form = useForm<Form>({
        ...initialForm,
        entries: initialForm.entries ?? [],
    });
    const selected = timetable_options.find(
        (item) => String(item.id) === form.data.timetable_id,
    );

    const chooseTimetable = (id: string) => {
        const timetable = timetable_options.find(
            (item) => String(item.id) === id,
        );
        form.setData((data) => ({
            ...data,
            timetable_id: id,
            days: timetable?.days ?? [],
            periods: timetable?.periods ?? [],
            intervals: timetable?.intervals ?? [],
            entries: timetable?.entries ?? [],
        }));
    };

    const updateEntry = (index: number, update: (entry: Entry) => Entry) =>
        form.setData(
            'entries',
            form.data.entries.map((entry, entryIndex) =>
                entryIndex === index ? update(entry) : entry,
            ),
        );
    const addEntry = (classOption: Option, period: Period) =>
        form.setData('entries', [
            ...form.data.entries,
            {
                ...blankEntry(
                    String(classOption.id),
                    period.number,
                    form.data.days,
                ),
                class_name: classOption.name ?? classOption.label_en,
                section: classOption.section ?? '',
            },
        ]);

    React.useEffect(() => {
        if (!selected) {
            return;
        }

        const entries = class_options.flatMap((classOption) =>
            form.data.periods.map((period) => {
                const current = form.data.entries.find(
                    (entry) =>
                        entry.class_id === String(classOption.id) &&
                        entry.period_number === period.number,
                );

                return (
                    current ?? {
                        ...blankEntry(
                            String(classOption.id),
                            period.number,
                            form.data.days,
                        ),
                        class_name: classOption.name ?? classOption.label_en,
                        section: classOption.section ?? '',
                    }
                );
            }),
        );

        if (entries.length !== form.data.entries.length) {
            form.setData('entries', entries);
        }
    }, [selected, class_options, form, form.data.days, form.data.periods]);

    const cellEntries = (classId: number, periodNumber: string) =>
        form.data.entries
            .map((entry, index) => ({ entry, index }))
            .filter(
                ({ entry }) =>
                    entry.class_id === String(classId) &&
                    entry.period_number === periodNumber,
            );
    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            class_entries: data.entries.filter(
                (entry) =>
                    entry.day_keys.length &&
                    (entry.subject_id || entry.teacher_id),
            ),
            entries: undefined,
        }));
        form.post(submit_url);
    };

    return (
        <div className="space-y-6">
            <Link
                href={index_url}
                className="inline-flex items-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold no-underline"
            >
                <ArrowLeft className="mr-2 size-4" /> Back to class-wise entries
            </Link>
            <FormCard
                title="Class-wise timetable entries"
                description="Select a saved timetable, then fill the class-by-period grid. Weekdays and periods come from the saved timetable."
            >
                <form onSubmit={submit} className="space-y-6">
                    <Field label="Select timetable">
                        <select
                            className={inputClass}
                            value={form.data.timetable_id}
                            onChange={(event) =>
                                chooseTimetable(event.target.value)
                            }
                        >
                            <option value="">Select timetable</option>
                            {timetable_options.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.title}
                                    {item.academic_session
                                        ? ` (${item.academic_session})`
                                        : ''}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.timetable_id} />
                    </Field>
                    {selected ? (
                        <div className="overflow-x-auto rounded-[18px] border border-[var(--dashboard-line)] bg-white/85 dark:bg-white/5">
                            <table className="w-full min-w-[1100px] border-collapse text-left">
                                <thead>
                                    <tr className="bg-[var(--dashboard-chip)]/70">
                                        <th className="sticky left-0 z-10 min-w-[190px] border-r border-b border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-xs font-bold text-[var(--dashboard-muted)] uppercase">
                                            Class
                                        </th>
                                        {form.data.periods.map((period) => (
                                            <React.Fragment key={period.number}>
                                                <th className="min-w-[240px] border-b border-[var(--dashboard-line)] px-3 py-3 text-xs font-bold text-[var(--dashboard-muted)] uppercase">
                                                    {period.label_en ||
                                                        `Period ${period.number}`}
                                                    {period.start_time ||
                                                    period.end_time ? (
                                                        <div className="mt-1 text-[10px] font-normal normal-case">
                                                            {period.start_time}{' '}
                                                            - {period.end_time}
                                                        </div>
                                                    ) : null}
                                                </th>
                                                {form.data.intervals
                                                    .filter(
                                                        (interval) =>
                                                            interval.after_period ===
                                                            Number(
                                                                period.number,
                                                            ),
                                                    )
                                                    .map((interval, index) => (
                                                        <th
                                                            key={`lunch-${period.number}-${index}`}
                                                            className="min-w-[100px] border-b border-amber-300 bg-amber-100 px-2 py-3 text-center text-[10px] font-bold text-amber-900"
                                                        >
                                                            {interval.label_en ||
                                                                'Lunch Break'}
                                                            <div>
                                                                {interval.start_time ||
                                                                    '--:--'}{' '}
                                                                -{' '}
                                                                {interval.end_time ||
                                                                    '--:--'}
                                                            </div>
                                                        </th>
                                                    ))}
                                            </React.Fragment>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {class_options.map((classOption) => (
                                        <tr
                                            key={classOption.id}
                                            className="align-top"
                                        >
                                            <th className="sticky left-0 z-10 border-r border-b border-[var(--dashboard-line)] bg-white px-4 py-4 text-sm font-semibold dark:bg-[#17151f]">
                                                {classOption.label_en}
                                                <div className="mt-1 text-xs font-normal text-[var(--dashboard-muted)]">
                                                    {classOption.label_hi}
                                                </div>
                                            </th>
                                            {form.data.periods.map((period) => (
                                                <React.Fragment
                                                    key={`${classOption.id}-${period.number}`}
                                                >
                                                    <td className="border-b border-[var(--dashboard-line)] p-3">
                                                        <div className="space-y-3">
                                                            {cellEntries(
                                                                classOption.id,
                                                                period.number,
                                                            ).map(
                                                                (
                                                                    {
                                                                        entry,
                                                                        index,
                                                                    },
                                                                    assignmentIndex,
                                                                ) => (
                                                                    <div
                                                                        key={
                                                                            index
                                                                        }
                                                                        className="space-y-2 rounded-[14px] border border-[var(--dashboard-line)] p-2"
                                                                    >
                                                                        <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--dashboard-muted)]">
                                                                            <span>
                                                                                Assignment{' '}
                                                                                {assignmentIndex +
                                                                                    1}
                                                                            </span>
                                                                            {cellEntries(
                                                                                classOption.id,
                                                                                period.number,
                                                                            )
                                                                                .length >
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
                                                                                                    itemIndex,
                                                                                                ) =>
                                                                                                    itemIndex !==
                                                                                                    index,
                                                                                            ),
                                                                                        )
                                                                                    }
                                                                                >
                                                                                    <Trash2 className="mr-1 inline size-3.5" />
                                                                                    Remove
                                                                                </button>
                                                                            ) : null}
                                                                        </div>
                                                                        <Select2MultiSelect
                                                                            className="block min-h-[72px] w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2 text-sm dark:bg-white/5"
                                                                            options={form.data.days.map(
                                                                                (
                                                                                    day,
                                                                                ) => ({
                                                                                    label: day.label_en,
                                                                                    value: day.key,
                                                                                }),
                                                                            )}
                                                                            value={
                                                                                entry.day_keys
                                                                            }
                                                                            onChange={(
                                                                                day_keys,
                                                                            ) =>
                                                                                updateEntry(
                                                                                    index,
                                                                                    (
                                                                                        item,
                                                                                    ) => ({
                                                                                        ...item,
                                                                                        day_keys,
                                                                                    }),
                                                                                )
                                                                            }
                                                                            placeholder="Search and select days"
                                                                        />
                                                                        <select
                                                                            className={
                                                                                inputClass
                                                                            }
                                                                            value={
                                                                                entry.subject_id
                                                                            }
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                updateEntry(
                                                                                    index,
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
                                                                            {subject_options
                                                                                .filter(
                                                                                    (
                                                                                        subject,
                                                                                    ) =>
                                                                                        !subject.class_id ||
                                                                                        subject.class_id ===
                                                                                            classOption.id,
                                                                                )
                                                                                .map(
                                                                                    (
                                                                                        subject,
                                                                                    ) => (
                                                                                        <option
                                                                                            key={
                                                                                                subject.id
                                                                                            }
                                                                                            value={
                                                                                                subject.id
                                                                                            }
                                                                                        >
                                                                                            {
                                                                                                subject.label_en
                                                                                            }
                                                                                        </option>
                                                                                    ),
                                                                                )}
                                                                        </select>
                                                                        <select
                                                                            className={
                                                                                inputClass
                                                                            }
                                                                            value={
                                                                                entry.teacher_id
                                                                            }
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                updateEntry(
                                                                                    index,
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
                                                                                    teacher,
                                                                                ) => (
                                                                                    <option
                                                                                        key={
                                                                                            teacher.id
                                                                                        }
                                                                                        value={
                                                                                            teacher.id
                                                                                        }
                                                                                    >
                                                                                        {
                                                                                            teacher.label_en
                                                                                        }
                                                                                    </option>
                                                                                ),
                                                                            )}
                                                                        </select>
                                                                    </div>
                                                                ),
                                                            )}
                                                            <button
                                                                type="button"
                                                                className="w-full rounded-[12px] border border-dashed border-violet-300 px-3 py-2 text-xs font-semibold text-violet-700"
                                                                onClick={() =>
                                                                    addEntry(
                                                                        classOption,
                                                                        period,
                                                                    )
                                                                }
                                                            >
                                                                + Add another
                                                                teacher/subject
                                                            </button>
                                                        </div>
                                                    </td>
                                                    {form.data.intervals
                                                        .filter(
                                                            (interval) =>
                                                                interval.after_period ===
                                                                Number(
                                                                    period.number,
                                                                ),
                                                        )
                                                        .map(
                                                            (
                                                                interval,
                                                                index,
                                                            ) => (
                                                                <td
                                                                    key={`lunch-cell-${classOption.id}-${period.number}-${index}`}
                                                                    className="border-b border-amber-200 bg-amber-50 p-3 text-center text-xs font-bold text-amber-900"
                                                                >
                                                                    {interval.label_en ||
                                                                        'Lunch Break'}
                                                                </td>
                                                            ),
                                                        )}
                                                </React.Fragment>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="rounded-[16px] border border-dashed border-[var(--dashboard-line)] p-8 text-center text-sm text-[var(--dashboard-muted)]">
                            Select a timetable to load its weekdays, periods,
                            and class grid.
                        </div>
                    )}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={
                                form.processing ||
                                !selected ||
                                !form.data.entries.some(
                                    (entry) =>
                                        entry.day_keys.length &&
                                        (entry.subject_id || entry.teacher_id),
                                )
                            }
                            className="inline-flex items-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-bold text-[var(--dashboard-button-foreground)] disabled:opacity-60"
                        >
                            <Save className="mr-2 size-4" /> Save classwise
                            entries
                        </button>
                    </div>
                </form>
            </FormCard>
        </div>
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <label className="block space-y-2">
            <span className="text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </span>
            {children}
        </label>
    );
}
ClasswiseCreate.layout = (page: React.ReactNode) => (
    <TenantLayout title="Class-wise Entries">{page}</TenantLayout>
);
