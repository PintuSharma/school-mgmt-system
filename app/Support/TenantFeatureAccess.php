<?php

namespace App\Support;

use App\Models\Central\Plan;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;

class TenantFeatureAccess
{
    public const QUESTION_PAPER_GENERATOR = 'question-paper-generator';
    public const FINAL_EXAM_SEATING_ARRANGEMENT = 'final-exam-seating-arrangement';
    public const TIMETABLE_GENERATOR = 'timetable-generator';
    public const POSTER_STUDIO = 'poster-studio';
    public const MARKS_ENTRY_SYSTEM = 'marks-entry-system';

    public static function featuresForCurrentTenant(): array
    {
        $tenant = tenant();

        if (! $tenant instanceof Tenant) {
            return [];
        }

        return static::featuresForTenant($tenant);
    }

    public static function hasForCurrentTenant(string $feature): bool
    {
        return in_array($feature, static::featuresForCurrentTenant(), true);
    }

    public static function featuresForTenant(Tenant $tenant): array
    {
        $subscription = Subscription::query()
            ->with('plan:id,features')
            ->where('tenant_id', $tenant->id)
            ->where('status', 'active')
            ->where('is_active', true)
            ->latest('starts_at')
            ->first();

        if (! $subscription?->plan instanceof Plan) {
            return [];
        }

        return collect($subscription->plan->features ?? [])
            ->map(fn (mixed $feature) => is_string($feature) ? trim($feature) : null)
            ->filter(fn (?string $feature) => filled($feature))
            ->unique()
            ->values()
            ->all();
    }
}
