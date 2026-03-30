<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

class HomeSliderData
{
    /**
     * @return array<string, string>
     */
    public static function rules(string $field = 'hero_slides'): array
    {
        return [
            $field => 'nullable|array|max:6',
            $field.'.*.badge' => 'nullable|string|max:80',
            $field.'.*.title' => 'nullable|string|max:255',
            $field.'.*.description' => 'nullable|string|max:500',
            $field.'.*.primary_label' => 'nullable|string|max:80',
            $field.'.*.primary_href' => 'nullable|string|max:255',
            $field.'.*.secondary_label' => 'nullable|string|max:80',
            $field.'.*.secondary_href' => 'nullable|string|max:255',
            $field.'.*.image_url' => 'nullable|string|max:2048',
            $field.'.*.images' => 'nullable|array|max:8',
            $field.'.*.images.*.image_url' => 'nullable|string|max:2048',
            $field.'.*.images.*.alt_text' => 'nullable|string|max:255',
            $field.'.*.images.*.image_file' => 'nullable|file|image|max:5120',
            $field.'.*.tone' => 'nullable|string|in:welcome,ad,notice,event',
            $field.'.*.is_active' => 'nullable|boolean',
        ];
    }

    /**
     * @param array<int, array<string, mixed>>|null $slides
     * @return array<int, array<string, mixed>>
     */
    public static function sanitize(?array $slides, array $fallbackProfile = [], bool $withFallback = true): array
    {
        $sanitized = collect($slides ?? [])
            ->take(6)
            ->map(function ($slide, int $index) {
                $item = is_array($slide) ? $slide : [];

                $normalized = [
                    'id' => 'slide-'.($index + 1),
                    'badge' => self::clean(Arr::get($item, 'badge')),
                    'title' => self::clean(Arr::get($item, 'title')),
                    'description' => self::cleanMultiline(Arr::get($item, 'description')),
                    'primary_label' => self::clean(Arr::get($item, 'primary_label')),
                    'primary_href' => self::clean(Arr::get($item, 'primary_href')),
                    'secondary_label' => self::clean(Arr::get($item, 'secondary_label')),
                    'secondary_href' => self::clean(Arr::get($item, 'secondary_href')),
                    'image_url' => self::clean(Arr::get($item, 'image_url')),
                    'images' => self::sanitizeImages(
                        Arr::get($item, 'images'),
                        self::clean(Arr::get($item, 'image_url')),
                    ),
                    'tone' => self::clean(Arr::get($item, 'tone')) ?? 'welcome',
                    'is_active' => filter_var(Arr::get($item, 'is_active', true), FILTER_VALIDATE_BOOL),
                ];

                $hasContent = collect(Arr::except($normalized, ['id', 'tone', 'is_active']))
                    ->filter(fn ($value) => filled($value))
                    ->isNotEmpty();

                return $hasContent ? $normalized : null;
            })
            ->filter(fn ($slide) => is_array($slide))
            ->values()
            ->all();

        if ($sanitized !== [] || ! $withFallback) {
            return $sanitized;
        }

        return self::defaultSlides($fallbackProfile);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function defaultSlides(array $profile = []): array
    {
        $name = $profile['name'] ?? 'Your School';
        $heroTitle = $profile['hero_title'] ?? $name;
        $heroDescription = $profile['hero_description'] ?? 'A complete school website for academics, campus life, admissions, and parent communication.';
        $admissionNote = $profile['admission_note'] ?? 'Admissions are open for the upcoming academic session.';
        $announcement = Arr::first($profile['announcements'] ?? []) ?? 'Important school updates are shared here for students and parents.';

        return [
            [
                'id' => 'slide-1',
                'badge' => 'Welcome',
                'title' => $heroTitle,
                'description' => $heroDescription,
                'primary_label' => 'School Portal',
                'primary_href' => '/login',
                'secondary_label' => 'Contact School',
                'secondary_href' => '/contact',
                'image_url' => null,
                'images' => [],
                'tone' => 'welcome',
                'is_active' => true,
            ],
            [
                'id' => 'slide-2',
                'badge' => 'Admissions',
                'title' => 'Admissions and enquiries are open now',
                'description' => $admissionNote,
                'primary_label' => 'View Admissions',
                'primary_href' => '/admissions',
                'secondary_label' => 'Apply Enquiry',
                'secondary_href' => '/contact',
                'image_url' => null,
                'images' => [],
                'tone' => 'ad',
                'is_active' => true,
            ],
            [
                'id' => 'slide-3',
                'badge' => 'Important Message',
                'title' => 'Latest school update',
                'description' => $announcement,
                'primary_label' => 'See Updates',
                'primary_href' => '/blogs',
                'secondary_label' => 'Explore Campus',
                'secondary_href' => '/about-us',
                'image_url' => null,
                'images' => [],
                'tone' => 'notice',
                'is_active' => true,
            ],
        ];
    }

    /**
     * @param mixed $images
     * @return array<int, array<string, string|null>>
     */
    protected static function sanitizeImages(mixed $images, ?string $legacyImageUrl = null): array
    {
        $normalized = collect(is_array($images) ? $images : [])
            ->take(8)
            ->map(function ($image) {
                $item = is_array($image) ? $image : [];
                $imageUrl = self::clean(Arr::get($item, 'image_url'));
                $imageFile = Arr::get($item, 'image_file');

                if (! filled($imageUrl) && ! $imageFile instanceof UploadedFile) {
                    return null;
                }

                return [
                    'image_url' => $imageUrl,
                    'alt_text' => self::clean(Arr::get($item, 'alt_text')),
                    'image_file' => $imageFile instanceof UploadedFile ? $imageFile : null,
                ];
            })
            ->filter(fn ($image) => is_array($image))
            ->values()
            ->all();

        if ($normalized !== []) {
            return $normalized;
        }

        if (filled($legacyImageUrl)) {
            return [[
                'image_url' => $legacyImageUrl,
                'alt_text' => null,
            ]];
        }

        return [];
    }

    protected static function clean(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = Str::of($value)->trim()->squish()->value();

        return $trimmed !== '' ? $trimmed : null;
    }

    protected static function cleanMultiline(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $normalized = collect(preg_split('/\R/u', $value) ?: [])
            ->map(fn ($line) => Str::of($line)->trim()->value())
            ->filter(fn ($line) => $line !== '')
            ->implode("\n");

        return $normalized !== '' ? $normalized : null;
    }
}
