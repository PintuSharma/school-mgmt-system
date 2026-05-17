<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentVocabularyProgress extends BaseModel
{
    use HasFactory;

    protected $attributes = [
        'correct_attempts' => 0,
        'wrong_attempts' => 0,
        'consecutive_correct' => 0,
        'mastery_score' => 0,
        'review_interval_days' => 1,
    ];

    protected $fillable = [
        'student_id',
        'vocabulary_word_id',
        'correct_attempts',
        'wrong_attempts',
        'consecutive_correct',
        'mastery_score',
        'review_interval_days',
        'last_reviewed_on',
        'next_review_on',
        'last_challenge_on',
    ];

    protected $casts = [
        'correct_attempts' => 'integer',
        'wrong_attempts' => 'integer',
        'consecutive_correct' => 'integer',
        'mastery_score' => 'integer',
        'review_interval_days' => 'integer',
        'last_reviewed_on' => 'date',
        'next_review_on' => 'date',
        'last_challenge_on' => 'date',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function word(): BelongsTo
    {
        return $this->belongsTo(VocabularyWord::class, 'vocabulary_word_id');
    }
}
