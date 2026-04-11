<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GalleryEventLike extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'gallery_event_id',
        'session_key',
        'ip_address',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(GalleryEvent::class, 'gallery_event_id');
    }
}
