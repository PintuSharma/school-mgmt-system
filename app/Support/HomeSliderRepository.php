<?php

namespace App\Support;

use App\Models\Central\Tenant;
use App\Models\Tenant\HomeSlider;
use App\Models\Tenant\HomeSliderImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class HomeSliderRepository
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public function forTenant(Tenant $tenant, array $fallbackProfile = []): array
    {
        return $tenant->run(function () use ($fallbackProfile) {
            $slides = HomeSlider::query()
                ->with('images')
                ->ordered()
                ->get()
                ->map(fn (HomeSlider $slide) => $this->serialize($slide))
                ->all();

            return HomeSliderData::sanitize($slides, $fallbackProfile);
        });
    }

    /**
     * @param array<int, array<string, mixed>> $slides
     */
    public function replaceForTenant(Tenant $tenant, array $slides): void
    {
        $sanitized = $this->resolveUploads(
            HomeSliderData::sanitize($slides, [], false),
            $tenant->id,
        );

        $tenant->run(function () use ($sanitized) {
            HomeSlider::query()->delete();

            foreach ($sanitized as $index => $slide) {
                $slider = HomeSlider::query()->create([
                    'badge' => $slide['badge'] ?? null,
                    'title' => $slide['title'] ?? null,
                    'description' => $slide['description'] ?? null,
                    'primary_label' => $slide['primary_label'] ?? null,
                    'primary_href' => $slide['primary_href'] ?? null,
                    'secondary_label' => $slide['secondary_label'] ?? null,
                    'secondary_href' => $slide['secondary_href'] ?? null,
                    'image_url' => $slide['images'][0]['image_url'] ?? $slide['image_url'] ?? null,
                    'tone' => $slide['tone'] ?? 'welcome',
                    'sort_order' => $index + 1,
                    'is_active' => (bool) ($slide['is_active'] ?? true),
                ]);

                $this->storeImages($slider, $slide['images'] ?? []);
            }
        });
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function currentTenantSlides(array $fallbackProfile = []): array
    {
        $slides = HomeSlider::query()
            ->with('images')
            ->ordered()
            ->get()
            ->map(fn (HomeSlider $slide) => $this->serialize($slide))
            ->all();

        return HomeSliderData::sanitize($slides, $fallbackProfile);
    }

    /**
     * @param array<int, array<string, mixed>> $slides
     */
    public function replaceForCurrentTenant(array $slides): void
    {
        $tenant = tenant();
        $tenantKey = $tenant?->id ?? 'tenant';
        $sanitized = $this->resolveUploads(
            HomeSliderData::sanitize($slides, [], false),
            $tenantKey,
        );

        HomeSlider::query()->delete();

        foreach ($sanitized as $index => $slide) {
            $slider = HomeSlider::query()->create([
                'badge' => $slide['badge'] ?? null,
                'title' => $slide['title'] ?? null,
                'description' => $slide['description'] ?? null,
                'primary_label' => $slide['primary_label'] ?? null,
                'primary_href' => $slide['primary_href'] ?? null,
                'secondary_label' => $slide['secondary_label'] ?? null,
                'secondary_href' => $slide['secondary_href'] ?? null,
                'image_url' => $slide['images'][0]['image_url'] ?? $slide['image_url'] ?? null,
                'tone' => $slide['tone'] ?? 'welcome',
                'sort_order' => $index + 1,
                'is_active' => (bool) ($slide['is_active'] ?? true),
            ]);

            $this->storeImages($slider, $slide['images'] ?? []);
        }
    }

    /**
     * @return array<string, mixed>
     */
    protected function serialize(HomeSlider $slide): array
    {
        return [
            'id' => 'slide-'.$slide->id,
            'badge' => $slide->badge,
            'title' => $slide->title,
            'description' => $slide->description,
            'primary_label' => $slide->primary_label,
            'primary_href' => $slide->primary_href,
            'secondary_label' => $slide->secondary_label,
            'secondary_href' => $slide->secondary_href,
            'image_url' => $slide->images->first()?->image_url ?? $slide->image_url,
            'images' => $slide->images->map(fn (HomeSliderImage $image) => [
                'image_url' => $image->image_url,
                'alt_text' => $image->alt_text,
            ])->values()->all(),
            'tone' => $slide->tone,
            'is_active' => $slide->is_active,
        ];
    }

    /**
     * @param array<int, array<string, mixed>> $images
     */
    protected function storeImages(HomeSlider $slider, array $images): void
    {
        foreach ($images as $index => $image) {
            $slider->images()->create([
                'image_url' => $image['image_url'] ?? '',
                'alt_text' => $image['alt_text'] ?? null,
                'sort_order' => $index + 1,
            ]);
        }
    }

    /**
     * @param array<int, array<string, mixed>> $slides
     * @return array<int, array<string, mixed>>
     */
    protected function resolveUploads(array $slides, string $tenantKey): array
    {
        return collect($slides)
            ->map(function (array $slide, int $slideIndex) use ($tenantKey) {
                $images = collect($slide['images'] ?? [])
                    ->map(function (array $image, int $imageIndex) use ($tenantKey, $slideIndex) {
                        $file = $image['image_file'] ?? null;

                        if ($file instanceof UploadedFile) {
                            $extension = $file->getClientOriginalExtension() ?: $file->extension() ?: 'jpg';
                            $filename = Str::uuid()->toString().'.'.$extension;
                            $path = $file->storeAs(
                                "home-sliders/{$tenantKey}/slide-".($slideIndex + 1),
                                $filename,
                                'public',
                            );

                            $image['image_url'] = '/storage/'.$path;
                        }

                        unset($image['image_file']);

                        return $image;
                    })
                    ->filter(fn (array $image) => filled($image['image_url'] ?? null))
                    ->values()
                    ->all();

                $slide['images'] = $images;
                $slide['image_url'] = Arr::get($images, '0.image_url', $slide['image_url'] ?? null);

                return $slide;
            })
            ->values()
            ->all();
    }
}
