<?php

namespace App\Support;

use Illuminate\Validation\Rule;
use Illuminate\Support\Str;

class BlogSupport
{
    /**
     * @return array<string, mixed>
     */
    public static function categoryRules(string $table, ?int $ignoreId = null): array
    {
        $nameRule = Rule::unique($table, 'name');
        $slugRule = Rule::unique($table, 'slug');

        if ($ignoreId !== null) {
            $nameRule = $nameRule->ignore($ignoreId);
            $slugRule = $slugRule->ignore($ignoreId);
        }

        return [
            'name' => ['required', 'string', 'max:255', $nameRule],
            'slug' => ['nullable', 'string', 'max:255', $slugRule],
            'description' => ['nullable', 'string', 'max:1000'],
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
        $slugRule = Rule::unique($table, 'slug');

        if ($ignoreId !== null) {
            $nameRule = $nameRule->ignore($ignoreId);
            $slugRule = $slugRule->ignore($ignoreId);
        }

        return [
            'name' => ['required', 'string', 'max:255', $nameRule],
            'slug' => ['nullable', 'string', 'max:255', $slugRule],
            'description' => ['nullable', 'string', 'max:1000'],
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
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', $slugRule],
            'category_id' => ['nullable', 'integer', Rule::exists($categoryTable, 'id')],
            'tag_ids' => ['nullable', 'array'],
            'tag_ids.*' => ['integer', Rule::exists($tagTable, 'id')],
            'excerpt' => ['nullable', 'string', 'max:1000'],
            'content' => ['required', 'string'],
            'featured_image_path' => ['nullable', 'string', 'max:500'],
            'featured_image_alt' => ['nullable', 'string', 'max:255'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:500'],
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
            'name' => trim((string) $validated['name']),
            'slug' => static::uniqueSlugCandidate((string) ($validated['slug'] ?? ''), (string) $validated['name']),
            'description' => $validated['description'] ?? null,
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
            'name' => trim((string) $validated['name']),
            'slug' => static::uniqueSlugCandidate((string) ($validated['slug'] ?? ''), (string) $validated['name']),
            'description' => $validated['description'] ?? null,
        ];
    }

    /**
     * @param array<string, mixed> $validated
     * @param int $authorId
     * @return array<string, mixed>
     */
    public static function preparePostPayload(array $validated, int $authorId): array
    {
        $content = trim((string) $validated['content']);
        $plainText = trim(strip_tags($content));
        $status = (string) $validated['status'];
        $publishedAt = $validated['published_at'] ?? null;

        if ($status === 'published' && blank($publishedAt)) {
            $publishedAt = now();
        }

        return [
            'category_id' => $validated['category_id'] ?? null,
            'author_id' => $authorId,
            'title' => trim((string) $validated['title']),
            'slug' => static::uniqueSlugCandidate((string) ($validated['slug'] ?? ''), (string) $validated['title']),
            'excerpt' => filled($validated['excerpt'] ?? null)
                ? trim((string) $validated['excerpt'])
                : Str::limit($plainText, 220),
            'content' => $content,
            'featured_image_path' => $validated['featured_image_path'] ?? null,
            'featured_image_alt' => $validated['featured_image_alt'] ?? null,
            'meta_title' => filled($validated['meta_title'] ?? null)
                ? trim((string) $validated['meta_title'])
                : trim((string) $validated['title']),
            'meta_description' => filled($validated['meta_description'] ?? null)
                ? trim((string) $validated['meta_description'])
                : Str::limit($plainText, 160),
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
}
