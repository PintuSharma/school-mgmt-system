<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('previous_year_papers', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('board');
            $table->unsignedSmallInteger('exam_year');
            $table->string('exam_session', 32);
            $table->string('language', 32)->default('english');
            $table->string('class_name', 120)->nullable();
            $table->string('subject_name', 120)->nullable();
            $table->text('description')->nullable();
            $table->longText('paper_text');
            $table->string('pdf_file_path')->nullable();
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('sort_order')->nullable();
            $table->json('meta')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['board', 'exam_year'], 'pyp_board_year_idx');
            $table->index(['exam_session', 'is_published'], 'pyp_session_publish_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('previous_year_papers');
    }
};
