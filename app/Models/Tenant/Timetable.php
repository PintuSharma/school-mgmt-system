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
        'school_name_en',
        'school_name_hi',
        'language_mode',
        'academic_session',
        'effective_date',
        'days',
        'periods',
        'intervals',
        'created_by',
        'updated_by',
        'automatic_draft_payload',
    ];

    protected $casts = [
        'days' => 'array',
        'periods' => 'array',
        'intervals' => 'array',
        'automatic_draft_payload' => 'array',
        'effective_date' => 'date',
    ];

    public function entries(): HasMany
    {
        return $this->hasMany(TimetableEntry::class)->orderBy('sort_order');
    }
}
