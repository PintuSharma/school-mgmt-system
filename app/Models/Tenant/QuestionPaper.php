<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QuestionPaper extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'title',
        'exam_type',
        'language_mode',
        'status',
        'paper_code',
        'series',
        'set_number',
        'academic_session',
        'class_id',
        'subject_id',
        'exam_id',
        'scheduled_on',
        'duration_minutes',
        'max_marks',
        'pass_marks',
        'instructions',
        'instructions_en',
        'instructions_hi',
        'header_notes',
        'header_notes_en',
        'header_notes_hi',
        'footer_notes',
        'footer_notes_en',
        'footer_notes_hi',
        'pdf_settings',
        'meta',
        'created_by',
        'updated_by',
        'published_at',
    ];

    protected $casts = [
        'scheduled_on' => 'date',
        'duration_minutes' => 'integer',
        'max_marks' => 'integer',
        'pass_marks' => 'integer',
        'pdf_settings' => 'array',
        'meta' => 'array',
        'published_at' => 'datetime',
    ];

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function exam(): BelongsTo
    {
        return $this->belongsTo(Exam::class);
    }

    public function sections(): HasMany
    {
        return $this->hasMany(QuestionPaperSection::class)->orderBy('sort_order');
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
