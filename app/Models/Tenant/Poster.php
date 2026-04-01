<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Poster extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'category',
        'template_key',
        'language_mode',
        'status',
        'title',
        'title_en',
        'title_hi',
        'subtitle',
        'subtitle_en',
        'subtitle_hi',
        'body',
        'body_en',
        'body_hi',
        'background_image_url',
        'school_logo_url',
        'details',
        'settings',
        'meta',
        'created_by',
        'updated_by',
        'published_at',
    ];

    protected $casts = [
        'details' => 'array',
        'settings' => 'array',
        'meta' => 'array',
        'published_at' => 'datetime',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
