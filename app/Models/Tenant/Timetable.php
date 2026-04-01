<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Timetable extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'title',
        'title_en',
        'title_hi',
        'language_mode',
        'academic_session',
        'days',
        'periods',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'days' => 'array',
        'periods' => 'array',
    ];

    public function entries(): HasMany
    {
        return $this->hasMany(TimetableEntry::class)->orderBy('sort_order');
    }
}
