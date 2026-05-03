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
        $superAdmin = User::query()->firstWhere('email', 'pintusharma029@gmail.com');
        $demoLogoUrl = '/demo/testimonials/schoolms-review-demo.svg';

        $entries = [
            [
                'tenant' => [
                    'id' => 'ggsssmandar',
                    'tenancy_db_name' => 'school_ggsssmandar',
                    'name' => 'Government Girls Senior Secondary School, Mandar',
                    'board' => 'Rajasthan State Board',
                    'address' => 'Near Main Bus Stand, Mandar, Sirohi, Rajasthan',
                    'principal' => 'Mrs. Kavita Sharma',
                    'phone' => '+91 94140 22118',
                    'email' => 'ggsssmandar@school.local',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'sunrise',
                ],
                'domain' => 'ggsssmandar.online',
                'testimonial' => [
                    'reviewer_name' => 'Mrs. Kavita Sharma',
                    'reviewer_role' => 'Principal',
                    'title' => 'One place for our website, updates, and school operations',
                    'review' => 'School MS helped our team manage the school website, announcements, admissions messaging, and daily admin work from one clear system. Parents now get a stronger first impression, and our office staff spends much less time juggling separate tools.',
                    'rating' => 5,
                ],
            ],
            [
                'tenant' => [
                    'id' => 'sunrise-public-school',
                    'tenancy_db_name' => 'school_sunrise-public-school',
                    'name' => 'Sunrise Public School',
                    'board' => 'CBSE',
                    'address' => 'C-Scheme, Jaipur, Rajasthan',
                    'principal' => 'Mr. Ravi Saini',
                    'phone' => '+91 98290 11001',
                    'email' => 'office@sunrisepublic.test',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'sunrise',
                ],
                'domain' => 'sunrisepublic.test',
                'testimonial' => [
                    'reviewer_name' => 'Mr. Ravi Saini',
                    'reviewer_role' => 'Director',
                    'title' => 'Our admissions communication became much clearer',
                    'review' => 'The public homepage, inquiry flow, and school information pages now feel more polished. Families understand our school faster, and the admin team updates the site without confusion.',
                    'rating' => 5,
                ],
            ],
            [
                'tenant' => [
                    'id' => 'riverdale-academy',
                    'tenancy_db_name' => 'school_riverdale-academy',
                    'name' => 'Riverdale Academy',
                    'board' => 'ICSE',
                    'address' => 'Fateh Sagar Road, Udaipur, Rajasthan',
                    'principal' => 'Ms. Meera Joseph',
                    'phone' => '+91 94141 22002',
                    'email' => 'principal@riverdaleacademy.test',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'royal',
                ],
                'domain' => 'riverdaleacademy.test',
                'testimonial' => [
                    'reviewer_name' => 'Ms. Meera Joseph',
                    'reviewer_role' => 'Principal',
                    'title' => 'A better first impression for parents',
                    'review' => 'Earlier our website looked static and outdated. With School MS, the school profile, facilities, and contact flow now look intentional, and that has improved trust during admissions season.',
                    'rating' => 5,
                ],
            ],
            [
                'tenant' => [
                    'id' => 'lotus-international-school',
                    'tenancy_db_name' => 'school_lotus-international-school',
                    'name' => 'Lotus International School',
                    'board' => 'CBSE',
                    'address' => 'Shastri Nagar, Jodhpur, Rajasthan',
                    'principal' => 'Mrs. Nidhi Jain',
                    'phone' => '+91 98280 33003',
                    'email' => 'admin@lotusinternational.test',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'royal',
                ],
                'domain' => 'lotusinternational.test',
                'testimonial' => [
                    'reviewer_name' => 'Mrs. Nidhi Jain',
                    'reviewer_role' => 'School Admin',
                    'title' => 'The platform feels premium without becoming hard to use',
                    'review' => 'Our staff adapted quickly because the dashboards are simple, but the public site still looks premium. That balance made rollout much smoother for us.',
                    'rating' => 4,
                ],
            ],
            [
                'tenant' => [
                    'id' => 'green-valley-school',
                    'tenancy_db_name' => 'school_green-valley-school',
                    'name' => 'Green Valley Senior Secondary School',
                    'board' => 'RBSE',
                    'address' => 'Talwandi, Kota, Rajasthan',
                    'principal' => 'Mr. Mahesh Patel',
                    'phone' => '+91 97821 44004',
                    'email' => 'office@greenvalleysss.test',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'sunrise',
                ],
                'domain' => 'greenvalleyschool.test',
                'testimonial' => [
                    'reviewer_name' => 'Mr. Mahesh Patel',
                    'reviewer_role' => 'Principal',
                    'title' => 'Website updates no longer depend on outside help',
                    'review' => 'Before School MS, even small content edits were slow. Now our team updates important notices, admissions details, and school highlights from one place on its own.',
                    'rating' => 5,
                ],
            ],
            [
                'tenant' => [
                    'id' => 'bright-future-academy',
                    'tenancy_db_name' => 'school_bright-future-academy',
                    'name' => 'Bright Future Academy',
                    'board' => 'CBSE',
                    'address' => 'Vaishali Nagar, Ajmer, Rajasthan',
                    'principal' => 'Ms. Shreya Mathur',
                    'phone' => '+91 94132 55005',
                    'email' => 'hello@brightfutureacademy.test',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'sunrise',
                ],
                'domain' => 'brightfutureacademy.test',
                'testimonial' => [
                    'reviewer_name' => 'Ms. Shreya Mathur',
                    'reviewer_role' => 'Vice Principal',
                    'title' => 'Parents get answers faster from the website itself',
                    'review' => 'The school pages now answer common parent questions before they even call the office. That has reduced repetitive phone work for our front desk.',
                    'rating' => 4,
                ],
            ],
            [
                'tenant' => [
                    'id' => 'shantiniketan-public-school',
                    'tenancy_db_name' => 'school_shantiniketan-public-school',
                    'name' => 'Shantiniketan Public School',
                    'board' => 'CBSE',
                    'address' => 'Piparali Road, Sikar, Rajasthan',
                    'principal' => 'Dr. Pooja Verma',
                    'phone' => '+91 97728 66006',
                    'email' => 'connect@shantiniketanps.test',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'royal',
                ],
                'domain' => 'shantiniketanps.test',
                'testimonial' => [
                    'reviewer_name' => 'Dr. Pooja Verma',
                    'reviewer_role' => 'Principal',
                    'title' => 'The school brand looks more confident online',
                    'review' => 'We wanted the website to represent our school culture properly. School MS gave us a cleaner and more modern online presence without a complicated setup.',
                    'rating' => 5,
                ],
            ],
            [
                'tenant' => [
                    'id' => 'royal-heritage-school',
                    'tenancy_db_name' => 'school_royal-heritage-school',
                    'name' => 'Royal Heritage School',
                    'board' => 'RBSE',
                    'address' => 'Moti Doongri Road, Alwar, Rajasthan',
                    'principal' => 'Mr. Deepak Chauhan',
                    'phone' => '+91 94148 77007',
                    'email' => 'admin@royalheritage.test',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'royal',
                ],
                'domain' => 'royalheritageschool.test',
                'testimonial' => [
                    'reviewer_name' => 'Mr. Deepak Chauhan',
                    'reviewer_role' => 'Administrator',
                    'title' => 'Central review and approval keeps the homepage trustworthy',
                    'review' => 'We like that testimonials can be reviewed before they appear publicly. It keeps the central site professional while still letting schools share real experiences.',
                    'rating' => 5,
                ],
            ],
            [
                'tenant' => [
                    'id' => 'mount-horizon-academy',
                    'tenancy_db_name' => 'school_mount-horizon-academy',
                    'name' => 'Mount Horizon Academy',
                    'board' => 'CBSE',
                    'address' => 'Civil Lines, Bikaner, Rajasthan',
                    'principal' => 'Mrs. Asha Kulkarni',
                    'phone' => '+91 98281 88008',
                    'email' => 'office@mounthorizon.test',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'sunrise',
                ],
                'domain' => 'mounthorizonacademy.test',
                'testimonial' => [
                    'reviewer_name' => 'Mrs. Asha Kulkarni',
                    'reviewer_role' => 'Principal',
                    'title' => 'We finally have one consistent school system',
                    'review' => 'The strongest part for us is consistency. The website, dashboard, and communication workflow now feel like one connected platform instead of separate tools.',
                    'rating' => 4,
                ],
            ],
            [
                'tenant' => [
                    'id' => 'crestview-girls-school',
                    'tenancy_db_name' => 'school_crestview-girls-school',
                    'name' => 'Crestview Girls School',
                    'board' => 'ICSE',
                    'address' => 'Housing Board, Pali, Rajasthan',
                    'principal' => 'Ms. Neha Desai',
                    'phone' => '+91 97850 99009',
                    'email' => 'principal@crestviewgirls.test',
                    'logo_url' => $demoLogoUrl,
                    'theme_key' => 'royal',
                ],
                'domain' => 'crestviewgirls.test',
                'testimonial' => [
                    'reviewer_name' => 'Ms. Neha Desai',
                    'reviewer_role' => 'Principal',
                    'title' => 'A clean admin flow for a busy school office',
                    'review' => 'School offices do not have time for clutter. This setup keeps the website presentation polished while the day-to-day admin flow remains fast and easy to manage.',
                    'rating' => 5,
                ],
            ],
        ];

        foreach ($entries as $index => $entry) {
            $tenantData = $entry['tenant'];

            $tenant = Tenant::query()->updateOrCreate(
                ['id' => $tenantData['id']],
                $tenantData,
            );

            $tenant->domains()->updateOrCreate(
                ['domain' => $entry['domain']],
                ['is_primary' => true],
            );

            SchoolTestimonial::query()->updateOrCreate(
                ['tenant_id' => $tenant->id],
                [
                    'reviewer_name' => $entry['testimonial']['reviewer_name'],
                    'reviewer_role' => $entry['testimonial']['reviewer_role'],
                    'title' => $entry['testimonial']['title'],
                    'review' => $entry['testimonial']['review'],
                    'rating' => $entry['testimonial']['rating'],
                    'status' => SchoolTestimonial::STATUS_APPROVED,
                    'approval_notes' => 'Approved as demo testimonial for the central homepage carousel.',
                    'approved_at' => now()->subDays(10 - $index),
                    'approved_by' => $superAdmin?->id,
                    'submitted_by_name' => $entry['testimonial']['reviewer_name'],
                    'submitted_by_email' => $tenantData['email'],
                ],
            );
        }
    }
}
