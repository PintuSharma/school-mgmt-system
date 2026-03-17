<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;

class PlanController extends Controller
{
    public function index()
    {
        $plans = Plan::orderBy('price')->get();

        return Inertia::render('Admin/Plans/Index', [
            'plans' => $plans,
        ]);
    }

    public function edit(Plan $plan)
    {
        return Inertia::render('Admin/Plans/Edit', [
            'plan' => $plan,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:plans,slug',
            'price' => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'features' => 'array',
        ]);

        $features = collect($data['features'] ?? [])->filter()->values()->all();

        Plan::create([
            'name' => $data['name'],
            'slug' => $data['slug'],
            'price' => $data['price'],
            'description' => $data['description'] ?? null,
            'features' => $features,
        ]);

        return Redirect::route('admin.plans.index')->with('success', 'Plan saved.');
    }

    public function update(Request $request, Plan $plan)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:plans,slug,'.$plan->id,
            'price' => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'features' => 'array',
        ]);

        $features = collect($data['features'] ?? [])->filter()->values()->all();

        $plan->update([
            'name' => $data['name'],
            'slug' => $data['slug'],
            'price' => $data['price'],
            'description' => $data['description'] ?? null,
            'features' => $features,
        ]);

        return Redirect::route('admin.plans.index')->with('success', 'Plan updated.');
    }

    public function destroy(Plan $plan)
    {
        if (Subscription::where('plan_id', $plan->id)->exists()) {
            return Redirect::route('admin.plans.index')
                ->with('error', 'This plan has active subscriptions and cannot be deleted.');
        }

        $plan->delete();

        return Redirect::route('admin.plans.index')->with('success', 'Plan deleted.');
    }
}
