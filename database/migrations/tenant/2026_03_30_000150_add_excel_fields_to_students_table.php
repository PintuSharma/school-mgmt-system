<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('admission_number')->unique()->after('email');
            $table->date('date_of_admission')->nullable()->after('admission_number');
            $table->string('gender', 50)->nullable()->after('date_of_birth');
            $table->string('late_status')->nullable()->after('gender');
            $table->string('father_name')->nullable()->after('late_status');
            $table->string('mother_name')->nullable()->after('father_name');
            $table->string('class_roll_no')->nullable()->after('mother_name');
            $table->string('exam_roll_number')->nullable()->after('class_roll_no');
            $table->unsignedInteger('total_working_days')->nullable()->after('exam_roll_number');
            $table->unsignedInteger('total_attendance')->nullable()->after('total_working_days');
            $table->string('category')->nullable()->after('total_attendance');
            $table->string('religion')->nullable()->after('category');
            $table->string('previous_school_name')->nullable()->after('religion');
            $table->string('school_udise_code')->nullable()->after('previous_school_name');
            $table->string('student_aadhaar_no')->nullable()->after('school_udise_code');
            $table->text('permanent_address')->nullable()->after('student_aadhaar_no');
            $table->string('annual_parent_income')->nullable()->after('permanent_address');
            $table->string('cwsn_status')->nullable()->after('annual_parent_income');
            $table->string('bpl_status')->nullable()->after('cwsn_status');
            $table->string('minority_status')->nullable()->after('bpl_status');
            $table->json('import_meta')->nullable()->after('minority_status');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropUnique(['admission_number']);
            $table->dropColumn([
                'admission_number',
                'date_of_admission',
                'gender',
                'late_status',
                'father_name',
                'mother_name',
                'class_roll_no',
                'exam_roll_number',
                'total_working_days',
                'total_attendance',
                'category',
                'religion',
                'previous_school_name',
                'school_udise_code',
                'student_aadhaar_no',
                'permanent_address',
                'annual_parent_income',
                'cwsn_status',
                'bpl_status',
                'minority_status',
                'import_meta',
            ]);
        });
    }
};
