import { useForm } from '@inertiajs/react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';

type Staff = { id: number; name: string; employee_id?: string | null };
type Charge = { id: number; group_name_en: string; group_name_hi: string; name_en: string; name_hi: string; sort_order: number; staff: Staff[] };
type Group = { group_name_en: string; group_name_hi: string; charges: Charge[] };
const input = 'w-full rounded-xl border border-[var(--dashboard-line)] bg-white px-3 py-2 text-sm';

export default function Index({ charges, staff, routes }: { charges: Group[]; staff: Staff[]; routes: { store: string; assign: string } }) {
    const [editing, setEditing] = React.useState<Charge | null>(null);
    const [selected, setSelected] = React.useState<Record<number, number[]>>({});
    const form = useForm({ id: '', group_name_en: '', group_name_hi: '', name_en: '', name_hi: '', sort_order: '0' });
    const assign = useForm({ work_charge_id: '', staff_ids: [] as number[] });
    const edit = (c: Charge) => { setEditing(c); form.setData({ id: String(c.id), group_name_en: c.group_name_en, group_name_hi: c.group_name_hi, name_en: c.name_en, name_hi: c.name_hi, sort_order: String(c.sort_order ?? 0) }); };
    const toggle = (c: Charge, id: number) => { const ids = selected[c.id] ?? c.staff.map((s) => s.id); setSelected({ ...selected, [c.id]: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] }); };
    return <TenantLayout title="Work Charges"><div className="space-y-6">
        <section className="rounded-2xl border border-[var(--dashboard-line)] bg-white/80 p-5"><h1 className="text-xl font-semibold">विद्यालय कार्यभार / School Work Charges</h1><p className="mt-1 text-sm text-slate-500">Create bilingual duties, group them, and assign each duty to staff.</p>
            <form className="mt-5 grid gap-3 md:grid-cols-3" onSubmit={(e) => { e.preventDefault(); form.post(routes.store, { onSuccess: () => { form.reset(); setEditing(null); } }); }}>
                {(['group_name_en','group_name_hi','name_en','name_hi'] as const).map((f) => <input key={f} className={input} placeholder={f.replaceAll('_', ' ')} value={form.data[f]} onChange={(e) => form.setData(f, e.target.value)} required />)}
                <input className={input} type="number" min="0" placeholder="sort order" value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} />
                <button className="rounded-xl bg-[var(--dashboard-button)] px-4 py-2 text-sm font-semibold text-[var(--dashboard-button-foreground)]">{editing ? 'Update charge' : 'Add charge'}</button>
                {editing && <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={() => { setEditing(null); form.reset(); }}>Cancel</button>}
            </form>
        </section>
        {charges.map((group) => <section key={group.group_name_en} className="rounded-2xl border border-[var(--dashboard-line)] bg-white/80 p-5"><h2 className="text-lg font-semibold">{group.group_name_en} <span className="font-normal text-slate-500">/ {group.group_name_hi}</span></h2><div className="mt-4 space-y-3">{group.charges.map((c) => { const ids = selected[c.id] ?? c.staff.map((s) => s.id); return <div key={c.id} className="rounded-xl border p-4"><div className="flex flex-wrap justify-between gap-2"><div><b>{c.name_en}</b><span className="ml-2 text-slate-500">{c.name_hi}</span><div className="text-xs text-slate-500">{ids.length} staff assigned</div></div><div className="flex gap-2"><button className="rounded-lg border px-3 py-1 text-xs" onClick={() => edit(c)}>Edit</button><button className="rounded-lg border border-red-200 px-3 py-1 text-xs text-red-600" onClick={() => window.confirm('Delete this work charge?') && form.delete(`/work-charges/${c.id}`)}>Delete</button></div></div><div className="mt-3 flex flex-wrap gap-2">{staff.map((s) => <label key={s.id} className={`cursor-pointer rounded-lg border px-3 py-2 text-xs ${ids.includes(s.id) ? 'border-violet-400 bg-violet-50' : ''}`}><input type="checkbox" className="mr-2" checked={ids.includes(s.id)} onChange={() => toggle(c, s.id)} />{s.name}{s.employee_id ? ` (${s.employee_id})` : ''}</label>)}</div><button className="mt-3 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white" onClick={() => { assign.setData({ work_charge_id: String(c.id), staff_ids: ids }); assign.post(routes.assign); }}>Save assignment</button></div>; })}</div></section>)}
    </div></TenantLayout>;
}
