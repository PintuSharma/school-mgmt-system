<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Facility;
use App\Models\Tenant\FacilityImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class FacilityController extends Controller
{
    public function index(Request $request): Response
    {
        $canManage = $request->user('tenant')?->can('tenant.facilities.manage') ?? false;

        $facilities = Facility::query()
            ->with('images')
            ->orderBy('sort_order')
            ->orderBy('title')
            ->get()
            ->map(fn (Facility $facility): array => $this->facilityPayload($facility))
            ->all();

        return Inertia::render('Tenant/Facilities/Index', [
            'facilities' => $facilities,
            'stats' => [
                'total' => Facility::query()->count(),
                'featured' => Facility::query()->where('is_featured', true)->count(),
                'active' => Facility::query()->where('is_active', true)->count(),
                'categories' => Facility::query()
                    ->whereNotNull('category')
                    ->where('category', '!=', '')
                    ->distinct('category')
                    ->count('category'),
            ],
            'routes' => [
                'create' => $canManage ? route('tenant.facilities.create') : null,
            ],
            'can_manage' => $canManage,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/Facilities/Create', [
            'facility' => $this->blankFacility(),
            'submit_url' => route('tenant.facilities.store'),
            'index_url' => route('tenant.facilities.index'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        DB::transaction(function () use ($validated): void {
            $facility = Facility::create($this->normalizeFacilityPayload($validated));
            $this->syncImages($facility, $validated);
        });

        return Redirect::route('tenant.facilities.index')->with('success', 'Facility created successfully.');
    }

    public function edit(Facility $facility): Response
    {
        $facility->load('images');

        return Inertia::render('Tenant/Facilities/Edit', [
            'facility' => $this->facilityFormPayload($facility),
            'submit_url' => route('tenant.facilities.update', $facility),
            'index_url' => route('tenant.facilities.index'),
        ]);
    }

    public function update(Request $request, Facility $facility): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        DB::transaction(function () use ($facility, $validated): void {
            $facility->load('images');
            $facility->update($this->normalizeFacilityPayload($validated));
            $this->syncImages($facility, $validated);
        });

        return Redirect::route('tenant.facilities.index')->with('success', 'Facility updated successfully.');
    }

    public function destroy(Facility $facility): RedirectResponse
    {
        DB::transaction(function () use ($facility): void {
            $facility->load('images');

            foreach ($facility->images as $image) {
                $this->deleteStoredImage($image->image_url);
            }

            $facility->delete();
        });

        return Redirect::route('tenant.facilities.index')->with('success', 'Facility deleted successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    protected function facilityPayload(Facility $facility): array
    {
        $facility->loadMissing('images');
        $highlights = collect($facility->highlights ?? [])
            ->filter(fn ($value) => is_string($value) && trim($value) !== '')
            ->values()
            ->all();
        $images = $facility->images
            ->map(fn (FacilityImage $image): array => [
                'id' => $image->id,
                'image_url' => $image->image_url,
            ])
            ->values()
            ->all();

        return [
            'id' => $facility->id,
            'title' => $facility->title,
            'category' => $facility->category,
            'icon' => $facility->icon,
            'image_url' => $facility->image_url,
            'images' => $images,
            'short_description' => $facility->short_description,
            'description' => $facility->description,
            'highlights' => $highlights,
            'sort_order' => $facility->sort_order,
            'is_featured' => $facility->is_featured,
            'is_active' => $facility->is_active,
            'edit_url' => route('tenant.facilities.edit', $facility),
            'delete_url' => route('tenant.facilities.destroy', $facility),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function facilityFormPayload(Facility $facility): array
    {
        $facility->loadMissing('images');
        $existingImages = $facility->images
            ->map(fn (FacilityImage $image): array => [
                'id' => $image->id,
                'image_url' => $image->image_url,
            ])
            ->values()
            ->all();

        if ($existingImages === [] && filled($facility->image_url)) {
            $existingImages[] = [
                'id' => 0,
                'image_url' => $facility->image_url,
            ];
        }

        return [
            'title' => $facility->title,
            'category' => $facility->category ?? '',
            'icon' => $facility->icon ?? '',
            'short_description' => $facility->short_description,
            'description' => $facility->description ?? '',
            'highlights' => implode("\n", $facility->highlights ?? []),
            'sort_order' => (string) $facility->sort_order,
            'is_featured' => $facility->is_featured,
            'is_active' => $facility->is_active,
            'existing_images' => $existingImages,
            'new_images' => [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function blankFacility(): array
    {
        return [
            'title' => '',
            'category' => '',
            'icon' => 'library',
            'short_description' => '',
            'description' => '',
            'highlights' => '',
            'sort_order' => '0',
            'is_featured' => false,
            'is_active' => true,
            'existing_images' => [],
            'new_images' => [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function normalizeFacilityPayload(array $validated): array
    {
        $highlights = collect(preg_split('/\r\n|\r|\n/', (string) ($validated['highlights'] ?? '')))
            ->map(fn ($value) => trim((string) $value))
            ->filter()
            ->values()
            ->all();

        return [
            'title' => trim((string) $validated['title']),
            'category' => $this->nullableString($validated['category'] ?? null),
            'icon' => $this->nullableString($validated['icon'] ?? null),
            'short_description' => trim((string) $validated['short_description']),
            'description' => $this->nullableString($validated['description'] ?? null),
            'highlights' => $highlights === [] ? null : $highlights,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'is_active' => (bool) ($validated['is_active'] ?? false),
            'image_url' => null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:120'],
            'icon' => ['nullable', 'string', 'max:64'],
            'short_description' => ['required', 'string', 'max:280'],
            'description' => ['nullable', 'string', 'max:5000'],
            'highlights' => ['nullable', 'string', 'max:5000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_featured' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
            'existing_images' => ['nullable', 'array'],
            'existing_images.*.image_url' => ['required', 'string', 'max:2048'],
            'new_images' => ['nullable', 'array', 'max:8'],
            'new_images.*' => ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }

    protected function syncImages(Facility $facility, array $validated): void
    {
        $facility->loadMissing('images');

        $retainedImageUrls = collect($validated['existing_images'] ?? [])
            ->pluck('image_url')
            ->filter(fn ($value) => is_string($value) && trim($value) !== '')
            ->values();

        foreach ($facility->images as $image) {
            if (! $retainedImageUrls->contains($image->image_url)) {
                $this->deleteStoredImage($image->image_url);
                $image->delete();
            }
        }

        if ($facility->images->isEmpty() && filled($facility->image_url) && ! $retainedImageUrls->contains($facility->image_url)) {
            $this->deleteStoredImage((string) $facility->image_url);
        }

        $sortOrder = 1;

        foreach ($retainedImageUrls as $imageUrl) {
            $existingImage = $facility->images->firstWhere('image_url', $imageUrl);

            if ($existingImage) {
                $existingImage->update(['sort_order' => $sortOrder++]);
                continue;
            }

            $facility->images()->create([
                'image_url' => $imageUrl,
                'sort_order' => $sortOrder++,
            ]);
        }

        foreach ($validated['new_images'] ?? [] as $uploadedImage) {
            if (! $uploadedImage instanceof UploadedFile) {
                continue;
            }

            $path = $this->storeUploadedImage($uploadedImage, $facility);

            $facility->images()->create([
                'image_url' => '/storage/'.$path,
                'sort_order' => $sortOrder++,
            ]);
        }

        $facility->load('images');
        $facility->updateQuietly([
            'image_url' => $facility->images->first()?->image_url,
        ]);
    }

    protected function storeUploadedImage(UploadedFile $uploadedImage, Facility $facility): string
    {
        $tenantKey = (string) (tenant()?->id ?? 'default');
        $extension = $uploadedImage->getClientOriginalExtension() ?: $uploadedImage->extension() ?: 'jpg';
        $filename = Str::uuid()->toString().'.'.$extension;

        return $uploadedImage->storeAs(
            "facilities/{$tenantKey}/facility-{$facility->id}",
            $filename,
            'public',
        );
    }

    protected function deleteStoredImage(string $imageUrl): void
    {
        if (! str_starts_with($imageUrl, '/storage/')) {
            return;
        }

        Storage::disk('public')->delete(Str::after($imageUrl, '/storage/'));
    }

    protected function nullableString(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }
}
