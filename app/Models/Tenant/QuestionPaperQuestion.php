<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuestionPaperQuestion extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'question_paper_section_id',
        'sort_order',
        'question_number',
        'question_type',
        'difficulty_level',
        'marks',
        'answer_lines',
        'text',
        'text_en',
        'text_hi',
        'options',
        'options_en',
        'options_hi',
        'answer_key',
        'answer_key_en',
        'answer_key_hi',
        'meta',
    ];

    protected $casts = [
        'sort_order' => 'integer',
        'question_number' => 'integer',
        'marks' => 'integer',
        'answer_lines' => 'integer',
        'options' => 'array',
        'options_en' => 'array',
        'options_hi' => 'array',
        'meta' => 'array',
    ];

    public function section(): BelongsTo
    {
        return $this->belongsTo(QuestionPaperSection::class, 'question_paper_section_id');
    }
}
