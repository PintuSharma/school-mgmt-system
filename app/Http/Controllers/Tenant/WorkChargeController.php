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
            'all_charges' => $charges->flatten()->values()->map(fn (WorkCharge $charge) => [
                'id' => $charge->id, 'name_en' => $charge->name_en, 'name_hi' => $charge->name_hi,
                'group_name_en' => $charge->group_name_en, 'group_name_hi' => $charge->group_name_hi,
            ]),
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
        $data = $request->validate([
            'staff_id' => ['required', 'exists:tenant.staff,id'],
            'work_charge_ids' => ['required', 'array', 'min:1'],
            'work_charge_ids.*' => ['integer', 'exists:tenant.work_charges,id'],
            'assignment_type' => ['required', 'in:in_charge,co_in_charge'],
        ]);
        foreach (array_unique($data['work_charge_ids']) as $chargeId) {
            DB::table('staff_work_charge')->updateOrInsert(
                ['staff_id' => $data['staff_id'], 'work_charge_id' => $chargeId],
                ['assignment_type' => $data['assignment_type'], 'updated_at' => now(), 'created_at' => now()],
            );
        }
        return Redirect::back()->with('success', 'Staff assignment updated.');
    }
}
