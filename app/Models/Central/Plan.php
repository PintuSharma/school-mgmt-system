<?php

namespace App\Models\Central;

use App\Models\Central\Subscription;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Plan extends Model
{
    use HasFactory;

    protected $connection = 'central';

    protected $fillable = [
        'name',
        'slug',
        'description',
        'price',
        'start_date',
        'end_date',
        'features',
        'is_active',
        'auto_provision_on_payment',
        'default_theme_key',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'start_date' => 'date',
        'end_date' => 'date',
        'features' => 'array',
        'is_active' => 'boolean',
        'auto_provision_on_payment' => 'boolean',
    ];

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }
}
