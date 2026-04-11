<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gallery_event_likes', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('gallery_event_id')->constrained('gallery_events')->cascadeOnDelete();
            $table->string('session_key', 120);
            $table->ipAddress('ip_address')->nullable();
            $table->timestamps();

            $table->unique(['gallery_event_id', 'session_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gallery_event_likes');
    }
};
