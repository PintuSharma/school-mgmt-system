<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HomeSliderImage extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'home_slider_id',
        'image_url',
        'alt_text',
        'sort_order',
    ];

    protected $casts = [
        'sort_order' => 'integer',
    ];

    public function slider(): BelongsTo
    {
        return $this->belongsTo(HomeSlider::class, 'home_slider_id');
    }
}
