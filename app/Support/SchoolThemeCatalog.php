<?php

namespace App\Support;

use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use Illuminate\Validation\ValidationException;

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
            $labels[$key] = sprintf(
                '%s (%s)',
                $theme['name'],
                ucfirst($theme['access'] ?? 'free'),
            );
        }

        return $labels;
    }

    /**
     * @return array<int, string>
     */
    public static function keys(): array
    {
        return array_keys(static::all());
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

    public static function requiresPaidPlan(?string $key): bool
    {
        return (static::resolve($key)['access'] ?? 'free') === 'paid';
    }

    public static function themeAccessibleForPlan(?string $key, ?Plan $plan): bool
    {
        if (! static::requiresPaidPlan($key)) {
            return true;
        }

        return static::planHasPaidThemeAccess($plan);
    }

    public static function tenantHasPaidPlan(Tenant $tenant): bool
    {
        $subscription = Subscription::query()
            ->with('plan')
            ->where('tenant_id', $tenant->id)
            ->where(function ($query) {
                $query->where('status', 'active')
                    ->orWhere('is_active', true);
            })
            ->latest('starts_at')
            ->first();

        if ($subscription?->plan instanceof Plan) {
            return static::planHasPaidThemeAccess($subscription->plan);
        }

        $planSlug = is_string($tenant->plan ?? null) ? $tenant->plan : null;

        if (! $planSlug) {
            return false;
        }

        $plan = Plan::query()->where('slug', $planSlug)->first();

        return static::planHasPaidThemeAccess($plan);
    }

    public static function themeAccessibleForTenant(?string $key, Tenant $tenant): bool
    {
        if (! static::requiresPaidPlan($key)) {
            return true;
        }

        return static::tenantHasPaidPlan($tenant);
    }

    public static function ensureThemeAccessibleForPlan(?string $key, ?Plan $plan, string $field = 'theme_key'): void
    {
        if (static::themeAccessibleForPlan($key, $plan)) {
            return;
        }

        throw ValidationException::withMessages([
            $field => 'This theme requires a paid plan.',
        ]);
    }

    public static function ensureThemeAccessibleForTenant(?string $key, Tenant $tenant, string $field = 'theme_key'): void
    {
        if (static::themeAccessibleForTenant($key, $tenant)) {
            return;
        }

        throw ValidationException::withMessages([
            $field => 'This theme requires an active paid plan.',
        ]);
    }

    public static function planHasPaidThemeAccess(?Plan $plan): bool
    {
        return $plan !== null && (float) $plan->price > 0;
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
        $access = in_array($decoded['access'] ?? 'free', ['free', 'paid'], true)
            ? $decoded['access']
            : 'free';

        return [
            'key' => $key,
            'name' => $name,
            'description' => $description,
            'access' => $access,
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
            'access' => 'free',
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
