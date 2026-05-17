<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('vocabulary_words')) {
            return;
        }

        Schema::create('vocabulary_words', function (Blueprint $table): void {
            $table->id();
            $table->string('word')->unique();
            $table->string('slug')->unique();
            $table->string('pronunciation')->nullable();
            $table->string('part_of_speech')->nullable();
            $table->text('meaning_en');
            $table->text('meaning_hi')->nullable();
            $table->json('synonyms')->nullable();
            $table->json('antonyms')->nullable();
            $table->json('example_sentences')->nullable();
            $table->text('quiz_question');
            $table->json('quiz_options');
            $table->string('correct_option');
            $table->unsignedTinyInteger('difficulty_level')->default(1);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->json('meta')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vocabulary_words');
    }
};
