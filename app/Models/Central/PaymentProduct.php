<?php

namespace App\Models\Central;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PaymentProduct extends Model
{
    use HasFactory;

    public const STUDENT_ID_CARD_DOWNLOAD = 'student-id-card-download';
    public const WEBSITE_THEME_LAVENDER = 'website-theme-lavender';

    protected $connection = 'central';

    protected $fillable = [
        'code',
        'name',
        'description',
        'price',
        'currency',
        'is_active',
        'settings',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'is_active' => 'boolean',
        'settings' => 'array',
    ];

    public function transactions(): HasMany
    {
        return $this->hasMany(PaymentTransaction::class);
    }
}
