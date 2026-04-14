<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admin_e_contents', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->nullable();
            $table->string('source_type', 32)->default('super_admin');
            $table->string('status', 32)->default('approved');
            $table->string('class_name', 16);
            $table->string('class_name_hi', 32)->nullable();
            $table->string('section_name', 16)->nullable();
            $table->string('section_name_hi', 32)->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('submitted_by_name')->nullable();
            $table->string('submitted_by_email')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->string('language_mode', 16)->default('bilingual');
            $table->string('title');
            $table->string('title_en')->nullable();
            $table->string('title_hi')->nullable();
            $table->string('board_name')->nullable();
            $table->string('board_name_en')->nullable();
            $table->string('board_name_hi')->nullable();
            $table->string('subject_name')->nullable();
            $table->string('subject_name_en')->nullable();
            $table->string('subject_name_hi')->nullable();
            $table->string('topic_covered')->nullable();
            $table->string('topic_covered_en')->nullable();
            $table->string('topic_covered_hi')->nullable();
            $table->string('content_type', 32)->default('document');
            $table->text('description')->nullable();
            $table->text('description_en')->nullable();
            $table->text('description_hi')->nullable();
            $table->string('external_url')->nullable();
            $table->string('file_path')->nullable();
            $table->string('file_name')->nullable();
            $table->unsignedBigInteger('file_size')->nullable();
            $table->unsignedInteger('like_count')->default(0);
            $table->unsignedInteger('dislike_count')->default(0);
            $table->unsignedInteger('view_count')->default(0);
            $table->unsignedInteger('share_count')->default(0);
            $table->unsignedInteger('comment_count')->default(0);
            $table->json('comments')->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->index(['class_name', 'section_name', 'status', 'is_published'], 'admin_e_contents_class_scope_idx');
            $table->index(['tenant_id', 'status'], 'admin_e_contents_tenant_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_e_contents');
    }
};
