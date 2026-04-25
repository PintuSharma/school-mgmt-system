<?php

namespace Database\Seeders;

use App\Models\Central\SchoolTestimonial;
use App\Models\Central\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;

class SchoolTestimonialSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::query()->firstWhere('id', 'ggsssmandar')
            ?? Tenant::query()->orderBy('id')->first();

        if (! $tenant) {
            return;
        }

        $superAdmin = User::query()->firstWhere('email', 'pintusharma029@gmail.com');

        SchoolTestimonial::query()->updateOrCreate(
            ['tenant_id' => $tenant->id],
            [
                'reviewer_name' => 'Mrs. Kavita Sharma',
                'reviewer_role' => 'Principal',
                'title' => 'One place for our website, updates, and school operations',
                'review' => 'School MS helped our team manage the school website, announcements, admissions messaging, and daily admin work from one clear system. Parents now get a stronger first impression, and our office staff spends much less time juggling separate tools.',
                'rating' => 5,
                'status' => SchoolTestimonial::STATUS_APPROVED,
                'approval_notes' => 'Approved as demo testimonial for the central homepage carousel.',
                'approved_at' => now()->subDays(5),
                'approved_by' => $superAdmin?->id,
                'submitted_by_name' => 'School Admin',
                'submitted_by_email' => 'admin@ggsssmandar.test',
            ],
        );
    }
}
