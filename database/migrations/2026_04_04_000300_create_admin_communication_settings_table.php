<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admin_communication_settings', function (Blueprint $table) {
            $table->id();
            $table->string('sender_name')->nullable();
            $table->boolean('allow_single')->default(true);
            $table->boolean('allow_bulk')->default(true);
            $table->string('preferred_channel', 32)->default('email');
            $table->json('whatsapp')->nullable();
            $table->json('email')->nullable();
            $table->json('twilio')->nullable();
            $table->json('social_media_ads')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_communication_settings');
    }
};
