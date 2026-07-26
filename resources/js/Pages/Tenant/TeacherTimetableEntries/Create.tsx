import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import Select2MultiSelect from '@/Components/Select2MultiSelect';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type Option = { id: number; label_en: string; label_hi: string | null };
type Day = { key: string; label_en: string; label_hi: string | null };
type Period = { number: string; label_en: string; label_hi: string | null; start_time: string; end_time: string };
type Entry = { teacher_id: string; period_number: string; day_keys: string[]; class_ids: string[]; subject_ids: string[] };
type TimetableOption = { id: number; title: string | null; academic_session: string | null; days: Day[]; periods: Period[] };
type Form = { timetable_id: string; title_en: string; title_hi: string; language_mode: string; academic_session: string; days: Day[]; periods: Period[]; entries: Entry[] };
type Props = { form: Form; timetable_options: TimetableOption[]; class_options: Option[]; subject_options: Option[]; teacher_options: Option[]; submit_url: string; index_url: string };

const inputClass = 'block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-3 py-2.5 text-sm text-[var(--dashboard-heading)] outline-none focus:border-violet-400 dark:bg-white/5';
const blankEntry = (dayKeys: string[] = []): Entry => ({ teacher_id: '', period_number: '1', day_keys: dayKeys, class_ids: [], subject_ids: [] });

export default function TeacherTimetableEntriesCreate({ form: initialForm, timetable_options, class_options, subject_options, teacher_options, submit_url, index_url }: Props) {
    const form = useForm<Form>({ ...initialForm, entries: initialForm.entries ?? [] });
    const allDayKeys = initialForm.days.map((day) => day.key);
    const [draft, setDraft] = React.useState<Entry>(blankEntry(allDayKeys));
    const classSelectOptions = class_options.map((option) => ({ value: String(option.id), label: option.label_en }));
    const subjectSelectOptions = subject_options.map((option) => ({
        value: String(option.id),
        label: [option.label_en, option.label_hi]
            .filter((label) => label && label.trim() !== '')
            .join(' / '),
    }));
    const daySelectOptions = form.data.days.map((day) => ({ value: day.key, label: day.label_en }));
    const selectedTimetable = timetable_options.find((timetable) => String(timetable.id) === form.data.timetable_id);

    const selectTimetable = (timetableId: string) => {
        const timetable = timetable_options.find((option) => String(option.id) === timetableId);
        form.setData((current) => ({
            ...current,
            timetable_id: timetableId,
            days: timetable?.days ?? current.days,
            periods: timetable?.periods ?? current.periods,
            entries: [],
        }));
        setDraft(blankEntry(timetable?.days.map((day) => day.key) ?? allDayKeys));
    };
    const addEntry = () => {
        if (!draft.teacher_id || !draft.class_ids.length || !draft.subject_ids.length || !draft.day_keys.length) {
            return;
        }
        form.setData('entries', [...form.data.entries, draft]);
        // Keep the period, days, and classes selected so consecutive entries
        // can be added for the same slot/class group. Only subject and teacher
        // need to be selected again for the next assignment.
        setDraft({
            ...draft,
            teacher_id: '',
            subject_ids: [],
        });
    };

    return (
        <div className="space-y-6">
            <Link href={index_url} className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-2.5 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"><ArrowLeft className="mr-2 size-4" /> Back to teacher entries</Link>
            <FormCard title="Teacher-wise timetable entry" description="Select one period, the number of days, classes, subjects, and teacher. Click Save entry, then enter the next period or teacher assignment.">
                <div className="space-y-6">
                    <Field label="Select timetable"><select className={inputClass} value={form.data.timetable_id} onChange={(event) => selectTimetable(event.target.value)}><option value="">Select the timetable to update</option>{timetable_options.map((timetable) => <option key={timetable.id} value={timetable.id}>{timetable.title}{timetable.academic_session ? ` (${timetable.academic_session})` : ''}</option>)}</select><InputError message={form.errors.timetable_id} /></Field>
                    {selectedTimetable ? <p className="-mt-3 text-xs text-[var(--dashboard-muted)]">Adding entries to: <strong>{selectedTimetable.title}</strong>. Existing class-wise entries will be preserved.</p> : null}
                    <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Period"><select className={inputClass} value={draft.period_number} onChange={(event) => setDraft({ ...draft, period_number: event.target.value })}>{form.data.periods.map((period) => <option key={period.number} value={period.number}>{period.label_en}{period.start_time ? ` (${period.start_time}${period.end_time ? ` - ${period.end_time}` : ''})` : ''}</option>)}</select></Field>
                        <Field label="Days (multiple)"><Select2MultiSelect className={inputClass} options={daySelectOptions} value={draft.day_keys} onChange={(value) => setDraft({ ...draft, day_keys: value })} placeholder="Select one or more days" /></Field>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Classes (multiple)"><Select2MultiSelect className={inputClass} options={classSelectOptions} value={draft.class_ids} onChange={(value) => setDraft({ ...draft, class_ids: value })} placeholder="Select one or more classes" /></Field>
                        <Field label="Subjects (multiple)"><Select2MultiSelect className={inputClass} options={subjectSelectOptions} value={draft.subject_ids} onChange={(value) => setDraft({ ...draft, subject_ids: value })} placeholder="Select one or more subjects" /></Field>
                    </div>
                    <Field label="Teacher"><select className={inputClass} value={draft.teacher_id} onChange={(event) => setDraft({ ...draft, teacher_id: event.target.value })}><option value="">Select teacher</option>{teacher_options.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.label_en}</option>)}</select></Field>
                    <button type="button" onClick={addEntry} disabled={!form.data.timetable_id} className="inline-flex items-center rounded-[14px] bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg disabled:opacity-60"><Plus className="mr-2 size-4" /> Save entry</button>
                    <InputError message={form.data.entries.length === 0 ? 'Add at least one timetable entry before saving.' : undefined} />
                </div>
            </FormCard>

            <FormCard title="Saved entries" description="Review the entries added on this screen, then save the timetable.">
                <div className="space-y-3">
                    {form.data.entries.length === 0 ? <p className="text-sm text-[var(--dashboard-muted)]">No entries added yet.</p> : form.data.entries.map((entry, index) => <div key={index} className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm"><span><strong>Period {entry.period_number}</strong> · {entry.day_keys.join(', ')} · {entry.class_ids.length} class{entry.class_ids.length === 1 ? '' : 'es'} · {entry.subject_ids.length} subject{entry.subject_ids.length === 1 ? '' : 's'} · {teacher_options.find((teacher) => String(teacher.id) === entry.teacher_id)?.label_en}</span><button type="button" onClick={() => form.setData('entries', form.data.entries.filter((_, itemIndex) => itemIndex !== index))} className="inline-flex items-center text-xs font-semibold text-rose-600"><Trash2 className="mr-1 size-3.5" /> Remove</button></div>)}
                    <form onSubmit={(event) => { event.preventDefault(); form.transform((data) => ({ ...data, teacher_entries: data.entries, entries: undefined })); form.post(submit_url); }} className="flex justify-end pt-3"><button type="submit" disabled={form.processing || !form.data.timetable_id || form.data.entries.length === 0} className="inline-flex items-center rounded-[14px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-bold text-[var(--dashboard-button-foreground)] shadow-lg disabled:opacity-60"><Save className="mr-2 size-4" /> Save timetable entries</button></form>
                </div>
            </FormCard>
        </div>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block space-y-1.5"><span className="text-xs font-bold uppercase tracking-wide text-[var(--dashboard-muted)]">{label}</span>{children}</label>; }
TeacherTimetableEntriesCreate.layout = (page: React.ReactNode) => <TenantLayout title="Teacher-wise Timetable">{page}</TenantLayout>;
