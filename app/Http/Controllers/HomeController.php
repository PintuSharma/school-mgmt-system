<?php

namespace App\Http\Controllers;

use App\Support\SchoolWebsiteData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Laravel\Fortify\Features;

class HomeController
{
    public function __construct(protected SchoolWebsiteData $schoolWebsiteData)
    {
    }

    public function __invoke(Request $request)
    {
        $host = $request->getHost();
        $tenant = tenant();
        $isTenant = $tenant !== null;
        $loginUrl = $isTenant ? url('/login') : url('/admin/login');
        $dashboardUrl = $isTenant ? url('/dashboard') : url('/admin');

        $isAuthenticated = $isTenant
            ? Auth::guard('tenant')->check()
            : Auth::check();

        $links = $isTenant
            ? [
                'login' => $loginUrl,
                'dashboard' => $dashboardUrl,
            ]
            : [
                'login' => $loginUrl,
                'register' => Features::enabled(Features::registration()) ? route('register') : null,
                'dashboard' => $dashboardUrl,
            ];

        return Inertia::render('home', [
            'host' => $host,
            'context' => $isTenant ? 'tenant' : 'central',
            'school' => $isTenant ? [
                'id' => $tenant->id,
                'name' => $tenant->data['name'] ?? $tenant->id,
                'plan' => $tenant->data['plan'] ?? null,
                'domain' => $host,
                'profile' => $this->schoolWebsiteData->buildProfile($host, $tenant),
            ] : null,
            'canRegister' => ! $isTenant && Features::enabled(Features::registration()),
            'authenticated' => $isAuthenticated,
            'links' => array_filter($links, fn ($value) => $value !== null),
        ]);
    }
}
