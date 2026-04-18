<?php

namespace App\Support;

class SchoolThemeCatalog
{
    protected const DEFAULT_THEME = 'ocean';

    /**
     * @return array<string, array<string, string>>
     */
    public static function all(): array
    {
        $themes = [];

        foreach (glob(dirname(__DIR__, 2).'/resources/js/themes/tenant/*/theme.json') ?: [] as $manifestPath) {
            $theme = static::themeFromManifest($manifestPath);

            if ($theme === null) {
                continue;
            }

            $themes[$theme['key']] = $theme;
        }

        if ($themes === []) {
            $fallback = static::fallbackTheme();

            return [$fallback['key'] => $fallback];
        }

        $orderedThemes = [];

        foreach (static::preferredOrder() as $themeKey) {
            if (! isset($themes[$themeKey])) {
                continue;
            }

            $orderedThemes[$themeKey] = $themes[$themeKey];
            unset($themes[$themeKey]);
        }

        return $orderedThemes + $themes;
    }

    /**
     * @return array<string, string>
     */
    public static function labels(): array
    {
        $labels = [];

        foreach (static::all() as $key => $theme) {
            $labels[$key] = $theme['name'];
        }

        return $labels;
    }

    /**
     * @return array<string, string>
     */
    public static function resolve(?string $key): array
    {
        $themes = static::all();

        return $themes[$key ?? '']
            ?? $themes[static::DEFAULT_THEME]
            ?? reset($themes)
            ?: static::fallbackTheme();
    }

    /**
     * @return array<string, string>|null
     */
    protected static function themeFromManifest(string $manifestPath): ?array
    {
        $decoded = json_decode((string) file_get_contents($manifestPath), true);

        if (! is_array($decoded)) {
            return null;
        }

        $palette = $decoded['palette'] ?? null;

        if (! is_array($palette)) {
            return null;
        }

        $requiredPaletteKeys = ['primary', 'secondary', 'accent', 'surface', 'ink'];

        foreach ($requiredPaletteKeys as $paletteKey) {
            if (! is_string($palette[$paletteKey] ?? null) || $palette[$paletteKey] === '') {
                return null;
            }
        }

        $key = is_string($decoded['key'] ?? null) && $decoded['key'] !== ''
            ? $decoded['key']
            : basename(dirname($manifestPath));
        $name = is_string($decoded['name'] ?? null) && $decoded['name'] !== ''
            ? $decoded['name']
            : ucfirst($key);
        $description = is_string($decoded['description'] ?? null)
            ? $decoded['description']
            : '';

        return [
            'key' => $key,
            'name' => $name,
            'description' => $description,
            'primary' => $palette['primary'],
            'secondary' => $palette['secondary'],
            'accent' => $palette['accent'],
            'surface' => $palette['surface'],
            'ink' => $palette['ink'],
        ];
    }

    /**
     * @return array<string, string>
     */
    protected static function fallbackTheme(): array
    {
        return [
            'key' => static::DEFAULT_THEME,
            'name' => 'Campus Classic',
            'description' => 'Fallback tenant website theme.',
            'primary' => '#0f766e',
            'secondary' => '#f59e0b',
            'accent' => '#fef3c7',
            'surface' => '#ecfeff',
            'ink' => '#102a43',
        ];
    }

    /**
     * @return array<int, string>
     */
    protected static function preferredOrder(): array
    {
        return [
            'ocean',
            'sunrise',
            'forest',
            'royal',
            'lavender',
            'rose',
        ];
    }
}
