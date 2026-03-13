<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Models\Tenant\User as TenantUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Stancl\Tenancy\Facades\Tenancy;

class TenantController extends Controller
{
    public function index()
    {
        $tenants = Tenant::with('domains')->orderBy('created_at', 'desc')->get();
        $plans = Plan::pluck('name', 'id');

        return Inertia::render('Admin/Tenants/Index', [
            'tenants' => $tenants->map(fn (Tenant $tenant) => [
                'id' => $tenant->id,
                'name' => $tenant->data['name'] ?? $tenant->id,
                'created_at' => $tenant->created_at?->toDateTimeString(),
                'domains' => $tenant->domains->pluck('domain'),
                'plan' => $tenant->data['plan'] ?? null,
            ]),
            'plans' => $plans,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|alpha_dash|unique:tenants,id',
            'domain' => 'required|url',
            'plan_id' => 'required|exists:plans,id',
        ]);

        $plan = Plan::findOrFail($data['plan_id']);

        $tenant = Tenant::create([
            'id' => $data['slug'],
            'data' => [
                'name' => $data['name'],
                'plan' => $plan->slug,
            ],
        ]);

        $tenant->domains()->create([
            'domain' => $data['domain'],
            'is_primary' => true,
        ]);

        Tenancy::initialize($tenant);
        try {
            TenantUser::create([
                'name' => 'Admin',
                'email' => 'admin@'.parse_url($data['domain'], PHP_URL_HOST),
                'password' => Hash::make('password'),
                'role' => 'admin',
            ]);
        } finally {
            Tenancy::end();
        }

        Subscription::create([
            'tenant_id' => $tenant->id,
            'plan_id' => $plan->id,
            'status' => 'active',
            'starts_at' => now(),
            'is_active' => true,
        ]);

        return Redirect::route('admin.tenants.index')
            ->with('success', 'Tenant created and tenant database bootstrapped.');
    }
}
