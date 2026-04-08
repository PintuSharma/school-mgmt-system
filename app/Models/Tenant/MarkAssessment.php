<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MarkAssessment extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'session_label',
        'name',
        'name_en',
        'name_hi',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function marks(): HasMany
    {
        return $this->hasMany(StudentMark::class, 'mark_assessment_id');
    }
}
