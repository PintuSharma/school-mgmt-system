<?php

namespace App\Models\Central;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdminEContentInteraction extends Model
{
    protected $connection = 'central';

    protected $fillable = [
        'admin_e_content_id',
        'interaction_type',
        'trigger_at_seconds',
        'title_en',
        'title_hi',
        'prompt_en',
        'prompt_hi',
        'answer_en',
        'answer_hi',
        'options',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'options' => 'array',
        'is_active' => 'boolean',
    ];

    public function content(): BelongsTo
    {
        return $this->belongsTo(AdminEContent::class, 'admin_e_content_id');
    }
}
