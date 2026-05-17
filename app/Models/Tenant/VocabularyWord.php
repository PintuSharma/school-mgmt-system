<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VocabularyWord extends BaseModel
{
    use HasFactory;

    protected $table = 'tenant_vocabulary_words';

    protected $fillable = [
        'word',
        'slug',
        'pronunciation',
        'part_of_speech',
        'meaning_en',
        'meaning_hi',
        'synonyms',
        'antonyms',
        'example_sentences',
        'quiz_question',
        'quiz_options',
        'correct_option',
        'difficulty_level',
        'sort_order',
        'is_active',
        'meta',
    ];

    protected $casts = [
        'synonyms' => 'array',
        'antonyms' => 'array',
        'example_sentences' => 'array',
        'quiz_options' => 'array',
        'meta' => 'array',
        'is_active' => 'boolean',
        'difficulty_level' => 'integer',
        'sort_order' => 'integer',
    ];

    public function attempts(): HasMany
    {
        return $this->hasMany(StudentVocabularyAttempt::class);
    }

    public function progressRecords(): HasMany
    {
        return $this->hasMany(StudentVocabularyProgress::class);
    }

    public function favorites(): HasMany
    {
        return $this->hasMany(StudentVocabularyFavorite::class, 'vocabulary_word_id');
    }
}
