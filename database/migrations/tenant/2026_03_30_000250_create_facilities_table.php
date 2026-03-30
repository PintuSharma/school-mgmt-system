<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('facilities', function (Blueprint $table): void {
            $table->id();
            $table->string('title');
            $table->string('title_en');
            $table->string('title_hi')->nullable();
            $table->string('category')->nullable();
            $table->string('category_en')->nullable();
            $table->string('category_hi')->nullable();
            $table->string('icon', 64)->nullable();
            $table->string('image_url')->nullable();
            $table->string('short_description', 280);
            $table->string('short_description_en', 280);
            $table->string('short_description_hi', 280)->nullable();
            $table->text('description')->nullable();
            $table->text('description_en')->nullable();
            $table->text('description_hi')->nullable();
            $table->json('highlights')->nullable();
            $table->json('highlights_en')->nullable();
            $table->json('highlights_hi')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('title');
            $table->index('title_en');
            $table->index('category');
            $table->index('category_en');
            $table->index(['is_active', 'is_featured']);
            $table->index('sort_order');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('facilities');
    }
};
