<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Support\HomeSliderData;
use App\Support\HomeSliderRepository;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class HomeSliderController extends Controller
{
    public function __construct(protected HomeSliderRepository $homeSliderRepository)
    {
    }

    public function edit(): Response
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $tenantData = $tenant->data ?? [];

        return Inertia::render('Tenant/HomeSlider/Edit', [
            'slides' => $this->homeSliderRepository->currentTenantSlides([
                'name' => $tenantData['name'] ?? $tenant->id,
                'hero_title' => $tenantData['hero_title'] ?? null,
                'hero_description' => $tenantData['hero_description'] ?? null,
                'admission_note' => $tenantData['admission_note'] ?? null,
                'announcements' => $tenantData['announcements'] ?? [],
            ]),
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate(HomeSliderData::rules());

        $this->homeSliderRepository->replaceForCurrentTenant(
            $data['hero_slides'] ?? [],
        );

        return Redirect::route('tenant.home-sliders.edit')
            ->with('success', 'Homepage slider updated.');
    }
}
