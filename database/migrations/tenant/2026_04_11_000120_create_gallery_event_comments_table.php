<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gallery_event_comments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('gallery_event_id')->constrained('gallery_events')->cascadeOnDelete();
            $table->string('author_name');
            $table->string('author_email')->nullable();
            $table->text('body');
            $table->boolean('is_approved')->default(true);
            $table->ipAddress('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();

            $table->index(['gallery_event_id', 'is_approved']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gallery_event_comments');
    }
};
