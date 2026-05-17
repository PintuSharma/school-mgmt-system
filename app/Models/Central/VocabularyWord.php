<?php

namespace App\Models\Central;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VocabularyWord extends Model
{
    use HasFactory;

    protected $connection = 'central';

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
}
