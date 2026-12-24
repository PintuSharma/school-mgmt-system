<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Facility;
use App\Models\Tenant\FacilityImage;
use App\Support\YajraDataTableResponder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Yajra\DataTables\Facades\DataTables;

class FacilityController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $canManage = $request->user('tenant')?->can('tenant.facilities.manage') ?? false;
        $baseQuery = Facility::query()->with('images');

        if ($request->has('draw')) {
            return YajraDataTableResponder::make(
                DataTables::eloquent($baseQuery),
                fn (Facility $facility): array => $this->facilityPayload($facility),
            );
        }

        $facilities = (clone $baseQuery)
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
        $images = $facility->images
            ->map(fn (FacilityImage $image): array => [
                'id' => $image->id,
                'image_url' => $image->image_url,
            ])
            ->values()
            ->all();

        return [
            'id' => $facility->id,
            'title' => $facility->title_en ?? $facility->title,
            'title_en' => $facility->title_en ?? $facility->title,
            'title_hi' => $facility->title_hi,
            'category' => $facility->category_en ?? $facility->category,
            'category_en' => $facility->category_en ?? $facility->category,
            'category_hi' => $facility->category_hi,
            'icon' => $facility->icon,
            'image_url' => $facility->image_url,
            'images' => $images,
            'short_description' => $facility->short_description_en ?? $facility->short_description,
            'short_description_en' => $facility->short_description_en ?? $facility->short_description,
            'short_description_hi' => $facility->short_description_hi,
            'description' => $facility->description_en ?? $facility->description,
            'description_en' => $facility->description_en ?? $facility->description,
            'description_hi' => $facility->description_hi,
            'highlights' => collect($facility->highlights_en ?? $facility->highlights ?? [])
                ->filter(fn ($value) => is_string($value) && trim($value) !== '')
                ->values()
                ->all(),
            'highlights_en' => collect($facility->highlights_en ?? $facility->highlights ?? [])
                ->filter(fn ($value) => is_string($value) && trim($value) !== '')
                ->values()
                ->all(),
            'highlights_hi' => collect($facility->highlights_hi ?? [])
                ->filter(fn ($value) => is_string($value) && trim($value) !== '')
                ->values()
                ->all(),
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
            'title_en' => $facility->title_en ?? $facility->title,
            'title_hi' => $facility->title_hi ?? '',
            'category_en' => $facility->category_en ?? $facility->category ?? '',
            'category_hi' => $facility->category_hi ?? '',
            'icon' => $facility->icon ?? '',
            'short_description_en' => $facility->short_description_en ?? $facility->short_description,
            'short_description_hi' => $facility->short_description_hi ?? '',
            'description_en' => $facility->description_en ?? $facility->description ?? '',
            'description_hi' => $facility->description_hi ?? '',
            'highlights_en' => implode("\n", $facility->highlights_en ?? $facility->highlights ?? []),
            'highlights_hi' => implode("\n", $facility->highlights_hi ?? []),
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
            'title_en' => '',
            'title_hi' => '',
            'category_en' => '',
            'category_hi' => '',
            'icon' => 'library',
            'short_description_en' => '',
            'short_description_hi' => '',
            'description_en' => '',
            'description_hi' => '',
            'highlights_en' => '',
            'highlights_hi' => '',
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
        $highlightsEn = collect(preg_split('/\r\n|\r|\n/', (string) ($validated['highlights_en'] ?? '')))
            ->map(fn ($value) => trim((string) $value))
            ->filter()
            ->values()
            ->all();

        $highlightsHi = collect(preg_split('/\r\n|\r|\n/', (string) ($validated['highlights_hi'] ?? '')))
            ->map(fn ($value) => trim((string) $value))
            ->filter()
            ->values()
            ->all();

        return [
            'title' => trim((string) $validated['title_en']),
            'title_en' => trim((string) $validated['title_en']),
            'title_hi' => $this->nullableString($validated['title_hi'] ?? null),
            'category' => $this->nullableString($validated['category_en'] ?? null),
            'category_en' => $this->nullableString($validated['category_en'] ?? null),
            'category_hi' => $this->nullableString($validated['category_hi'] ?? null),
            'icon' => $this->nullableString($validated['icon'] ?? null),
            'short_description' => trim((string) $validated['short_description_en']),
            'short_description_en' => trim((string) $validated['short_description_en']),
            'short_description_hi' => $this->nullableString($validated['short_description_hi'] ?? null),
            'description' => $this->nullableString($validated['description_en'] ?? null),
            'description_en' => $this->nullableString($validated['description_en'] ?? null),
            'description_hi' => $this->nullableString($validated['description_hi'] ?? null),
            'highlights' => $highlightsEn === [] ? null : $highlightsEn,
            'highlights_en' => $highlightsEn === [] ? null : $highlightsEn,
            'highlights_hi' => $highlightsHi === [] ? null : $highlightsHi,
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
            'title_en' => ['required', 'string', 'max:255'],
            'title_hi' => ['nullable', 'string', 'max:255'],
            'category_en' => ['nullable', 'string', 'max:120'],
            'category_hi' => ['nullable', 'string', 'max:120'],
            'icon' => ['nullable', 'string', 'max:64'],
            'short_description_en' => ['required', 'string', 'max:280'],
            'short_description_hi' => ['nullable', 'string', 'max:280'],
            'description_en' => ['nullable', 'string', 'max:5000'],
            'description_hi' => ['nullable', 'string', 'max:5000'],
            'highlights_en' => ['nullable', 'string', 'max:5000'],
            'highlights_hi' => ['nullable', 'string', 'max:5000'],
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
