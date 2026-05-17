<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tenant_vocabulary_words', function (Blueprint $table): void {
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

        Schema::create('student_vocabulary_progress', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('vocabulary_word_id')->constrained('tenant_vocabulary_words')->cascadeOnDelete();
            $table->unsignedInteger('correct_attempts')->default(0);
            $table->unsignedInteger('wrong_attempts')->default(0);
            $table->unsignedInteger('consecutive_correct')->default(0);
            $table->unsignedInteger('mastery_score')->default(0);
            $table->unsignedInteger('review_interval_days')->default(1);
            $table->date('last_reviewed_on')->nullable();
            $table->date('next_review_on')->nullable();
            $table->date('last_challenge_on')->nullable();
            $table->timestamps();
            $table->unique(['student_id', 'vocabulary_word_id'], 'student_vocabulary_progress_unique');
        });

        Schema::create('student_vocabulary_attempts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('vocabulary_word_id')->constrained('tenant_vocabulary_words')->cascadeOnDelete();
            $table->string('challenge_type')->default('daily_challenge');
            $table->date('challenge_date');
            $table->string('selected_option');
            $table->boolean('is_correct')->default(false);
            $table->unsignedInteger('points')->default(0);
            $table->timestamp('answered_at')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();
            $table->unique(
                ['student_id', 'vocabulary_word_id', 'challenge_type', 'challenge_date'],
                'student_vocabulary_attempts_daily_unique'
            );
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('student_vocabulary_attempts');
        Schema::dropIfExists('student_vocabulary_progress');
        Schema::dropIfExists('tenant_vocabulary_words');
    }
};
