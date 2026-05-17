<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentVocabularyAttempt extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'vocabulary_word_id',
        'challenge_type',
        'challenge_date',
        'selected_option',
        'is_correct',
        'points',
        'answered_at',
        'meta',
    ];

    protected $casts = [
        'challenge_date' => 'date',
        'answered_at' => 'datetime',
        'is_correct' => 'boolean',
        'points' => 'integer',
        'meta' => 'array',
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
