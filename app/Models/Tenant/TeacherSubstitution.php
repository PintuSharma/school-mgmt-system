<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeacherSubstitution extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'substitution_date',
        'timetable_id',
        'timetable_entry_id',
        'class_id',
        'class_label',
        'day_key',
        'period_number',
        'period_label',
        'start_time',
        'end_time',
        'subject_id',
        'subject_label',
        'absent_teacher_id',
        'absent_teacher_label',
        'substitute_teacher_id',
        'substitute_teacher_label',
        'reason',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'substitution_date' => 'date',
        'period_number' => 'integer',
    ];

    public function timetable(): BelongsTo
    {
        return $this->belongsTo(Timetable::class);
    }

    public function timetableEntry(): BelongsTo
    {
        return $this->belongsTo(TimetableEntry::class);
    }

    public function absentTeacher(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'absent_teacher_id');
    }

    public function substituteTeacher(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'substitute_teacher_id');
    }
}
