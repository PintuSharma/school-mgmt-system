<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\WorkCharge;
use App\Models\Tenant\Staff;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class WorkChargeController extends Controller
{
    public function index(): Response
    {
        $charges = WorkCharge::with('staff:id,name,employee_id')->orderBy('group_name_en')->orderBy('sort_order')->orderBy('name_en')->get();
        return Inertia::render('Tenant/WorkCharge/Index', [
            'charges' => $charges->groupBy(fn (WorkCharge $charge) => $charge->group_name_en)->map(fn ($items) => [
                'group_name_en' => $items->first()->group_name_en,
                'group_name_hi' => $items->first()->group_name_hi,
                'charges' => $items->values(),
            ])->values(),
            'staff' => Staff::query()->orderBy('name')->get(['id', 'name', 'employee_id']),
            'routes' => ['store' => route('tenant.work-charges.store'), 'assign' => route('tenant.work-charges.assign')],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'id' => ['nullable', 'integer', 'exists:tenant.work_charges,id'],
            'group_name_en' => ['required', 'string', 'max:120'], 'group_name_hi' => ['required', 'string', 'max:120'],
            'name_en' => ['required', 'string', 'max:180'], 'name_hi' => ['required', 'string', 'max:180'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);
        $id = $data['id'] ?? null; unset($data['id']);
        WorkCharge::updateOrCreate(['id' => $id], $data);
        return Redirect::back()->with('success', $id ? 'Work charge updated.' : 'Work charge created.');
    }

    public function destroy(WorkCharge $workCharge): RedirectResponse
    {
        $workCharge->delete();
        return Redirect::back()->with('success', 'Work charge deleted.');
    }

    public function assign(Request $request): RedirectResponse
    {
        $data = $request->validate(['work_charge_id' => ['required', 'exists:tenant.work_charges,id'], 'staff_ids' => ['array'], 'staff_ids.*' => ['integer', 'exists:tenant.staff,id']]);
        DB::table('staff_work_charge')->where('work_charge_id', $data['work_charge_id'])->delete();
        foreach (array_unique($data['staff_ids'] ?? []) as $staffId) {
            DB::table('staff_work_charge')->insert(['staff_id' => $staffId, 'work_charge_id' => $data['work_charge_id'], 'created_at' => now(), 'updated_at' => now()]);
        }
        return Redirect::back()->with('success', 'Staff assignment updated.');
    }
}
