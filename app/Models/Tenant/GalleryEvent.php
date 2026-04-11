<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class GalleryEvent extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'excerpt',
        'description',
        'event_date',
        'location',
        'cover_image_url',
        'views_count',
        'shares_count',
        'sort_order',
        'is_featured',
        'is_published',
        'allow_comments',
        'allow_likes',
        'allow_sharing',
    ];

    protected $casts = [
        'event_date' => 'date',
        'is_featured' => 'boolean',
        'is_published' => 'boolean',
        'allow_comments' => 'boolean',
        'allow_likes' => 'boolean',
        'allow_sharing' => 'boolean',
    ];

    public function media(): HasMany
    {
        return $this->hasMany(GalleryEventMedia::class)
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(GalleryEventComment::class)
            ->orderByDesc('created_at');
    }

    public function likes(): HasMany
    {
        return $this->hasMany(GalleryEventLike::class);
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
