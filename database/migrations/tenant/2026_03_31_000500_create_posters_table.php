<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('posters')) {
            return;
        }

        Schema::create('posters', function (Blueprint $table): void {
            $table->id();
            $table->string('category', 64);
            $table->string('template_key', 120);
            $table->string('language_mode', 32)->default('bilingual');
            $table->string('status', 32)->default('draft');
            $table->string('title');
            $table->string('title_en');
            $table->string('title_hi')->nullable();
            $table->string('subtitle')->nullable();
            $table->string('subtitle_en')->nullable();
            $table->string('subtitle_hi')->nullable();
            $table->text('body')->nullable();
            $table->text('body_en')->nullable();
            $table->text('body_hi')->nullable();
            $table->string('background_image_url')->nullable();
            $table->string('school_logo_url')->nullable();
            $table->json('details')->nullable();
            $table->json('settings')->nullable();
            $table->json('meta')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->index(['category', 'template_key'], 'posters_category_template_idx');
            $table->index(['status', 'created_at'], 'posters_status_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posters');
    }
};
