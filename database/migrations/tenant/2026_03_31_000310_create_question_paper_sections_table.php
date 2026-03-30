<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('question_paper_sections')) {
            return;
        }

        Schema::create('question_paper_sections', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('question_paper_id')->constrained('question_papers')->cascadeOnDelete();
            $table->unsignedInteger('sort_order')->default(0);
            $table->string('title');
            $table->string('title_en');
            $table->string('title_hi')->nullable();
            $table->text('instructions')->nullable();
            $table->text('instructions_en')->nullable();
            $table->text('instructions_hi')->nullable();
            $table->string('question_type', 32)->default('mixed');
            $table->unsignedSmallInteger('marks_per_question')->nullable();
            $table->unsignedSmallInteger('question_count')->default(0);
            $table->unsignedSmallInteger('answer_word_limit')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->index(['question_paper_id', 'sort_order'], 'qps_paper_sort_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('question_paper_sections');
    }
};
