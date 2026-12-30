<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::connection('tenant')->hasTable('teacher_substitutions')) {
            return;
        }

        Schema::connection('tenant')->create('teacher_substitutions', function (Blueprint $table): void {
            $table->id();
            $table->date('substitution_date')->index();
            $table->foreignId('timetable_id')->constrained('timetables')->cascadeOnDelete();
            $table->foreignId('timetable_entry_id')->nullable()->constrained('timetable_entries')->nullOnDelete();
            $table->unsignedBigInteger('class_id')->nullable();
            $table->string('class_label')->nullable();
            $table->string('day_key', 50);
            $table->unsignedInteger('period_number');
            $table->string('period_label')->nullable();
            $table->string('start_time', 10)->nullable();
            $table->string('end_time', 10)->nullable();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('subject_label')->nullable();
            $table->unsignedBigInteger('absent_teacher_id')->index();
            $table->string('absent_teacher_label')->nullable();
            $table->unsignedBigInteger('substitute_teacher_id')->index();
            $table->string('substitute_teacher_label')->nullable();
            $table->string('reason')->nullable();
            $table->text('notes')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();

            $table->index(['substitution_date', 'timetable_id', 'period_number'], 'sub_date_tt_period_idx');
            $table->index(['substitution_date', 'substitute_teacher_id', 'period_number'], 'sub_date_teacher_period_idx');
        });
    }

    public function down(): void
    {
        Schema::connection('tenant')->dropIfExists('teacher_substitutions');
    }
};
