import { Link, useForm } from '@inertiajs/react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';
import Select2MultiSelect from '@/Components/Select2MultiSelect';

type Option = {
    id: number;
    label_en?: string;
    name?: string;
    section?: string;
};
type Props = {
    form: any;
    class_options: Option[];
    subject_options: Option[];
    teacher_options: Option[];
    timetable_options: { id: number; title: string; academic_session: string | null }[];
    submit_url: string;
    draft_url: string;
    index_url: string;
    draft_saved_at?: string | null;
};
const input =
    'w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3 py-2 text-sm';

export default function AutomaticCreate({
    form: initial,
    class_options,
    subject_options,
    teacher_options,
    timetable_options,
    submit_url,
    draft_url,
    index_url,
    draft_saved_at,
}: Props) {
    const form = useForm({
        ...initial,
        classes: [],
        subjects: [],
        vacant_teacher_periods: [] as any[],
        force_class_teacher_period_one: false,
    });
    const addClass = () =>
        form.setData('classes', [
            ...form.data.classes,
            { class_ids: [], class_teacher_id: '', sitting_together: false },
        ]);
    const addSubject = () =>
        form.setData('subjects', [
            ...form.data.subjects,
            {
                subject_id: '',
                subject_label_en: '',
                class_ids: [],
                teacher_id: '',
                periods_per_week: 1,
            },
        ]);
    const addVacant = () =>
        form.setData('vacant_teacher_periods', [
            ...form.data.vacant_teacher_periods,
            {
                teacher_id: '',
                mode: 'count',
                period_count: 1,
                day_keys: [],
                period_numbers: [],
            },
        ]);
    const classSelectOptions = class_options.map((o) => ({
        value: String(o.id),
        label: o.label_en ?? o.name ?? '',
    }));
    const daySelectOptions = form.data.days.map((d: any) => ({
        value: d.key,
        label: d.label_en,
    }));
    const periodSelectOptions = form.data.periods.map((p: any) => ({
        value: String(p.number),
        label: `Period ${p.number}`,
    }));
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">
                        Auto Generate Timetable
                    </h1>
                    <p className="text-sm text-[var(--dashboard-muted)]">
                        Set class teachers, subject loads, combined classes, and
                        teacher vacant periods.
                    </p>
                </div>
                <Link
                    href={index_url}
                    className="rounded-xl border px-4 py-2 text-sm"
                >
                    Back
                </Link>
            </div>
            {draft_saved_at ? (
                <p className="text-xs text-emerald-700">
                    Saved draft: {draft_saved_at}
                </p>
            ) : null}
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post(submit_url);
                }}
                className="space-y-5"
            >
                <section className="grid gap-3 rounded-2xl border p-5 md:grid-cols-3">
                    <label>
                        Timetable
                        <select
                            className={input}
                            value={form.data.timetable_id ?? ''}
                            onChange={(e) => form.setData('timetable_id', e.target.value)}
                        >
                            <option value="">Create new timetable</option>
                            {timetable_options.map((timetable) => (
                                <option key={timetable.id} value={timetable.id}>
                                    {timetable.title}{timetable.academic_session ? ` (${timetable.academic_session})` : ''}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Title
                        <input
                            className={input}
                            value={form.data.title_en}
                            onChange={(e) =>
                                form.setData('title_en', e.target.value)
                            }
                        />
                    </label>
                    <label>
                        Academic session
                        <input
                            className={input}
                            value={form.data.academic_session}
                            onChange={(e) =>
                                form.setData('academic_session', e.target.value)
                            }
                        />
                    </label>
                    <label>
                        Periods per day
                        <input
                            className={input}
                            type="number"
                            min="1"
                            max="20"
                            value={form.data.periods.length}
                            onChange={(e) => {
                                const n = Number(e.target.value);
                                form.setData(
                                    'periods',
                                    Array.from(
                                        { length: n },
                                        (_, i) =>
                                            form.data.periods[i] ?? {
                                                number: i + 1,
                                                label_en: `Period ${i + 1}`,
                                                label_hi: '',
                                                start_time: '',
                                                end_time: '',
                                            },
                                    ),
                                );
                            }}
                        />
                    </label>
                    <label className="flex items-center gap-2 self-end rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm text-violet-800 md:col-span-1">
                        <input
                            type="checkbox"
                            checked={form.data.force_class_teacher_period_one}
                            onChange={(e) =>
                                form.setData(
                                    'force_class_teacher_period_one',
                                    e.target.checked,
                                )
                            }
                        />
                        Force class teacher in Period 1
                    </label>
                </section>
                <section className="space-y-3 rounded-2xl border p-5">
                    <div className="flex justify-between">
                        <h2 className="font-bold">Class teacher assignment</h2>
                        <button
                            type="button"
                            onClick={addClass}
                            className="rounded-xl bg-slate-900 px-3 py-2 text-xs text-white"
                        >
                            Add class
                        </button>
                    </div>
                    {form.data.classes.map((row: any, i: number) => (
                        <div className="grid gap-2 md:grid-cols-2" key={i}>
                            <Select2MultiSelect
                                className={input}
                                options={classSelectOptions}
                                value={(row.class_ids ?? []).map(String)}
                                onChange={(value) => {
                                    const a = [...form.data.classes];
                                    a[i].class_ids = value;
                                    form.setData('classes', a);
                                }}
                                placeholder="Select classes"
                            />
                            <select
                                className={input}
                                value={row.class_teacher_id}
                                onChange={(e) => {
                                    const a = [...form.data.classes];
                                    a[i].class_teacher_id = e.target.value;
                                    form.setData('classes', a);
                                }}
                            >
                                <option value="">Select class teacher</option>
                                {teacher_options.map((o) => (
                                    <option key={o.id} value={o.id}>
                                        {o.label_en}
                                    </option>
                                ))}
                            </select>
                            <label className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-800">
                                <input
                                    type="checkbox"
                                    checked={Boolean(row.sitting_together)}
                                    onChange={(e) => {
                                        const a = [...form.data.classes];
                                        a[i].sitting_together =
                                            e.target.checked;
                                        form.setData('classes', a);
                                    }}
                                />
                                Classes sit together
                            </label>
                        </div>
                    ))}
                </section>
                <section className="space-y-3 rounded-2xl border p-5">
                    <div className="flex justify-between">
                        <h2 className="font-bold">
                            Subject teacher assignment and weekly periods
                        </h2>
                        <button
                            type="button"
                            onClick={addSubject}
                            className="rounded-xl bg-slate-900 px-3 py-2 text-xs text-white"
                        >
                            Add subject rule
                        </button>
                    </div>
                    {form.data.subjects.map((row: any, i: number) => (
                        <div
                            className="grid gap-2 rounded-xl bg-slate-50 p-3 md:grid-cols-5"
                            key={i}
                        >
                            <select
                                className={input}
                                value={row.subject_id}
                                onChange={(e) => {
                                    const a = [...form.data.subjects];
                                    a[i].subject_id = e.target.value;
                                    a[i].subject_label_en =
                                        subject_options.find(
                                            (o) =>
                                                o.id === Number(e.target.value),
                                        )?.label_en ?? '';
                                    form.setData('subjects', a);
                                }}
                            >
                                <option value="">Subject</option>
                                {subject_options.map((o) => (
                                    <option key={o.id} value={o.id}>
                                        {o.label_en}
                                    </option>
                                ))}
                            </select>
                            <Select2MultiSelect
                                className={input}
                                options={classSelectOptions}
                                value={row.class_ids.map(String)}
                                onChange={(value) => {
                                    const a = [...form.data.subjects];
                                    a[i].class_ids = value;
                                    form.setData('subjects', a);
                                }}
                                placeholder="Select classes"
                            />
                            <select
                                className={input}
                                value={row.teacher_id}
                                onChange={(e) => {
                                    const a = [...form.data.subjects];
                                    a[i].teacher_id = e.target.value;
                                    form.setData('subjects', a);
                                }}
                            >
                                <option value="">Teacher</option>
                                {teacher_options.map((o) => (
                                    <option key={o.id} value={o.id}>
                                        {o.label_en}
                                    </option>
                                ))}
                            </select>
                            <input
                                className={input}
                                type="number"
                                min="1"
                                placeholder="Periods/week"
                                value={row.periods_per_week}
                                onChange={(e) => {
                                    const a = [...form.data.subjects];
                                    a[i].periods_per_week = Number(
                                        e.target.value,
                                    );
                                    form.setData('subjects', a);
                                }}
                            />
                            <div className="rounded-xl border border-dashed border-violet-300 bg-violet-50 px-3 py-2 text-xs text-violet-700">
                                Selected classes will be grouped automatically.
                            </div>
                        </div>
                    ))}
                </section>
                <section className="space-y-3 rounded-2xl border p-5">
                    <div className="flex justify-between">
                        <h2 className="font-bold">Teacher vacant periods</h2>
                        <button
                            type="button"
                            onClick={addVacant}
                            className="rounded-xl bg-slate-900 px-3 py-2 text-xs text-white"
                        >
                            Add vacant period
                        </button>
                    </div>
                    <p className="text-xs text-[var(--dashboard-muted)]">
                        Choose a weekly count, or select multiple days and
                        periods for exact vacant slots.
                    </p>
                    {form.data.vacant_teacher_periods.map(
                        (row: any, i: number) => (
                            <div
                                className="grid gap-2 rounded-xl bg-slate-50 p-3 md:grid-cols-5"
                                key={i}
                            >
                                <select
                                    className={input}
                                    value={row.teacher_id}
                                    onChange={(e) => {
                                        const a = [
                                            ...form.data.vacant_teacher_periods,
                                        ];
                                        a[i].teacher_id = e.target.value;
                                        form.setData(
                                            'vacant_teacher_periods',
                                            a,
                                        );
                                    }}
                                >
                                    <option value="">Teacher</option>
                                    {teacher_options.map((o) => (
                                        <option key={o.id} value={o.id}>
                                            {o.label_en}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    className={input}
                                    value={row.mode}
                                    onChange={(e) => {
                                        const a = [
                                            ...form.data.vacant_teacher_periods,
                                        ];
                                        a[i].mode = e.target.value;
                                        form.setData(
                                            'vacant_teacher_periods',
                                            a,
                                        );
                                    }}
                                >
                                    <option value="count">
                                        Number of periods
                                    </option>
                                    <option value="specific">
                                        Particular periods
                                    </option>
                                </select>
                                {row.mode === 'count' ? (
                                    <input
                                        className={input}
                                        type="number"
                                        min="1"
                                        placeholder="1 or 2"
                                        value={row.period_count}
                                        onChange={(e) => {
                                            const a = [
                                                ...form.data
                                                    .vacant_teacher_periods,
                                            ];
                                            a[i].period_count = Number(
                                                e.target.value,
                                            );
                                            form.setData(
                                                'vacant_teacher_periods',
                                                a,
                                            );
                                        }}
                                    />
                                ) : (
                                    <>
                                        <Select2MultiSelect
                                            className={input}
                                            options={daySelectOptions}
                                            value={row.day_keys ?? []}
                                            onChange={(value) => {
                                                const a = [
                                                    ...form.data
                                                        .vacant_teacher_periods,
                                                ];
                                                a[i].day_keys = value;
                                                form.setData(
                                                    'vacant_teacher_periods',
                                                    a,
                                                );
                                            }}
                                            placeholder="Select days"
                                        />
                                        <Select2MultiSelect
                                            className={input}
                                            options={periodSelectOptions}
                                            value={(
                                                row.period_numbers ?? []
                                            ).map(String)}
                                            onChange={(value) => {
                                                const a = [
                                                    ...form.data
                                                        .vacant_teacher_periods,
                                                ];
                                                a[i].period_numbers =
                                                    value.map(Number);
                                                form.setData(
                                                    'vacant_teacher_periods',
                                                    a,
                                                );
                                            }}
                                            placeholder="Select periods"
                                        />
                                    </>
                                )}
                            </div>
                        ),
                    )}
                </section>
                {Object.keys(form.errors).length ? (
                    <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {Object.values(form.errors)[0] as string}
                    </p>
                ) : null}
                <button
                    type="button"
                    onClick={() => form.post(draft_url)}
                    className="mr-3 rounded-xl border px-5 py-3 font-bold"
                >
                    Save details
                </button>
                <button
                    disabled={form.processing}
                    className="rounded-xl bg-[var(--dashboard-button)] px-5 py-3 font-bold text-[var(--dashboard-button-foreground)]"
                >
                    Auto generate timetable
                </button>
            </form>
        </div>
    );
}
AutomaticCreate.layout = (page: React.ReactNode) => (
    <TenantLayout title="Auto Generate Timetable">{page}</TenantLayout>
);
