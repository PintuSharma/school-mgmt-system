<?php

namespace App\Support;

use App\Models\Central\Tenant;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

class SchoolWebsiteData
{
    /**
     * @return array<string, mixed>
     */
    public function buildProfile(string $host, Tenant $tenant): array
    {
        $key = $this->normalizeHostKey($host);
        $tenantData = $tenant->data ?? [];
        $tenantName = $tenantData['name'] ?? $this->humanizeSchoolKey($key);
        $profiles = $this->domainProfiles();

        $profile = $profiles[$key] ?? [
            'name' => $tenantName,
            'short_name' => Str::upper(Str::of($tenantName)->replace('Government ', '')->replace('School', '')->squish()),
            'slogan' => 'Learning with discipline, confidence, and community pride.',
            'board' => 'State Board Curriculum',
            'location' => Str::title(str_replace('.', ' ', $host)),
            'established' => '2008',
            'principal' => 'Principal Office',
            'phone' => '+91 98765 43210',
            'email' => 'office@'.$host,
            'overview' => $tenantName.' is a modern campus website built on a multi-domain school management platform. Families can explore academics, admissions, campus life, and connect with the school office from one place.',
            'theme' => [
                'primary' => '#0f766e',
                'secondary' => '#f59e0b',
                'accent' => '#fef3c7',
                'surface' => '#ecfeff',
                'ink' => '#102a43',
            ],
            'hero_title' => $tenantName,
            'hero_description' => 'A complete school website for academics, campus life, admissions, and parent communication.',
            'admission_note' => 'Admissions are open for Nursery to Class XII. Visit the school office with previous records and identity documents.',
        ];

        $overrides = array_filter([
            'name' => $tenantData['name'] ?? null,
            'slogan' => $tenantData['slogan'] ?? null,
            'board' => $tenantData['board'] ?? null,
            'location' => $tenantData['location'] ?? null,
            'established' => $tenantData['established'] ?? null,
            'principal' => $tenantData['principal'] ?? null,
            'phone' => $tenantData['phone'] ?? null,
            'email' => $tenantData['email'] ?? null,
            'overview' => $tenantData['overview'] ?? null,
            'hero_title' => $tenantData['hero_title'] ?? null,
            'hero_description' => $tenantData['hero_description'] ?? null,
            'admission_note' => $tenantData['admission_note'] ?? null,
        ], fn ($value) => filled($value));

        $profile = array_replace_recursive($profile, $overrides);
        $profile['name'] = $profile['name'] ?? $tenantName;
        $profile['short_name'] = $profile['short_name'] ?? Str::upper($this->normalizeSchoolShortName($profile['name']));
        $profile['email'] = $profile['email'] ?? 'office@'.$host;
        $profile['domain'] = $host;
        $profile['plan'] = $tenantData['plan'] ?? null;
        $profile['plan_label'] = $tenantData['plan'] ? Str::of($tenantData['plan'])->replace('-', ' ')->title()->value() : null;

        $profile['stats'] = $this->resolveStats($profile, $tenantData);
        $profile['highlights'] = $this->resolveHighlights($profile, $tenantData);
        $profile['programs'] = $this->resolvePrograms($profile, $tenantData);
        $profile['facilities'] = $this->resolveFacilities($profile, $tenantData);
        $profile['announcements'] = $this->resolveAnnouncements($profile, $tenantData);
        $profile['admission_steps'] = $this->resolveAdmissionSteps($profile);
        $profile['documents_required'] = $this->resolveDocumentsRequired($profile);
        $profile['blog_posts'] = $this->resolveBlogPosts($profile);
        $profile['contact_hours'] = [
            'School Office' => 'Monday to Saturday, 9:00 AM to 3:00 PM',
            'Admissions Desk' => 'Monday to Friday, 10:00 AM to 1:00 PM',
            'Parent Support' => 'During working hours on the school portal',
        ];

        return $profile;
    }

    /**
     * @return array<string, mixed>
     */
    public function buildWebsite(string $host, Tenant $tenant): array
    {
        $profile = $this->buildProfile($host, $tenant);

        return [
            'school' => $profile,
            'sections' => [
                'stats' => $profile['stats'],
                'highlights' => $profile['highlights'],
                'programs' => $profile['programs'],
                'facilities' => $profile['facilities'],
                'announcements' => $profile['announcements'],
                'admission_steps' => $profile['admission_steps'],
                'documents_required' => $profile['documents_required'],
                'blog_posts' => $profile['blog_posts'],
                'contact_hours' => $profile['contact_hours'],
            ],
        ];
    }

    protected function normalizeHostKey(string $host): string
    {
        $hostWithoutPort = Str::before($host, ':');
        $parts = explode('.', $hostWithoutPort);

        return Str::lower($parts[0] ?? $hostWithoutPort);
    }

    protected function humanizeSchoolKey(string $key): string
    {
        return Str::of($key)
            ->replaceMatches('/^ggsss/', 'GGSSS ')
            ->replaceMatches('/^ggss/', 'GGSS ')
            ->replace('-', ' ')
            ->title()
            ->value();
    }

    protected function normalizeSchoolShortName(string $name): string
    {
        return Str::of($name)
            ->replace('Government Girls Senior Secondary School', 'GGSSS')
            ->replace('Government Girls Secondary School', 'GGSS')
            ->replace('Senior Secondary School', 'SSS')
            ->replace('Secondary School', 'SS')
            ->squish()
            ->value();
    }

    /**
     * @param array<string, mixed> $profile
     * @param array<string, mixed> $tenantData
     * @return array<int, array<string, string>>
     */
    protected function resolveStats(array $profile, array $tenantData): array
    {
        return Arr::get($tenantData, 'stats', [
            ['label' => 'Students', 'value' => '1,250+'],
            ['label' => 'Faculty', 'value' => '62'],
            ['label' => 'Board Results', 'value' => '96%'],
            ['label' => 'Clubs', 'value' => '12'],
        ]);
    }

    /**
     * @param array<string, mixed> $profile
     * @param array<string, mixed> $tenantData
     * @return array<int, string>
     */
    protected function resolveHighlights(array $profile, array $tenantData): array
    {
        return Arr::get($tenantData, 'highlights', [
            'Distinct school branding for the active tenant domain.',
            'Admissions, notices, and public communication aligned with the school package.',
            'Portal login, attendance, exams, fees, and academics connected to the same school identity.',
        ]);
    }

    /**
     * @param array<string, mixed> $profile
     * @param array<string, mixed> $tenantData
     * @return array<int, array<string, string>>
     */
    protected function resolvePrograms(array $profile, array $tenantData): array
    {
        return Arr::get($tenantData, 'programs', [
            ['title' => 'Primary Wing', 'description' => 'Foundational literacy, numeracy, activity-based learning, and regular parent interaction.'],
            ['title' => 'Middle School', 'description' => 'Subject enrichment, science exposure, guided assessments, and steady student mentoring.'],
            ['title' => 'Senior Secondary', 'description' => 'Focused academic streams, exam preparation, counseling, and career guidance.'],
        ]);
    }

    /**
     * @param array<string, mixed> $profile
     * @param array<string, mixed> $tenantData
     * @return array<int, string>
     */
    protected function resolveFacilities(array $profile, array $tenantData): array
    {
        return Arr::get($tenantData, 'facilities', [
            'Library and reading room',
            'Computer and science laboratories',
            'Playground and morning assembly courtyard',
            'Safe campus communication for parents and staff',
            'Admission help desk with portal support',
            'Exam, fee, and attendance visibility in one platform',
        ]);
    }

    /**
     * @param array<string, mixed> $profile
     * @param array<string, mixed> $tenantData
     * @return array<int, string>
     */
    protected function resolveAnnouncements(array $profile, array $tenantData): array
    {
        return Arr::get($tenantData, 'announcements', [
            'Admissions are open for the upcoming session.',
            'Quarterly assessment schedule will be shared through the portal.',
            'Uniform and transport help desk is available every working Saturday.',
        ]);
    }

    /**
     * @param array<string, mixed> $profile
     * @return array<int, array<string, string>>
     */
    protected function resolveAdmissionSteps(array $profile): array
    {
        return [
            ['title' => 'Enquiry', 'description' => 'Visit the office or contact the school portal to understand available classes and seats.'],
            ['title' => 'Document Check', 'description' => 'Submit prior academic records, identity proof, and recent passport-size photographs.'],
            ['title' => 'Interaction', 'description' => 'Meet the admissions desk for class guidance, fee structure, and package-enabled services.'],
            ['title' => 'Confirmation', 'description' => 'Complete admission formalities and receive portal credentials for the school domain.'],
        ];
    }

    /**
     * @param array<string, mixed> $profile
     * @return array<int, string>
     */
    protected function resolveDocumentsRequired(array $profile): array
    {
        return [
            'Student birth certificate or age proof',
            'Previous class marksheet or transfer certificate',
            'Parent or guardian identity proof',
            'Address proof and recent passport-size photographs',
        ];
    }

    /**
     * @param array<string, mixed> $profile
     * @return array<int, array<string, string>>
     */
    protected function resolveBlogPosts(array $profile): array
    {
        $shortName = $profile['short_name'];
        $location = $profile['location'];

        return [
            [
                'title' => 'How '.$shortName.' uses one domain for school communication',
                'category' => 'Campus Update',
                'excerpt' => 'Parents, staff, and students can find notices, admissions information, and portal access without switching systems.',
                'date' => 'March 2026',
            ],
            [
                'title' => 'Academic planning and digital visibility for families in '.$location,
                'category' => 'Academics',
                'excerpt' => 'Timetables, assessments, and school highlights are now presented through a cleaner multi-domain website experience.',
                'date' => 'February 2026',
            ],
            [
                'title' => 'Why package-based school websites matter for growing campuses',
                'category' => 'School Operations',
                'excerpt' => 'Each plan can support a branded public website while the tenant database stays separated for the school.',
                'date' => 'January 2026',
            ],
        ];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    protected function domainProfiles(): array
    {
        return [
            'ggsssmandar' => [
                'name' => 'Government Girls Senior Secondary School, Mandar',
                'short_name' => 'GGSSS Mandar',
                'slogan' => 'Rooted in values, rising through learning.',
                'board' => 'Rajasthan State Board',
                'location' => 'Mandar',
                'established' => '1998',
                'principal' => 'Mrs. Kavita Sharma',
                'phone' => '+91 94140 22118',
                'email' => 'ggsssmandar@school.local',
                'overview' => 'GGSSS Mandar combines board-focused academics, student leadership, and school-wide communication through one trusted domain experience.',
                'theme' => [
                    'primary' => '#9a3412',
                    'secondary' => '#f59e0b',
                    'accent' => '#ffedd5',
                    'surface' => '#fff7ed',
                    'ink' => '#431407',
                ],
                'hero_title' => 'GGSSS Mandar',
                'hero_description' => 'An inviting school website for Mandar with academics, culture, campus information, blogs, and admissions at one trusted address.',
                'admission_note' => 'Admissions for Classes VI to XII are open. Science, arts, and commerce guidance is available from the counseling desk.',
            ],
            'ggssmagriward' => [
                'name' => 'Government Girls Secondary School, Magri Ward',
                'short_name' => 'GGSS Magri Ward',
                'slogan' => 'Community learning with confidence and care.',
                'board' => 'Rajasthan State Board',
                'location' => 'Magri Ward',
                'established' => '2004',
                'principal' => 'Mrs. Neelam Joshi',
                'phone' => '+91 94143 50862',
                'email' => 'ggssmagriward@school.local',
                'overview' => 'GGSS Magri Ward uses its school domain to showcase academics, announcements, facilities, and parent communication in one place.',
                'theme' => [
                    'primary' => '#065f46',
                    'secondary' => '#0ea5e9',
                    'accent' => '#dcfce7',
                    'surface' => '#f0fdf4',
                    'ink' => '#052e16',
                ],
                'hero_title' => 'GGSS Magri Ward',
                'hero_description' => 'A school-first website for Magri Ward that brings together learning, announcements, facilities, blogs, and parent access.',
                'admission_note' => 'Admissions are open for Classes I to X. Families can visit the school help desk on working days for document verification.',
            ],
        ];
    }
}
