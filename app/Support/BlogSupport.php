<?php

namespace App\Support;

use Illuminate\Validation\Rule;
use Illuminate\Support\Str;

class BlogSupport
{
    public static function resolveImageUrl(?string $path): ?string
    {
        if (! is_string($path)) {
            return null;
        }

        $trimmed = trim($path);
        if ($trimmed === '') {
            return null;
        }

        $legacySeederFallbacks = [
            'seeders/blogs/weekly-planning.jpg' => '/images/central-home/campus-leadership.jpg',
            'seeders/blogs/exhibition-day.jpg' => '/images/central-home/campus-smart-class.jpg',
            'seeders/blogs/admissions-faq.jpg' => '/images/central-home/story-desk.jpg',
        ];

        $normalized = ltrim($trimmed, '/');
        if (isset($legacySeederFallbacks[$normalized])) {
            return $legacySeederFallbacks[$normalized];
        }

        if (Str::startsWith($trimmed, ['http://', 'https://', 'data:', '/'])) {
            return $trimmed;
        }

        if (file_exists(public_path($normalized))) {
            return '/'.$normalized;
        }

        return '/storage/'.ltrim(Str::after($normalized, 'storage/'), '/');
    }

    /**
     * @return array<string, mixed>
     */
    public static function categoryRules(string $table, ?int $ignoreId = null): array
    {
        $nameRule = Rule::unique($table, 'name');
        $nameEnRule = Rule::unique($table, 'name_en');
        $slugRule = Rule::unique($table, 'slug');

        if ($ignoreId !== null) {
            $nameRule = $nameRule->ignore($ignoreId);
            $nameEnRule = $nameEnRule->ignore($ignoreId);
            $slugRule = $slugRule->ignore($ignoreId);
        }

        return [
            'name_en' => ['required', 'string', 'max:255', $nameEnRule],
            'name_hi' => ['nullable', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', $slugRule],
            'description_en' => ['nullable', 'string', 'max:1000'],
            'description_hi' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function tagRules(string $table, ?int $ignoreId = null): array
    {
        $nameRule = Rule::unique($table, 'name');
        $nameEnRule = Rule::unique($table, 'name_en');
        $slugRule = Rule::unique($table, 'slug');

        if ($ignoreId !== null) {
            $nameRule = $nameRule->ignore($ignoreId);
            $nameEnRule = $nameEnRule->ignore($ignoreId);
            $slugRule = $slugRule->ignore($ignoreId);
        }

        return [
            'name_en' => ['required', 'string', 'max:255', $nameEnRule],
            'name_hi' => ['nullable', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', $slugRule],
            'description_en' => ['nullable', 'string', 'max:1000'],
            'description_hi' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function postRules(string $postTable, string $categoryTable, string $tagTable, ?int $ignoreId = null): array
    {
        $slugRule = Rule::unique($postTable, 'slug');

        if ($ignoreId !== null) {
            $slugRule = $slugRule->ignore($ignoreId);
        }

        return [
            'title_en' => ['required', 'string', 'max:255'],
            'title_hi' => ['nullable', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', $slugRule],
            'category_id' => ['nullable', 'integer', Rule::exists($categoryTable, 'id')],
            'tag_ids' => ['nullable', 'array'],
            'tag_ids.*' => ['integer', Rule::exists($tagTable, 'id')],
            'excerpt_en' => ['nullable', 'string', 'max:1000'],
            'excerpt_hi' => ['nullable', 'string', 'max:1000'],
            'content_en' => ['required', 'string'],
            'content_hi' => ['nullable', 'string'],
            'featured_image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'featured_image_path' => ['nullable', 'string', 'max:500'],
            'images' => ['nullable', 'array', 'max:20'],
            'images.*' => ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'existing_images' => ['nullable', 'array'],
            'existing_images.*' => ['string', 'max:500'],
            'featured_image_alt_en' => ['nullable', 'string', 'max:255'],
            'featured_image_alt_hi' => ['nullable', 'string', 'max:255'],
            'meta_title_en' => ['nullable', 'string', 'max:255'],
            'meta_title_hi' => ['nullable', 'string', 'max:255'],
            'meta_description_en' => ['nullable', 'string', 'max:500'],
            'meta_description_hi' => ['nullable', 'string', 'max:500'],
            'canonical_url' => ['nullable', 'url', 'max:500'],
            'status' => ['required', Rule::in(['draft', 'review', 'published', 'archived'])],
            'visibility' => ['required', Rule::in(['public', 'private'])],
            'is_featured' => ['sometimes', 'boolean'],
            'allow_comments' => ['sometimes', 'boolean'],
            'published_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @param array<string, mixed> $validated
     * @return array<string, mixed>
     */
    public static function prepareCategoryPayload(array $validated): array
    {
        return [
            'name' => trim((string) $validated['name_en']),
            'name_en' => trim((string) $validated['name_en']),
            'name_hi' => static::nullableTrim($validated['name_hi'] ?? null),
            'slug' => static::uniqueSlugCandidate((string) ($validated['slug'] ?? ''), (string) $validated['name_en']),
            'description' => static::nullableTrim($validated['description_en'] ?? null),
            'description_en' => static::nullableTrim($validated['description_en'] ?? null),
            'description_hi' => static::nullableTrim($validated['description_hi'] ?? null),
            'is_active' => (bool) ($validated['is_active'] ?? false),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ];
    }

    /**
     * @param array<string, mixed> $validated
     * @return array<string, mixed>
     */
    public static function prepareTagPayload(array $validated): array
    {
        return [
            'name' => trim((string) $validated['name_en']),
            'name_en' => trim((string) $validated['name_en']),
            'name_hi' => static::nullableTrim($validated['name_hi'] ?? null),
            'slug' => static::uniqueSlugCandidate((string) ($validated['slug'] ?? ''), (string) $validated['name_en']),
            'description' => static::nullableTrim($validated['description_en'] ?? null),
            'description_en' => static::nullableTrim($validated['description_en'] ?? null),
            'description_hi' => static::nullableTrim($validated['description_hi'] ?? null),
        ];
    }

    /**
     * @param array<string, mixed> $validated
     * @param int $authorId
     * @return array<string, mixed>
     */
    public static function preparePostPayload(array $validated, int $authorId): array
    {
        $contentEn = trim((string) $validated['content_en']);
        $contentHi = static::nullableTrim($validated['content_hi'] ?? null);
        $plainText = trim(strip_tags($contentEn));
        $status = (string) $validated['status'];
        $publishedAt = $validated['published_at'] ?? null;

        if ($status === 'published' && blank($publishedAt)) {
            $publishedAt = now();
        }

        return [
            'category_id' => $validated['category_id'] ?? null,
            'author_id' => $authorId,
            'title' => trim((string) $validated['title_en']),
            'title_en' => trim((string) $validated['title_en']),
            'title_hi' => static::nullableTrim($validated['title_hi'] ?? null),
            'slug' => static::uniqueSlugCandidate((string) ($validated['slug'] ?? ''), (string) $validated['title_en']),
            'excerpt' => filled($validated['excerpt_en'] ?? null)
                ? trim((string) $validated['excerpt_en'])
                : Str::limit($plainText, 220),
            'excerpt_en' => filled($validated['excerpt_en'] ?? null)
                ? trim((string) $validated['excerpt_en'])
                : Str::limit($plainText, 220),
            'excerpt_hi' => static::nullableTrim($validated['excerpt_hi'] ?? null),
            'content' => $contentEn,
            'content_en' => $contentEn,
            'content_hi' => $contentHi,
            'featured_image_path' => $validated['featured_image_path'] ?? null,
            'gallery_images' => array_values(array_filter((array) ($validated['gallery_images'] ?? []))),
            'featured_image_alt' => static::nullableTrim($validated['featured_image_alt_en'] ?? null),
            'featured_image_alt_en' => static::nullableTrim($validated['featured_image_alt_en'] ?? null),
            'featured_image_alt_hi' => static::nullableTrim($validated['featured_image_alt_hi'] ?? null),
            'meta_title' => filled($validated['meta_title_en'] ?? null)
                ? trim((string) $validated['meta_title_en'])
                : trim((string) $validated['title_en']),
            'meta_title_en' => filled($validated['meta_title_en'] ?? null)
                ? trim((string) $validated['meta_title_en'])
                : trim((string) $validated['title_en']),
            'meta_title_hi' => static::nullableTrim($validated['meta_title_hi'] ?? null),
            'meta_description' => filled($validated['meta_description_en'] ?? null)
                ? trim((string) $validated['meta_description_en'])
                : Str::limit($plainText, 160),
            'meta_description_en' => filled($validated['meta_description_en'] ?? null)
                ? trim((string) $validated['meta_description_en'])
                : Str::limit($plainText, 160),
            'meta_description_hi' => static::nullableTrim($validated['meta_description_hi'] ?? null),
            'canonical_url' => $validated['canonical_url'] ?? null,
            'status' => $status,
            'visibility' => (string) $validated['visibility'],
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'allow_comments' => (bool) ($validated['allow_comments'] ?? false),
            'published_at' => $publishedAt,
            'reading_time_minutes' => max(1, (int) ceil(str_word_count($plainText) / 200)),
        ];
    }

    /**
     * @param mixed $tagIds
     * @return array<int, int>
     */
    public static function normalizeTagIds(mixed $tagIds): array
    {
        return collect($tagIds ?? [])
            ->filter(fn (mixed $id) => filled($id))
            ->map(fn (mixed $id) => (int) $id)
            ->unique()
            ->values()
            ->all();
    }

    protected static function uniqueSlugCandidate(string $providedSlug, string $fallback): string
    {
        return Str::slug(filled($providedSlug) ? $providedSlug : $fallback);
    }

    protected static function nullableTrim(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }
}
