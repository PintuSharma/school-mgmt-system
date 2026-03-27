<?php

namespace App\Http\Controllers;

use App\Models\Central\SchoolWebsiteRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SchoolWebsiteRequestController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('SchoolWebsiteRequests/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'requester_name' => 'required|string|max:255',
            'requester_email' => 'required|email|max:255',
            'requester_phone' => 'nullable|string|max:255',
            'school_name' => 'required|string|max:255',
            'school_email' => 'nullable|email|max:255',
            'school_phone' => 'nullable|string|max:255',
            'board' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'desired_domain' => 'nullable|string|max:255',
            'message' => 'nullable|string|max:2000',
        ]);

        SchoolWebsiteRequest::create($data);

        return redirect()
            ->route('school-website-request.create')
            ->with('success', 'Your school website request has been submitted. The admin team can now review it.');
    }
}
