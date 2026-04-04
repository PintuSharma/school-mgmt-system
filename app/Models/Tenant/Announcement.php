<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Announcement extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'title',
        'message',
        'channel',
        'announcement_type',
        'audience',
        'delivery_mode',
        'target_scope',
        'absence_days',
        'filters',
        'recipient_count',
        'success_count',
        'failed_count',
        'status',
        'delivery_results',
        'created_by',
    ];

    protected $casts = [
        'absence_days' => 'integer',
        'filters' => 'array',
        'recipient_count' => 'integer',
        'success_count' => 'integer',
        'failed_count' => 'integer',
        'delivery_results' => 'array',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
