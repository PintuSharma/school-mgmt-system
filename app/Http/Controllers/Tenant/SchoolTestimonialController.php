<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\SchoolTestimonial;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class SchoolTestimonialController extends Controller
{
    public function edit(Request $request): Response
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $user = $request->user('tenant');
        $testimonial = SchoolTestimonial::query()
            ->where('tenant_id', $tenant->id)
            ->first();

        return Inertia::render('Tenant/SchoolTestimonials/Edit', [
            'school' => [
                'name' => $tenant->displayName(),
                'domain' => optional($tenant->domains()->where('is_primary', true)->first())->domain
                    ?? optional($tenant->domains()->first())->domain,
            ],
            'review' => [
                'reviewer_name' => $testimonial?->reviewer_name ?? (string) ($user?->name ?? ''),
                'reviewer_role' => $testimonial?->reviewer_role ?? '',
                'title' => $testimonial?->title ?? '',
                'review' => $testimonial?->review ?? '',
                'rating' => $testimonial?->rating ?? 5,
                'status' => $testimonial?->status ?? 'not_submitted',
                'approval_notes' => $testimonial?->approval_notes,
                'approved_at' => $testimonial?->approved_at?->format('d M Y h:i A'),
                'updated_at' => $testimonial?->updated_at?->format('d M Y h:i A'),
                'submitted_by_name' => $testimonial?->submitted_by_name,
                'submitted_by_email' => $testimonial?->submitted_by_email,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $tenant = tenant();
        abort_unless($tenant !== null, 404);

        $data = $request->validate([
            'reviewer_name' => ['required', 'string', 'max:255'],
            'reviewer_role' => ['nullable', 'string', 'max:255'],
            'title' => ['nullable', 'string', 'max:255'],
            'review' => ['required', 'string', 'max:2000'],
            'rating' => ['required', 'integer', 'between:1,5'],
        ]);

        $testimonial = SchoolTestimonial::query()->firstOrNew([
            'tenant_id' => $tenant->id,
        ]);

        $contentChanged = ! $testimonial->exists
            || $testimonial->reviewer_name !== $data['reviewer_name']
            || $testimonial->reviewer_role !== ($data['reviewer_role'] ?? null)
            || $testimonial->title !== ($data['title'] ?? null)
            || $testimonial->review !== $data['review']
            || (int) $testimonial->rating !== (int) $data['rating'];

        $user = $request->user('tenant');

        $payload = array_merge($data, [
            'submitted_by_name' => $user?->name,
            'submitted_by_email' => $user?->email,
        ]);

        if ($contentChanged) {
            $payload['status'] = SchoolTestimonial::STATUS_PENDING;
            $payload['approval_notes'] = null;
            $payload['approved_at'] = null;
            $payload['approved_by'] = null;
        }

        $testimonial->fill($payload);
        $testimonial->save();

        return Redirect::route('tenant.school-testimonial.edit')
            ->with(
                'success',
                $contentChanged
                    ? 'Your review was saved and sent for superadmin approval.'
                    : 'Your School MS review details were updated.'
            );
    }
}
