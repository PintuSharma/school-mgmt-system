<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('admin_e_contents', function (Blueprint $table): void {
            $table->string('subject_slug', 120)->nullable()->after('subject_name_hi');
            $table->string('lesson_name')->nullable()->after('subject_slug');
            $table->string('lesson_name_en')->nullable()->after('lesson_name');
            $table->string('lesson_name_hi')->nullable()->after('lesson_name_en');
            $table->string('lesson_slug', 160)->nullable()->after('lesson_name_hi');
            $table->string('topic_slug', 160)->nullable()->after('topic_covered_hi');
            $table->unsignedInteger('duration_seconds')->nullable()->after('file_size');
            $table->unsignedInteger('display_order')->default(0)->after('duration_seconds');

            $table->index(
                ['class_name', 'subject_slug', 'lesson_slug', 'topic_slug', 'status', 'is_published'],
                'admin_e_contents_learning_filters_idx',
            );
            $table->index(
                ['class_name', 'content_type', 'display_order', 'published_at'],
                'admin_e_contents_library_browse_idx',
            );
        });

        Schema::create('admin_e_content_interactions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('admin_e_content_id')->constrained('admin_e_contents')->cascadeOnDelete();
            $table->string('interaction_type', 32)->default('question_answer');
            $table->unsignedInteger('trigger_at_seconds');
            $table->string('title_en')->nullable();
            $table->string('title_hi')->nullable();
            $table->text('prompt_en')->nullable();
            $table->text('prompt_hi')->nullable();
            $table->text('answer_en')->nullable();
            $table->text('answer_hi')->nullable();
            $table->json('options')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(
                ['admin_e_content_id', 'is_active', 'trigger_at_seconds', 'sort_order'],
                'admin_e_content_interactions_timeline_idx',
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_e_content_interactions');

        Schema::table('admin_e_contents', function (Blueprint $table): void {
            $table->dropIndex('admin_e_contents_learning_filters_idx');
            $table->dropIndex('admin_e_contents_library_browse_idx');
            $table->dropColumn([
                'subject_slug',
                'lesson_name',
                'lesson_name_en',
                'lesson_name_hi',
                'lesson_slug',
                'topic_slug',
                'duration_seconds',
                'display_order',
            ]);
        });
    }
};
