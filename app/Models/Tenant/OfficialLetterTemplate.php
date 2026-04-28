<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OfficialLetterTemplate extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'name',
        'language_mode',
        'header_en',
        'header_hi',
        'header_hi_kruti',
        'content_en',
        'content_hi',
        'content_hi_kruti',
        'footer_en',
        'footer_hi',
        'footer_hi_kruti',
        'created_by',
        'updated_by',
    ];

    public function letters(): HasMany
    {
        return $this->hasMany(OfficialLetter::class, 'template_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
