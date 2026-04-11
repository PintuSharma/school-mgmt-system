<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gallery_events', function (Blueprint $table): void {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('excerpt', 280)->nullable();
            $table->text('description');
            $table->date('event_date')->nullable();
            $table->string('location')->nullable();
            $table->string('cover_image_url')->nullable();
            $table->unsignedInteger('views_count')->default(0);
            $table->unsignedInteger('shares_count')->default(0);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_published')->default(true);
            $table->boolean('allow_comments')->default(true);
            $table->boolean('allow_likes')->default(true);
            $table->boolean('allow_sharing')->default(true);
            $table->timestamps();

            $table->index('title');
            $table->index('event_date');
            $table->index(['is_published', 'is_featured']);
            $table->index('sort_order');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gallery_events');
    }
};
