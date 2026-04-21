<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Feature;
use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Support\SchoolThemeCatalog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PlanController extends Controller
{
    public function index()
    {
        $plans = Plan::orderBy('price')->get();
        $features = Feature::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Admin/Plans/Index', [
            'plans' => $plans,
            'features' => $features,
        ]);
    }

    public function edit(Plan $plan)
    {
        $features = Feature::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Admin/Plans/Edit', [
            'plan' => $plan,
            'features' => $features,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:plans,slug',
            'price' => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'features' => 'array',
            'features.*' => 'string|max:255',
            'auto_provision_on_payment' => 'nullable|boolean',
            'default_theme_key' => 'nullable|string|in:'.implode(',', SchoolThemeCatalog::keys()),
        ]);

        $features = collect($data['features'] ?? [])->filter()->values()->all();
        $defaultThemeKey = $data['default_theme_key'] ?? 'ocean';

        if (SchoolThemeCatalog::requiresSeparatePurchase($defaultThemeKey)) {
            throw ValidationException::withMessages([
                'default_theme_key' => 'Separately paid themes cannot be bundled as a plan default.',
            ]);
        }

        if (SchoolThemeCatalog::requiresPaidPlan($defaultThemeKey) && (float) $data['price'] <= 0) {
            throw ValidationException::withMessages([
                'default_theme_key' => 'Free plans cannot use a paid default theme.',
            ]);
        }

        Plan::create([
            'name' => $data['name'],
            'slug' => $data['slug'],
            'price' => $data['price'],
            'description' => $data['description'] ?? null,
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
            'features' => $features,
            'auto_provision_on_payment' => (bool) ($data['auto_provision_on_payment'] ?? false),
            'default_theme_key' => $defaultThemeKey,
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
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'features' => 'array',
            'features.*' => 'string|max:255',
            'auto_provision_on_payment' => 'nullable|boolean',
            'default_theme_key' => 'nullable|string|in:'.implode(',', SchoolThemeCatalog::keys()),
        ]);

        $features = collect($data['features'] ?? [])->filter()->values()->all();
        $defaultThemeKey = $data['default_theme_key'] ?? 'ocean';

        if (SchoolThemeCatalog::requiresSeparatePurchase($defaultThemeKey)) {
            throw ValidationException::withMessages([
                'default_theme_key' => 'Separately paid themes cannot be bundled as a plan default.',
            ]);
        }

        if (SchoolThemeCatalog::requiresPaidPlan($defaultThemeKey) && (float) $data['price'] <= 0) {
            throw ValidationException::withMessages([
                'default_theme_key' => 'Free plans cannot use a paid default theme.',
            ]);
        }

        $plan->update([
            'name' => $data['name'],
            'slug' => $data['slug'],
            'price' => $data['price'],
            'description' => $data['description'] ?? null,
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
            'features' => $features,
            'auto_provision_on_payment' => (bool) ($data['auto_provision_on_payment'] ?? false),
            'default_theme_key' => $defaultThemeKey,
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
