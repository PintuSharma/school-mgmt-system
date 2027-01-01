<?php

namespace App\Support;

use App\Models\Central\Tenant;
use App\Models\Tenant\BlogPost;
use App\Models\Tenant\BoardResult;
use App\Models\Tenant\Facility;
use App\Models\Tenant\GalleryEvent;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Student;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

class SchoolWebsiteData
{
    public function __construct(protected HomeSliderRepository $homeSliderRepository) {}

    /**
     * @return array<string, mixed>
     */
    public function buildProfile(string $host, Tenant $tenant): array
    {
        $key = $this->normalizeHostKey($host);
        $tenantData = $tenant->data ?? [];
        $tenantThemeKey = $tenant->theme_key ?? ($tenantData['theme_key'] ?? null);
        $tenantName = $tenant->name ?? ($tenantData['name'] ?? $this->humanizeSchoolKey($key));
        $profiles = $this->domainProfiles();

        $profile = $profiles[$key] ?? [
            'name' => $tenantName,
            'name_hi' => $tenantName,
            'short_name' => Str::upper(Str::of($tenantName)->replace('Government ', '')->replace('School', '')->squish()),
            'short_name_hi' => Str::upper(Str::of($tenantName)->replace('Government ', '')->replace('School', '')->squish()),
            'slogan' => 'Learning with discipline, confidence, and community pride.',
            'slogan_hi' => 'अनुशासन, आत्मविश्वास और समुदाय के गर्व के साथ शिक्षा।',
            'board' => 'State Board Curriculum',
            'board_hi' => 'राज्य बोर्ड पाठ्यक्रम',
            'location' => Str::title(str_replace('.', ' ', $host)),
            'location_hi' => Str::title(str_replace('.', ' ', $host)),
            'established' => '2008',
            'principal' => 'Principal Office',
            'principal_hi' => 'प्रधानाचार्य कार्यालय',
            'phone' => '+91 98765 43210',
            'email' => 'office@'.$host,
            'overview' => $tenantName.' is a modern campus website built on a multi-domain school management platform. Families can explore academics, admissions, campus life, and connect with the school office from one place.',
            'overview_hi' => $tenantName.' एक आधुनिक स्कूल वेबसाइट है, जिसे बहु-डोमेन स्कूल प्रबंधन प्लेटफॉर्म पर बनाया गया है। परिवार यहां एक ही स्थान पर शैक्षणिक जानकारी, प्रवेश, कैंपस जीवन और स्कूल कार्यालय से संपर्क देख सकते हैं।',
            'theme' => SchoolThemeCatalog::resolve($tenantThemeKey),
            'hero_title' => $tenantName,
            'hero_title_hi' => $tenantName,
            'hero_description' => 'A complete school website for academics, campus life, admissions, and parent communication.',
            'hero_description_hi' => 'शैक्षणिक जानकारी, कैंपस जीवन, प्रवेश और अभिभावक संवाद के लिए एक संपूर्ण स्कूल वेबसाइट।',
            'admission_note' => 'Admissions are open for Nursery to Class XII. Visit the school office with previous records and identity documents.',
            'admission_note_hi' => 'नर्सरी से कक्षा XII तक प्रवेश खुले हैं। कृपया पिछली कक्षाओं के प्रमाणपत्र और पहचान दस्तावेजों के साथ स्कूल कार्यालय आएं।',
            'logo_url' => null,
        ];

        $overrides = array_filter([
            'name' => $tenant->name ?? ($tenantData['name'] ?? null),
            'name_hi' => $tenantData['name_hi'] ?? null,
            'short_name' => $tenantData['short_name'] ?? null,
            'short_name_hi' => $tenantData['short_name_hi'] ?? null,
            'slogan' => $tenant->slogan ?? ($tenantData['slogan'] ?? null),
            'slogan_hi' => $tenantData['slogan_hi'] ?? null,
            'board' => $tenant->board ?? ($tenantData['board'] ?? null),
            'board_hi' => $tenantData['board_hi'] ?? null,
            'location' => $tenant->address
                ?? ($tenantData['address'] ?? null)
                ?? $tenant->location
                ?? ($tenantData['location'] ?? null),
            'location_hi' => $tenantData['location_hi'] ?? null,
            'established' => $tenant->established ?? ($tenantData['established'] ?? null),
            'principal' => $tenant->principal ?? ($tenantData['principal'] ?? null),
            'principal_hi' => $tenantData['principal_hi'] ?? null,
            'phone' => $tenant->phone ?? ($tenantData['phone'] ?? null),
            'email' => $tenant->email ?? ($tenantData['email'] ?? null),
            'overview' => $tenant->overview ?? ($tenantData['overview'] ?? null),
            'overview_hi' => $tenantData['overview_hi'] ?? null,
            'hero_title' => $tenant->hero_title ?? ($tenantData['hero_title'] ?? null),
            'hero_title_hi' => $tenantData['hero_title_hi'] ?? null,
            'hero_description' => $tenant->hero_description ?? ($tenantData['hero_description'] ?? null),
            'hero_description_hi' => $tenantData['hero_description_hi'] ?? null,
            'admission_note' => $tenant->admission_note ?? ($tenantData['admission_note'] ?? null),
            'admission_note_hi' => $tenantData['admission_note_hi'] ?? null,
            'logo_url' => $tenant->logo_url ?? ($tenantData['logo_url'] ?? null),
        ], fn ($value) => filled($value));

        $profile = array_replace_recursive($profile, $overrides);
        $profile['theme'] = SchoolThemeCatalog::resolve($tenantThemeKey ?? $profiles[$key]['theme_key'] ?? null);
        $profile['name'] = $profile['name'] ?? $tenantName;
        $profile['name_hi'] = $profile['name_hi'] ?? $profile['name'];
        $profile['short_name'] = $profile['short_name'] ?? Str::upper($this->normalizeSchoolShortName($profile['name']));
        $profile['short_name_hi'] = $profile['short_name_hi'] ?? $profile['short_name'];
        $profile['email'] = $profile['email'] ?? 'office@'.$host;
        $profile['domain'] = $host;
        $plan = $tenant->plan ?? ($tenantData['plan'] ?? null);
        $profile['plan'] = $plan;
        $profile['plan_label'] = $plan ? Str::of($plan)->replace('-', ' ')->title()->value() : null;

        $profile['stats'] = $this->resolveStats($profile, $tenantData);
        $highlights = $this->resolveHighlights($profile, $tenantData);
        $profile['highlights'] = $highlights['highlights'];
        $profile['highlights_en'] = $highlights['highlights_en'];
        $profile['highlights_hi'] = $highlights['highlights_hi'];
        $profile['programs'] = $this->resolvePrograms($profile, $tenantData);
        $profile['facilities'] = $this->resolveFacilities($profile, $tenantData);
        $profile['staff_testimonials'] = $this->resolveStaffTestimonials($profile, $tenantData);
        $announcements = $this->resolveAnnouncements($profile, $tenantData);
        $profile['announcements'] = $announcements['announcements'];
        $profile['announcements_en'] = $announcements['announcements_en'];
        $profile['announcements_hi'] = $announcements['announcements_hi'];
        $profile['hero_slides'] = $this->resolveHeroSlides($profile, $tenantData);
        $profile['admission_steps'] = $this->resolveAdmissionSteps($profile);
        $documentsRequired = $this->resolveDocumentsRequired($profile);
        $profile['documents_required'] = $documentsRequired['documents_required'];
        $profile['documents_required_en'] = $documentsRequired['documents_required_en'];
        $profile['documents_required_hi'] = $documentsRequired['documents_required_hi'];
        $profile['blog_posts'] = $this->resolveBlogPosts($profile);
        $profile['recent_gallery_events'] = $this->resolveRecentGalleryEvents($profile);
        $profile['contact_hours'] = [
            'School Office' => 'Monday to Saturday, 9:00 AM to 3:00 PM',
            'Admissions Desk' => 'Monday to Friday, 10:00 AM to 1:00 PM',
            'Parent Support' => 'During working hours on the school portal',
        ];
        $profile['contact_hours_en'] = $profile['contact_hours'];
        $profile['contact_hours_hi'] = [
            'स्कूल कार्यालय' => 'सोमवार से शनिवार, सुबह 9:00 से दोपहर 3:00 बजे तक',
            'प्रवेश काउंटर' => 'सोमवार से शुक्रवार, सुबह 10:00 से दोपहर 1:00 बजे तक',
            'अभिभावक सहायता' => 'स्कूल पोर्टल पर कार्य समय के दौरान',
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
                'highlights_en' => $profile['highlights_en'],
                'highlights_hi' => $profile['highlights_hi'],
                'programs' => $profile['programs'],
                'facilities' => $profile['facilities'],
                'staff_testimonials' => $profile['staff_testimonials'],
                'announcements' => $profile['announcements'],
                'announcements_en' => $profile['announcements_en'],
                'announcements_hi' => $profile['announcements_hi'],
                'admission_steps' => $profile['admission_steps'],
                'documents_required' => $profile['documents_required'],
                'documents_required_en' => $profile['documents_required_en'],
                'documents_required_hi' => $profile['documents_required_hi'],
                'blog_posts' => $profile['blog_posts'],
                'recent_gallery_events' => $profile['recent_gallery_events'],
                'contact_hours' => $profile['contact_hours'],
                'contact_hours_en' => $profile['contact_hours_en'],
                'contact_hours_hi' => $profile['contact_hours_hi'],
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
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, string>>
     */
    protected function resolveStats(array $profile, array $tenantData): array
    {
        $configuredStats = Arr::get($tenantData, 'stats');

        if (is_array($configuredStats) && $configuredStats !== []) {
            $stats = $configuredStats;
        } else {
            $studentsValue = $this->resolveLiveStudentsStat() ?? '1,250+';
            $facultyValue = $this->resolveLiveFacultyStat() ?? '62';
            $boardResultsValue = $this->resolveLiveBoardResultsStat() ?? '96%';

            $stats = [
                ['label_en' => 'Students', 'label_hi' => 'छात्र', 'value' => $studentsValue],
                ['label_en' => 'Faculty', 'label_hi' => 'शिक्षक', 'value' => $facultyValue],
                ['label_en' => 'Board Results', 'label_hi' => 'बोर्ड परिणाम', 'value' => $boardResultsValue],
                ['label_en' => 'Clubs', 'label_hi' => 'क्लब', 'value' => '12'],
            ];
        }

        return collect($stats)
            ->map(function ($stat): array {
                if (! is_array($stat)) {
                    return [
                        'label' => (string) $stat,
                        'label_en' => (string) $stat,
                        'label_hi' => (string) $stat,
                        'value' => '',
                    ];
                }

                $labelEn = (string) ($stat['label_en'] ?? $stat['label'] ?? 'Stat');
                $labelHi = (string) ($stat['label_hi'] ?? $stat['label'] ?? $labelEn);

                return [
                    'label' => $labelEn,
                    'label_en' => $labelEn,
                    'label_hi' => $labelHi,
                    'value' => (string) ($stat['value'] ?? ''),
                ];
            })
            ->filter(fn (array $stat): bool => filled($stat['label_en']) || filled($stat['value']))
            ->values()
            ->all();
    }

    protected function resolveLiveStudentsStat(): ?string
    {
        try {
            if (! Student::query()->getModel()->getConnection()->getSchemaBuilder()->hasTable('students')) {
                return null;
            }

            $count = Student::query()->where('is_active', true)->count();

            if ($count === 0) {
                $count = Student::query()->count();
            }

            return $count > 0 ? number_format($count) : null;
        } catch (\Throwable) {
            return null;
        }
    }

    protected function resolveLiveFacultyStat(): ?string
    {
        try {
            if (! $this->tenantStaffAvailable()) {
                return null;
            }

            $count = Staff::query()->count();

            return $count > 0 ? number_format($count) : null;
        } catch (\Throwable) {
            return null;
        }
    }

    protected function resolveLiveBoardResultsStat(): ?string
    {
        try {
            if (! BoardResult::query()->getModel()->getConnection()->getSchemaBuilder()->hasTable('board_results')) {
                return null;
            }

            $latestYear = BoardResult::query()->max('result_year');

            if (! $latestYear) {
                return null;
            }

            $results = BoardResult::query()
                ->where('result_year', $latestYear)
                ->get(['result_status', 'division']);

            $total = $results->count();

            if ($total === 0) {
                return null;
            }

            $passed = $results->filter(function (BoardResult $result): bool {
                $status = Str::lower(trim((string) ($result->result_status ?? '')));

                if ($status === '') {
                    return filled($result->division);
                }

                return ! Str::contains($status, ['fail', 'compartment', 'supplementary', 'absent']);
            })->count();

            return round(($passed / $total) * 100).'%';
        } catch (\Throwable) {
            return null;
        }
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, string>
     */
    protected function resolveHighlights(array $profile, array $tenantData): array
    {
        $defaultHighlightsEn = [
            'Distinct school branding for the active tenant domain.',
            'Admissions, notices, and public communication aligned with the school package.',
            'Portal login, attendance, exams, fees, and academics connected to the same school identity.',
        ];
        $defaultHighlightsHi = [
            'सक्रिय टेनेंट डोमेन के लिए अलग विद्यालयीय पहचान।',
            'प्रवेश, सूचनाएं और सार्वजनिक संवाद स्कूल पैकेज के अनुसार समन्वित।',
            'पोर्टल लॉगिन, उपस्थिति, परीक्षा, शुल्क और अध्ययन सामग्री एक ही विद्यालयीय पहचान से जुड़ी।',
        ];

        $english = collect(Arr::get($tenantData, 'highlights_en', Arr::get($tenantData, 'highlights', $defaultHighlightsEn)))
            ->filter()
            ->values()
            ->all();
        $hindi = collect(Arr::get($tenantData, 'highlights_hi', $defaultHighlightsHi))
            ->filter()
            ->values()
            ->all();

        return [
            'highlights' => $english,
            'highlights_en' => $english,
            'highlights_hi' => $hindi,
        ];
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, string>>
     */
    protected function resolvePrograms(array $profile, array $tenantData): array
    {
        return collect(Arr::get($tenantData, 'programs', [
            ['title_en' => 'Primary Wing', 'title_hi' => 'प्राथमिक विभाग', 'description_en' => 'Foundational literacy, numeracy, activity-based learning, and regular parent interaction.', 'description_hi' => 'मूलभूत साक्षरता, गणित, गतिविधि-आधारित सीख और नियमित अभिभावक संवाद।'],
            ['title_en' => 'Middle School', 'title_hi' => 'माध्यमिक विभाग', 'description_en' => 'Subject enrichment, science exposure, guided assessments, and steady student mentoring.', 'description_hi' => 'विषय विस्तार, विज्ञान परिचय, निर्देशित मूल्यांकन और नियमित छात्र मार्गदर्शन।'],
            ['title_en' => 'Senior Secondary', 'title_hi' => 'उच्च माध्यमिक', 'description_en' => 'Focused academic streams, exam preparation, counseling, and career guidance.', 'description_hi' => 'लक्षित शैक्षणिक संकाय, परीक्षा तैयारी, परामर्श और करियर मार्गदर्शन।'],
        ]))
            ->map(function ($program): array {
                if (! is_array($program)) {
                    $title = (string) $program;

                    return [
                        'title_en' => $title,
                        'title_hi' => $title,
                        'description_en' => $title,
                        'description_hi' => $title,
                    ];
                }

                $titleEn = (string) ($program['title_en'] ?? $program['title'] ?? 'Program');
                $descriptionEn = (string) ($program['description_en'] ?? $program['description'] ?? '');

                return [
                    'title_en' => $titleEn,
                    'title_hi' => (string) ($program['title_hi'] ?? $program['title'] ?? $titleEn),
                    'description_en' => $descriptionEn,
                    'description_hi' => (string) ($program['description_hi'] ?? $program['description'] ?? $descriptionEn),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, string>>
     */
    protected function resolveStaffTestimonials(array $profile, array $tenantData): array
    {
        if ($this->tenantStaffAvailable()) {
            $staff = Staff::query()
                ->orderByRaw("case when coalesce(post, '') = '' then 1 else 0 end")
                ->orderBy('post')
                ->orderByRaw("case when coalesce(subject, '') = '' then 1 else 0 end")
                ->orderBy('subject')
                ->orderBy('name')
                ->get()
                ->map(function (Staff $member): array {
                    $role = $this->staffRoleLabel($member);

                    return [
                        'name' => $member->name,
                        'role' => $role,
                        'quote' => $this->staffQuote($member, $role),
                        'photo_url' => $this->browserImageUrl($member->photo_url),
                    ];
                })
                ->filter(fn (array $testimonial): bool => filled($testimonial['name']))
                ->values()
                ->all();

            if ($staff !== []) {
                return $staff;
            }
        }

        return collect(Arr::get($tenantData, 'staff_testimonials', [
            [
                'name' => (string) ($profile['principal'] ?? 'Principal Office'),
                'role' => 'Principal',
                'quote' => 'We focus on disciplined learning, visible progress, and a campus culture where every family feels informed and supported.',
                'photo_url' => null,
            ],
            [
                'name' => 'Meera Sharma',
                'role' => 'Academic Coordinator',
                'quote' => 'Our teaching teams work closely across classes so students experience clarity, consistency, and stronger confidence each term.',
                'photo_url' => null,
            ],
            [
                'name' => 'Arjun Verma',
                'role' => 'Senior Faculty Mentor',
                'quote' => 'Beyond results, we help learners build communication, responsibility, and the curiosity to keep growing beyond the classroom.',
                'photo_url' => null,
            ],
        ]))
            ->map(function ($testimonial): array {
                if (! is_array($testimonial)) {
                    return [
                        'name' => 'School Staff',
                        'role' => 'Faculty',
                        'quote' => (string) $testimonial,
                        'photo_url' => null,
                    ];
                }

                return [
                    'name' => (string) ($testimonial['name'] ?? 'School Staff'),
                    'role' => (string) ($testimonial['role'] ?? 'Faculty'),
                    'quote' => (string) ($testimonial['quote'] ?? 'Our team is committed to student growth and a welcoming school experience.'),
                    'photo_url' => $this->browserImageUrl($testimonial['photo_url'] ?? null),
                ];
            })
            ->filter(fn (array $testimonial): bool => filled($testimonial['quote']))
            ->values()
            ->all();
    }

    protected function staffRoleLabel(Staff $member): string
    {
        $parts = collect([
            $member->post,
            $member->subject,
        ])
            ->filter(fn ($value) => filled($value))
            ->map(fn ($value) => trim((string) $value))
            ->unique()
            ->values();

        return $parts->isNotEmpty()
            ? $parts->implode(' • ')
            : 'Faculty';
    }

    protected function staffQuote(Staff $member, string $role): string
    {
        $subject = filled($member->subject) ? trim((string) $member->subject) : null;
        $post = filled($member->post) ? trim((string) $member->post) : 'our students';

        if ($subject) {
            return sprintf(
                'Through %s, we help students build clarity, confidence, and steady progress every term.',
                $subject
            );
        }

        return sprintf(
            'As %s, we focus on discipline, encouragement, and a supportive learning environment for %s.',
            Str::lower($role),
            Str::lower($post)
        );
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, mixed>>
     */
    protected function resolveFacilities(array $profile, array $tenantData): array
    {
        if ($this->tenantFacilitiesAvailable()) {
            $facilities = Facility::query()
                ->with('images')
                ->where('is_active', true)
                ->orderByDesc('is_featured')
                ->orderBy('sort_order')
                ->orderBy('title')
                ->get();

            if ($facilities->isNotEmpty()) {
                return $facilities->map(fn (Facility $facility): array => [
                    'title_en' => $facility->title_en ?? $facility->title,
                    'title_hi' => $facility->title_hi,
                    'category_en' => $facility->category_en ?? $facility->category,
                    'category_hi' => $facility->category_hi,
                    'icon' => $facility->icon,
                    'image_url' => $facility->image_url,
                    'images' => $facility->images->map(fn ($image): array => [
                        'image_url' => $image->image_url,
                    ])->values()->all(),
                    'short_description_en' => $facility->short_description_en ?? $facility->short_description,
                    'short_description_hi' => $facility->short_description_hi,
                    'description_en' => $facility->description_en ?? $facility->description,
                    'description_hi' => $facility->description_hi,
                    'highlights_en' => collect($facility->highlights_en ?? $facility->highlights ?? [])->filter()->values()->all(),
                    'highlights_hi' => collect($facility->highlights_hi ?? [])->filter()->values()->all(),
                    'is_featured' => $facility->is_featured,
                    'sort_order' => $facility->sort_order,
                ])->all();
            }
        }

        return collect(Arr::get($tenantData, 'facilities', [
            'Library and reading room',
            'Computer and science laboratories',
            'Playground and morning assembly courtyard',
            'Safe campus communication for parents and staff',
            'Admission help desk with portal support',
            'Exam, fee, and attendance visibility in one platform',
        ]))
            ->map(function ($facility, int $index): array {
                $titleEn = is_array($facility) ? (string) ($facility['title_en'] ?? $facility['title'] ?? 'Campus Facility') : (string) $facility;
                $titleHi = is_array($facility) ? ($facility['title_hi'] ?? null) : null;
                $shortDescriptionEn = is_array($facility)
                    ? (string) ($facility['short_description_en'] ?? $facility['short_description'] ?? $facility['description_en'] ?? $facility['description'] ?? $titleEn)
                    : $titleEn;
                $shortDescriptionHi = is_array($facility)
                    ? ($facility['short_description_hi'] ?? null)
                    : null;

                return [
                    'title_en' => $titleEn,
                    'title_hi' => is_string($titleHi) ? $titleHi : null,
                    'category_en' => is_array($facility) ? ($facility['category_en'] ?? $facility['category'] ?? 'Campus Support') : 'Campus Support',
                    'category_hi' => is_array($facility) ? ($facility['category_hi'] ?? null) : null,
                    'icon' => is_array($facility) ? ($facility['icon'] ?? null) : null,
                    'image_url' => is_array($facility) ? ($facility['image_url'] ?? null) : null,
                    'images' => $this->normalizeFacilityImages(is_array($facility) ? ($facility['images'] ?? []) : []),
                    'short_description_en' => $shortDescriptionEn,
                    'short_description_hi' => is_string($shortDescriptionHi) ? $shortDescriptionHi : null,
                    'description_en' => is_array($facility) ? ($facility['description_en'] ?? $facility['description'] ?? null) : null,
                    'description_hi' => is_array($facility) ? ($facility['description_hi'] ?? null) : null,
                    'highlights_en' => $this->normalizeFacilityHighlights(is_array($facility) ? ($facility['highlights_en'] ?? $facility['highlights'] ?? []) : []),
                    'highlights_hi' => $this->normalizeFacilityHighlights(is_array($facility) ? ($facility['highlights_hi'] ?? []) : []),
                    'is_featured' => $index < 2,
                    'sort_order' => $index,
                ];
            })
            ->all();
    }

    /**
     * @return array<int, string>
     */
    protected function normalizeFacilityHighlights(mixed $highlights): array
    {
        return collect(is_array($highlights) ? $highlights : [])
            ->map(fn ($highlight) => is_string($highlight) ? trim($highlight) : '')
            ->filter()
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function normalizeFacilityImages(mixed $images): array
    {
        return collect(is_array($images) ? $images : [])
            ->map(function ($image): ?array {
                if (is_string($image) && trim($image) !== '') {
                    return ['image_url' => trim($image)];
                }

                if (is_array($image) && filled($image['image_url'] ?? null)) {
                    return ['image_url' => (string) $image['image_url']];
                }

                return null;
            })
            ->filter()
            ->values()
            ->all();
    }

    protected function tenantFacilitiesAvailable(): bool
    {
        try {
            return Facility::query()->getModel()->getConnection()->getSchemaBuilder()->hasTable('facilities');
        } catch (\Throwable) {
            return false;
        }
    }

    protected function tenantStaffAvailable(): bool
    {
        try {
            return Staff::query()->getModel()->getConnection()->getSchemaBuilder()->hasTable('staff');
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, string>
     */
    protected function resolveAnnouncements(array $profile, array $tenantData): array
    {
        $defaultAnnouncementsEn = [
            'Admissions are open for the upcoming session.',
            'Quarterly assessment schedule will be shared through the portal.',
            'Uniform and transport help desk is available every working Saturday.',
        ];
        $defaultAnnouncementsHi = [
            'आगामी सत्र के लिए प्रवेश खुले हैं।',
            'त्रैमासिक मूल्यांकन कार्यक्रम पोर्टल पर साझा किया जाएगा।',
            'यूनिफॉर्म और परिवहन सहायता कक्ष हर कार्यशील शनिवार उपलब्ध है।',
        ];

        $english = collect(Arr::get($tenantData, 'announcements_en', Arr::get($tenantData, 'announcements', $defaultAnnouncementsEn)))
            ->filter()
            ->values()
            ->all();
        $hindi = collect(Arr::get($tenantData, 'announcements_hi', $defaultAnnouncementsHi))
            ->filter()
            ->values()
            ->all();

        return [
            'announcements' => $english,
            'announcements_en' => $english,
            'announcements_hi' => $hindi,
        ];
    }

    /**
     * @param  array<string, mixed>  $profile
     * @param  array<string, mixed>  $tenantData
     * @return array<int, array<string, mixed>>
     */
    protected function resolveHeroSlides(array $profile, array $tenantData): array
    {
        $tenant = tenant();

        if ($tenant instanceof Tenant) {
            return $this->normalizeHeroSlideImageUrls($this->homeSliderRepository->currentTenantSlides([
                'name' => $profile['name'] ?? null,
                'hero_title' => $profile['hero_title'] ?? null,
                'hero_description' => $profile['hero_description'] ?? null,
                'admission_note' => $profile['admission_note'] ?? null,
                'announcements' => $profile['announcements'] ?? [],
            ]));
        }

        return $this->normalizeHeroSlideImageUrls(HomeSliderData::sanitize(Arr::get($tenantData, 'hero_slides'), [
            'name' => $profile['name'] ?? null,
            'hero_title' => $profile['hero_title'] ?? null,
            'hero_description' => $profile['hero_description'] ?? null,
            'admission_note' => $profile['admission_note'] ?? null,
            'announcements' => $profile['announcements'] ?? [],
        ]));
    }

    /**
     * @param  array<int, array<string, mixed>>  $slides
     * @return array<int, array<string, mixed>>
     */
    protected function normalizeHeroSlideImageUrls(array $slides): array
    {
        return collect($slides)
            ->map(function (array $slide): array {
                $slide['image_url'] = $this->browserImageUrl($slide['image_url'] ?? null);
                $slide['images'] = collect($slide['images'] ?? [])
                    ->map(function ($image): ?array {
                        if (! is_array($image)) {
                            return null;
                        }

                        $image['image_url'] = $this->browserImageUrl($image['image_url'] ?? null);

                        return filled($image['image_url']) ? $image : null;
                    })
                    ->filter()
                    ->values()
                    ->all();

                if (! filled($slide['image_url'] ?? null)) {
                    $slide['image_url'] = $slide['images'][0]['image_url'] ?? null;
                }

                return $slide;
            })
            ->values()
            ->all();
    }

    protected function browserImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = is_string($imageUrl) ? trim($imageUrl) : null;

        if (! filled($imageUrl)) {
            return null;
        }

        if (Str::startsWith($imageUrl, ['http://', 'https://', '//', 'data:'])) {
            return $imageUrl;
        }

        if (Str::startsWith($imageUrl, '/storage/')) {
            return tenant_asset(Str::after($imageUrl, '/storage/'));
        }

        return asset(ltrim($imageUrl, '/'));
    }

    /**
     * @param  array<string, mixed>  $profile
     * @return array<int, array<string, string>>
     */
    protected function resolveAdmissionSteps(array $profile): array
    {
        return [
            ['title_en' => 'Enquiry', 'title_hi' => 'जांच-पड़ताल', 'description_en' => 'Visit the office or contact the school portal to understand available classes and seats.', 'description_hi' => 'उपलब्ध कक्षाओं और सीटों की जानकारी के लिए कार्यालय आएं या स्कूल पोर्टल से संपर्क करें।'],
            ['title_en' => 'Document Check', 'title_hi' => 'दस्तावेज़ जांच', 'description_en' => 'Submit prior academic records, identity proof, and recent passport-size photographs.', 'description_hi' => 'पूर्व शैक्षणिक रिकॉर्ड, पहचान प्रमाण और हाल की पासपोर्ट साइज तस्वीरें जमा करें।'],
            ['title_en' => 'Interaction', 'title_hi' => 'परामर्श', 'description_en' => 'Meet the admissions desk for class guidance, fee structure, and package-enabled services.', 'description_hi' => 'कक्षा मार्गदर्शन, शुल्क संरचना और उपलब्ध सेवाओं के लिए प्रवेश काउंटर से मिलें।'],
            ['title_en' => 'Confirmation', 'title_hi' => 'पुष्टि', 'description_en' => 'Complete admission formalities and receive portal credentials for the school domain.', 'description_hi' => 'प्रवेश औपचारिकताएं पूरी करें और स्कूल डोमेन के लिए पोर्टल क्रेडेंशियल प्राप्त करें।'],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function resolveRecentGalleryEvents(array $profile): array
    {
        if ($this->tenantGalleryAvailable()) {
            $events = GalleryEvent::query()
                ->published()
                ->with('media')
                ->withCount([
                    'likes',
                    'comments as comments_count' => fn ($query) => $query->approved(),
                ])
                ->orderByDesc('event_date')
                ->orderByDesc('is_featured')
                ->orderBy('sort_order')
                ->orderByDesc('id')
                ->limit(3)
                ->get()
                ->map(fn (GalleryEvent $event): array => [
                    'title' => $event->title,
                    'slug' => $event->slug,
                    'excerpt' => $event->excerpt ?? Str::limit(strip_tags($event->description), 150),
                    'event_date' => $event->event_date?->format('d M Y') ?? $event->created_at?->format('d M Y'),
                    'location' => $event->location,
                    'cover_image_url' => $event->cover_image_url,
                    'views_count' => $event->views_count,
                    'shares_count' => $event->shares_count,
                    'likes_count' => $event->likes_count,
                    'comments_count' => $event->comments_count,
                    'images_count' => $event->media->where('media_type', 'image')->count(),
                    'videos_count' => $event->media->where('media_type', 'video')->count(),
                    'show_url' => route('tenant.website.gallery.show', $event),
                ])
                ->all();

            if ($events !== []) {
                return $events;
            }
        }

        return [
            [
                'title' => 'Annual function memories',
                'slug' => 'annual-function-memories',
                'excerpt' => 'Highlights from the latest school celebration, performances, and award moments.',
                'event_date' => 'Recent Event',
                'location' => $profile['location'] ?? null,
                'cover_image_url' => null,
                'views_count' => 0,
                'shares_count' => 0,
                'likes_count' => 0,
                'comments_count' => 0,
                'images_count' => 12,
                'videos_count' => 2,
                'show_url' => route('tenant.website.gallery'),
            ],
            [
                'title' => 'Sports day showcase',
                'slug' => 'sports-day-showcase',
                'excerpt' => 'Track events, team spirit, and student achievements from the campus ground.',
                'event_date' => 'Recent Event',
                'location' => $profile['location'] ?? null,
                'cover_image_url' => null,
                'views_count' => 0,
                'shares_count' => 0,
                'likes_count' => 0,
                'comments_count' => 0,
                'images_count' => 8,
                'videos_count' => 1,
                'show_url' => route('tenant.website.gallery'),
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $profile
     * @return array<int, string>
     */
    protected function resolveDocumentsRequired(array $profile): array
    {
        $english = [
            'Student birth certificate or age proof',
            'Previous class marksheet or transfer certificate',
            'Parent or guardian identity proof',
            'Address proof and recent passport-size photographs',
        ];

        $hindi = [
            'छात्र का जन्म प्रमाण पत्र या आयु प्रमाण',
            'पिछली कक्षा की अंकतालिका या स्थानांतरण प्रमाण पत्र',
            'अभिभावक की पहचान प्रमाण',
            'पते का प्रमाण और हाल की पासपोर्ट आकार की तस्वीरें',
        ];

        return [
            'documents_required' => $english,
            'documents_required_en' => $english,
            'documents_required_hi' => $hindi,
        ];
    }

    /**
     * @param  array<string, mixed>  $profile
     * @return array<int, array<string, string>>
     */
    protected function resolveBlogPosts(array $profile): array
    {
        $livePosts = BlogPost::query()
            ->with(['category', 'author', 'tags'])
            ->published()
            ->publiclyVisible()
            ->latest('published_at')
            ->limit(6)
            ->get()
            ->map(fn (BlogPost $post) => [
                'title' => $post->title_en ?? $post->title,
                'slug' => $post->slug,
                'category' => $post->category?->name_en ?? $post->category?->name ?? 'General',
                'excerpt' => $post->excerpt_en ?? $post->excerpt ?? Str::limit(strip_tags($post->content_en ?? $post->content), 180),
                'date' => $post->published_at?->format('d M Y') ?? $post->created_at?->format('d M Y'),
                'author' => $post->author?->name ?? 'School Team',
                'image' => BlogSupport::resolveImageUrl($post->featured_image_path),
                'gallery_images' => array_values(array_filter((array) ($post->gallery_images ?? []))),
                'tags' => $post->tags->map(fn ($tag) => $tag->name_en ?? $tag->name)->all(),
            ])
            ->all();

        if ($livePosts !== []) {
            return $livePosts;
        }

        $shortName = $profile['short_name'];
        $location = $profile['location'];

        return [
            [
                'title' => 'How '.$shortName.' uses one domain for school communication',
                'slug' => 'school-communication-domain',
                'category' => 'Campus Update',
                'excerpt' => 'Parents, staff, and students can find notices, admissions information, and portal access without switching systems.',
                'date' => 'March 2026',
                'author' => 'School Team',
                'image' => null,
                'tags' => ['Campus Update'],
            ],
            [
                'title' => 'Academic planning and digital visibility for families in '.$location,
                'slug' => 'academic-planning-visibility',
                'category' => 'Academics',
                'excerpt' => 'Timetables, assessments, and school highlights are now presented through a cleaner multi-domain website experience.',
                'date' => 'February 2026',
                'author' => 'Academic Team',
                'image' => null,
                'tags' => ['Academics'],
            ],
            [
                'title' => 'Why package-based school websites matter for growing campuses',
                'slug' => 'package-based-school-websites',
                'category' => 'School Operations',
                'excerpt' => 'Each plan can support a branded public website while the tenant database stays separated for the school.',
                'date' => 'January 2026',
                'author' => 'Platform Desk',
                'image' => null,
                'tags' => ['Operations'],
            ],
        ];
    }

    protected function tenantGalleryAvailable(): bool
    {
        try {
            return GalleryEvent::query()->getModel()->getConnection()->getSchemaBuilder()->hasTable('gallery_events');
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    protected function domainProfiles(): array
    {
        return [
            'ggsssmandar' => [
                'name' => 'Government Girls Senior Secondary School, Mandar',
                'name_hi' => 'राजकीय बालिका उच्च माध्यमिक विद्यालय, मांडर',
                'short_name' => 'GGSSS Mandar',
                'short_name_hi' => 'GGSSS मांडर',
                'slogan' => 'Rooted in values, rising through learning.',
                'slogan_hi' => 'मूल्यों में जड़ें, सीख से ऊंचाई।',
                'board' => 'Rajasthan State Board',
                'board_hi' => 'राजस्थान राज्य बोर्ड',
                'location' => 'Mandar',
                'location_hi' => 'मांडर',
                'established' => '1998',
                'principal' => 'Mrs. Kavita Sharma',
                'principal_hi' => 'श्रीमती कविता शर्मा',
                'phone' => '+91 94140 22118',
                'email' => 'ggsssmandar@school.local',
                'overview' => 'GGSSS Mandar combines board-focused academics, student leadership, and school-wide communication through one trusted domain experience.',
                'overview_hi' => 'GGSSS मांडर बोर्ड-उन्मुख शैक्षणिक, छात्र नेतृत्व और स्कूल स्तर के संवाद को एक भरोसेमंद डोमेन अनुभव में जोड़ता है।',
                'theme_key' => 'sunrise',
                'hero_title' => 'GGSSS Mandar',
                'hero_title_hi' => 'GGSSS मांडर',
                'hero_description' => 'An inviting school website for Mandar with academics, culture, campus information, blogs, and admissions at one trusted address.',
                'hero_description_hi' => 'मांडर के लिए एक आकर्षक स्कूल वेबसाइट, जहां शैक्षणिक जानकारी, संस्कृति, कैंपस सूचना, ब्लॉग और प्रवेश एक ही भरोसेमंद पते पर मिलते हैं।',
                'admission_note' => 'Admissions for Classes VI to XII are open. Science, arts, and commerce guidance is available from the counseling desk.',
                'admission_note_hi' => 'कक्षा VI से XII तक प्रवेश खुले हैं। विज्ञान, कला और वाणिज्य के लिए परामर्श कक्ष पर मार्गदर्शन उपलब्ध है।',
            ],
            'ggssmagriward' => [
                'name' => 'Government Girls Secondary School, Magri Ward',
                'name_hi' => 'राजकीय बालिका माध्यमिक विद्यालय, मगरि वार्ड',
                'short_name' => 'GGSS Magri Ward',
                'short_name_hi' => 'GGSS मगरि वार्ड',
                'slogan' => 'Community learning with confidence and care.',
                'slogan_hi' => 'विश्वास और देखभाल के साथ सामुदायिक शिक्षा।',
                'board' => 'Rajasthan State Board',
                'board_hi' => 'राजस्थान राज्य बोर्ड',
                'location' => 'Magri Ward',
                'location_hi' => 'मगरि वार्ड',
                'established' => '2004',
                'principal' => 'Mrs. Neelam Joshi',
                'principal_hi' => 'श्रीमती नीलम जोशी',
                'phone' => '+91 94143 50862',
                'email' => 'ggssmagriward@school.local',
                'overview' => 'GGSS Magri Ward uses its school domain to showcase academics, announcements, facilities, and parent communication in one place.',
                'overview_hi' => 'GGSS मगरि वार्ड अपने स्कूल डोमेन का उपयोग शैक्षणिक जानकारी, सूचनाएं, सुविधाएं और अभिभावक संवाद को एक ही स्थान पर प्रस्तुत करने के लिए करता है।',
                'theme_key' => 'forest',
                'hero_title' => 'GGSS Magri Ward',
                'hero_title_hi' => 'GGSS मगरि वार्ड',
                'hero_description' => 'A school-first website for Magri Ward that brings together learning, announcements, facilities, blogs, and parent access.',
                'hero_description_hi' => 'मगरि वार्ड के लिए एक स्कूल-केंद्रित वेबसाइट, जो सीखने, सूचनाओं, सुविधाओं, ब्लॉग और अभिभावक प्रवेश को एक साथ लाती है।',
                'admission_note' => 'Admissions are open for Classes I to X. Families can visit the school help desk on working days for document verification.',
                'admission_note_hi' => 'कक्षा I से X तक प्रवेश खुले हैं। परिवार दस्तावेज़ सत्यापन के लिए कार्य दिवसों में स्कूल सहायता कक्ष पर आ सकते हैं।',
            ],
        ];
    }
}
