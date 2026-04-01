<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TimetableEntry extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'timetable_id',
        'class_id',
        'class_label',
        'class_label_en',
        'class_label_hi',
        'day_key',
        'day_label_en',
        'day_label_hi',
        'period_number',
        'period_label_en',
        'period_label_hi',
        'start_time',
        'end_time',
        'subject_id',
        'subject_label',
        'subject_label_en',
        'subject_label_hi',
        'teacher_id',
        'teacher_label',
        'teacher_label_en',
        'teacher_label_hi',
        'notes_en',
        'notes_hi',
        'sort_order',
    ];

    public function timetable(): BelongsTo
    {
        return $this->belongsTo(Timetable::class);
    }
}
