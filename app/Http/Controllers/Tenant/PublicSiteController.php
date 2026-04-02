<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Support\SchoolWebsiteData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class PublicSiteController extends Controller
{
    public function __construct(protected SchoolWebsiteData $schoolWebsiteData) {}

    public function home(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/home', 'Home', 'A complete public website for the active school domain.');
    }

    public function about(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/about', 'About Us', 'School story, values, leadership, and identity.');
    }

    public function academics(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/academics', 'Academics', 'Academic programs, structure, and school learning experience.');
    }

    public function admissions(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/admissions', 'Admissions', 'Admissions guidance, process, and required documents.');
    }

    public function facilities(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/facilities', 'Facilities', 'Campus support, infrastructure, and services.');
    }

    public function blogs(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/blogs', 'Blogs', 'Stories, academic updates, and school communication posts.');
    }

    public function contact(Request $request): Response
    {
        return $this->renderPage($request, 'tenant-website/contact', 'Contact', 'Contact details, office hours, and school support information.');
    }

    protected function renderPage(Request $request, string $component, string $pageName, string $description): Response
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $host = $request->getHost();
        $website = $this->schoolWebsiteData->buildWebsite($host, $tenant);
        $authenticated = Auth::guard('tenant')->check();
        $links = [
            'login' => route('tenant.login'),
            'dashboard' => route('tenant.dashboard'),
        ];

        return Inertia::render($component, [
            'host' => $host,
            'authenticated' => $authenticated,
            'links' => $links,
            'school' => $website['school'],
            'sections' => $website['sections'],
            'page' => [
                'name' => $pageName,
                'description' => $description,
                'nav' => [
                    ['label' => 'Home', 'href' => route('tenant.website.home'), 'key' => 'Home'],
                    ['label' => 'About Us', 'href' => route('tenant.website.about'), 'key' => 'About Us'],
                    ['label' => 'Academics', 'href' => route('tenant.website.academics'), 'key' => 'Academics'],
                    ['label' => 'Admissions', 'href' => route('tenant.website.admissions'), 'key' => 'Admissions'],
                    ['label' => 'Facilities', 'href' => route('tenant.website.facilities'), 'key' => 'Facilities'],
                    ['label' => 'Board Results', 'href' => route('tenant.website.board-results'), 'key' => 'Board Results'],
                    ['label' => 'Blogs', 'href' => route('tenant.website.blogs'), 'key' => 'Blogs'],
                    ['label' => 'Contact', 'href' => route('tenant.website.contact'), 'key' => 'Contact'],
                ],
            ],
        ]);
    }
}
