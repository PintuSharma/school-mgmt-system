<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('name_en');
            $table->string('name_hi')->nullable();
            $table->string('code')->nullable();
            $table->string('code_en')->nullable();
            $table->string('code_hi')->nullable();
            $table->tinyInteger('credits')->default(3);
            $table->foreignId('class_id')->nullable()->constrained('classes')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subjects');
    }
};
