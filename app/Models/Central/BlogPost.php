<?php

namespace App\Models\Central;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class BlogPost extends Model
{
    use HasFactory;

    protected $connection = 'central';
    use SoftDeletes;

    protected $fillable = [
        'category_id',
        'author_id',
        'title',
        'title_en',
        'title_hi',
        'slug',
        'excerpt',
        'excerpt_en',
        'excerpt_hi',
        'content',
        'content_en',
        'content_hi',
        'featured_image_path',
        'gallery_images',
        'featured_image_alt',
        'featured_image_alt_en',
        'featured_image_alt_hi',
        'meta_title',
        'meta_title_en',
        'meta_title_hi',
        'meta_description',
        'meta_description_en',
        'meta_description_hi',
        'canonical_url',
        'status',
        'visibility',
        'is_featured',
        'allow_comments',
        'published_at',
        'reading_time_minutes',
        'views_count',
    ];

    protected $casts = [
        'gallery_images' => 'array',
        'is_featured' => 'boolean',
        'allow_comments' => 'boolean',
        'published_at' => 'datetime',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(BlogCategory::class, 'category_id');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(BlogTag::class, 'blog_post_tag', 'post_id', 'tag_id')
            ->withTimestamps();
    }

    public function comments(): HasMany
    {
        return $this->hasMany(BlogComment::class, 'post_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    public function scopePubliclyVisible(Builder $query): Builder
    {
        return $query->where('visibility', 'public');
    }
}
