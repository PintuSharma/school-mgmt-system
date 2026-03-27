<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Support\SchoolThemeCatalog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class WebsiteSettingsController extends Controller
{
    public function edit(): Response
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $tenantData = $tenant->data ?? [];

        return Inertia::render('Tenant/WebsiteSettings/Edit', [
            'settings' => [
                'name' => $tenantData['name'] ?? $tenant->id,
                'slogan' => $tenantData['slogan'] ?? '',
                'board' => $tenantData['board'] ?? '',
                'location' => $tenantData['location'] ?? '',
                'principal' => $tenantData['principal'] ?? '',
                'phone' => $tenantData['phone'] ?? '',
                'email' => $tenantData['email'] ?? '',
                'established' => $tenantData['established'] ?? '',
                'overview' => $tenantData['overview'] ?? '',
                'hero_title' => $tenantData['hero_title'] ?? '',
                'hero_description' => $tenantData['hero_description'] ?? '',
                'admission_note' => $tenantData['admission_note'] ?? '',
                'theme_key' => $tenantData['theme_key'] ?? 'ocean',
            ],
            'themes' => SchoolThemeCatalog::labels(),
            'themePalettes' => SchoolThemeCatalog::all(),
        ]);
    }

    public function update(Request $request)
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'slogan' => 'nullable|string|max:255',
            'board' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'principal' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'established' => 'nullable|string|max:255',
            'overview' => 'nullable|string|max:1000',
            'hero_title' => 'nullable|string|max:255',
            'hero_description' => 'nullable|string|max:1000',
            'admission_note' => 'nullable|string|max:1000',
            'theme_key' => 'required|string|in:'.implode(',', array_keys(SchoolThemeCatalog::labels())),
        ]);

        $tenantData = array_merge($tenant->data ?? [], $data);
        $tenant->update(['data' => $tenantData]);

        return Redirect::route('tenant.website-settings.edit')
            ->with('success', 'School website settings updated.');
    }
}
