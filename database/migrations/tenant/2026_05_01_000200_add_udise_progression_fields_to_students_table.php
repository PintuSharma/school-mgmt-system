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
            $table->unsignedTinyInteger('udise_progression_status')->nullable()->after('minority_status');
            $table->unsignedTinyInteger('udise_marks_percentage')->nullable()->after('udise_progression_status');
            $table->unsignedSmallInteger('udise_days_attended')->nullable()->after('udise_marks_percentage');
            $table->unsignedTinyInteger('udise_schooling_status')->nullable()->after('udise_days_attended');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn([
                'udise_progression_status',
                'udise_marks_percentage',
                'udise_days_attended',
                'udise_schooling_status',
            ]);
        });
    }
};
