<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Facility extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'title',
        'category',
        'icon',
        'image_url',
        'short_description',
        'description',
        'highlights',
        'sort_order',
        'is_featured',
        'is_active',
    ];

    protected $casts = [
        'highlights' => 'array',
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
