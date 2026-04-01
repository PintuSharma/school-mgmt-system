<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::connection('tenant')->create('timetable_entries', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('timetable_id')->constrained('timetables')->cascadeOnDelete();
            $table->unsignedBigInteger('class_id')->nullable();
            $table->string('class_label')->nullable();
            $table->string('class_label_en')->nullable();
            $table->string('class_label_hi')->nullable();
            $table->string('day_key', 50);
            $table->string('day_label_en')->nullable();
            $table->string('day_label_hi')->nullable();
            $table->unsignedInteger('period_number');
            $table->string('period_label_en')->nullable();
            $table->string('period_label_hi')->nullable();
            $table->string('start_time', 10)->nullable();
            $table->string('end_time', 10)->nullable();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('subject_label')->nullable();
            $table->string('subject_label_en')->nullable();
            $table->string('subject_label_hi')->nullable();
            $table->unsignedBigInteger('teacher_id')->nullable();
            $table->string('teacher_label')->nullable();
            $table->string('teacher_label_en')->nullable();
            $table->string('teacher_label_hi')->nullable();
            $table->text('notes_en')->nullable();
            $table->text('notes_hi')->nullable();
            $table->unsignedInteger('sort_order')->default(1);
            $table->timestamps();

            $table->index(['timetable_id', 'day_key', 'period_number'], 'timetable_day_period_idx');
        });
    }

    public function down(): void
    {
        Schema::connection('tenant')->dropIfExists('timetable_entries');
    }
};
