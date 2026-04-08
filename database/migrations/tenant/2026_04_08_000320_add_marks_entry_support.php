<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subjects', function (Blueprint $table): void {
            $table->string('stream')->nullable()->after('class_id');
            $table->string('pattern_name')->nullable()->after('stream');
            $table->string('pattern_name_en')->nullable()->after('pattern_name');
            $table->string('pattern_name_hi')->nullable()->after('pattern_name_en');
            $table->string('subject_type')->default('compulsory')->after('pattern_name_hi');
            $table->decimal('max_marks', 8, 2)->nullable()->after('subject_type');
            $table->decimal('pass_marks', 8, 2)->nullable()->after('max_marks');
            $table->unsignedSmallInteger('sort_order')->default(0)->after('pass_marks');
            $table->boolean('is_active')->default(true)->after('sort_order');
        });

        Schema::table('students', function (Blueprint $table): void {
            $table->string('academic_stream')->nullable()->after('exam_roll_number');
            $table->string('subject_pattern')->nullable()->after('academic_stream');
        });

        Schema::create('mark_assessments', function (Blueprint $table): void {
            $table->id();
            $table->string('session_label');
            $table->string('name');
            $table->string('name_en');
            $table->string('name_hi')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['session_label', 'name_en']);
        });

        Schema::create('student_marks', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mark_assessment_id')->constrained('mark_assessments')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->decimal('marks_obtained', 8, 2);
            $table->decimal('max_marks', 8, 2)->nullable();
            $table->decimal('pass_marks', 8, 2)->nullable();
            $table->timestamps();
            $table->unique(['mark_assessment_id', 'student_id', 'subject_id'], 'student_marks_unique_entry');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_marks');
        Schema::dropIfExists('mark_assessments');

        Schema::table('students', function (Blueprint $table): void {
            $table->dropColumn(['academic_stream', 'subject_pattern']);
        });

        Schema::table('subjects', function (Blueprint $table): void {
            $table->dropColumn([
                'stream',
                'pattern_name',
                'pattern_name_en',
                'pattern_name_hi',
                'subject_type',
                'max_marks',
                'pass_marks',
                'sort_order',
                'is_active',
            ]);
        });
    }
};
