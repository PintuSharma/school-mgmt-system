<?php

namespace Database\Seeders;

use App\Models\Tenant\Facility;
use Illuminate\Database\Seeder;

class TenantFacilitySeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->facilities() as $index => $facilityData) {
            $facility = Facility::query()->updateOrCreate(
                ['title' => $facilityData['title']],
                [
                    'category' => $facilityData['category'],
                    'icon' => $facilityData['icon'],
                    'image_url' => $facilityData['images'][0] ?? null,
                    'short_description' => $facilityData['short_description'],
                    'description' => $facilityData['description'],
                    'highlights' => $facilityData['highlights'],
                    'sort_order' => $index + 1,
                    'is_featured' => $facilityData['is_featured'],
                    'is_active' => true,
                ],
            );

            $facility->images()->delete();

            foreach ($facilityData['images'] as $imageIndex => $imageUrl) {
                $facility->images()->create([
                    'image_url' => $imageUrl,
                    'sort_order' => $imageIndex + 1,
                ]);
            }
        }
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function facilities(): array
    {
        return [
            [
                'title' => 'Discovery Library',
                'category' => 'Learning Commons',
                'icon' => 'library',
                'short_description' => 'A sunlit reading zone with curated shelves, guided reading corners, and quiet focus spaces.',
                'description' => 'The Discovery Library is designed as a calm, contemporary learning commons where students can research, read, collaborate, and present. Open shelving, circular reading islands, and a digital catalogue make it feel less like a room and more like an invitation to explore.',
                'highlights' => [
                    '10,000+ books across academic and pleasure reading sections',
                    'Digital catalogue and supervised research corner',
                    'Reading circles, author weeks, and student review wall',
                ],
                'is_featured' => true,
                'images' => [
                    'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Innovation Lab',
                'category' => 'STEM Space',
                'icon' => 'science',
                'short_description' => 'Hands-on science and maker experiences with flexible benches, devices, and experiment stations.',
                'description' => 'Our Innovation Lab blends science demonstration areas with maker-style problem solving. Students use the space for experiments, prototypes, coding sessions, robotics activities, and project exhibitions that make classroom learning feel alive.',
                'highlights' => [
                    'Separate wet and dry experiment zones',
                    'Project display wall for student-built models',
                    'Coding, robotics, and activity-based STEM sessions',
                ],
                'is_featured' => true,
                'images' => [
                    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1581093588401-22d04b0c0b1f?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Digital Studio',
                'category' => 'Technology',
                'icon' => 'computer',
                'short_description' => 'A modern computer lab for coding, digital literacy, research, and creative software practice.',
                'description' => 'The Digital Studio gives students guided access to technology in a structured, high-energy environment. From foundational typing and research to coding and design work, the room supports a wide range of digital learning experiences.',
                'highlights' => [
                    'High-speed systems with internet-enabled research access',
                    'Coding, presentation, and design practice sessions',
                    'Teacher console for guided demonstrations',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1516321165247-4aa89a48be28?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Active Sports Arena',
                'category' => 'Sports',
                'icon' => 'sports',
                'short_description' => 'A broad play area for morning assembly, drills, games, and fitness-led school events.',
                'description' => 'The Active Sports Arena is built for movement and energy. It hosts structured physical training, inter-house practice, outdoor games, and celebratory events that bring the full campus together.',
                'highlights' => [
                    'Marked zones for team games and drills',
                    'Assembly-ready open court space',
                    'Fitness, sports day, and after-school practice support',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Student Wellness Centre',
                'category' => 'Care & Support',
                'icon' => 'medical',
                'short_description' => 'A reassuring space for first aid, wellbeing check-ins, and student support during the day.',
                'description' => 'The Student Wellness Centre provides a calm, supervised support point inside the campus. It helps students feel safe and cared for with basic first-aid readiness, rest space, and a more private environment when needed.',
                'highlights' => [
                    'Basic first-aid and supervised rest area',
                    'Quick response support during school hours',
                    'Comfort-first environment for student wellbeing',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Safe Transport Bay',
                'category' => 'Operations',
                'icon' => 'transport',
                'short_description' => 'Organized pickup and drop areas that keep arrival and dispersal smoother for families.',
                'description' => 'The Safe Transport Bay supports disciplined entry and exit movement with clear supervision zones, queue management, and parent-friendly pickup structure. It is designed to reduce congestion and increase confidence at the busiest school hours.',
                'highlights' => [
                    'Supervised arrival and dispersal flow',
                    'Parent-friendly pickup coordination space',
                    'Structured movement for safer campus operations',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
        ];
    }
}
