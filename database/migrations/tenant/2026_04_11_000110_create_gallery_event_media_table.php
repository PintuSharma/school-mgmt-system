<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gallery_event_media', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('gallery_event_id')->constrained('gallery_events')->cascadeOnDelete();
            $table->string('media_type', 16);
            $table->string('file_url');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['gallery_event_id', 'sort_order']);
            $table->index('media_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gallery_event_media');
    }
};
