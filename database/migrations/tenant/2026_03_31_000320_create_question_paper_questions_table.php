<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('question_paper_questions')) {
            return;
        }

        Schema::create('question_paper_questions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('question_paper_section_id')->constrained('question_paper_sections')->cascadeOnDelete();
            $table->unsignedInteger('sort_order')->default(0);
            $table->unsignedInteger('question_number')->default(1);
            $table->string('question_type', 32)->default('short');
            $table->string('difficulty_level', 32)->nullable();
            $table->unsignedSmallInteger('marks')->default(1);
            $table->unsignedTinyInteger('answer_lines')->nullable();
            $table->text('text');
            $table->text('text_en');
            $table->text('text_hi')->nullable();
            $table->json('options')->nullable();
            $table->json('options_en')->nullable();
            $table->json('options_hi')->nullable();
            $table->text('answer_key')->nullable();
            $table->text('answer_key_en')->nullable();
            $table->text('answer_key_hi')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->index(['question_paper_section_id', 'sort_order'], 'qpq_section_sort_idx');
            $table->index(['question_type', 'difficulty_level'], 'qpq_type_diff_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('question_paper_questions');
    }
};
