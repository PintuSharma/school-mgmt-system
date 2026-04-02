<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::connection('tenant')->create('board_results', function (Blueprint $table): void {
            $table->id();
            $table->string('board', 100);
            $table->unsignedSmallInteger('result_year');
            $table->string('class_name', 100);
            $table->string('school_code', 100)->nullable();
            $table->string('school_name');
            $table->string('group_name', 120)->nullable();
            $table->string('roll_number', 100);
            $table->string('student_name');
            $table->string('father_name')->nullable();
            $table->string('mother_name')->nullable();
            $table->json('subject_marks')->nullable();
            $table->string('total_marks', 100)->nullable();
            $table->decimal('total_marks_numeric', 10, 2)->nullable();
            $table->string('percentage', 100)->nullable();
            $table->decimal('percentage_numeric', 8, 2)->nullable();
            $table->string('result_status', 100)->nullable();
            $table->string('division', 100)->nullable();
            $table->json('result_meta')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();

            $table->unique(['board', 'result_year', 'class_name', 'roll_number'], 'board_results_unique_roll');
            $table->index(['board', 'result_year', 'class_name'], 'board_results_lookup_index');
            $table->index(['school_code', 'school_name'], 'board_results_school_index');
        });
    }

    public function down(): void
    {
        Schema::connection('tenant')->dropIfExists('board_results');
    }
};
