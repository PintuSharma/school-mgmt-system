<?php

namespace App\Support;

use App\Models\Central\Plan;
use App\Models\Central\PaymentTransaction;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use Illuminate\Validation\ValidationException;

class SchoolThemeCatalog
{
    protected const DEFAULT_THEME = 'ocean';
    protected const UNLOCK_MODE_FREE = 'free';
    protected const UNLOCK_MODE_PLAN = 'plan';
    protected const UNLOCK_MODE_PRODUCT = 'product';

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
        return static::unlockMode($key) === static::UNLOCK_MODE_PLAN;
    }

    public static function requiresSeparatePurchase(?string $key): bool
    {
        return static::unlockMode($key) === static::UNLOCK_MODE_PRODUCT;
    }

    public static function paymentProductCode(?string $key): ?string
    {
        $productCode = static::resolve($key)['payment_product_code'] ?? null;

        return is_string($productCode) && $productCode !== ''
            ? $productCode
            : null;
    }

    public static function themeAccessibleForPlan(?string $key, ?Plan $plan): bool
    {
        return match (static::unlockMode($key)) {
            static::UNLOCK_MODE_FREE => true,
            static::UNLOCK_MODE_PLAN => static::planHasPaidThemeAccess($plan),
            static::UNLOCK_MODE_PRODUCT => false,
            default => true,
        };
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
        return match (static::unlockMode($key)) {
            static::UNLOCK_MODE_FREE => true,
            static::UNLOCK_MODE_PLAN => static::tenantHasPaidPlan($tenant),
            static::UNLOCK_MODE_PRODUCT => static::tenantHasPurchasedTheme($tenant, $key),
            default => true,
        };
    }

    public static function themeAssignableToTenant(?string $key, Tenant $tenant, ?Plan $plan): bool
    {
        return static::themeAccessibleForTenant($key, $tenant)
            || static::themeAccessibleForPlan($key, $plan);
    }

    public static function ensureThemeAccessibleForPlan(?string $key, ?Plan $plan, string $field = 'theme_key'): void
    {
        if (static::themeAccessibleForPlan($key, $plan)) {
            return;
        }

        throw ValidationException::withMessages([
            $field => static::planAccessErrorMessage($key),
        ]);
    }

    public static function ensureThemeAccessibleForTenant(?string $key, Tenant $tenant, string $field = 'theme_key'): void
    {
        if (static::themeAccessibleForTenant($key, $tenant)) {
            return;
        }

        throw ValidationException::withMessages([
            $field => static::tenantAccessErrorMessage($key),
        ]);
    }

    public static function ensureThemeAssignableToTenant(?string $key, Tenant $tenant, ?Plan $plan, string $field = 'theme_key'): void
    {
        if (static::themeAssignableToTenant($key, $tenant, $plan)) {
            return;
        }

        throw ValidationException::withMessages([
            $field => static::tenantAccessErrorMessage($key),
        ]);
    }

    public static function planHasPaidThemeAccess(?Plan $plan): bool
    {
        return $plan !== null && (float) $plan->price > 0;
    }

    /**
     * @return array<string, mixed>|null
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
        $unlockMode = static::normalizeUnlockMode(
            $decoded['unlock_mode'] ?? null,
            $access,
        );
        $paymentProductCode = is_string($decoded['payment_product_code'] ?? null)
            ? trim((string) $decoded['payment_product_code'])
            : '';

        return [
            'key' => $key,
            'name' => $name,
            'description' => $description,
            'access' => $access,
            'unlock_mode' => $unlockMode,
            'payment_product_code' => $unlockMode === static::UNLOCK_MODE_PRODUCT && $paymentProductCode !== ''
                ? $paymentProductCode
                : null,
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
            'unlock_mode' => static::UNLOCK_MODE_FREE,
            'payment_product_code' => null,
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
            'samsun-dark',
            'crest',
            'colourtrend',
            'shala-darpan',
            'sunrise',
            'aura',
            'nova',
            'halo',
            'forest',
            'royal',
            'prism',
            'lavender',
            'edura',
            'rose',
        ];
    }

    protected static function unlockMode(?string $key): string
    {
        return static::normalizeUnlockMode(
            static::resolve($key)['unlock_mode'] ?? null,
            static::resolve($key)['access'] ?? 'free',
        );
    }

    protected static function normalizeUnlockMode(mixed $unlockMode, string $access): string
    {
        if (in_array($unlockMode, [
            static::UNLOCK_MODE_FREE,
            static::UNLOCK_MODE_PLAN,
            static::UNLOCK_MODE_PRODUCT,
        ], true)) {
            return $unlockMode;
        }

        return $access === 'paid'
            ? static::UNLOCK_MODE_PLAN
            : static::UNLOCK_MODE_FREE;
    }

    protected static function tenantHasPurchasedTheme(Tenant $tenant, ?string $key): bool
    {
        $productCode = static::paymentProductCode($key);

        if ($productCode === null) {
            return false;
        }

        return PaymentTransaction::query()
            ->where('tenant_id', $tenant->id)
            ->where('purpose_type', PaymentTransaction::PURPOSE_TENANT_PRODUCT)
            ->where('purpose_reference', $productCode)
            ->where('status', 'paid')
            ->exists();
    }

    protected static function planAccessErrorMessage(?string $key): string
    {
        return static::requiresSeparatePurchase($key)
            ? 'This theme requires separate payment and cannot be assigned through a plan.'
            : 'This theme requires a paid plan.';
    }

    protected static function tenantAccessErrorMessage(?string $key): string
    {
        return static::requiresSeparatePurchase($key)
            ? 'This theme requires a separate one-time payment before it can be applied.'
            : 'This theme requires an active paid plan.';
    }
}
