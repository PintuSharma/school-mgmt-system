<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GalleryEventMedia extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'gallery_event_id',
        'media_type',
        'file_url',
        'sort_order',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(GalleryEvent::class, 'gallery_event_id');
    }
}
