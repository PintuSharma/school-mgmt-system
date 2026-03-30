<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('home_slider_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('home_slider_id')
                ->constrained('home_sliders')
                ->cascadeOnDelete();
            $table->string('image_url');
            $table->string('alt_text')->nullable();
            $table->string('alt_text_en')->nullable();
            $table->string('alt_text_hi')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('home_slider_images');
    }
};
