<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentMark extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'mark_assessment_id',
        'student_id',
        'subject_id',
        'marks_obtained',
        'max_marks',
        'pass_marks',
    ];

    protected $casts = [
        'marks_obtained' => 'decimal:2',
        'max_marks' => 'decimal:2',
        'pass_marks' => 'decimal:2',
    ];

    public function assessment(): BelongsTo
    {
        return $this->belongsTo(MarkAssessment::class, 'mark_assessment_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }
}
