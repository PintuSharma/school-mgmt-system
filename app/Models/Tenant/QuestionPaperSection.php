<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QuestionPaperSection extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'question_paper_id',
        'sort_order',
        'title',
        'title_en',
        'title_hi',
        'instructions',
        'instructions_en',
        'instructions_hi',
        'question_type',
        'marks_per_question',
        'question_count',
        'answer_word_limit',
        'meta',
    ];

    protected $casts = [
        'sort_order' => 'integer',
        'marks_per_question' => 'integer',
        'question_count' => 'integer',
        'answer_word_limit' => 'integer',
        'meta' => 'array',
    ];

    public function questionPaper(): BelongsTo
    {
        return $this->belongsTo(QuestionPaper::class);
    }

    public function questions(): HasMany
    {
        return $this->hasMany(QuestionPaperQuestion::class)->orderBy('sort_order');
    }
}
