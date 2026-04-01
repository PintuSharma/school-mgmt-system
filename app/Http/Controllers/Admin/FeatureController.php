<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Feature;
use App\Models\Central\Plan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;

class FeatureController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Features/Index', [
            'features' => Feature::query()
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function edit(Feature $feature)
    {
        return Inertia::render('Admin/Features/Edit', [
            'feature' => $feature,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:features,slug',
            'description' => 'nullable|string',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        Feature::create([
            'name' => $data['name'],
            'slug' => $data['slug'],
            'description' => $data['description'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        return Redirect::route('admin.features.index')->with('success', 'Feature saved.');
    }

    public function update(Request $request, Feature $feature)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:features,slug,'.$feature->id,
            'description' => 'nullable|string',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        $originalSlug = $feature->slug;

        $feature->update([
            'name' => $data['name'],
            'slug' => $data['slug'],
            'description' => $data['description'] ?? null,
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => (bool) ($data['is_active'] ?? false),
        ]);

        if ($originalSlug !== $feature->slug) {
            Plan::query()->each(function (Plan $plan) use ($originalSlug, $feature): void {
                $features = collect($plan->features ?? [])
                    ->map(fn (mixed $planFeature) => $planFeature === $originalSlug ? $feature->slug : $planFeature)
                    ->filter(fn (mixed $planFeature) => is_string($planFeature) && filled(trim($planFeature)))
                    ->unique()
                    ->values()
                    ->all();

                if ($features !== ($plan->features ?? [])) {
                    $plan->update([
                        'features' => $features,
                    ]);
                }
            });
        }

        return Redirect::route('admin.features.index')->with('success', 'Feature updated.');
    }

    public function destroy(Feature $feature)
    {
        $isUsedInPlan = Plan::query()
            ->get(['id', 'features'])
            ->contains(function (Plan $plan) use ($feature): bool {
                return in_array($feature->slug, $plan->features ?? [], true);
            });

        if ($isUsedInPlan) {
            return Redirect::route('admin.features.index')
                ->with('error', 'This feature is assigned to one or more plans and cannot be deleted.');
        }

        $feature->delete();

        return Redirect::route('admin.features.index')->with('success', 'Feature deleted.');
    }
}
