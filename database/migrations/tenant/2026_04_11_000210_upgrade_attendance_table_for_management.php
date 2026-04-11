<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('attendance', function (Blueprint $table) {
            if (! Schema::hasColumn('attendance', 'session_id')) {
                $table->foreignId('session_id')
                    ->nullable()
                    ->after('id')
                    ->constrained('academic_sessions')
                    ->cascadeOnDelete();
            }

            if (! Schema::hasColumn('attendance', 'marked_by_user_id')) {
                $table->foreignId('marked_by_user_id')
                    ->nullable()
                    ->after('class_id')
                    ->constrained('users')
                    ->nullOnDelete();
            }
        });

        $currentSessionId = DB::table('academic_sessions')
            ->where('is_current', true)
            ->value('id');

        if ($currentSessionId !== null) {
            DB::table('attendance')
                ->whereNull('session_id')
                ->update(['session_id' => $currentSessionId]);
        }

        $duplicates = DB::table('attendance')
            ->select('session_id', 'student_id', 'date', DB::raw('MAX(id) as keep_id'))
            ->groupBy('session_id', 'student_id', 'date')
            ->havingRaw('COUNT(*) > 1')
            ->get();

        foreach ($duplicates as $duplicate) {
            DB::table('attendance')
                ->where('session_id', $duplicate->session_id)
                ->where('student_id', $duplicate->student_id)
                ->where('date', $duplicate->date)
                ->where('id', '!=', $duplicate->keep_id)
                ->delete();
        }

        Schema::table('attendance', function (Blueprint $table) {
            $table->index(['session_id', 'class_id', 'date'], 'attendance_session_class_date_idx');
            $table->index(['student_id', 'date'], 'attendance_student_date_idx');
            $table->unique(['session_id', 'student_id', 'date'], 'attendance_session_student_date_unique');
        });
    }

    public function down(): void
    {
        Schema::table('attendance', function (Blueprint $table) {
            $table->dropUnique('attendance_session_student_date_unique');
            $table->dropIndex('attendance_session_class_date_idx');
            $table->dropIndex('attendance_student_date_idx');

            if (Schema::hasColumn('attendance', 'marked_by_user_id')) {
                $table->dropConstrainedForeignId('marked_by_user_id');
            }

            if (Schema::hasColumn('attendance', 'session_id')) {
                $table->dropConstrainedForeignId('session_id');
            }
        });
    }
};
