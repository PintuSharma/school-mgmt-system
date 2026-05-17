<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_vocabulary_favorites', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('vocabulary_word_id')->constrained('tenant_vocabulary_words')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['student_id', 'vocabulary_word_id'], 'student_vocabulary_favorites_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_vocabulary_favorites');
    }
};
