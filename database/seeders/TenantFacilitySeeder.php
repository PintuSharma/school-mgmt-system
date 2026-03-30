<?php

namespace Database\Seeders;

use App\Models\Tenant\Facility;
use Illuminate\Database\Seeder;

class TenantFacilitySeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->facilities() as $index => $facilityData) {
            $titleEn = $facilityData['title_en'] ?? $facilityData['title'];
            $titleHi = $facilityData['title_hi'] ?? $titleEn;
            $categoryEn = $facilityData['category_en'] ?? $facilityData['category'];
            $categoryHi = $facilityData['category_hi'] ?? $categoryEn;
            $shortDescriptionEn = $facilityData['short_description_en'] ?? $facilityData['short_description'];
            $shortDescriptionHi = $facilityData['short_description_hi'] ?? $shortDescriptionEn;
            $descriptionEn = $facilityData['description_en'] ?? $facilityData['description'];
            $descriptionHi = $facilityData['description_hi'] ?? $descriptionEn;
            $highlightsEn = $facilityData['highlights_en'] ?? $facilityData['highlights'];
            $highlightsHi = $facilityData['highlights_hi'] ?? $highlightsEn;

            $facility = Facility::query()->updateOrCreate(
                ['title_en' => $titleEn],
                [
                    'title' => $titleEn,
                    'title_en' => $titleEn,
                    'title_hi' => $titleHi,
                    'category' => $categoryEn,
                    'category_en' => $categoryEn,
                    'category_hi' => $categoryHi,
                    'icon' => $facilityData['icon'],
                    'image_url' => $facilityData['images'][0] ?? null,
                    'short_description' => $shortDescriptionEn,
                    'short_description_en' => $shortDescriptionEn,
                    'short_description_hi' => $shortDescriptionHi,
                    'description' => $descriptionEn,
                    'description_en' => $descriptionEn,
                    'description_hi' => $descriptionHi,
                    'highlights' => $highlightsEn,
                    'highlights_en' => $highlightsEn,
                    'highlights_hi' => $highlightsHi,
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
                'title' => 'School Library',
                'category' => 'Academic Resource',
                'icon' => 'library',
                'short_description' => 'A central reading and reference space that supports independent study, daily reading habits, and exam preparation.',
                'description' => 'The school library serves as a quiet learning hub for students across classes. It supports curriculum learning, reading periods, newspaper access, project research, and self-study with shelves organized by age group and subject needs.',
                'highlights' => [
                    'Reference books, textbooks, newspapers, and story books',
                    'Reading tables for supervised library periods',
                    'Support for project work and exam preparation',
                ],
                'is_featured' => true,
                'images' => [
                    'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Science Laboratory',
                'category' => 'Laboratory',
                'icon' => 'science',
                'short_description' => 'A practical science lab for demonstrations, experiments, and observation-based learning in upper classes.',
                'description' => 'The science laboratory is equipped for physics, chemistry, and biology activities that help students connect theory with observation. It is used for practical lessons, teacher demonstrations, model displays, and board-exam preparation.',
                'highlights' => [
                    'Separate practical stations for guided experiments',
                    'Storage for apparatus, models, and charts',
                    'Supports board practical work and activity-based science',
                ],
                'is_featured' => true,
                'images' => [
                    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1581093588401-22d04b0c0b1f?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Computer Laboratory',
                'category' => 'Digital Learning',
                'icon' => 'computer',
                'short_description' => 'A dedicated computer room for digital literacy, typing practice, online learning, and ICT-based classroom support.',
                'description' => 'The computer laboratory introduces students to digital tools in a structured environment. It is used for foundational computer education, smart-learning sessions, practical assignments, and digital exposure for students from middle and senior classes.',
                'highlights' => [
                    'Computer systems for guided student use',
                    'Teacher-led demonstrations and digital learning support',
                    'Useful for ICT classes, typing, and online resources',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1516321165247-4aa89a48be28?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Playground and Sports Ground',
                'category' => 'Sports',
                'icon' => 'sports',
                'short_description' => 'An open ground used for assembly, physical education, drills, outdoor games, and annual sports activities.',
                'description' => 'The school playground supports daily movement, team play, and large gathering activities. It is used for morning assembly overflow, PT periods, inter-house competitions, and student fitness routines throughout the academic year.',
                'highlights' => [
                    'Space for drills, games, and physical education',
                    'Supports sports day and inter-house activities',
                    'Useful for assembly, practice, and student recreation',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Smart Classrooms',
                'category' => 'Teaching Space',
                'icon' => 'computer',
                'short_description' => 'Classrooms designed for daily teaching with blackboards, display support, ventilation, and organized seating.',
                'description' => 'Smart classrooms combine traditional teaching with digital support wherever available. They are structured to keep lessons visible, disciplined, and interactive, with adequate seating, display space, and classroom learning materials.',
                'highlights' => [
                    'Ventilated classrooms with structured seating',
                    'Board work, wall displays, and digital lesson support',
                    'Suitable for regular teaching and class activities',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Art and Craft Room',
                'category' => 'Co-Curricular',
                'icon' => 'music',
                'short_description' => 'A creative room for drawing, craft activities, displays, and student exhibition work.',
                'description' => 'The art and craft room gives students space for expression through hands-on work. It supports drawing, poster making, model work, celebration décor, and classroom-linked creative activities across age groups.',
                'highlights' => [
                    'Space for craft material and student artwork display',
                    'Useful for celebration prep and exhibition work',
                    'Supports visual creativity and hands-on learning',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Music and Activity Room',
                'category' => 'Co-Curricular',
                'icon' => 'music',
                'short_description' => 'A shared activity room for music practice, cultural preparation, and student performances.',
                'description' => 'The music and activity room supports school functions, rehearsals, singing practice, and cultural activities. It helps students prepare for assemblies, annual functions, competitions, and celebration programmes.',
                'highlights' => [
                    'Used for cultural rehearsals and music sessions',
                    'Supports assembly songs and annual function preparation',
                    'Flexible setup for student activity groups',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Student Wellness Centre',
                'category' => 'Care & Support',
                'icon' => 'medical',
                'short_description' => 'A basic care room for first aid, rest, and supervised student wellbeing support during school hours.',
                'description' => 'The wellness room offers an immediate support space for minor health needs, rest, and first-aid response. It helps the school respond quickly and calmly whenever a student needs temporary care during the day.',
                'highlights' => [
                    'Basic first-aid and resting support',
                    'Quick response for minor student health needs',
                    'Supervised care space within campus',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Mid-Day Meal Kitchen and Dining Area',
                'category' => 'Student Welfare',
                'icon' => 'dining',
                'short_description' => 'A functional meal preparation and serving area that supports the daily nutrition programme for students.',
                'description' => 'The mid-day meal area is part of the school’s student welfare infrastructure. It supports meal preparation, safe serving, and disciplined meal distribution while helping students receive daily nutritional support in a structured setting.',
                'highlights' => [
                    'Meal preparation and serving support area',
                    'Helps manage student nutrition routines',
                    'Organized distribution during school hours',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Drinking Water and Sanitation Block',
                'category' => 'Essential Services',
                'icon' => 'dining',
                'short_description' => 'Clean water access points and sanitation facilities that support daily hygiene and student comfort.',
                'description' => 'A functional government school campus depends heavily on clean water and sanitation. This infrastructure supports healthy daily routines, regular handwashing, hydration, and basic comfort for students throughout the school day.',
                'highlights' => [
                    'Safe drinking water access for students and staff',
                    'Supports hygiene and healthy daily routines',
                    'Essential sanitation infrastructure within campus',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1541544181051-e46607dfe22f?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Assembly Courtyard',
                'category' => 'Campus Life',
                'icon' => 'security',
                'short_description' => 'A common open area used for morning assembly, announcements, celebrations, and school-wide gatherings.',
                'description' => 'The assembly courtyard is where the school comes together each day. It supports prayer, announcements, national celebrations, cultural observances, and other moments that build shared identity and discipline within the campus.',
                'highlights' => [
                    'Used for prayer, announcements, and celebrations',
                    'Central gathering space for the whole school',
                    'Supports discipline, visibility, and school culture',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Safe Transport Bay',
                'category' => 'Operations',
                'icon' => 'transport',
                'short_description' => 'An organized entry and dispersal point for school transport, bicycles, and safe student movement at peak hours.',
                'description' => 'Where applicable, the transport bay helps schools handle daily arrival and dispersal more safely. It supports queue discipline, supervision, and smoother movement for students using school transport or arranged pickup systems.',
                'highlights' => [
                    'Supervised movement during arrival and dispersal',
                    'Useful for bicycles, school vehicles, and pickup flow',
                    'Supports safer campus entry and exit routines',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
            [
                'title' => 'Security Gate and Reception Desk',
                'category' => 'Administration',
                'icon' => 'security',
                'short_description' => 'A controlled entry point with visitor handling, basic reception support, and school office coordination.',
                'description' => 'The security gate and reception zone help manage visitor entry, student movement, and parent enquiries. It acts as the first point of contact for families while supporting a more secure and organized campus environment.',
                'highlights' => [
                    'Visitor entry monitoring and campus access control',
                    'Helps direct parents and guests to the office',
                    'Supports a safer, more organized school entrance',
                ],
                'is_featured' => false,
                'images' => [
                    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
                ],
            ],
        ];
    }
}
