<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('home_sliders', function (Blueprint $table) {
            $table->id();
            $table->string('badge')->nullable();
            $table->string('badge_en')->nullable();
            $table->string('badge_hi')->nullable();
            $table->string('title')->nullable();
            $table->string('title_en')->nullable();
            $table->string('title_hi')->nullable();
            $table->text('description')->nullable();
            $table->text('description_en')->nullable();
            $table->text('description_hi')->nullable();
            $table->string('primary_label')->nullable();
            $table->string('primary_label_en')->nullable();
            $table->string('primary_label_hi')->nullable();
            $table->string('primary_href')->nullable();
            $table->string('secondary_label')->nullable();
            $table->string('secondary_label_en')->nullable();
            $table->string('secondary_label_hi')->nullable();
            $table->string('secondary_href')->nullable();
            $table->string('image_url')->nullable();
            $table->string('tone', 40)->default('welcome');
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('home_sliders');
    }
};
