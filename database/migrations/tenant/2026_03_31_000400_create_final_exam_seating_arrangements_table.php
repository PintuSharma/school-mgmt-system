<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('final_exam_seating_arrangements')) {
            return;
        }

        Schema::create('final_exam_seating_arrangements', function (Blueprint $table): void {
            $table->id();
            $table->string('school_name');
            $table->string('exam_name');
            $table->json('skipped_roll_numbers')->nullable();
            $table->json('rooms');
            $table->json('generated_layout');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['exam_name', 'created_at'], 'fesa_exam_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('final_exam_seating_arrangements');
    }
};
