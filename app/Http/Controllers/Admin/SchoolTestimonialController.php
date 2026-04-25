<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\SchoolTestimonial;
use App\Models\Central\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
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
            'create_url' => route('admin.testimonials.create'),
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

    public function create(): Response
    {
        $schools = Tenant::query()
            ->with(['domains', 'testimonial'])
            ->get()
            ->sortBy(function (Tenant $tenant): string {
                return sprintf(
                    '%d-%s',
                    $tenant->testimonial ? 1 : 0,
                    strtolower($tenant->displayName())
                );
            })
            ->values();

        return Inertia::render('Admin/SchoolTestimonials/Create', [
            'index_url' => route('admin.testimonials.index'),
            'store_url' => route('admin.testimonials.store'),
            'schools' => $schools->map(function (Tenant $tenant): array {
                $primaryDomain = $tenant->domains->firstWhere('is_primary', true)?->domain
                    ?? $tenant->domains->first()?->domain;

                return [
                    'id' => $tenant->id,
                    'name' => $tenant->displayName(),
                    'domain' => $primaryDomain,
                    'board' => $tenant->board,
                    'logo_url' => $tenant->logo_url,
                    'existing_testimonial' => $tenant->testimonial ? [
                        'status' => $tenant->testimonial->status,
                        'reviewer_name' => $tenant->testimonial->reviewer_name,
                        'rating' => $tenant->testimonial->rating,
                        'updated_at' => $tenant->testimonial->updated_at?->format('d M Y h:i A'),
                    ] : null,
                ];
            })->all(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenantModel = new Tenant();

        $data = $request->validate([
            'tenant_id' => [
                'required',
                'string',
                Rule::exists(
                    $tenantModel->getConnectionName().'.'.$tenantModel->getTable(),
                    'id'
                ),
            ],
            'reviewer_name' => ['required', 'string', 'max:255'],
            'reviewer_role' => ['nullable', 'string', 'max:255'],
            'title' => ['nullable', 'string', 'max:255'],
            'review' => ['required', 'string', 'max:2000'],
            'rating' => ['required', 'integer', 'between:1,5'],
            'status' => [
                'required',
                'string',
                Rule::in([
                    SchoolTestimonial::STATUS_PENDING,
                    SchoolTestimonial::STATUS_APPROVED,
                    SchoolTestimonial::STATUS_REJECTED,
                ]),
            ],
            'approval_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $testimonial = SchoolTestimonial::query()->firstOrNew([
            'tenant_id' => $data['tenant_id'],
        ]);

        $user = $request->user();

        $payload = [
            'reviewer_name' => $data['reviewer_name'],
            'reviewer_role' => $data['reviewer_role'] ?? null,
            'title' => $data['title'] ?? null,
            'review' => $data['review'],
            'rating' => $data['rating'],
            'status' => $data['status'],
            'approval_notes' => $data['approval_notes'] ?? null,
            'submitted_by_name' => $user?->name,
            'submitted_by_email' => $user?->email,
        ];

        if ($data['status'] === SchoolTestimonial::STATUS_APPROVED) {
            $payload['approved_at'] = now();
            $payload['approved_by'] = $user?->id;
        } elseif ($data['status'] === SchoolTestimonial::STATUS_REJECTED) {
            $payload['approved_at'] = null;
            $payload['approved_by'] = $user?->id;
        } else {
            $payload['approved_at'] = null;
            $payload['approved_by'] = null;
        }

        $testimonial->fill($payload);
        $testimonial->save();

        return Redirect::route('admin.testimonials.index')
            ->with(
                'success',
                $testimonial->wasRecentlyCreated
                    ? 'School testimonial created.'
                    : 'School testimonial updated.'
            );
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
