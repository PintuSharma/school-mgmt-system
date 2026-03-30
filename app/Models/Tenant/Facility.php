<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Facility extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'title',
        'title_en',
        'title_hi',
        'category',
        'category_en',
        'category_hi',
        'icon',
        'image_url',
        'short_description',
        'short_description_en',
        'short_description_hi',
        'description',
        'description_en',
        'description_hi',
        'highlights',
        'highlights_en',
        'highlights_hi',
        'sort_order',
        'is_featured',
        'is_active',
    ];

    protected $casts = [
        'highlights' => 'array',
        'highlights_en' => 'array',
        'highlights_hi' => 'array',
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function images(): HasMany
    {
        return $this->hasMany(FacilityImage::class)
            ->orderBy('sort_order')
            ->orderBy('id');
    }
}
