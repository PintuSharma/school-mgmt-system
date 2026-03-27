<?php

namespace App\Http\Controllers;

use App\Models\Central\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Laravel\Fortify\Features;

class HomeController
{
    public function __invoke(Request $request)
    {
        $host = $request->getHost();
        $tenant = tenant();

        $isTenant = $tenant !== null;
        $isAuthenticated = $isTenant
            ? Auth::guard('tenant')->check()
            : Auth::check();

        $links = $isTenant
            ? [
                'login' => route('tenant.login'),
                'dashboard' => route('tenant.dashboard'),
            ]
            : [
                'login' => route('login'),
                'register' => Features::enabled(Features::registration()) ? route('register') : null,
                'dashboard' => route('dashboard'),
            ];

        return Inertia::render('home', [
            'host' => $host,
            'context' => $isTenant ? 'tenant' : 'central',
            'school' => $isTenant ? [
                'id' => $tenant->id,
                'name' => $tenant->data['name'] ?? $tenant->id,
                'plan' => $tenant->data['plan'] ?? null,
                'domain' => $host,
                'profile' => $this->resolveSchoolProfile($host, $tenant),
            ] : null,
            'canRegister' => ! $isTenant && Features::enabled(Features::registration()),
            'authenticated' => $isAuthenticated,
            'links' => array_filter($links, fn ($value) => $value !== null),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    protected function resolveSchoolProfile(string $host, Tenant $tenant): array
    {
        $key = $this->normalizeHostKey($host);
        $tenantName = $tenant->data['name'] ?? $this->humanizeSchoolKey($key);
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
            'stats' => [
                ['label' => 'Students', 'value' => '1,250+'],
                ['label' => 'Faculty', 'value' => '62'],
                ['label' => 'Board Results', 'value' => '96%'],
                ['label' => 'Clubs', 'value' => '12'],
            ],
            'highlights' => [
                'Digital classrooms with daily timetable support.',
                'Attendance, fees, and exam visibility in one portal.',
                'Strong focus on sports, arts, and discipline.',
            ],
            'programs' => [
                ['title' => 'Primary Wing', 'description' => 'Foundational literacy, numeracy, activity-based learning, and regular parent interaction.'],
                ['title' => 'Middle School', 'description' => 'Subject enrichment, house competitions, science exposure, and guided assessments.'],
                ['title' => 'Senior Secondary', 'description' => 'Focused academic streams, exam preparation, counseling, and career guidance.'],
            ],
            'facilities' => [
                'Library and reading room',
                'Computer and science laboratories',
                'Playground and morning assembly courtyard',
                'Safe campus communication for parents and staff',
            ],
            'announcements' => [
                'New session orientation starts on 8 April.',
                'Quarterly assessment schedule will be shared through the portal.',
                'Uniform and transport help desk is available every working Saturday.',
            ],
        ];

        $profile['name'] = $profile['name'] ?? $tenantName;
        $profile['short_name'] = $profile['short_name'] ?? Str::upper($this->normalizeSchoolShortName($profile['name']));
        $profile['email'] = $profile['email'] ?? 'office@'.$host;
        $profile['domain'] = $host;
        $profile['plan'] = $tenant->data['plan'] ?? null;

        return $profile;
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
                'theme' => [
                    'primary' => '#9a3412',
                    'secondary' => '#f59e0b',
                    'accent' => '#ffedd5',
                    'surface' => '#fff7ed',
                    'ink' => '#431407',
                ],
                'hero_title' => 'GGSSS Mandar',
                'hero_description' => 'An inviting school homepage for Mandar with academics, culture, campus information, and admissions at one trusted address.',
                'admission_note' => 'Admissions for Classes VI to XII are open. Science, arts, and commerce guidance is available from the counseling desk.',
                'stats' => [
                    ['label' => 'Students', 'value' => '1,480'],
                    ['label' => 'Teachers', 'value' => '74'],
                    ['label' => 'Board Merit', 'value' => '97.8%'],
                    ['label' => 'Campus Houses', 'value' => '4'],
                ],
                'highlights' => [
                    'Dedicated girls education with strong board exam mentoring.',
                    'Morning assembly, cultural forum, NSS, and house-based leadership.',
                    'Digital records for attendance, fees, and exam communication.',
                ],
                'programs' => [
                    ['title' => 'Academic Excellence', 'description' => 'Structured classroom learning, remedial support, and board-focused revision plans for senior classes.'],
                    ['title' => 'Co-Curricular Growth', 'description' => 'Debates, folk dance, sports meets, and cultural celebrations that build confidence and teamwork.'],
                    ['title' => 'Career Readiness', 'description' => 'Subject guidance, scholarship awareness, and mentoring for college and competitive exam pathways.'],
                ],
                'facilities' => [
                    'Science laboratories for practical learning',
                    'Computer room with guided digital sessions',
                    'Library corner and reading support',
                    'Safe campus updates through the school portal',
                ],
                'announcements' => [
                    'New admission counseling camp runs Monday to Friday from 10 AM to 1 PM.',
                    'Class XI stream preference forms are now available in the office and portal.',
                    'Annual cultural rehearsal timetable has been published for all houses.',
                ],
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
                'theme' => [
                    'primary' => '#065f46',
                    'secondary' => '#0ea5e9',
                    'accent' => '#dcfce7',
                    'surface' => '#f0fdf4',
                    'ink' => '#052e16',
                ],
                'hero_title' => 'GGSS Magri Ward',
                'hero_description' => 'A school-first homepage for Magri Ward that brings together learning, announcements, facilities, and parent access.',
                'admission_note' => 'Admissions are open for Classes I to X. Families can visit the school help desk on working days for document verification.',
                'stats' => [
                    ['label' => 'Students', 'value' => '920'],
                    ['label' => 'Teachers', 'value' => '41'],
                    ['label' => 'Attendance', 'value' => '94%'],
                    ['label' => 'Activity Clubs', 'value' => '9'],
                ],
                'highlights' => [
                    'Focused school environment for girls with regular parent outreach.',
                    'Balanced academics, sports, arts, and health awareness activities.',
                    'Simple online access for attendance, notices, and examinations.',
                ],
                'programs' => [
                    ['title' => 'Foundational Learning', 'description' => 'Strong literacy and numeracy support with guided classroom participation and regular assessments.'],
                    ['title' => 'Student Wellbeing', 'description' => 'Clean campus routines, health drives, mentorship, and respectful discipline systems.'],
                    ['title' => 'Skill Building', 'description' => 'Computer basics, spoken activities, arts, and project-based tasks that build confidence.'],
                ],
                'facilities' => [
                    'Smart classroom support for key subjects',
                    'Library, lab access, and project displays',
                    'Playground for drills, sports, and events',
                    'Parent-friendly notices and school portal updates',
                ],
                'announcements' => [
                    'Parent-teacher meeting for Classes VI to X is scheduled for 12 April.',
                    'Summer bridge classes begin next week for new admissions.',
                    'House-wise sports registration is open at the activity desk.',
                ],
            ],
        ];
    }
}
