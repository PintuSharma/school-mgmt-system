<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\GalleryEvent;
use App\Models\Tenant\GalleryEventMedia;
use App\Support\YajraDataTableResponder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Yajra\DataTables\Facades\DataTables;

class GalleryController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $canManage = $request->user('tenant')?->can('tenant.gallery.manage') ?? false;
        $baseQuery = GalleryEvent::query()
            ->with('media')
            ->withCount([
                'media',
                'likes',
                'comments as comments_count' => fn ($query) => $query->approved(),
            ]);

        if ($request->has('draw')) {
            return YajraDataTableResponder::make(
                DataTables::eloquent($baseQuery),
                fn (GalleryEvent $event): array => $this->eventPayload($event),
            );
        }

        $events = (clone $baseQuery)
            ->orderByDesc('event_date')
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get()
            ->map(fn (GalleryEvent $event): array => $this->eventPayload($event))
            ->all();

        return Inertia::render('Tenant/Gallery/Index', [
            'events' => $events,
            'stats' => [
                'total' => GalleryEvent::query()->count(),
                'published' => GalleryEvent::query()->where('is_published', true)->count(),
                'recent' => GalleryEvent::query()
                    ->whereDate('event_date', '>=', now()->subDays(30)->toDateString())
                    ->count(),
                'featured' => GalleryEvent::query()->where('is_featured', true)->count(),
            ],
            'routes' => [
                'create' => $canManage ? route('tenant.gallery.create') : null,
                'public_index' => route('tenant.website.gallery'),
            ],
            'can_manage' => $canManage,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/Gallery/Create', [
            'event' => $this->blankEvent(),
            'submit_url' => route('tenant.gallery.store'),
            'index_url' => route('tenant.gallery.index'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        DB::transaction(function () use ($validated): void {
            $event = GalleryEvent::create($this->normalizeEventPayload($validated));
            $this->syncMedia($event, $validated);
        });

        return Redirect::route('tenant.gallery.index')->with('success', 'Gallery event created successfully.');
    }

    public function edit(GalleryEvent $galleryEvent): Response
    {
        $galleryEvent->load('media');

        return Inertia::render('Tenant/Gallery/Edit', [
            'event' => $this->eventFormPayload($galleryEvent),
            'submit_url' => route('tenant.gallery.update', $galleryEvent),
            'index_url' => route('tenant.gallery.index'),
        ]);
    }

    public function update(Request $request, GalleryEvent $galleryEvent): RedirectResponse
    {
        $validated = $request->validate($this->rules($galleryEvent->id));

        DB::transaction(function () use ($galleryEvent, $validated): void {
            $galleryEvent->load('media');
            $galleryEvent->update($this->normalizeEventPayload($validated, $galleryEvent->id));
            $this->syncMedia($galleryEvent, $validated);
        });

        return Redirect::route('tenant.gallery.index')->with('success', 'Gallery event updated successfully.');
    }

    public function destroy(GalleryEvent $galleryEvent): RedirectResponse
    {
        DB::transaction(function () use ($galleryEvent): void {
            $galleryEvent->load('media');

            foreach ($galleryEvent->media as $media) {
                $this->deleteStoredFile($media->file_url);
            }

            $galleryEvent->delete();
        });

        return Redirect::route('tenant.gallery.index')->with('success', 'Gallery event deleted successfully.');
    }

    protected function eventPayload(GalleryEvent $event): array
    {
        $event->loadMissing('media');

        $imagesCount = $event->media->where('media_type', 'image')->count();
        $videosCount = $event->media->where('media_type', 'video')->count();

        return [
            'id' => $event->id,
            'title' => $event->title,
            'slug' => $event->slug,
            'excerpt' => $event->excerpt,
            'description' => $event->description,
            'event_date' => $event->event_date?->format('d M Y'),
            'location' => $event->location,
            'cover_image_url' => $event->cover_image_url,
            'views_count' => $event->views_count,
            'shares_count' => $event->shares_count,
            'likes_count' => $event->likes_count ?? 0,
            'comments_count' => $event->comments_count ?? 0,
            'media_count' => $event->media_count ?? $event->media->count(),
            'images_count' => $imagesCount,
            'videos_count' => $videosCount,
            'is_featured' => $event->is_featured,
            'is_published' => $event->is_published,
            'allow_comments' => $event->allow_comments,
            'allow_likes' => $event->allow_likes,
            'allow_sharing' => $event->allow_sharing,
            'edit_url' => route('tenant.gallery.edit', $event),
            'delete_url' => route('tenant.gallery.destroy', $event),
            'public_url' => route('tenant.website.gallery.show', $event),
        ];
    }

    protected function eventFormPayload(GalleryEvent $event): array
    {
        $event->loadMissing('media');

        return [
            'title' => $event->title,
            'slug' => $event->slug,
            'excerpt' => $event->excerpt ?? '',
            'description' => $event->description,
            'event_date' => $event->event_date?->format('Y-m-d') ?? '',
            'location' => $event->location ?? '',
            'sort_order' => (string) $event->sort_order,
            'is_featured' => $event->is_featured,
            'is_published' => $event->is_published,
            'allow_comments' => $event->allow_comments,
            'allow_likes' => $event->allow_likes,
            'allow_sharing' => $event->allow_sharing,
            'existing_media' => $event->media->map(fn (GalleryEventMedia $media): array => [
                'id' => $media->id,
                'media_type' => $media->media_type,
                'file_url' => $media->file_url,
            ])->values()->all(),
            'new_media' => [],
        ];
    }

    protected function blankEvent(): array
    {
        return [
            'title' => '',
            'slug' => '',
            'excerpt' => '',
            'description' => '',
            'event_date' => '',
            'location' => '',
            'sort_order' => '0',
            'is_featured' => false,
            'is_published' => true,
            'allow_comments' => true,
            'allow_likes' => true,
            'allow_sharing' => true,
            'existing_media' => [],
            'new_media' => [],
        ];
    }

    protected function normalizeEventPayload(array $validated, ?int $eventId = null): array
    {
        $title = trim((string) $validated['title']);
        $baseSlug = trim((string) ($validated['slug'] ?? '')) !== ''
            ? Str::slug((string) $validated['slug'])
            : Str::slug($title);

        return [
            'title' => $title,
            'slug' => $this->uniqueSlug($baseSlug, $eventId),
            'excerpt' => $this->nullableString($validated['excerpt'] ?? null),
            'description' => trim((string) $validated['description']),
            'event_date' => $this->nullableString($validated['event_date'] ?? null),
            'location' => $this->nullableString($validated['location'] ?? null),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'is_published' => (bool) ($validated['is_published'] ?? false),
            'allow_comments' => (bool) ($validated['allow_comments'] ?? false),
            'allow_likes' => (bool) ($validated['allow_likes'] ?? false),
            'allow_sharing' => (bool) ($validated['allow_sharing'] ?? false),
        ];
    }

    protected function rules(?int $eventId = null): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'excerpt' => ['nullable', 'string', 'max:280'],
            'description' => ['required', 'string', 'max:5000'],
            'event_date' => ['nullable', 'date'],
            'location' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_featured' => ['nullable', 'boolean'],
            'is_published' => ['nullable', 'boolean'],
            'allow_comments' => ['nullable', 'boolean'],
            'allow_likes' => ['nullable', 'boolean'],
            'allow_sharing' => ['nullable', 'boolean'],
            'existing_media' => ['nullable', 'array'],
            'existing_media.*.media_type' => ['required', 'in:image,video'],
            'existing_media.*.file_url' => ['required', 'string', 'max:2048'],
            'new_media' => ['nullable', 'array', 'max:12'],
            'new_media.*' => ['file', 'mimetypes:image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime', 'max:25600'],
        ];
    }

    protected function syncMedia(GalleryEvent $event, array $validated): void
    {
        $event->loadMissing('media');

        $retainedMedia = collect($validated['existing_media'] ?? [])
            ->filter(fn ($media) => is_array($media) && filled($media['file_url'] ?? null))
            ->values();

        foreach ($event->media as $media) {
            if (! $retainedMedia->pluck('file_url')->contains($media->file_url)) {
                $this->deleteStoredFile($media->file_url);
                $media->delete();
            }
        }

        $sortOrder = 1;

        foreach ($retainedMedia as $retainedItem) {
            $existingMedia = $event->media->firstWhere('file_url', $retainedItem['file_url']);

            if ($existingMedia) {
                $existingMedia->update([
                    'sort_order' => $sortOrder++,
                ]);
            }
        }

        foreach ($validated['new_media'] ?? [] as $uploadedFile) {
            if (! $uploadedFile instanceof UploadedFile) {
                continue;
            }

            $mediaType = str_starts_with((string) $uploadedFile->getMimeType(), 'video/') ? 'video' : 'image';
            $path = $this->storeUploadedMedia($uploadedFile, $event, $mediaType);

            $event->media()->create([
                'media_type' => $mediaType,
                'file_url' => '/storage/'.$path,
                'sort_order' => $sortOrder++,
            ]);
        }

        $event->load('media');

        $event->updateQuietly([
            'cover_image_url' => $event->media->firstWhere('media_type', 'image')?->file_url
                ?? $event->media->first()?->file_url,
        ]);
    }

    protected function storeUploadedMedia(UploadedFile $uploadedFile, GalleryEvent $event, string $mediaType): string
    {
        $tenantKey = (string) (tenant()?->id ?? 'default');
        $extension = $uploadedFile->getClientOriginalExtension() ?: $uploadedFile->extension() ?: ($mediaType === 'video' ? 'mp4' : 'jpg');
        $filename = Str::uuid()->toString().'.'.$extension;

        return $uploadedFile->storeAs(
            "gallery/{$tenantKey}/event-{$event->id}/{$mediaType}s",
            $filename,
            'public',
        );
    }

    protected function deleteStoredFile(string $fileUrl): void
    {
        if (! str_starts_with($fileUrl, '/storage/')) {
            return;
        }

        Storage::disk('public')->delete(Str::after($fileUrl, '/storage/'));
    }

    protected function uniqueSlug(string $slug, ?int $eventId = null): string
    {
        $baseSlug = $slug !== '' ? $slug : 'gallery-event';
        $candidate = $baseSlug;
        $suffix = 2;

        while (
            GalleryEvent::query()
                ->when($eventId, fn ($query) => $query->whereKeyNot($eventId))
                ->where('slug', $candidate)
                ->exists()
        ) {
            $candidate = $baseSlug.'-'.$suffix;
            $suffix++;
        }

        return $candidate;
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
