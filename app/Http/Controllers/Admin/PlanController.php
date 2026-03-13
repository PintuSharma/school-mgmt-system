<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Plan;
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
}
