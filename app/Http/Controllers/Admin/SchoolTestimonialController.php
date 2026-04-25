<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\SchoolTestimonial;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class SchoolTestimonialController extends Controller
{
    public function index(): Response
    {
        $testimonials = SchoolTestimonial::query()
            ->with(['tenant.domains', 'approver:id,name'])
            ->orderByRaw("case status when 'pending' then 0 when 'approved' then 1 else 2 end")
            ->orderByDesc('approved_at')
            ->orderByDesc('updated_at')
            ->get();

        return Inertia::render('Admin/SchoolTestimonials/Index', [
            'summary' => [
                'total' => $testimonials->count(),
                'pending' => $testimonials->where('status', SchoolTestimonial::STATUS_PENDING)->count(),
                'approved' => $testimonials->where('status', SchoolTestimonial::STATUS_APPROVED)->count(),
                'rejected' => $testimonials->where('status', SchoolTestimonial::STATUS_REJECTED)->count(),
                'average_rating' => $testimonials->isNotEmpty()
                    ? number_format((float) $testimonials->avg('rating'), 1)
                    : '0.0',
            ],
            'testimonials' => $testimonials->map(function (SchoolTestimonial $testimonial): array {
                $tenant = $testimonial->tenant;
                $primaryDomain = $tenant?->domains->firstWhere('is_primary', true)?->domain
                    ?? $tenant?->domains->first()?->domain;

                return [
                    'id' => $testimonial->id,
                    'school_name' => $tenant?->displayName() ?? $testimonial->tenant_id,
                    'school_domain' => $primaryDomain,
                    'school_logo_url' => $tenant?->logo_url,
                    'school_board' => $tenant?->board,
                    'reviewer_name' => $testimonial->reviewer_name,
                    'reviewer_role' => $testimonial->reviewer_role,
                    'title' => $testimonial->title,
                    'review' => $testimonial->review,
                    'rating' => $testimonial->rating,
                    'status' => $testimonial->status,
                    'approval_notes' => $testimonial->approval_notes,
                    'approved_at' => $testimonial->approved_at?->format('d M Y h:i A'),
                    'updated_at' => $testimonial->updated_at?->format('d M Y h:i A'),
                    'approver_name' => $testimonial->approver?->name,
                    'submitted_by_name' => $testimonial->submitted_by_name,
                    'submitted_by_email' => $testimonial->submitted_by_email,
                    'approve_url' => route('admin.testimonials.approve', $testimonial),
                    'reject_url' => route('admin.testimonials.reject', $testimonial),
                ];
            })->values()->all(),
        ]);
    }

    public function approve(Request $request, SchoolTestimonial $testimonial): RedirectResponse
    {
        $data = $request->validate([
            'approval_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $testimonial->update([
            'status' => SchoolTestimonial::STATUS_APPROVED,
            'approval_notes' => $data['approval_notes'] ?? null,
            'approved_at' => now(),
            'approved_by' => $request->user()?->id,
        ]);

        return Redirect::route('admin.testimonials.index')
            ->with('success', 'School review approved.');
    }

    public function reject(Request $request, SchoolTestimonial $testimonial): RedirectResponse
    {
        $data = $request->validate([
            'approval_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $testimonial->update([
            'status' => SchoolTestimonial::STATUS_REJECTED,
            'approval_notes' => $data['approval_notes'] ?? null,
            'approved_at' => null,
            'approved_by' => $request->user()?->id,
        ]);

        return Redirect::route('admin.testimonials.index')
            ->with('success', 'School review marked as not approved.');
    }
}
