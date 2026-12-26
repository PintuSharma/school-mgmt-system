<?php

namespace Database\Seeders;

use App\Enums\PlanFeature;
use App\Models\Central\Feature;
use Illuminate\Database\Seeder;

class FeatureSeeder extends Seeder
{
    public function run(): void
    {
        foreach (PlanFeature::cases() as $feature) {
            Feature::updateOrCreate(
                ['slug' => $feature->value],
                [
                    'name' => $feature->label(),
                    'description' => $feature->description(),
                    'sort_order' => $feature->sortOrder(),
                    'is_active' => true,
                ],
            );
        }
    }
}
