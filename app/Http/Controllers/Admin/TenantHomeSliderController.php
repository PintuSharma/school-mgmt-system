<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Tenant;
use App\Support\HomeSliderData;
use App\Support\HomeSliderRepository;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class TenantHomeSliderController extends Controller
{
    public function __construct(protected HomeSliderRepository $homeSliderRepository)
    {
    }

    public function edit(Tenant $tenant): Response
    {
        $tenant->load('domains');
        $tenantData = $tenant->data ?? [];

        return Inertia::render('Admin/Tenants/HomeSliderEdit', [
            'tenant' => [
                'id' => $tenant->id,
                'name' => $tenantData['name'] ?? $tenant->id,
                'domain' => $tenant->domains->first()?->domain,
                'slides' => $this->homeSliderRepository->forTenant($tenant, [
                    'name' => $tenantData['name'] ?? $tenant->id,
                    'hero_title' => $tenantData['hero_title'] ?? null,
                    'hero_description' => $tenantData['hero_description'] ?? null,
                    'admission_note' => $tenantData['admission_note'] ?? null,
                    'announcements' => $tenantData['announcements'] ?? [],
                ]),
            ],
        ]);
    }

    public function update(Request $request, Tenant $tenant)
    {
        $data = $request->validate(HomeSliderData::rules());

        $this->homeSliderRepository->replaceForTenant(
            $tenant,
            $data['hero_slides'] ?? [],
        );

        return Redirect::route('admin.tenants.home-sliders.edit', $tenant)
            ->with('success', 'Tenant homepage slider updated.');
    }
}
