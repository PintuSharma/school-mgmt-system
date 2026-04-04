<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('announcements', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('message');
            $table->string('channel', 32);
            $table->string('announcement_type', 32);
            $table->string('audience', 32);
            $table->string('delivery_mode', 32);
            $table->string('target_scope', 32);
            $table->unsignedInteger('absence_days')->nullable();
            $table->json('filters')->nullable();
            $table->unsignedInteger('recipient_count')->default(0);
            $table->unsignedInteger('success_count')->default(0);
            $table->unsignedInteger('failed_count')->default(0);
            $table->string('status', 32)->default('draft');
            $table->json('delivery_results')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['audience', 'channel'], 'announcements_audience_channel_idx');
            $table->index(['announcement_type', 'created_at'], 'announcements_type_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('announcements');
    }
};
