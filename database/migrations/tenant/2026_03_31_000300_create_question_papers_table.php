<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('question_papers')) {
            return;
        }

        Schema::create('question_papers', function (Blueprint $table): void {
            $table->id();
            $table->string('title');
            $table->string('exam_type', 32);
            $table->string('language_mode', 32)->default('bilingual');
            $table->string('status', 32)->default('draft');
            $table->string('paper_code', 100)->nullable();
            $table->string('series', 100)->nullable();
            $table->string('set_number', 100)->nullable();
            $table->string('academic_session', 100)->nullable();
            $table->foreignId('class_id')->constrained('classes')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('exam_id')->nullable()->constrained('exams')->nullOnDelete();
            $table->date('scheduled_on')->nullable();
            $table->unsignedSmallInteger('duration_minutes')->default(180);
            $table->unsignedSmallInteger('max_marks')->default(100);
            $table->unsignedSmallInteger('pass_marks')->nullable();
            $table->text('instructions')->nullable();
            $table->text('instructions_en')->nullable();
            $table->text('instructions_hi')->nullable();
            $table->text('header_notes')->nullable();
            $table->text('header_notes_en')->nullable();
            $table->text('header_notes_hi')->nullable();
            $table->text('footer_notes')->nullable();
            $table->text('footer_notes_en')->nullable();
            $table->text('footer_notes_hi')->nullable();
            $table->json('pdf_settings')->nullable();
            $table->json('meta')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->index(['exam_type', 'language_mode'], 'qp_exam_lang_idx');
            $table->index(['status', 'scheduled_on'], 'qp_status_sched_idx');
            $table->index('paper_code', 'qp_code_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('question_papers');
    }
};
