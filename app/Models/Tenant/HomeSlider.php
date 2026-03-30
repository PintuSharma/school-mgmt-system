<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HomeSlider extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'badge',
        'badge_en',
        'badge_hi',
        'title',
        'title_en',
        'title_hi',
        'description',
        'description_en',
        'description_hi',
        'primary_label',
        'primary_label_en',
        'primary_label_hi',
        'primary_href',
        'secondary_label',
        'secondary_label_en',
        'secondary_label_hi',
        'secondary_href',
        'image_url',
        'tone',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('id');
    }

    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function images(): HasMany
    {
        return $this->hasMany(HomeSliderImage::class, 'home_slider_id')
            ->orderBy('sort_order')
            ->orderBy('id');
    }
}
